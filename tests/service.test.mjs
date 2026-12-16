import {test} from 'node:test'
import assert from 'node:assert/strict'
import {service} from '../server/core.ts'
import {airports,generate,day,inRange} from '../server/schedule.ts'
import {randomBytes} from 'node:crypto'
const profile={firstName:'Test',lastName:'Person',phone:'+994000000000',birthDate:'2000-02-29'}
function memory(){
 const rows=new Map()
 const db={async get(b,k){return structuredClone(rows.get(b+':'+k))},async put(b,k,v){rows.set(b+':'+k,structuredClone(v))},async del(b,k){rows.delete(b+':'+k)},async all(b){return Array.from(rows.entries()).filter(([key])=>key.startsWith(b+':')).map(([,v])=>structuredClone(v))}}
 return (action,data={},token='',google=null)=>service(db,{...data,action},token,'test',google,true)
}
const email='test@example.invalid',password=randomBytes(24).toString('hex'),name='Test Person'
test('Only a verified server identity can claim the owner address',async()=>{
 const original=process.env.ADMIN_EMAIL
 process.env.ADMIN_EMAIL=email
 try{
  const call=memory()
  const initial=await call('register',{...profile,email,password,name,verified:true,google:email})
  assert.equal(initial.body.me.admin,false)
  assert.equal((await call('admin',{google:email},initial.cookie)).status,403)
  const verified=await call('init',{},'',email)
  assert.equal(verified.body.me.pending,true)
  assert.equal((await call('profile',profile,'',email)).body.me.owner,true)
  assert.equal((await call('admin',{},initial.cookie)).status,403)
  assert.equal((await call('login',{email,password})).status,401)
  assert.equal((await call('init',{},'','another@example.invalid')).body.me.admin,false)
 }finally{if(original)process.env.ADMIN_EMAIL=original;else delete process.env.ADMIN_EMAIL}
})
test('90 days, valid time zones, deterministic fares',()=>{
 assert.equal(new Set(airports.map(a=>a.code)).size,36)
 for(const a of airports)new Intl.DateTimeFormat('en',{timeZone:a.zone})
 for(let i=0;i<90;i++){
 assert.ok(inRange(day(i)))
 for(const a of airports)for(const b of airports)if(a!==b){
 const f=generate(a,b,day(i));assert.equal(f.length,3);assert.ok(f.every(x=>x.price>0&&x.minutes>0))
 }}
 assert.equal(inRange(day(90)),false);assert.equal(inRange(day(-1)),false)
})
test('admin requires verified address, login throttles, resets are single-use',async()=>{
 const call=memory()
 process.env.ADMIN_EMAIL=email
 const reg=await call('register',{...profile,name,email,password})
 assert.equal(reg.status,200);assert.equal(reg.body.me.admin,false)
 assert.equal((await call('admin',{},reg.cookie)).status,403)
 for(let n=0;n<8;n++)assert.equal((await call('login',{email,password:password+'x'})).status,401)
 assert.equal((await call('login',{email,password})).status,429)
 const {mail}=await call('forgot',{email})
 assert.ok(mail.token)
 const form={token:mail.token,password:password+'new'}
 assert.equal((await call('reset',form)).status,200)
 assert.equal((await call('reset',form)).status,400)
 assert.equal((await call('init',{},reg.cookie)).body.me,null)
 assert.equal((await call('admin',{},'',email)).status,200)
 delete process.env.ADMIN_EMAIL
})
test('server prices, seat collision, cancellation and ownership',async()=>{
 const call=memory()
 const user=(await call('register',{...profile,name,email,password})).cookie
 const other=(await call('register',{...profile,name,email:'second@example.invalid',password})).cookie
 const query={from:'GYD',to:'DXB',date:day(1),count:1}
 const [f]=(await call('search',query)).body.flights
 const data={payment:'test',legs:[{id:f.id,seats:['1A']}],passengers:[name],total:f.price}
 assert.equal((await call('book',data)).status,401)
 assert.equal((await call('book',{...data,total:1},user)).status,409)
 assert.equal((await call('book',{...data,payment:'live'},user)).status,400)
 const {id}=(await call('book',data,user)).body.booking
 assert.equal((await call('book',data,other)).status,409)
 assert.equal((await call('cancel',{id},other)).status,403)
 assert.equal((await call('bookings',{},other)).body.bookings.length,0)
 assert.equal((await call('cancel',{id},user)).status,200)
 assert.equal((await call('book',data,other)).status,200)
})

