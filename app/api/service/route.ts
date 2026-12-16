import {getServerSession} from 'next-auth'
import {authOptions} from '../../../server/auth'
import {transaction} from '../../../server/db'
import {service} from '../../../server/core'
import {siteOrigin} from '../../../server/origin'
import nodemailer from 'nodemailer'
export const runtime='nodejs'
export async function POST(req:Request){
 const origin=siteOrigin(req.headers,{NEXTAUTH_URL:process.env.NEXTAUTH_URL,VERCEL_URL:process.env.VERCEL_URL,VERCEL_PROJECT_PRODUCTION_URL:process.env.VERCEL_PROJECT_PRODUCTION_URL})
 if(!origin||req.headers.get('content-type')?.split(';')[0].trim().toLowerCase()!=='application/json')return Response.json({error:'denied'},{status:403})
 const raw=await req.text()
 if(raw.length>24000)return Response.json({error:'invalid'},{status:413})
 try{
 let data
 try{data=JSON.parse(raw)}catch{return Response.json({error:'invalid'},{status:400})}
 if(!process.env.DATABASE_URL){
   if(!['init','search'].includes(data?.action))return Response.json({error:'setup'},{status:503})
   const readOnly={get:async()=>null,all:async()=>[],put:async()=>{throw Error('read only')},del:async()=>{throw Error('read only')}}
   const result=await service(readOnly,data,'','anonymous',null,null)
   return Response.json({...result.body,readOnly:true},{status:result.status,headers:{'Cache-Control':'no-store'}})
 }
 const account=authOptions.providers.length&&process.env.NEXTAUTH_SECRET?await getServerSession(authOptions):null
 const google=account?.user?.email?.toLowerCase()||null
 const ip=process.env.VERCEL?req.headers.get('x-vercel-forwarded-for')?.split(',')[0]||'shared':'local'
 const {SMTP_USER,SMTP_PASS}=process.env
 const result=await transaction(db=>service(db,data,req.headers.get('cookie')||'',ip,google,!!(SMTP_USER&&SMTP_PASS)))
 if(data.action==='init'&&result.status===200)result.body.google=authOptions.providers.length>0&&origin===req.headers.get('origin')
 if(result.mail){
 const smtp=nodemailer.createTransport({service:'gmail',auth:{user:SMTP_USER,pass:SMTP_PASS}})
 await smtp.sendMail({from:SMTP_USER,to:result.mail.email,subject:'Luma • Şifrəni yenilə / Reset password / Смена пароля',text:origin+'/#reset/'+result.mail.token+'\n20 dəq / 20 min / 20 мин'})
 }
 const response=Response.json(result.body,{status:result.status})
 response.headers.set('Cache-Control','no-store')
 if(result.cookie)response.headers.set('Set-Cookie',result.cookie)
 return response
 }catch{return Response.json({error:'server'},{status:500})}
}
