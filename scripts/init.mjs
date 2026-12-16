import fs from 'node:fs'
import {randomBytes} from 'node:crypto'
if(!fs.existsSync('.env'))fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('NEXTAUTH_SECRET=','NEXTAUTH_SECRET='+randomBytes(48).toString('hex')),{mode:0o600,flag:'wx'})
const vars=fs.readFileSync('.env','utf8')
if(!process.env.VERCEL&&/^DATABASE_URL=\s*$/m.test(vars)&&/^DIRECT_URL=\s*$/m.test(vars)){
 const pwd=vars.match(/^POSTGRES_PASSWORD=(.+)$/m)?.[1]?.trim()||randomBytes(32).toString('hex')
 const url='postgresql://postgres:'+encodeURIComponent(pwd)+'@127.0.0.1:5433/luma?schema=public'
 const next=vars.replace(/^POSTGRES_PASSWORD=.*\r?\n/m,'')
 fs.writeFileSync('.env','POSTGRES_PASSWORD='+pwd+'\n'+next.replace(/^DATABASE_URL=\r?$/m,'DATABASE_URL='+url).replace(/^DIRECT_URL=\r?$/m,'DIRECT_URL='+url),{mode:0o600})
}
process.loadEnvFile('.env')

