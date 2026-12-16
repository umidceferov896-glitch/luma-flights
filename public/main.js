import {icon,logo,esc,$,lang,t,locale,fmt,setLang,num,datePlus,api} from './ui.js'
const app=$('#app'),storage=localStorage
let cfg,q,stage=0,legs=[],chosen=[],people=[],lastBooking,afterLogin='',route='',screen='',dispose=()=>{},seq=0,adminTab='stats'
import {tr,T,L,button,linkFor,cityFor,landing} from './landing.js'
const messages={verify:'Əvvəlcə e-poçt təsdiqlənməli və hesab aktiv olmalıdır.|An active account with a verified email is required.|Нужен активный аккаунт с подтверждённой почтой.',stale:'Hesab dəyişib. Səhifəni yenilə.|Account changed. Refresh the page.|Данные изменились. Обновите страницу.',server:'Serverlə əlaqə alınmadı.|Connection failed.|Нет связи с сервером.',invalid:'Məlumatları yoxlayın.|Check the details.|Проверьте данные.',credentials:'E-poçt və ya şifrə yanlışdır.|Incorrect email or password.|Неверная почта или пароль.',limit:'Cəhd limiti doldu. 15 dəqiqə sonra yenidən yoxlayın.|Too many attempts. Try in 15 minutes.|Повторите через 15 минут.',exists:'Bu e-poçtla artıq hesab var.|This email is already registered.|Почта уже занята.',expired:'Vaxt bitib. Yenidən yoxlayın.|Expired. Please try again.|Срок истёк.',smtp:'E-poçt xidməti hələ qoşulmayıb.|Mail service is not connected yet.|Почта ещё не подключена.',seat:'Bu yer artıq tutulub. Yenidən axtarın.|Seat taken. Search again.|Место занято. Повторите поиск.',price:'Qiymət dəyişdi. Yenidən axtarın.|Price changed. Search again.|Цена изменилась. Повторите поиск.',return:'Dönüş uçuşu daha gec olmalıdır.|Choose a later return flight.|Выберите более поздний рейс.',login:'Əvvəlcə hesaba daxil olun.|Sign in first.|Сначала войдите.',denied:'Giriş qadağandır.|Access denied.|Доступ запрещён.',booked:'Aktiv bron var. Əvvəlcə bronu ləğv edin.|Cancel active bookings first.|Сначала отмените бронирования.',blocked:'Hesab bağlanıb.|Account disabled.|Аккаунт заблокирован.'}
const link=(k,label=k)=>linkFor(route,k,label)
const field=(label,name,type='text',value='',attrs='')=>`<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${attrs}></label>`
const city=c=>cityFor(cfg,c)
const cash=v=>Number(v).toLocaleString(locale())+' ₼'
const zone=c=>cfg.airports.find(a=>a.code===c)?.zone||'UTC'
const arrival=f=>new Date(f.start+f.minutes*60000).toLocaleTimeString('en-GB',{timeZone:zone(f.to),hour:'2-digit',minute:'2-digit'})
const duration=f=>Math.floor(f.minutes/60)+t(' s ','h ',' ч ')+num(f.minutes%60)+t(' dəq','m',' мин')
const dark=()=>document.documentElement.dataset.mode==='dark'
document.documentElement.dataset.mode=storage.mode||'light'
setLang(['az','en','ru'].includes(lang)?lang:'az')
const finder=()=>landing(cfg,q,route,dark).finder()
function footer(){return `<footer><div class="wrap"><div class="between">${logo}<div class="links">${['about','contact','faq','privacy','terms'].map(k=>link(k)).join('')}</div></div><div class="between fine"><span>© ${new Date().getFullYear()} Luma</span>${L('demo')}</div></div></footer><dialog id="dialog"></dialog><div id="toast" role="status" hidden></div>`}
const layout=(title,content,cls='')=>`<main class="wrap page ${cls}"><h1>${title}</h1>${content}</main>`
let timer
function notify(s){const el=$('#toast');if(!el)return;el.textContent=s;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,4200)}
messages.profileInvalid='Ad və soyadda hərflərdən istifadə et. Telefon 8–15 rəqəm olmalıdır. Doğum tarixini də yoxla.|Check your first and last names, date of birth and phone number (8–15 digits).|Проверьте имя, фамилию, дату рождения и номер телефона (8–15 цифр).'
messages.profileRequired='Əvvəlcə qeydiyyatı tamamla.|Finish registration first.|Сначала завершите регистрацию.'
function fail(e){console.error(e);notify(tr(messages[e.message]||messages.server))}
function go(s){if(location.hash==='#'+s)render();else location.hash=s}
function refreshForm(){if($('#finder'))$('#finder').outerHTML=finder()}
function motion(){
 const track=$('#track'),jet=$('#jet'),scene=$('.journey')
 if(!track)return
 const update=p=>{const l=track.getTotalLength(),a=track.getPointAtLength(l*p),b=track.getPointAtLength(l*p+.1);jet.setAttribute('transform','translate('+a.x+' '+a.y+') rotate('+Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+')')}
 update(.5)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 scene.querySelector('video').play().catch(()=>{})
 if(window.gsap){
 const progress={n:0}
 const ctx=window.gsap.context(()=>window.gsap.to(progress,{n:.999,ease:'none',onUpdate:()=>update(progress.n),scrollTrigger:{trigger:scene,start:'top 95%',end:'center 57%',scrub:.55}}),scene)
 dispose=()=>ctx.revert()
 }else{
 let raf=0,last=0
 const frame=()=>{const rect=scene.getBoundingClientRect(),goal=Math.max(0,Math.min(.999,(innerHeight*.95-rect.top)/(innerHeight*.38+rect.height*.5)));last+=(goal-last)*.14;update(last);raf=Math.abs(goal-last)>.0005?requestAnimationFrame(frame):0}
 const scroll=()=>{if(!raf)raf=requestAnimationFrame(frame)}
 window.addEventListener('scroll',scroll,{passive:true});scroll()
 dispose=()=>{window.removeEventListener('scroll',scroll);cancelAnimationFrame(raf)}
 }
}
function airportDialog(k){
 const box=$('#dialog')
 box.innerHTML=`<div class="between"><h2>${L(k)}</h2>${button(icon('close'),'close','plain','aria-label="'+L('close')+'"')}</div><input id="lookup" type="search" autocomplete="off" placeholder="${t('Şəhər və ya hava limanı kodu','City or airport code','Город или код аэропорта')}"><div id="matches"></div>`
 function list(){let s=$('#lookup').value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
 $('#matches').innerHTML=cfg.airports.filter(a=>[a.code,a.name,a.en,a.ru].join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').includes(s)).map(a=>button(city(a.code)+' <em>'+a.code+'</em>','pick:'+k+':'+a.code,'option')).join('')||t('Tapılmadı','No matches','Не найдено')}
 list();$('#lookup').oninput=list;box.showModal();$('#lookup').focus()
}
async function render(){
 dispose();dispose=()=>{};const id=++seq
 route=location.pathname!=='/'?'404':location.hash.slice(1).split('/')[0]||'home'
 if(cfg.me?.pending&&!['profile','privacy','terms','contact'].includes(route)){
  if(['admin','bookings','details','payment'].includes(route))afterLogin=route
  route='profile'
  history.replaceState(null,'','/#profile')
 }
 screen=route
 const start=route==='home'||route==='dest'
 document.title='Luma • '+(start?L('flights'):L(route))
 const {header,home}=landing(cfg,q,route,dark)
 app.innerHTML=header()+'<div id="body">'+(start?home():'<main class="wrap page">…</main>')+'</div>'+footer()
 if(start){motion();if(route==='dest')$('#dest').scrollIntoView();else window.scrollTo(0,0);return}
 window.scrollTo(0,0)
 try{const html=await page(route);if(id===seq){$('#body').innerHTML=html;if(route==='results')showResults()}}catch(e){if(id===seq){$('#body').innerHTML=layout(tr(messages[e.message]||messages.server),link('home','flights'));fail(e)}}
}
function search(){if(q.from===q.to)return notify(t('İki fərqli şəhər seçin.','Choose two different cities.','Выберите разные города.'));stage=0;legs=[];chosen=[];people=[];go('results')}
document.addEventListener('change',e=>{
 let el=e.target
 if(el.id==='lang'){setLang(el.value);render()}
 if(el.form?.id==='finder'){q[el.name]=el.name==='count'?+el.value:el.value;if(q.return<q.date)q.return=q.date;refreshForm()}
 if(el.id==='sort'||el.id==='period'||el.id==='price')showResults()
})
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-act]')
 if(!b){
 const box=$('#dialog')
 if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}
 if(e.target.matches('input[type=date]')&&e.target.showPicker){try{e.target.showPicker()}catch{}}
 return
 }
 const [act,x,y]=b.dataset.act.split(':')
 try{
 switch(act){
 case 'retryInit':b.disabled=true;await init();break
 case 'theme':storage.mode=document.documentElement.dataset.mode=dark()?'light':'dark';b.innerHTML=icon(dark()?'sun':'moon',19);break
 case 'menu':$('#mobile').hidden=!$('#mobile').hidden;break
 case 'trip':q.round=!!+x;refreshForm();break
 case 'airport':airportDialog(x);break
 case 'close':$('#dialog').close();break
 case 'pick':{let other=x==='from'?'to':'from';if(y===q[other])q[other]=q[x];q[x]=y;$('#dialog').close();refreshForm();break}
 case 'swap':[q.from,q.to]=[q.to,q.from];refreshForm();break
 case 'city':q.from='GYD';q.to=x;q.round=false;search();break
 case 'slide':{let cards=$('.cards');if(+x>0&&cards.scrollWidth<=cards.clientWidth+2)cards.append(cards.firstElementChild);else if(+x<0&&cards.scrollWidth<=cards.clientWidth+2)cards.prepend(cards.lastElementChild);else cards.scrollBy({left:+x*($('.city').clientWidth+18),behavior:'smooth'});break}
 default:await action(act,x,y,b)
 }
 }catch(e){fail(e)}
})
document.addEventListener('submit',async e=>{
 e.preventDefault();let f=e.target,b=e.submitter
 if(f.id==='finder')return search()
 if(b)b.disabled=true
 try{await submit(f.getAttribute('id'),Object.fromEntries(new FormData(f)),f)}catch(e){fail(e)}finally{if(b)b.disabled=false}
})
window.addEventListener('hashchange',render)
async function init(){
 try{
  cfg=await api('init')
  q={from:'GYD',to:'IST',round:true,date:datePlus(cfg.today,7),return:datePlus(cfg.today,14),count:1}
  const dest=new URLSearchParams(location.search).get('signin')
  const failed=dest&&(!cfg.oauth||!cfg.me||dest==='failed')
  if(dest){
   let target=failed?'login':['admin','bookings','profile'].includes(dest)?dest:'profile'
   try{
    const saved=JSON.parse(sessionStorage.getItem('trip')||'null')
    sessionStorage.removeItem('trip')
    if(saved?.expires>Date.now()&&saved.legs?.length&&saved.q&&Array.isArray(saved.chosen)&&Array.isArray(saved.people)&&['details','payment'].includes(saved.step)){
     Object.assign(q,saved.q)
     legs=saved.legs;chosen=saved.chosen;people=saved.people
     if(failed)afterLogin=saved.step
     else if(dest===saved.step)target=dest
    }
   }catch{}
   history.replaceState(null,'','/#'+target)
  }
  await render()
  if(failed)notify(cfg.oauth&&!cfg.me?tr(messages.blocked):t('Google ilə giriş tamamlanmadı. Yenidən cəhd et.','Google sign-in did not finish. Try again.','Вход через Google не завершён. Попробуйте ещё раз.'))
 }catch(e){app.innerHTML=layout(tr(messages.server),button(t('Yenidən cəhd et','Try again','Повторить'),'retryInit'),'compact')}
}


