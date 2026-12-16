import {PrismaClient} from '@prisma/client'
import type {Store} from './core.ts'
const g=globalThis as unknown as {prisma?:PrismaClient}
const prisma=g.prisma??new PrismaClient()
if(process.env.NODE_ENV!=='production')g.prisma=prisma
export async function transaction<T>(run:(store:Store)=>Promise<T>):Promise<T>{
 for(let attempt=0;;attempt++){
 try{return await prisma.$transaction(async tx=>{
 const r=tx.recordItem
 return run({
 async get(bucket,key){return (await r.findUnique({where:{bucket_key:{bucket,key}}}))?.value??null},
 async all(bucket){return (await r.findMany({where:{bucket}})).map(i=>i.value)},
 async put(bucket,key,value){await r.upsert({where:{bucket_key:{bucket,key}},create:{bucket,key,value},update:{value}})},
 async del(bucket,key){await r.deleteMany({where:{bucket,key}})}
 })
 },{isolationLevel:'Serializable',timeout:15000})}
 catch(e:any){if(attempt>=3||!['P2034','P2002'].includes(e.code))throw e}
 }
}
