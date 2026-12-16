import {airports,generate,day,inRange,depart,type Airport,type Flight} from './schedule.ts'
import {randomBytes,scrypt,timingSafeEqual,createHash} from 'node:crypto'
export type Store={get:(b:string,k:string)=>Promise<any>,put:(b:string,k:string,v:any)=>Promise<any>,all:(b:string)=>Promise<any[]>,del:(b:string,k:string)=>Promise<any>}
type Result={status:number,body:any,cookie?:string,mail?:{email:string,token:string}}
const secret=()=>randomBytes(32).toString('hex')
const digest=(s:string)=>createHash('sha256').update(s).digest('hex')
const passwordHash=(pwd:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>scrypt(pwd,salt,64,{N:32768,r:8,p:3,maxmem:64*1024*1024},(err,data)=>err?reject(err):resolve(data)))
async function setPassword(password:string){const salt=secret();return salt+'.'+(await passwordHash(password,salt)).toString('hex')}
const safe=(s:any,n=80)=>typeof s==='string'&&s.trim().length>=2&&s.length<=n&&!/[<>\x00-\x1f]/.test(s)
const emailValid=(s:string)=>s.length<=200&&/^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(s)
const pwdValid=(v:any)=>typeof v==='string'&&v.length>=10&&v.length<=128
const reserved=(email:string)=>!!email&&email===process.env.ADMIN_EMAIL?.trim().toLowerCase()
function profileData(data:any){
 const part=(v:unknown)=>typeof v==='string'?v.trim().replace(/ +/g,' '):''
 const firstName=part(data.firstName),lastName=part(data.lastName)
 const validName=(v:string)=>v.length<=39&&/^\p{L}[\p{L}\p{M}]*(?:[ ’'-]\p{L}[\p{L}\p{M}]*)*$/u.test(v)
 if(!validName(firstName)||!validName(lastName))return null
 const phone=part(data.phone).replace(/[ ()-]/g,'')
 if(!/^\+?\d{8,15}$/.test(phone)||/^\+?0+$/.test(phone))return null
 const birthDate=data.birthDate
 if(typeof birthDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)||birthDate<'1900-01-01'||birthDate>day())return null
 const dob=new Date(birthDate+'T00:00:00Z')
 if(!Number.isFinite(dob.getTime())||dob.toISOString().slice(0,10)!==birthDate)return null
 return {firstName,lastName,name:firstName+' '+lastName,phone,birthDate}
}
const demoChoices=new Set(['lagoon','midnight'])
function clean(u:any){
 if(!u)return null
 const verified=u.verified===true,blocked=!!u.blocked
 const pending=u.pending===true
 const owner=verified&&!blocked&&!pending&&reserved(u.email)
 const admin=owner||(verified&&!blocked&&!pending&&u.role==='admin'&&!!process.env.ADMIN_EMAIL?.trim())
 return {email:u.email,name:u.name,verified,blocked,admin,owner,created:u.created??null,pending,
  firstName:u.firstName||'',lastName:u.lastName||'',phone:u.phone||'',birthDate:u.birthDate||'',
  demoChoice:demoChoices.has(u.demoChoice)?u.demoChoice:null}
}
const ok=(body:any={},cookie?:string):Result=>({status:200,body,cookie})
const err=(error='invalid',status=400):Result=>({status,body:{error}})
const cookie=(s:string)=>'luma='+s+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+(s?604800:0)+(process.env.NODE_ENV==='production'?'; Secure':'')
export async function service(db:Store,d:any,cookies:string,ip:string,google:string|null,mailEnabled:boolean|null):Promise<Result>{
 if(!d||typeof d.action!=='string')return err()
 const action=d.action
 const key=digest(cookies.match(/(?:^|;\s*)luma=([0-9a-f]{64})/)?.[1]||'')
 const session=await db.get('session',key)
 const now=Date.now()
 const email=typeof d.email==='string'?d.email.trim().toLowerCase():''
 let user=session&&session.expires>now?await db.get('user',session.email):null
 if(user&&(session.version!==user.version||user.blocked))user=null
 if(action==='logout'){await db.del('session',key);return ok({},cookie(''))}
 if(google&&emailValid(google)){
 const g=await db.get('user',google)
 if(g?.blocked){if(action==='init')user=null;else return err('blocked',403)}
 else if(!g||!g.verified){
 // A new Google identity must complete its own details, even for a previously unverified address.
 user={email:google,name:google.split('@')[0],pending:true,version:(g?.version||0)+1,verified:true,created:g?g.created??null:now}
 await db.put('user',google,user)
 }else user=g
 }
 const me=clean(user)
 if(me?.pending&&!['init','profile','contact','search'].includes(action))return err('profileRequired',403)
 async function login(u:any){const token=secret();await db.put('session',digest(token),{email:u.email,expires:now+604800000,version:u.version});return ok({me:clean(u)},cookie(token))}
 async function limited(id:string,max:number){
 const k=digest(id),last=await db.get('rate',k)
 const row=last&&last.until>now?last:{n:0,until:now+900000}
 row.n++;await db.put('rate',k,row);return row.n>max
 }
 if(['login','register','forgot','reset'].includes(action)){
 if(await limited('ip:'+ip,50)||await limited(action+':'+(email||ip),action==='forgot'?3:8))return err('limit',429)
 if(action==='reset'){
 if(!pwdValid(d.password)||!safe(d.token,64))return err()
 const k=digest(d.token),reset=await db.get('reset',k)
 if(!reset||reset.expires<now)return err('expired')
 const u=await db.get('user',reset.email)
 if(!u||u.blocked||reset.version!==u.version)return err('expired')
 await db.put('user',u.email,{...u,verified:true,version:u.version+1,password:await setPassword(d.password)})
 await db.del('reset',k);return ok()
 }
 if(!emailValid(email))return err()
 const existing=await db.get('user',email)
 if(action==='forgot'){
 if(!mailEnabled)return err('smtp',503)
 if(!existing||existing.blocked)return ok()
 const token=secret()
 await db.put('reset',digest(token),{email,version:existing.version,expires:now+1200000})
 return {...ok(),mail:{email,token}}
 }
 if(!pwdValid(d.password))return err('password')
 if(action==='register'){
 const profile=profileData(d)
 if(!profile)return err('profileInvalid')
 if(existing)return err('exists',409)
 const u={...profile,email,password:await setPassword(d.password),version:1,verified:false,created:now}
 await db.put('user',email,u);return login(u)
 }
 const [salt,hash]=(existing?.password||'').split('.')
 const check=await passwordHash(d.password,salt||secret())
 if(!hash||!timingSafeEqual(check,Buffer.from(hash,'hex'))||existing.blocked)return err('credentials',401)
 return login(existing)
 }
 if(action==='profile'){
 if(!me)return err('login',401)
 const profile=profileData(d)
 if(!profile)return err('profileInvalid')
 const updated={...user,...profile,pending:false}
 await db.put('user',me.email,updated);return ok({me:clean(updated)})
 }
 if(action==='demoChoice'){
 if(!me)return err('login',401)
 if(!demoChoices.has(d.choice)||Object.keys(d).some(k=>!['action','choice'].includes(k)))return err()
 if(await limited('demoChoice:'+me.email,40))return err('limit',429)
 await db.put('user',me.email,{...user,demoChoice:d.choice})
 return ok()
 }
 const map=new Map<string,Airport>(airports.map(a=>[a.code,a]))
 for(const a of await db.all('airport'))map.set(a.code,a)
 const list=[...map.values()]
 if(action==='init')return ok({airports:list.filter(a=>!a.hidden),today:day(),last:day(89),me,google:false,oauth:!!google,smtp:!!mailEnabled})
 if(action.startsWith('admin')&&!me?.admin)return err('denied',403)
 if(action==='contact'){
 if(!emailValid(email)||!safe(d.message,1500))return err()
 if(await limited('contact:'+ip,5))return err('limit',429)
 const id=secret()
 await db.put('message',id,{id,email,message:d.message,created:now,read:false});return ok()
 }
 if(action==='adminRead'){
 if(!safe(d.id,64))return err()
 const message=await db.get('message',d.id)
 if(!message)return err()
 await db.put('message',d.id,{...message,read:true});return ok()
 }
 if(action==='admin'){
 if(!me?.admin)return err('denied',403)
 const users=(await db.all('user')).map(clean),bookings=await db.all('booking'),edits=await db.all('flight')
 const changes=me.owner?(await db.all('accessLog')).sort((a,b)=>b.at-a.at).slice(0,20):[]
 return ok({users:users.map(u=>({...u,protected:reserved(u!.email)})),bookings,edits,airports:list,messages:await db.all('message'),changes,owner:me.owner})
 }
 if(action==='adminRole'||action==='adminUser'){
 if(!me?.admin)return err('denied',403)
 if(!emailValid(email))return err()
 if(reserved(email)||me.email===email||(action==='adminRole'&&!me.owner))return err('denied',403)
 const u=await db.get('user',email)
 if(!u||u.email!==email)return err()
 let change:string
 if(action==='adminRole'){
 if(!['admin','user'].includes(d.role))return err()
 if(d.role==='admin'&&(!u.verified||u.blocked||u.pending))return err('verify',409)
 if((u.role==='admin')===(d.role==='admin'))return err('stale',409)
 change=d.role
 await db.put('user',email,{...u,role:d.role,version:u.version+1})
 }else{
 if(u.role==='admin')return err('denied',403)
 if(typeof d.blocked!=='boolean')return err()
 if(!!u.blocked===d.blocked)return err('stale',409)
 change=d.blocked?'block':'unblock'
 await db.put('user',email,{...u,blocked:d.blocked,version:u.version+1})
 }
 await db.put('accessLog',secret(),{at:now,actor:me.email,email,change})
 return ok()
 }
 if(action==='adminAirport'){
 const {code,name,en,ru,zone,lat,lon,hidden}=d
 if(typeof code!=='string'||!/^[A-Z]{3}$/.test(code)||![name,en,ru,zone].every(s=>safe(s,60))||!Number.isFinite(lat)||Math.abs(lat)>90||!Number.isFinite(lon)||Math.abs(lon)>180)return err()
 try{new Intl.DateTimeFormat('en',{timeZone:zone})}catch{return err()}
 await db.put('airport',code,{code,name,en,ru,zone,lat,lon,hidden:!!hidden});return ok()
 }
 const validRoute=(a:any,b:any,date:any)=>inRange(date)&&a!==b&&map.has(a)&&map.has(b)&&!map.get(a)?.hidden&&!map.get(b)?.hidden
 const flights=async(a:string,b:string,date:string)=>{
 if(!validRoute(a,b,date))return []
 const base=generate(map.get(a)!,map.get(b)!,date)
 const items=new Map<string,Flight>(base.map(f=>[f.id,f]))
 for(const f of await db.all('flight'))if(f.from===a&&f.to===b&&f.date===date)items.set(f.id,f)
 return [...items.values()].map(f=>({...f,start:depart(f,map.get(a)!.zone)}))
 }
 const find=async(id:string)=>{
 if(typeof id!=='string')return
 const [a,b,date]=id.split('_')
 return (await flights(a,b,date)).find(f=>f.id===id)
 }
 if(action==='adminFlight'){
 const {from,to,date,time,price,minutes,number,cancelled}=d
 if(!validRoute(from,to,date)||typeof time!=='string'||typeof number!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!Number.isInteger(price)||price<1||price>9999||!Number.isInteger(minutes)||minutes<15||minutes>1440||!/^([A-Z0-9]){2}\d{1,4}$/.test(number))return err()
 const old=d.id?await find(d.id):null
 if(d.id&&(!old||old.from!==from||old.to!==to||old.date!==date))return err()
 const id=old?.id||[from,to,date,secret().slice(0,10)].join('_')
 const active=(await db.all('booking')).filter(b=>!b.cancelled&&b.flights.some((f:any)=>f.id===id))
 if(active.length&&!cancelled&&(old?.time!==time||old?.minutes!==minutes||old?.number!==number))return err('booked')
 await db.put('flight',id,{id,from,to,date,time,price,minutes,number,cancelled:!!cancelled})
 if(cancelled)for(const b of active)await cancel(b)
 return ok()
 }
 const count=(n:any)=>Number.isInteger(n)&&n>=1&&n<=6
 if(action==='search'||action==='adminSearch'){
 if(!validRoute(d.from,d.to,d.date)||!count(d.count))return err()
 const result=[]
 for(const f of await flights(d.from,d.to,d.date)){
 const occupied=Object.keys(await db.get('seat',f.id)||{})
 if(action==='adminSearch'||!f.cancelled&&f.start>now&&120-occupied.length>=d.count)result.push({...f,occupied})
 }
 return ok({flights:result})
 }
 if(!me)return err('login',401)
 if(action==='bookings')return ok({bookings:(await db.all('booking')).filter(b=>b.email===me.email).sort((a,b)=>b.created-a.created)})
 async function cancel(b:any){
 for(const f of b.flights){const seats=await db.get('seat',f.id)||{};for(const seat of f.seats)if(seats[seat]===b.id)delete seats[seat];await db.put('seat',f.id,seats)}
 await db.put('booking',b.id,{...b,cancelled:true})
 }
 if(action==='cancel'){
 if(!safe(d.id))return err()
 const b=await db.get('booking',d.id)
 if(!b||b.email!==me.email&&!me.admin)return err('denied',403)
 if(b.cancelled||b.flights[0].start<=now)return err('expired')
 await cancel(b);return ok()
 }
 if(action==='book'){
 if(!Array.isArray(d.passengers)||!count(d.passengers.length)||!d.passengers.every((p:any)=>safe(p)&&/^[\p{L} .’'-]+$/u.test(p)&&p.trim().split(/\s+/).length>=2)||!Array.isArray(d.legs)||![1,2].includes(d.legs.length)||d.payment!=='test')return err()
 const id=secret().slice(0,10).toUpperCase(),legs:any[]=[],updates:any[]=[]
 let total=0
 for(const leg of d.legs){
 const f=await find(leg?.id)
 if(!f||f.cancelled||f.start<=now)return err('expired')
 if(legs.length&&(f.from!==legs[0].to||f.to!==legs[0].from||f.start<legs[0].start+legs[0].minutes*60000))return err('return')
 const seats=await db.get('seat',f.id)||{}
 if(!Array.isArray(leg.seats)||leg.seats.length!==d.passengers.length)return err()
 for(const s of leg.seats){if(typeof s!=='string'||!/^([1-9]|1[0-9]|20)[A-F]$/.test(s)||seats[s])return err('seat',409);seats[s]=id}
 legs.push({...f,seats:leg.seats});updates.push([f.id,seats]);total+=d.passengers.length*f.price
 }
 if(total!==d.total)return err('price',409)
 const booking={id,flights:legs,passengers:d.passengers,email:me.email,total,created:now,cancelled:false}
 for(const [k,v] of updates)await db.put('seat',k,v)
 await db.put('booking',id,booking)
 return ok({booking})
 }
 return err()
}
