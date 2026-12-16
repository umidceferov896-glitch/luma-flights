import {spawnSync} from 'node:child_process'
function run(name,args){
 const result=spawnSync(name,args,{stdio:'inherit',shell:process.platform==='win32'})
 if(result.status!==0)process.exit(result.status||1)
}
run('prisma',['generate'])
if(process.env.VERCEL_ENV==='production'&&process.env.DATABASE_URL&&process.env.DIRECT_URL)run('prisma',['migrate','deploy'])
run('next',['build'])
