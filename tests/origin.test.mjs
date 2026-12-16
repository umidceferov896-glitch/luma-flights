import {test} from 'node:test'
import assert from 'node:assert/strict'
import {siteOrigin} from '../server/origin.ts'

const primary='https://luma-flights.vercel.app'
const deployment='luma-flights-build-example.vercel.app'
const env={NEXTAUTH_URL:primary+'/',VERCEL_URL:deployment}
const resolve=(origin,host,config=env)=>siteOrigin(new Headers({host,...(origin?{origin}:{})}),config)
test('public and deployment URLs both use the production base for mail',()=>{
 assert.equal(resolve(primary,'luma-flights.vercel.app'),primary)
 assert.equal(resolve('https://'+deployment,deployment),primary)
 assert.equal(resolve('https://'+deployment,deployment,{VERCEL_URL:deployment,VERCEL_PROJECT_PRODUCTION_URL:'luma-flights.vercel.app'}),primary)
 assert.equal(resolve('http://localhost:3000','localhost:3000',{NEXTAUTH_URL:'http://localhost:3000'}),'http://localhost:3000')
})
test('no other host or origin is trusted by the preview exception',()=>{
 for(const origin of [null,'null','https://elsewhere.vercel.app','http://'+deployment,'https://'+deployment+'.invalid']){
  assert.equal(resolve(origin,deployment),null)
 }
 assert.equal(resolve('https://'+deployment,'luma-flights.vercel.app'),null)
 assert.equal(resolve('https://elsewhere.vercel.app','elsewhere.vercel.app'),null)
 assert.equal(resolve(primary,'luma-flights.vercel.app',{}),null)
})
import {landing} from '../public/landing.js'
import {airports,day} from '../server/schedule.ts'
test('initial public markup includes the real search panel before the session loads',()=>{
 const view=landing({airports,today:day(),last:day(89),me:null},{from:'GYD',to:'IST',date:day(7),return:day(14),round:true,count:1})
 assert.match(view.home(),/class="hero"/)
 assert.match(view.home(),/id="finder"/)
 assert.match(view.home(),/GYD/)
 assert.match(view.home(),/IST/)
 assert.doesNotMatch(view.header(),/#admin/)
})