test('only the verified owner can assign roles, access logs are private and old sessions lose access',async()=>{
 const call=memory(),owner='owner@example.invalid',target='staff@example.invalid',other='other@example.invalid'
 const original=process.env.ADMIN_EMAIL
 process.env.ADMIN_EMAIL=owner
 try{
 const user=await call('register',{...profile,name,email:target,password,role:'admin',verified:true})
 assert.equal(user.body.me.admin,false)
 const asOwner=(action,data={})=>call(action,data,'',owner)
 await asOwner('profile',profile)
 const grant={email:target,role:'admin'}
 assert.equal((await call('adminRole',grant,user.cookie)).status,403)
 assert.equal((await asOwner('adminRole',grant)).status,409)
 assert.equal((await asOwner('adminRole',{email:owner,role:'user'})).status,403)
 assert.equal((await asOwner('adminUser',{email:owner,blocked:true})).status,403)
 const {mail}=await call('forgot',{email:target})
 await call('reset',{token:mail.token,password})
 const old=await call('login',{email:target,password})
 assert.equal((await asOwner('adminRole',{...grant,role:'owner'})).status,400)
 assert.equal((await asOwner('adminRole',grant)).status,200)
 assert.equal((await asOwner('adminRole',grant)).status,409)
 assert.equal((await call('admin',{},old.cookie)).status,403)
 const admin=await call('login',{email:target,password})
 assert.equal(admin.body.me.admin,true)
 assert.equal(admin.body.me.owner,false)
 await call('init',{},'',other)
 const asAdmin=(action,data={})=>call(action,data,admin.cookie)
 const panel=(await asAdmin('admin')).body
 assert.deepEqual(panel.changes,[])
 assert.ok(panel.users.every(u=>!('password' in u)&&!('version' in u)))
 assert.equal((await asAdmin('adminRole',{email:other,role:'admin'})).status,403)
 assert.equal((await asAdmin('adminUser',{email:owner,blocked:true})).status,403)
 assert.equal((await asOwner('adminUser',{email:target,blocked:true})).status,403)
 assert.equal((await asAdmin('adminUser',{email:other,blocked:true})).status,200)
 assert.equal((await asOwner('adminRole',{email:other,role:'admin'})).status,409)
 assert.equal((await asAdmin('adminUser',{email:other,blocked:false})).status,200)
 assert.equal((await asOwner('adminRole',{email:target,role:'user'})).status,200)
 assert.equal((await asAdmin('admin')).status,403)
 assert.equal((await call('admin',{},'',target)).status,403)
 assert.equal((await call('login',{email:target,password})).body.me.admin,false)
 assert.equal((await asOwner('admin')).body.changes.length,4)
 }finally{if(original)process.env.ADMIN_EMAIL=original;else delete process.env.ADMIN_EMAIL}
})
test('registration and profile updates require all four valid fields',async()=>{
 const call=memory()
 for(const key of Object.keys(profile)){
  const res=await call('register',{...profile,email,password,[key]:''})
  assert.equal(res.body.error,'profileInvalid')
 }
 for(const change of [{birthDate:'2025-02-29'},{birthDate:day(1)},{phone:'555abcd123'},{firstName:'123'}]){
  assert.equal((await call('register',{...profile,email,password,...change})).status,400)
 }
 const normal=memory()
 const reg=await normal('register',{...profile,email,password,firstName:'Ümid',lastName:'Cəfərov',phone:'+994 00 000 00 00'})
 assert.equal(reg.body.me.name,'Ümid Cəfərov')
 assert.equal(reg.body.me.phone,profile.phone)
 assert.equal((await normal('profile',{...profile,phone:''},reg.cookie)).status,400)
 assert.equal((await normal('init',{},reg.cookie)).body.me.name,'Ümid Cəfərov')
})
test('Google onboarding gates account actions and only pre-defined demo aliases are saved',async()=>{
 const previous=process.env.ADMIN_EMAIL
 const owner='owner@example.invalid',call=memory()
 process.env.ADMIN_EMAIL=owner
 try{
  const who=(action,data={})=>call(action,data,'',email)
  assert.equal((await who('init')).body.me.pending,true)
  assert.equal((await who('bookings')).status,403)
  assert.equal((await who('demoChoice',{choice:'lagoon'})).status,403)
  assert.equal((await who('profile',{firstName:'Only'})).status,400)
  assert.equal((await who('profile',{...profile,role:'admin'})).body.me.admin,false)
  assert.equal((await who('admin')).status,403)
  assert.equal((await call('demoChoice',{choice:'lagoon'})).status,401)
  assert.equal((await who('demoChoice',{choice:'other'})).status,400)
  assert.equal((await who('demoChoice',{choice:'lagoon',cvv:'invalid'})).status,400)
  assert.equal((await who('demoChoice',{choice:'midnight'})).status,200)
  await call('profile',profile,'',owner)
  const user=(await call('admin',{},'',owner)).body.users.find(u=>u.email===email)
  for(const key of Object.keys(profile))assert.equal(user[key],profile[key])
  assert.equal(user.demoChoice,'midnight')
  for(const key of ['password','number','cardNumber','cvv','expiry'])assert.ok(!(key in user))
 }finally{if(previous)process.env.ADMIN_EMAIL=previous;else delete process.env.ADMIN_EMAIL}
})
