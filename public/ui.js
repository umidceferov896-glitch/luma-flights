const paths={
 plane:'M21 3c-1-1-2-1-4 1l-5 5-8-1-2 2 7 3-4 5-3 .1L1 19l4 1 1 3 1-1 .1-3 5-4 3 7 2-2-1-8 5-5q2-3 0-4Z',
 up:'M2 21h20M3 13l3 3 14-5q3-1 2-3-.5-1-3-.3l-4 1-7-5-2 .6 4 6-4 1-3-1z',
 down:'M2 21h20M2 10l1 5 16 3q3 .5 3-2 0-1-2-1.5l-4-1-4-8-2-.5.5 7-4-1-2-3z',
 swap:'M3 8h17l-4-4M21 16H4l4 4',
 calendar:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M7 3v4m10-4v4M3 10h18',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c6 6 6 14 0 20-6-6-6-14 0-20Z',
 moon:'M21 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 expand:'M6 9l6 6 6-6',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6',
 close:'M5 5l14 14M5 19 19 5',menu:'M3 7h18M3 17h18',tick:'M4 12l5 5L20 6',heart:'M12 21S2 15 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5C22 15 12 21 12 21Z',diagonal:'M5 19 19 5M6 5h13v13',ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 6v3m0 2v2m0 2v3'}
export const icon=(k,n=20)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
export const logo=`<a class="logo" href="#home" aria-label="Luma"><svg viewBox="0 0 44 36" width="41" height="35" fill="currentColor"><path d="M1 23 42 2 17 25 8 26Z"/><path d="m19 27 23-25-13 31z" opacity=".82"/><path d="m16 28-4 7 12-6z" fill="#ff825c"/></svg>Luma</a>`
export const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const $=s=>document.querySelector(s)
export let lang=typeof window==='undefined'?'az':localStorage.language||'az'
export const t=(az,en,ru)=>[az,en,ru][['az','en','ru'].indexOf(lang)]||az
export const locale=()=>t('az-AZ','en-GB','ru-RU')
export const fmt=s=>lang==='az'?Number(s.slice(8))+' '+('yan fev mar apr may iyn iyl avq sen okt noy dek'.split(' ')[+s.slice(5,7)-1]):new Date(s+'T12:00:00Z').toLocaleDateString(locale(),{day:'numeric',month:'short',timeZone:'UTC'})
export function setLang(l){lang=localStorage.language=l;document.documentElement.lang=l}
export const num=v=>String(v).padStart(2,'0')
export function datePlus(s,n){return new Date(Date.parse(s)+86400000*n).toISOString().slice(0,10)}
export async function api(action,data={}){
 const r=await fetch('/api/service',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,action})})
 const v=await r.json()
 if(!r.ok)throw Error(v.error||'server')
 return v
}