let results=[],historyBookings=[],adminData
const opt=(v,text,sel=false)=>`<option value="${esc(v)}" ${sel?'selected':''}>${text}</option>`
const select=(id,opts,val='')=>`<select class="control" id="${id}" name="${id}" aria-label="${id}">${opts.map(([v,k])=>opt(v,tr(k),v===val)).join('')}</select>`
const stack=(content,cls='')=>'<div class="box stack '+cls+'">'+content+'</div>'
const line=(a,b)=>'<div class="between">'+a+b+'</div>'
const empty=s=>stack('<p>'+s+'</p>'+link('home','flights'))
const step=k=>'<small class="code">0'+(stage+1)+' / 0'+(q.round?2:1)+' · '+L(k)+'</small>'
const total=()=>legs.reduce((s,f)=>s+f.price*q.count,0)
function strip(f){return `<div class="flight"><div><strong>${f.time}</strong><small>${f.from}</small></div><div class="duration"><small>${duration(f)}</small><div class="path">${icon('plane',16)}</div><small>${f.number}</small></div><div><strong>${arrival(f)}</strong><small>${f.to}${new Date(f.start+f.minutes*60000).toLocaleDateString('sv-SE',{timeZone:zone(f.to)})>f.date?' +1':''}</small></div></div>`}
function summary(){return stack('<h3>'+t('Səfərin','Your trip','Ваша поездка')+'</h3>'+legs.map((f,i)=>'<div><small>'+fmt(f.date)+' · '+city(f.from)+' → '+city(f.to)+'</small>'+strip(f)+'<small>'+esc(chosen[i]?.join(', '))+'</small></div>').join('')+line(L('total')+' × '+q.count,'<strong>'+cash(total())+'</strong>')+'<small>'+L('demo')+'</small>','summary')}
async function resultPage(){
 const from=stage?q.to:q.from,to=stage?q.from:q.to,date=stage?q.return:q.date
 results=(await api('search',{from,to,date,count:q.count})).flights.filter(f=>!stage||f.start>=legs[0].start+legs[0].minutes*60000)
 return layout(city(from)+' → '+city(to),`<div class="stack">${stage?line(step('return')+' · '+fmt(date),button(L('back'),'out','secondary')):finder()}
 <div class="filters">${select('sort',[['price','Ən ucuz|Lowest price|По цене'],['time','Ən erkən|Earliest|По времени'],['minutes','Ən qısa|Shortest|По пути']])}
 ${select('period',[['all','Bütün saatlar|All times|Весь день'],['0','00:00 – 11:59'],['1','12:00 – 17:59'],['2','18:00 – 23:59']])}
 ${select('price',[['99999','Bütün qiymətlər|All fares|Любая цена'],['150','≤ 150 ₼'],['250','≤ 250 ₼'],['400','≤ 400 ₼'],['600','≤ 600 ₼']])}</div>
 <div class="between"><h3>${L(stage?'return':'date')} · ${fmt(date)}</h3><small>${t('Yerli vaxtla','Local times','Местное время')}</small></div><div class="stack" id="results"></div></div>`,'narrow')
}
function showResults(){
 if(!$('#results'))return
 const sort=$('#sort').value,p=$('#period').value
 const filtered=results.filter(f=>{let h=+f.time.slice(0,2);return f.price<=+$('#price').value&&(p==='all'||+p===(h<12?0:h<18?1:2))}).sort((a,b)=>sort==='time'?a.start-b.start:a[sort]-b[sort])
 $('#results').innerHTML=filtered.map(f=>`<article class="box result"><div class="brand">${icon('plane',22)} Luma</div>${strip(f)}<div class="cost"><b>${cash(f.price*q.count)}</b><small>${q.count} × ${cash(f.price)}</small></div><div class="buy-actions">${button(t('Satın al','Buy now','Купить'),'buy:'+results.indexOf(f),'primary','aria-haspopup="dialog"')}${button(t('Demo bron','Demo booking','Демо-бронь'),'choose:'+results.indexOf(f),'plain')}</div></article>`).join('')||empty(t('Uyğun uçuş yoxdur. Tarixi və ya filtrləri dəyişin.','No flights found. Try another date or filter.','Нет рейсов. Измените дату или фильтры.'))
}
// Only these two sample identifiers may cross the network. No card-entry form.
const samples={lagoon:{last:'4242',expiry:'12/30'},midnight:{last:'8080',expiry:'06/31'}}
const maskDemo=id=>'•••• •••• •••• '+samples[id].last
function demoPayment(){
 const id=cfg.me?.demoChoice||''
 const note=cfg.me?t('Admin seçdiyin demo kartın son 4 rəqəmini görəcək. Ödəniş tutulmur.','Admins can see the last four digits of the selected demo card. No charge.','Администратору видны последние четыре цифры демо-карты. Оплаты нет.'):t('Yalnız demo kartlar var. Ödəniş tutulmur.','Demo cards only. No charge.','Только демо-карты. Оплаты нет.')
 return `<section class="demo-pay">
 <div class="between"><b>${t('Kart məlumatları','Card details','Данные карты')}</b><span class="role-tag elevated">DEMO</span></div>
 <small>${note}</small>
 <label class="field">${t('Kart nömrəsi','Card number','Номер карты')}
 <select id="demo-number"><option value="" disabled ${id?'':'selected'}>${t('Demo kart seç','Choose a demo card','Выберите демо-карту')}</option>
 ${Object.keys(samples).map(key=>opt(key,maskDemo(key),id===key)).join('')}</select></label>
 <div class="pay-pair">
 <label class="field">${t('Bitmə tarixi','Expiry date','Срок действия')}<output id="sample-expiry">${id?samples[id].expiry:'MM/YY'}</output></label>
 <label class="field">CVV<output>•••</output></label>
 </div><small role="status" id="sample-status" hidden></small></section>`
}
function bindSample(box){
 const el=box.querySelector('#demo-number'),status=box.querySelector('#sample-status')
 el.onchange=async()=>{
  const choice=el.value
  if(!Object.hasOwn(samples,choice))return
  box.querySelector('#sample-expiry').textContent=samples[choice].expiry
  if(!cfg.me)return
  const account=cfg.me
  el.disabled=true
  status.hidden=true
  try{
   await api('demoChoice',{choice})
   account.demoChoice=choice
  }catch{
   el.value=account.demoChoice||''
   box.querySelector('#sample-expiry').textContent=samples[el.value]?.expiry||'MM/YY'
   status.textContent=t('Kart seçimi saxlanmadı.','Card selection was not saved.','Выбор карты не сохранён.')
   status.hidden=false
  }finally{el.disabled=false}
 }
}
function purchaseDialog(flight){
 const box=$('#dialog')
 const count=q.count
 const outbound=stage?legs[0]:flight
 const fixedReturn=stage?flight:null
 const returnDate=q.return
 const needsReturn=q.round&&!fixedReturn
 const flightLine=f=>`<div class="buy-leg"><b>${city(f.from)} → ${city(f.to)}</b><small>${fmt(f.date)} · ${f.time} – ${arrival(f)} · ${esc(f.number)}</small></div>`
 box.classList.add('purchase')
 box.setAttribute('aria-labelledby','buy-title')
 box.innerHTML=`<div class="stack">
 <div class="between"><h2 id="buy-title" tabindex="-1">${t('Bilet alışı','Buy tickets','Покупка билетов')}</h2>${button(icon('close'),'close','plain','aria-label="'+L('close')+'"')}</div>
 <div class="buy-route">${flightLine(outbound)}${fixedReturn?flightLine(fixedReturn):''}
 ${needsReturn?`<label class="field">${L('return')} · ${fmt(returnDate)}<select id="buy-return" disabled><option>${t('Reyslər axtarılır…','Finding flights…','Поиск рейсов…')}</option></select></label>`:''}
 <div class="between" aria-live="polite"><span id="buy-label"></span><strong id="buy-price"></strong></div></div>
 ${demoPayment()}
 <button class="primary" type="button" disabled>${t('Təsdiq et','Confirm','Подтвердить')}</button>
 </div>`
 const price=back=>{
  box.querySelector('#buy-label').textContent=(needsReturn&&!back?t('Gediş','Outbound','Туда'):L('total'))+' × '+count
  box.querySelector('#buy-price').textContent=cash((outbound.price+(back?.price||0))*count)
 }
 price(fixedReturn)
 bindSample(box)
 box.addEventListener('close',()=>{
  box.replaceChildren()
  box.classList.remove('purchase')
  box.removeAttribute('aria-labelledby')
 },{once:true})
 box.showModal()
 box.querySelector('h2').focus({preventScroll:true})
 if(!needsReturn)return
 const select=box.querySelector('#buy-return')
 const retry=t('Dönüş reysləri yüklənmədi. Yenidən cəhd et.','Could not load return flights. Try again.','Не удалось загрузить рейсы. Попробуйте ещё раз.')
 api('search',{from:outbound.to,to:outbound.from,date:returnDate,count}).then(({flights})=>{
  if(!select.isConnected)return
  const list=flights.filter(f=>f.start>=outbound.start+outbound.minutes*60000).sort((a,b)=>a.price-b.price)
  if(!list.length){select.replaceChildren(new Option(t('Uyğun dönüş reysi yoxdur','No matching returns','Нет обратных рейсов')));return}
  select.replaceChildren(...list.map((f,i)=>new Option(f.time+' – '+arrival(f)+' · '+f.number+' · '+cash(f.price*count),String(i))))
  select.disabled=false
  select.onchange=()=>price(list[select.value])
  price(list[0])
 }).catch(()=>{if(select.isConnected)select.replaceChildren(new Option(retry))})
}
function seatPage(){
 stage=Math.min(stage,legs.length-1)
 const f=legs[stage]
 return layout(L('seat'),`<div class="split"><section class="box stack"><div class="between"><b>${city(f.from)} → ${city(f.to)}</b>${step(stage?'return':'date')}</div>
 <div class="legend">${['Boş|Free|Свободно','Seçilib|Selected|Выбрано','Dolu|Taken|Занято'].map((s,i)=>'<span><i class="s'+i+'"></i>'+tr(s)+'</span>').join('')}</div>
 <div class="cabin" id="cabin">${Array.from({length:20},(_,i)=>'<div class="seatrow">'+[...'ABC DEF'].map(c=>{const s=(i+1)+c;return c===' '?'<small>'+(i+1)+'</small>':button(s,'seat:'+s,'chair '+(chosen[stage].includes(s)?'picked':''),f.occupied.includes(s)?'disabled':'aria-pressed="'+chosen[stage].includes(s)+'"')}).join('')+'</div>').join('')}</div>
 ${line(button(L('back'),'backseat','secondary'),button(L('next')+' '+icon('arrow'),'nextseat','primary',chosen[stage].length===q.count?'':'disabled'))}</section>${summary()}</div>`,'narrow')
}
const phoneTitle=()=>t('Telefon nömrəsi','Phone number','Номер телефона')
const dobTitle=()=>t('Doğum tarixi','Date of birth','Дата рождения')
function profileFields(u={}){
 const oldName=!u.pending&&!u.firstName?u.name?.trim().split(/\s+/)||[]:[]
 const names='maxlength="39" autocomplete="off"'
 return `<div class="profile-fields">
 ${field(t('Ad','First name','Имя'),'firstName','text',u.firstName||oldName[0],names)}
 ${field(t('Soyad','Last name','Фамилия'),'lastName','text',u.lastName||oldName.slice(1).join(' '),names)}
 ${field(phoneTitle(),'phone','tel',u.phone,'autocomplete="off" inputmode="tel" minlength="8" maxlength="25" placeholder="+994 XX XXX XX XX"')}
 ${field(dobTitle(),'birthDate','date',u.birthDate,'min="1900-01-01" max="'+cfg.today+'" autocomplete="off"')}
 </div><small>${t('Demo üçün uydurma məlumatlar yaz. Ad, soyad, telefon və doğum tarixi adminlərə görünür.','Use fictional details for this demo. Admins see your name, phone and date of birth.','Для демо укажите вымышленные данные. Имя, фамилия, телефон и дата рождения видны администраторам.')}</small>`
}
function authPage(k){
 if(cfg.readOnly)return layout(L(k),empty(t('Uçuş axtarışı işləyir. Hesab və bron üçün baza qoşulur.','Search is available. Accounts and bookings are awaiting database setup.','Поиск работает. Для входа и бронирования ожидается подключение базы.')),'compact')
 const reg=k==='register',forgot=k==='forgot',reset=k==='reset'
 if(cfg.oauth&&!cfg.me)return layout(L(k),stack(tr(messages.blocked)+button(L('logout'),'logout','secondary')),'compact')
 const google=cfg.google?button(t('Google ilə daxil ol','Continue with Google','Войти через Google'),'google','secondary'):''
 return layout(L(k),`<form id="${k}" class="box stack">${reg?profileFields():''}
 ${route==='admin'&&!cfg.google&&!cfg.smtp?'<small>'+t('İdarəetmə panelinə giriş üçün təsdiqlənmiş hesab lazımdır. Hazırda yeni hesabları təsdiqləmək olmur.','Admin access requires a verified account. New accounts cannot be verified yet.','Для входа в панель нужен подтверждённый аккаунт. Подтверждение новых аккаунтов пока недоступно.')+'</small>':''}
 ${reset?'':field('E-mail','email','email','','maxlength="200" autocomplete="email"')}
 ${forgot?'':field(L('password'),'password','password','','minlength="10" maxlength="128" autocomplete="'+(k==='login'?'current-password':'new-password')+'"')}
 ${reg||reset?'<small>'+t('Ən az 10 simvol','At least 10 characters','Не менее 10 символов')+'</small>':''}
 ${button(forgot?t('Link göndər','Send link','Отправить ссылку'):L(k),'','primary',forgot&&!cfg.smtp?'disabled':'')}
 ${forgot&&!cfg.smtp?'<small>'+tr(messages.smtp)+'</small>':''}
 ${forgot||reset?link('login'):google+line(link(reg?'login':'register'),cfg.smtp?link('forgot'):'')}
 </form>`,'compact')
}
const confirmed=b=>b.cancelled?t('Ləğv edilib','Cancelled','Отменено'):L('success')
function bookingCard(b){return stack(line('<b>'+confirmed(b)+'</b>','<em>'+esc(b.id)+'</em>')+b.flights.map(f=>'<section><small>'+fmt(f.date)+' · '+city(f.from)+' → '+city(f.to)+'</small>'+strip(f)+'<div class="muted">'+f.seats.map((s,i)=>esc(b.passengers[i])+' · '+esc(s)).join('<br>')+'</div></section>').join('')+line('<strong>'+cash(b.total)+'</strong>','<span class="demo">DEMO</span>')+(b.cancelled?'':line(button(L('pdf'),'pdf:'+b.id),b.flights[0].start>Date.now()?button(L('cancel'),'cancel:'+b.id,'danger'):'')))}
async function page(k){
 if(['login','forgot','register','reset'].includes(k))return authPage(k)
 if(k==='results'){if(stage&&!legs[0])stage=0;return resultPage()}
 if(['seats','details','payment'].includes(k)&&!legs.length)return layout(L('flights'),finder())
 if(k==='seats')return seatPage()
 if(k==='details')return layout(t('Sərnişin məlumatları','Passenger details','Пассажиры'),`<div class="split"><form class="box stack" id="details"><p>${t('Demo üçün uydurma ad və soyad yazın.','Use fictional names for this demo.','Для демо используйте вымышленные имена.')}</p>${Array.from({length:q.count},(_,i)=>field((i+1)+'. '+L('name'),'p'+i,'text',people[i]||'','maxlength="80" autocomplete="off"')).join('')}${line(button(L('back'),'lastseat','secondary'),button(L('next')))}</form>${summary()}</div>`,'narrow')
 if(k==='payment'&&!people.length)return page('details')
 if(k==='payment')return layout(t('Test ödənişi','Test payment','Тестовая оплата'),`<div class="split"><form class="stack box" id="payment"><div class="testcard">Luma <span>DEMO</span><p>•••• &nbsp; •••• &nbsp; •••• &nbsp; 4242</p></div><p>${L('demo')}</p><small>${people.map(esc).join(' · ')}</small>${line(button(L('back'),'details','secondary'),button(t('Təsdiqlə','Confirm','Подтвердить')+' · '+cash(total())))}</form>${summary()}</div>`,'narrow')
 if(k==='success'&&lastBooking)return layout(L('success'),bookingCard(lastBooking)+link('bookings'),'compact')
 if(['bookings','profile','admin'].includes(k)&&!cfg.me){afterLogin=k;return authPage('login')}
 if(k==='profile'){
  const finish=t('Qeydiyyatı tamamla','Finish registration','Завершить регистрацию')
  const pending=cfg.me.pending
  return layout(pending?finish:L('profile'),`<form id="profile" class="box stack"><p>${esc(cfg.me.email)}</p>${accountRole()}${profileFields(cfg.me)}${button(pending?finish:L('save'))}${pending?'':link('bookings')}${cfg.me.admin?link('admin'):''}${button(L('logout'),'logout','secondary')}</form>`,'compact')
 }
 if(k==='bookings'){
 historyBookings=(await api('bookings')).bookings
 return layout(L(k),'<div class="stack">'+(historyBookings.map(bookingCard).join('')||empty(t('Hələ bronun yoxdur.','No trips booked yet.','Пока нет бронирований.')))+'</div>','compact')
 }
 if(k==='admin'){
 cfg=await api('init')
 if(!cfg.me?.admin)return layout(L('admin'),stack(t('Bu hesabın idarəetmə icazəsi yoxdur.','This account has no admin access.','У этого аккаунта нет прав администратора.')+(cfg.me?accountRole():link('login'))),'compact')
 adminData=await api('admin');return adminPage()
 }
 return info(k)
}
async function googleAuth(signout=false){
 const res=await fetch('/api/auth/csrf',{cache:'no-store'})
 if(!res.ok)throw Error('server')
 const {csrfToken}=await res.json()
 if(!csrfToken)throw Error('server')
 const step=afterLogin||'profile'
 if(!signout){
  if(!cfg.google)throw Error('server')
  if(legs.length&&['details','payment'].includes(step))sessionStorage.trip=JSON.stringify({legs,chosen,q,people,step,expires:Date.now()+900000})
  else try{sessionStorage.removeItem('trip')}catch{}
 }
 const callbackUrl=location.origin+'/'+(signout?'':'?signin='+encodeURIComponent(step))
 const f=document.createElement('form');f.method='post';f.action='/api/auth/'+(signout?'signout':'signin/google')
 for(const [name,value] of Object.entries({csrfToken,callbackUrl})){const i=document.createElement('input');i.name=name;i.type='hidden';i.value=value;f.append(i)}document.body.append(f);f.submit()
}
async function action(act,x,y,b){
 switch(act){
 case 'out':stage=0;legs=[];render();break
 case 'buy':purchaseDialog(results[+x]);break
 case 'choose':{
 legs[stage]=results[+x];chosen[stage]=[]
 if(!stage&&q.round){stage=1;return render()}
 stage=0;go('seats');break}
 case 'seat':{
 const seats=chosen[stage]
 if(seats.includes(x))seats.splice(seats.indexOf(x),1)
 else if(seats.length<q.count)seats.push(x)
 else if(q.count===1)seats[0]=x
 else return notify(t('Əvvəl seçdiyin yeri sil.','Deselect a seat first.','Сначала снимите выбор.'))
 const top=$('#cabin').scrollTop;$('#body').innerHTML=seatPage();$('#cabin').scrollTop=top;break}
 case 'backseat':if(stage){stage--;render()}else search();break
 case 'lastseat':stage=legs.length-1;go('seats');break
 case 'nextseat':if(stage+1<legs.length){stage++;render()}else if(!cfg.me){afterLogin='details';go('login')}else go('details');break
 case 'details':go('details');break
 case 'verifyEmail':await api('forgot',{email:cfg.me.email});notify(t('E-poçtundakı keçidlə yeni şifrə təyin et.','Follow the email link to set a new password.','Задайте новый пароль по ссылке из письма.'));break
 case 'logout':await api('logout');if(cfg.oauth)return googleAuth(true);cfg.me=null;adminData=null;adminTab='stats';accessFilter='';accessQuery='';historyBookings=[];lastBooking=null;legs=[];afterLogin='';go('home');break
 case 'google':b.disabled=true;try{await googleAuth()}catch(e){b.disabled=false;throw e}return
 case 'pdf':{const {ticket}=await import('./ticket.js');await ticket(route==='success'?lastBooking:historyBookings.find(a=>a.id===x),{city,L,arrival});break}
 case 'cancel':if(confirm(t('Bron ləğv edilsin?','Cancel this booking?','Отменить бронирование?'))){await api('cancel',{id:x});if(lastBooking?.id===x)lastBooking.cancelled=true;render()}break
 default:await adminAction(act,x,y,b)
 }
}
async function submit(k,d,f){
 if(['register','login'].includes(k)){cfg.me=(await api(k,d)).me;const next=afterLogin||'profile';afterLogin='';go(next);return}
 if(k==='contact'){await api(k,d);f.reset();notify(t('Mesajın qeydə alındı.','Message received.','Сообщение получено.'));return}
 if(k==='profile'){
  const pending=cfg.me.pending
  cfg.me=(await api(k,d)).me
  if(pending){const next=afterLogin||'home';afterLogin='';return go(next)}
  await render();notify(t('Yadda saxlanıldı','Saved','Сохранено'));return
 }
 if(k==='forgot'){await api('forgot',d);notify(t('Hesab varsa, e-poçtuna link göndəriləcək.','If the account exists, check your inbox.','Если аккаунт существует, ссылка придёт на почту.'));return}
 if(k==='reset'){await api('reset',{...d,token:location.hash.split('/')[1]});location.replace('/#login');return}
 if(k==='details'){
 people=Object.values(d).map(v=>v.trim())
 if(people.some(p=>!/^([\p{L}.’'-]+\s+)+[\p{L}.’'-]+$/u.test(p)))return notify(t('Ad və soyadı tam yazın.','Enter first and last names.','Укажите имя и фамилию.'))
 go('payment');return}
 if(k==='payment'){
 if(!cfg.me){afterLogin='payment';return go('login')}
 lastBooking=(await api('book',{passengers:people,legs:legs.map((f,i)=>({id:f.id,seats:chosen[i]})),payment:'test',total:total()})).booking
 legs=[];people=[];chosen=[];stage=0;go('success');return
 }
 return adminSubmit(k,d,f)
}
init()

function contactLinks(){
 const svg=body=>`<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
 const phone=svg('<path d="M6.7 3H4.2A1.8 1.8 0 0 0 2.4 5c.9 8.8 7.8 15.7 16.6 16.6a1.8 1.8 0 0 0 2-1.8v-2.5a2 2 0 0 0-1.6-2l-3.3-.8-2.2 2.1a16 16 0 0 1-6.5-6.5l2.1-2.2-.8-3.3A2 2 0 0 0 6.7 3Z"/>')
 const facebook=svg('<path stroke="none" fill="currentColor" d="M23 12a11 11 0 1 0-12.9 10.84v-7.67H7.3V12h2.8V9.59c0-2.77 1.64-4.3 4.16-4.3 1.2 0 2.46.21 2.46.21v2.69h-1.39c-1.37 0-1.8.85-1.8 1.71V12h3.06l-.49 3.17h-2.57v7.72A11 11 0 0 0 23 12Z"/>')
 const instagram=svg('<rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.4"/><circle cx="12" cy="12" r="4.6"/><circle stroke="none" fill="currentColor" cx="17.7" cy="6.4" r="1.23"/>')
 const whatsapp=svg('<path d="M3.7 17.2A9.7 9.7 0 1 1 7 20.5L2 22Z"/><path stroke="none" fill="currentColor" d="M8.4 6.6c.5-.1.8.1 1 .6l1 2.3c.2.6-.4 1.1-1 1.8.9 1.6 2 2.6 3.8 3.4l1.1-1.4c.2-.3.5-.3.9-.1l2.4 1.1c.3.2.2 1.3-.2 2-.6.8-2.1 1.3-3.1 1-2.9-.7-5.7-3-7.1-5.7-1.1-2-.8-3.6.4-4.7.2-.2.5-.3.8-.3Z"/>')
 return `<div class="contact-links">
 <a class="phone-number" href="tel:+994506520241">${phone}<span dir="ltr">+994 50 652 02 41</span></a>
 <div class="social-links">
 <a href="https://www.facebook.com/share/1HrmHoAidW/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">${facebook}</a>
 <a href="https://www.instagram.com/umid.cfrov1?hvrq=YW5mNDd0NG1xcHpx" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">${instagram}</a>
 <button type="button" disabled aria-label="WhatsApp">${whatsapp}</button>
 </div></div>`
}
function info(k){
 const copy={
 about:['Luma ilə uçuş axtarışından e-biletə qədər bütün addımları sınaya bilərsən. Bakıdan başlayıb 36 hava limanı arasından öz marşrutunu seç.|Luma lets you try every step from searching for a flight to downloading a ticket. Start in Baku or choose any of 36 airports.|В Luma можно пройти весь путь от поиска рейса до скачивания билета. Начните с Баку или выберите один из 36 аэропортов.','Cədvəl və qiymətlər sınaq üçün hesablanır. Real səfər planı üçün aviaşirkətin təsdiqlənmiş cədvəlini yoxla.|Fares and schedules are simulated. Check with the airline before planning actual travel.|Расписание и цены смоделированы. Перед настоящей поездкой уточните данные у авиакомпании.'],
 privacy:['Adminlər qeydiyyatdakı ad, soyad, telefon, doğum tarixi və e-poçtu, həmçinin seçilən demo kartın son dörd rəqəmini görə bilirlər. Real kart məlumatları qəbul edilmir.|Admins can view your registration name, phone, date of birth, email and the last four digits of your selected demo card. Real cards are not accepted.|Администраторы видят имя, фамилию, телефон, дату рождения, почту и последние четыре цифры выбранной демо-карты. Настоящие карты не принимаются.','Hesabın rolu, e-poçtun təsdiq vəziyyəti və giriş icazələrindəki dəyişikliklər bazada saxlanılır. Əsas admin bu dəyişikliklərin tarixçəsini görə bilir.|We store account roles, email verification status and access changes. The owner can review access changes.|Мы храним роли, статус подтверждения почты и изменения прав. Владелец видит историю изменений.', 'Hesab üçün ad, e-poçt və şifrə heşi saxlanılır. Google ilə daxil olduqda təsdiqlənmiş e-poçt ünvanından istifadə olunur.|We store your name, email and a password hash for your account. Google sign-in uses your verified email.|Мы храним имя, почту и хеш пароля. При входе через Google используется подтверждённый адрес почты.','Bronlar, sınaq sərnişinlərinin adları və əlaqə mesajları verilənlər bazasında qalır. Hesabın və məlumatların silinməsi üçün əlaqə formasından müraciət et.|Bookings, fictional passenger names and support messages stay in the database. Request deletion through the contact form.|Брони, вымышленные имена пассажиров и обращения сохраняются в базе. Для удаления данных напишите через форму связи.','Giriş sessiyası üçün kukilərdən, dil və mövzu seçimi üçün brauzer yaddaşından istifadə edirik. Kart məlumatı daxil etmə.|Cookies keep you signed in. Your browser remembers your language and theme. Do not enter card details.|Для входа используются файлы cookie, для языка и темы — хранилище браузера. Не указывайте данные карты.'],
 terms:['Bu, tədris məqsədli simulyasiyadır. Heç bir bron nəqliyyat xidməti almaq hüququ vermir.|This is an educational simulation. A booking does not confer a right to transport.|Это учебная симуляция. Бронь не даёт права на перевозку.','Sınaqda uydurma sərnişin adlarından istifadə et. Şəxsi sənəd və kart məlumatı göndərmə. Bronu ilk uçuşdan əvvəl ləğv edə bilərsən.|Use fictional passenger names. Do not submit IDs or payment details. You can cancel before the first departure.|Используйте вымышленные имена пассажиров. Не отправляйте документы и платёжные данные. Отменить бронь можно до первого вылета.']
 }
 if(copy[k]&&Array.isArray(copy[k]))return layout(L(k),stack(copy[k].map(s=>'<p>'+tr(s)+'</p>').join('')+link('contact')),'info')
 if(k==='contact')return layout(L(k),`<form id="contact" class="stack box">${contactLinks()}<p>${t('Mesajın admin panelinə göndəriləcək.','Your message will go to the admin inbox.','Сообщение поступит администратору.')}</p>${field('E-mail','email','email',cfg.me?.email||'')}<label class="field">${t('Mesaj','Message','Сообщение')}<textarea name="message" rows="5" required minlength="2" maxlength="1500"></textarea></label>${button(t('Göndər','Send','Отправить'))}</form>`,'compact')
 if(k==='faq')return layout(L(k),stack([
 ['Bilet realdır?|Is this a real ticket?|Это настоящий билет?',T.demo],
 ['Neçə nəfər üçün bron edə bilərəm?|How many people can I book for?|Сколько пассажиров можно добавить?','Bir brona 1–6 sərnişin əlavə edə bilərsən. Hər uçuş üçün yerləri ayrıca seç.|Add 1–6 passengers per booking. Choose seats separately for each flight.|От 1 до 6 пассажиров. Выберите места отдельно для каждого рейса.'],
 ['Bileti necə endirim?|How do I download a ticket?|Как скачать билет?','Hesabına daxil ol, “Bronlarım” bölməsini aç və “E-bilet (PDF)” düyməsinə bas.|Sign in, open My trips and choose E-ticket (PDF).|Войдите, откройте «Мои бронирования» и нажмите «Билет (PDF)».'],
 ['Bronu necə ləğv edim?|How can I cancel?|Как отменить бронь?','İlk uçuşdan əvvəl “Bronlarım” bölməsində “Ləğv et” düyməsinə bas. Bütün yerlər azad olunacaq.|Select Cancel booking in My trips before the first flight. All seats will be released.|До первого вылета нажмите «Отменить бронь» в «Мои бронирования». Все места освободятся.'],
 ['Uçuş vaxtları hansı saat qurşağındadır?|Which time zone is used?|В каком часовом поясе указано время?','Hər hava limanının yerli vaxtı göstərilir.|Each airport uses its own local time.|Используется местное время каждого аэропорта.']
 ].map(([a,b])=>'<details><summary>'+tr(a)+'</summary><p>'+tr(b)+'</p></details>').join('')+link('contact')),'info')
 return layout('404',stack(t('Səhifə tapılmadı.','Page not found.','Страница не найдена.')+'<a href="/">Luma ↗</a>'),'compact')
}
const tabs={stats:'Statistika|Overview|Обзор',flights:T.flights,airports:'Hava limanları|Airports|Аэропорты',trips:'Bronlar|Bookings|Брони',users:'İstifadəçilər|Users|Пользователи',messages:'Mesajlar|Inbox|Сообщения'}
const row=(left,right)=>'<div class="adminrow"><span>'+left+'</span><div class="tools">'+right+'</div></div>'
let af=[],aq=null
let accessQuery='',accessFilter=''
const roleName=u=>u.owner?t('Əsas admin','Owner','Владелец'):u.admin?t('Admin','Admin','Администратор'):t('İstifadəçi','User','Пользователь')
const verifiedLabel=u=>u.verified?t('E-poçt təsdiqlənib','Email verified','Почта подтверждена'):t('E-poçt təsdiqlənməyib','Email unverified','Почта не подтверждена')
function accountRole(){
 const u=cfg.me
 const action=u.verified?'':cfg.smtp?button(t('E-poçtu təsdiqlə və şifrəni yenilə','Verify email and reset password','Подтвердить почту и сменить пароль'),'verifyEmail','secondary'):cfg.google?button(t('Google ilə təsdiqlə','Verify with Google','Подтвердить через Google'),'google','secondary'):'<small>'+t('E-poçt təsdiqi hələ aktiv deyil.','Email verification is not set up yet.','Подтверждение почты пока недоступно.')+'</small>'
 return '<div class="access-meta"><b>'+roleName(u)+'</b><small>'+verifiedLabel(u)+'</small>'+action+'</div>'
}
const accessLabel=k=>tr({
 admin:'Admin et|Make admin|Назначить администратором',user:'Adminliyi götür|Remove admin access|Снять права администратора',
 block:'Blokla|Block|Заблокировать',unblock:'Blokdan çıxar|Unblock|Разблокировать'
}[k])
const accessHistory=k=>tr({
 admin:'Admin təyin edildi|Admin access granted|Назначен администратор',user:'Adminlik götürüldü|Admin access removed|Сняты права администратора',
 block:'Hesab bloklandı|Account blocked|Аккаунт заблокирован',unblock:'Hesab açıldı|Account unblocked|Аккаунт разблокирован'
}[k])
function accessTime(n){
 const date=new Date(n)
 if(lang!=='az')return date.toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'})
 return date.getDate()+' '+('yanvar fevral mart aprel may iyun iyul avqust sentyabr oktyabr noyabr dekabr'.split(' ')[date.getMonth()])+' '+date.getFullYear()+' · '+num(date.getHours())+':'+num(date.getMinutes())
}
function accessPanel(){
 const {users,changes,owner}=adminData
 const help=owner?t('Yalnız e-poçtunu təsdiqləmiş aktiv istifadəçini admin edə bilərsən. Admini bloklamaq üçün əvvəlcə adminliyi götür.','Only active users with verified email can become admins. Remove admin access before blocking an admin.','Назначить можно активного пользователя с подтверждённой почтой. Перед блокировкой администратора снимите его права.'):t('Yalnız əsas admin rolları dəyişə bilər.','Only the owner can change roles.','Только владелец меняет роли.')
 const filters=[['',t('Bütün hesablar','All accounts','Все аккаунты')],['admin',t('Adminlər','Admins','Администраторы')],['user',tr(tabs.users)],['blocked',t('Bloklananlar','Blocked','Заблокированные')]]
 const search=t('Ad, e-poçt və ya telefon','Name, email or phone','Имя, почта или телефон')
 const controls='<div class="access-controls"><label class="field">'+search+'<input id="accessSearch" type="search" autocomplete="off" value="'+esc(accessQuery)+'"></label><label class="field">'+t('Filtr','Filter','Фильтр')+'<select id="accessFilter">'+filters.map(([k,v])=>opt(k,v+' ('+users.filter(u=>matchRole(u,k)).length+')',accessFilter===k)).join('')+'</select></label></div>'
 const history=!owner||!changes.length?'':'<details class="box access-history"><summary>'+t('Son dəyişikliklər','Recent changes','Последние изменения')+'</summary>'+changes.map(c=>row('<b>'+accessHistory(c.change)+'</b> · '+esc(c.email)+'<br><small>'+t('Dəyişən','Changed by','Изменил')+' · '+esc(c.actor)+'</small>','<small>'+accessTime(c.at)+'</small>')).join('')+'</details>'
 return stack(controls+'<small>'+help+'</small><div id="accessRows" aria-live="polite">'+accessRows()+'</div>')+history
}
function matchRole(u,k){return k==='admin'?u.admin:k==='user'?!u.admin&&!u.blocked:k==='blocked'?u.blocked:true}
function adminProfile(u){
 const dob=u.birthDate?u.birthDate.split('-').reverse().join('.'):'—'
 const card=u.demoChoice?'•••• '+samples[u.demoChoice].last:'—'
 const rows=[[phoneTitle(),u.phone||'—'],[dobTitle(),dob],[t('Demo kart','Demo card','Демо-карта'),card]]
 return `<dl class="admin-profile">${rows.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+esc(v)+'</dd></div>').join('')}</dl>`+(u.pending?'<small>'+t('Qeydiyyat tamamlanmayıb','Registration incomplete','Регистрация не завершена')+'</small>':'')
}
function accessRows(){
 const {users,owner}=adminData
 const normalize=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i')
 return users.map((u,i)=>{
 if(!matchRole(u,accessFilter)||!normalize(u.name+' '+u.email+' '+u.phone).includes(normalize(accessQuery.trim())))return ''
 const role=u.blocked?t('Bloklanıb','Blocked','Заблокирован'):roleName(u)
 const meta='<div class="access-meta"><div><b>'+esc(u.name)+'</b> <span class="role-tag '+(u.blocked?'blocked':u.admin?'elevated':'')+'">'+role+'</span></div><span>'+esc(u.email)+'</span><small>'+verifiedLabel(u)+(u.created?' · '+t('Qeydiyyat','Joined','Регистрация')+' '+accessTime(u.created):'')+'</small></div>'
 let controls=''
 if(!u.protected){
 if(owner&&!u.blocked)controls+=button(accessLabel(u.admin?'user':'admin'),'role:'+i,'secondary',u.verified&&!u.pending?'':'disabled')
 if(!u.admin)controls+=button(accessLabel(u.blocked?'unblock':'block'),'block:'+i,u.blocked?'secondary':'danger')
 }
 return '<div class="adminrow"><div class="account-overview">'+meta+adminProfile(u)+'</div><div class="tools">'+controls+'</div></div>'
 }).join('')||'<p>'+t('Uyğun hesab tapılmadı.','No matching accounts.','Нет подходящих аккаунтов.')+'</p>'
}
document.addEventListener('input',e=>{
 if(!['accessSearch','accessFilter'].includes(e.target.id))return
 accessQuery=$('#accessSearch').value
 accessFilter=$('#accessFilter').value
 $('#accessRows').innerHTML=accessRows()
})
function accessDialog(act,u){
 const role=act==='role',k=role?(u.admin?'user':'admin'):(u.blocked?'unblock':'block')
 const label=accessLabel(k)
 const message=tr({
 admin:'Bu şəxs uçuşları, hava limanlarını, bronları və adi hesabları idarə edə, mesajları oxuya biləcək. Rolları dəyişə bilməyəcək.|This person can manage flights, airports, bookings and regular accounts, and read messages. They cannot change roles.|Сможет управлять рейсами, аэропортами, бронированиями и обычными аккаунтами, читать сообщения. Менять роли не сможет.',
 user:'Hesab və bronlar qalacaq. İdarəetmə panelinə giriş bağlanacaq.|The account and bookings will stay. Access to the admin panel will end.|Аккаунт и брони сохранятся. Доступ к панели будет закрыт.',
 block:'Hesabdan çıxış ediləcək. Bronlar saxlanacaq.|The user will be signed out. Bookings will be kept.|Сеанс будет завершён. Брони сохранятся.',
 unblock:'İstifadəçi yenidən daxil ola biləcək.|The user will be able to sign in again.|Пользователь снова сможет войти.'
 }[k])
 const box=$('#dialog')
 box.innerHTML='<form id="accessChange" class="stack"><h3 id="accessTitle">'+label+'</h3><strong dir="auto">'+esc(u.email)+'</strong><p>'+message+'</p><p role="alert"></p><div class="tools">'+button(t('Geri','Back','Назад'),'close','secondary')+button(label)+'</div></form>'
 $('#accessChange').dataset.pending=JSON.stringify(role?{action:'adminRole',email:u.email,role:k}:{action:'adminUser',email:u.email,blocked:!u.blocked})
 box.setAttribute('aria-labelledby','accessTitle');box.showModal()
 box.addEventListener('close',()=>box.removeAttribute('aria-labelledby'),{once:true})
}
const airportOpts=()=>cfg.airports.map(a=>[a.code,a.code+' · '+city(a.code)])
function adminPage(){
 const {users,bookings,airports,messages}=adminData,active=bookings.filter(b=>!b.cancelled)
 const nav='<div class="tabbar">'+Object.entries(tabs).map(([k,s])=>button(tr(s),'tab:'+k,adminTab===k?'primary':'secondary')).join('')+'</div>'
 let body=''
 const none=t('Siyahı boşdur.','Nothing here yet.','Список пуст.')
 if(adminTab==='stats')body='<div class="stats">'+[[tr(tabs.users),users.length],[tr(tabs.airports),airports.filter(a=>!a.hidden).length],[tr(tabs.trips),active.length+' / '+bookings.length],[t('Test dövriyyəsi','Test volume','Тестовый оборот'),cash(active.reduce((s,b)=>s+b.total,0))],[tr(tabs.messages),messages.filter(m=>!m.read).length]].map(([k,v])=>stack('<small>'+k+'</small><b>'+v+'</b>')).join('')+'</div>'
 if(adminTab==='users')body=accessPanel()
 if(adminTab==='messages')body=stack(messages.slice().reverse().map(m=>row(esc(m.email)+'<p>'+esc(m.message)+'</p>',m.read?icon('tick'):button(t('Oxundu','Mark read','Прочитано'),'read:'+m.id,'secondary'))).join('')||none)
 if(adminTab==='trips')body=stack(bookings.slice().reverse().map(b=>row('<em>'+esc(b.id)+'</em> · '+esc(b.email)+'<p>'+b.flights.map(f=>esc(f.number)+' · '+esc(f.date)+' · '+f.from+' → '+f.to).join('<br>')+' · '+cash(b.total)+'</p>',b.cancelled||b.flights[0].start<=Date.now()?confirmed(b):button(L('cancel'),'cancel:'+b.id,'secondary'))).join('')||none)
 if(adminTab==='airports')body=stack(button('+ '+tr(tabs.airports),'airportEdit:new','secondary')+airports.map((a,i)=>row(a.code+' · '+esc(a.name)+(a.hidden?' (–)':''),button(L('change'),'airportEdit:'+i,'secondary'))).join(''))
 if(adminTab==='flights'){
 aq??={from:q.from,to:q.to,date:q.date}
 body=stack(`<form id="adminSearch" class="adminform">${select('from',airportOpts(),aq.from)}${select('to',airportOpts(),aq.to)}${field(L('date'),'date','date',aq.date,'min="'+cfg.today+'" max="'+cfg.last+'"')}${button(L('search'))}</form><div id="flightList" class="stack"></div>`)
 }
 return layout(L('admin'),'<div class="stack">'+nav+body+'</div>')
}
function editBox(id,inputs){
 const el=$('#dialog')
 el.innerHTML='<form class="stack" id="'+id+'">'+line('<h3>'+L('change')+'</h3>',button(icon('close'),'close','plain'))+inputs+button(L('save'))+'<p role="alert"></p></form>';el.showModal()
}
async function adminAction(act,x){
 const d=adminData
 if(act==='tab'){adminTab=x;return render()}
 if(act==='read')await api('adminRead',{id:x})
 if(act==='block'||act==='role')return accessDialog(act,d.users[x])
 if(act==='airportEdit'){
 const a=d.airports[x]||{}
 return editBox('adminAirport',field('IATA','code','text',a.code,'pattern="[A-Z]{3}" '+(a.code?'readonly':''))+['name','en','ru','zone','lat','lon'].map((n,i)=>field(['AZ','EN','RU','IANA','Latitude','Longitude'][i],n,i>3?'number':'text',a[n],i>3?'step="any"':'maxlength="60"')).join('')+'<label><input name="hidden" type="checkbox" '+(a.hidden?'checked':'')+'> '+t('Gizlət','Hide','Скрыть')+'</label>')
 }
 if(act==='flightEdit'){
 const f=af[x]||{}
 return editBox('adminFlight','<input type="hidden" name="id" value="'+esc(f.id)+'">'+aq.from+' → '+aq.to+' · '+aq.date+field(t('Reys','Flight','Рейс'),'number','text',f.number,'pattern="[A-Z0-9]{2}[0-9]{1,4}"')+field(L('date'),'time','time',f.time)+field(t('Müddət (dəq)','Duration (min)','Длительность (мин)'),'minutes','number',f.minutes,'min="15" max="1440"')+field('AZN','price','number',f.price,'min="1" max="9999"')+'<label><input name="cancelled" type="checkbox" '+(f.cancelled?'checked':'')+'> '+t('Uçuşu və bağlı bronları ləğv et','Cancel flight and bookings','Отменить рейс и брони')+'</label>')
 }
 return render()
}
async function adminSubmit(k,d,f){
 try{
 if(k==='accessChange'){
 const box=$('#dialog')
 const payload=JSON.parse(f.dataset.pending)
 await api(payload.action,payload)
 box.close();await render();notify(t('Dəyişiklik saxlanıldı.','Change saved.','Изменение сохранено.'));return
 }
 if(k==='adminAirport'){
 await api(k,{...d,lat:+d.lat,lon:+d.lon,hidden:!!d.hidden});cfg=await api('init');$('#dialog').close();return render()
 }
 if(k==='adminFlight'){
 if(d.cancelled&&!confirm(t('Uçuş və bronlar ləğv edilsin?','Cancel flight and bookings?','Отменить рейс и брони?')))return
 await api(k,{...aq,...d,price:+d.price,minutes:+d.minutes,cancelled:!!d.cancelled});$('#dialog').close()
 }
 if(k==='adminSearch')aq=d
 af=(await api('adminSearch',{...aq,count:1})).flights
 $('#flightList').innerHTML=button('+ '+L('flights'),'flightEdit:new','secondary')+af.map((f,i)=>row(esc(f.number)+' · '+f.time+' · '+cash(f.price)+(f.cancelled?' (–)':''),button(L('change'),'flightEdit:'+i,'secondary'))).join('')
 }catch(e){if($('dialog[open] [role=alert]'))$('dialog [role=alert]').textContent=tr(messages[e.message]||messages.invalid);else throw e}
}
