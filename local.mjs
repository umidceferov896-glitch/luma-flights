import './scripts/init.mjs'
import http from 'node:http'
import {spawn} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {DatabaseSync} from 'node:sqlite'
fs.mkdirSync('.data',{recursive:true})
const sql=new DatabaseSync(process.env.LUMA_TEST==='1'?'.data/test.sqlite':'.data/demo.sqlite')
sql.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS items (bucket TEXT,key TEXT,value TEXT,PRIMARY KEY(bucket,key))')
const store={
 get:async(b,k)=>JSON.parse(sql.prepare('SELECT value FROM items WHERE bucket=? AND key=?').get(b,k)?.value||'null'),
 put:async(b,k,v)=>sql.prepare('INSERT OR REPLACE INTO items VALUES(?,?,?)').run(b,k,JSON.stringify(v)),
 all:async b=>sql.prepare('SELECT value FROM items WHERE bucket=?').all(b).map(r=>JSON.parse(r.value)),
 del:async(b,k)=>sql.prepare('DELETE FROM items WHERE bucket=? AND key=?').run(b,k)
}
let queue=Promise.resolve()
const port=Number(process.env.DEMO_PORT||3287)
const html='<!doctype html><html lang="az"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Luma • Uçuşlar</title><link rel="icon" href="/wing.svg"><link rel="stylesheet" href="/style.css"></head><body><div id="app">Luma</div><script type="module" src="/main.js"></script></body></html>'
const send=(res,status,data,type='application/json')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(data)}
function launch(){
 if(process.argv.includes('--open')&&process.platform==='win32')spawn('explorer.exe',['http://127.0.0.1:'+port+'/'],{windowsHide:true,stdio:'ignore'}).unref()
}
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost')
 res.setHeader('X-Frame-Options','DENY')
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return send(res,403,'{}')
 if(url.pathname==='/api/service'){
 if(req.method!=='POST'||req.headers.origin!=='http://'+req.headers.host||!req.headers['content-type']?.startsWith('application/json'))return send(res,403,'{}')
 let raw='';for await(const chunk of req){raw+=chunk.toString('binary');if(raw.length>24000)return send(res,413,'{}')}
 const data=JSON.parse(Buffer.from(raw,'binary').toString())
 const {service}=await import('./server/core.ts')
 const task=queue.then(async()=>{sql.exec('BEGIN IMMEDIATE');try{
 const result=await service(store,data,req.headers.cookie||'','local',null,null)
 sql.exec('COMMIT');return result
 }catch(e){sql.exec('ROLLBACK');throw e}})
 queue=task.catch(()=>{})
 const result=await task
 if(result.cookie)res.setHeader('Set-Cookie',result.cookie)
 return send(res,result.status,JSON.stringify(result.body))
 }
 if(url.pathname==='/')return send(res,200,html,'text/html; charset=utf-8')
 if(/^\/(media\/)?[a-zA-Z0-9_-]+\.(js|css|svg|webp|woff2|ttf|webm|mp4)$/.test(url.pathname)&&fs.existsSync('public'+url.pathname)){
 const types={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.mp4':'video/mp4','.webm':'video/webm','.ttf':'font/ttf'}
 return send(res,200,fs.readFileSync('public'+url.pathname),types[path.extname(url.pathname)])
 }
 send(res,404,html,'text/html; charset=utf-8')
 }catch(e){console.error(e.message);send(res,500,'{"error":"server"}')}
})
server.on('error',error=>{
 if(error.code==='EADDRINUSE'&&process.argv.includes('--open')){
 fetch('http://127.0.0.1:'+port+'/').then(r=>r.text()).then(s=>{if(s.includes('<title>Luma • Uçuşlar</title>'))launch();else console.error('Port in use')}).catch(()=>console.error('Port in use'))
 }else throw error
})
server.listen(port,'127.0.0.1',()=>{console.log('Luma http://127.0.0.1:'+port);launch()})


