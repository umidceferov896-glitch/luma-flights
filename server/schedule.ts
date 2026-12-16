export type Airport={code:string,name:string,en:string,ru:string,zone:string,lat:number,lon:number,hidden?:boolean}
export type Flight={id:string,from:string,to:string,date:string,time:string,minutes:number,price:number,number:string,cancelled?:boolean}
export const airports:Airport[]=`GYD Bakı Baku Баку Asia/Baku 40.47 50.05
IST İstanbul Istanbul Стамбул Europe/Istanbul 41.27 28.75
CDG Paris Paris Париж Europe/Paris 49.01 2.55
DXB Dubay Dubai Дубай Asia/Dubai 25.25 55.36
FCO Roma Rome Рим Europe/Rome 41.8 12.25
TBS Tbilisi Tbilisi Тбилиси Asia/Tbilisi 41.67 44.95
ESB Ankara Ankara Анкара Europe/Istanbul 40.13 33
AYT Antalya Antalya Анталья Europe/Istanbul 36.9 30.8
ADB İzmir Izmir Измир Europe/Istanbul 38.29 27.16
LHR London London Лондон Europe/London 51.47 -0.45
FRA Frankfurt Frankfurt Франкфурт Europe/Berlin 50.04 8.56
BER Berlin Berlin Берлин Europe/Berlin 52.37 13.5
AMS Amsterdam Amsterdam Амстердам Europe/Amsterdam 52.31 4.76
VIE Vyana Vienna Вена Europe/Vienna 48.11 16.57
PRG Praqa Prague Прага Europe/Prague 50.1 14.26
BUD Budapeşt Budapest Будапешт Europe/Budapest 47.44 19.26
MAD Madrid Madrid Мадрид Europe/Madrid 40.47 -3.56
BCN Barselona Barcelona Барселона Europe/Madrid 41.3 2.08
MXP Milan Milan Милан Europe/Rome 45.63 8.73
WAW Varşava Warsaw Варшава Europe/Warsaw 52.17 20.97
DOH Doha Doha Доха Asia/Qatar 25.27 51.61
RUH Ər-Riyad Riyadh Эр-Рияд Asia/Riyadh 24.96 46.7
JED Ciddə Jeddah Джидда Asia/Riyadh 21.68 39.16
AUH Əbu-Dabi Abu-Dhabi Абу-Даби Asia/Dubai 24.43 54.65
TAS Daşkənd Tashkent Ташкент Asia/Tashkent 41.26 69.28
ALA Almatı Almaty Алматы Asia/Almaty 43.35 77.04
NQZ Astana Astana Астана Asia/Almaty 51.02 71.46
DEL Dehli Delhi Дели Asia/Kolkata 28.56 77.1
BOM Mumbay Mumbai Мумбаи Asia/Kolkata 19.09 72.86
KHI Kəraçi Karachi Карачи Asia/Karachi 24.9 67.16
SVO Moskva Moscow Москва Europe/Moscow 55.97 37.41
LED Sankt-Peterburq St-Petersburg Санкт-Петербург Europe/Moscow 59.8 30.26
ATH Afina Athens Афины Europe/Athens 37.94 23.94
ZRH Sürix Zurich Цюрих Europe/Zurich 47.46 8.55
GNJ Gəncə Ganja Гянджа Asia/Baku 40.74 46.32
NAJ Naxçıvan Nakhchivan Нахичевань Asia/Baku 39.19 45.46`.split('\n').map(s=>{let [code,name,en,ru,zone,lat,lon]=s.trim().split(' ');return {code,name,en,ru,zone,lat:+lat,lon:+lon}})
export const day=(offset=0)=>new Date(Date.now()+14400000+offset*86400000).toISOString().slice(0,10)
export const inRange=(s:string)=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>=day()&&s<=day(89)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export function depart(f:Flight,zone:string){
 let utc=Date.parse(f.date+'T'+f.time+'Z')
 let date=new Date(utc).toLocaleString('sv-SE',{timeZone:zone}).replace(' ','T')
 return 2*utc-Date.parse(date+'Z')
}
const rad=Math.PI/180
export function generate(a:Airport,b:Airport,date:string):Flight[]{
 const d=12742*Math.asin(Math.min(1,Math.sqrt(Math.sin((a.lat-b.lat)*rad/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((a.lon-b.lon)*rad/2)**2)))
 const n=[...a.code+b.code].reduce((n,c)=>n*31+c.charCodeAt(0),0)%2900
 const base=Math.round(49+d*0.069)
 const min=5*Math.round((38+d/12.7)/5)
 return ['07:15','13:40','20:10'].map((time,i)=>({id:[a.code,b.code,date,i].join('_'),from:a.code,to:b.code,date,number:'LU'+(100+n*3+i),time,minutes:min+(i===1?0:10),price:base+((Date.parse(date)/86400000+n)%7)*5+[0,42,17][i]}))
}
