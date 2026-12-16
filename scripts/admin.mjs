import './init.mjs'
import {DatabaseSync} from 'node:sqlite'
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase()
if(!email)throw Error('Əvvəlcə .env faylında ADMIN_EMAIL yazın.')
const db=new DatabaseSync('.data/demo.sqlite')
const user=JSON.parse(db.prepare("SELECT value FROM items WHERE bucket='user' AND key=?").get(email)?.value||'null')
if(!user)throw Error('Əvvəlcə lokal demoda həmin e-poçtla qeydiyyatdan keçin.')
db.prepare("UPDATE items SET value=? WHERE bucket='user' AND key=?").run(JSON.stringify({...user,verified:true}),email)
db.close()
console.log('Yalnız bu kompüterdə admin təsdiqləndi. Səhifəni yeniləyin.')
