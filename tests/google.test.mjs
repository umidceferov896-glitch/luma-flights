import {test} from 'node:test'
import assert from 'node:assert/strict'
import {googleConfig,verifiedGoogle} from '../server/google.ts'
import {GET} from '../app/login-return/route.ts'

test('Google stays unavailable without provider credentials',()=>{
 assert.equal(googleConfig({}),null)
 assert.equal(googleConfig({NEXTAUTH_URL:'https://example.invalid'}),null)
})
test('Only verified Google profiles with a subject and email are accepted',()=>{
 const p={email:'traveller@example.invalid',sub:'traveller',email_verified:true}
 assert.equal(verifiedGoogle('google',p),true)
 assert.equal(verifiedGoogle('credentials',p),false)
 for(const invalid of [null,{}, {...p,sub:''},{...p,email_verified:false},{...p,email_verified:'true'},{...p,email:''}]){
  assert.equal(verifiedGoogle('google',invalid),false)
 }
})
test('Failed sign-ins always return to Luma login',()=>{
 const response=GET()
 assert.equal(response.status,303)
 assert.equal(response.headers.get('location'),'/?signin=failed#login')
})
