import './init.mjs'
import {spawnSync} from 'node:child_process'
const run=(name,args)=>{const result=spawnSync(name,args,{stdio:'inherit',shell:process.platform==='win32'});if(result.error||result.status!==0)process.exit(result.status||1)}
const npm=process.platform==='win32'?'npm.cmd':'npm'
if(!process.env.DATABASE_URL?.includes('@127.0.0.1:5433/')||!process.env.DIRECT_URL?.includes('@127.0.0.1:5433/'))throw Error('Yalnız lokal baza üçün nəzərdə tutulub.')
run('docker',['compose','up','-d','--wait'])
run(npm,['install','--no-fund'])
run(npm,['run','db:deploy'])
run(npm,['run','dev'])
