import {spawn} from 'node:child_process';
import {createServer,request} from 'node:http';
import {createReadStream} from 'node:fs';
import {realpath,stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {pipeline} from 'node:stream';

const root=await realpath('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.avif':'image/avif','.ico':'image/x-icon','.woff2':'font/woff2','.wasm':'application/wasm'};
const child=spawn(process.execPath,['server.js'],{cwd:'api',env:{...process.env,PORT:'3000',HOST:'127.0.0.1'},stdio:'inherit'});
let closing=false;
child.once('error',()=>process.exit(1));
child.once('exit',()=>process.exit(closing?0:1));
function end(){
 closing=true;
 service.close();
 child.kill('SIGTERM');
 setTimeout(()=>child.kill('SIGKILL'),5000).unref();
}
process.once('SIGTERM',end);
process.once('SIGINT',end);
process.on('exit',()=>child.kill());
function headers(input){
 const blocked=new Set(['connection','keep-alive','proxy-authenticate','proxy-authorization','te','trailer','transfer-encoding','upgrade','forwarded','x-real-ip',...(input.connection||'').toLowerCase().split(',').map(k=>k.trim())]);
 return Object.fromEntries(Object.entries(input).filter(([k])=>!blocked.has(k)&&!k.startsWith('x-forwarded-')));
}
function api(req,res){
 const upstream=request({hostname:'127.0.0.1',port:3000,path:req.url,method:req.method,headers:headers(req.headers),timeout:30000},reply=>{
   res.writeHead(reply.statusCode,headers(reply.headers));
   pipeline(reply,res,()=>{});
 });
 upstream.on('timeout',()=>upstream.destroy());
 upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502).end();else res.destroy()});
 req.on('error',()=>upstream.destroy());
 res.on('close',()=>upstream.destroy());
 req.pipe(upstream);
}
const service=createServer(async(req,res)=>{
 try{
   if(!req.url.startsWith('/')||req.url.startsWith('//')||req.url.includes('\\'))return res.writeHead(400).end();
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(path.split('/').some(s=>s.startsWith('.'))||path.includes('\\')||path.includes('\0'))return res.writeHead(400).end();
   if(path==='/api'||path.startsWith('/api/'))return api(req,res);
   if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end();
   let file=resolve(root,'.'+path);
   if(file!==root&&!file.startsWith(root+sep))return res.writeHead(403).end();
   if(!extname(file)&&!await stat(file).then(info=>info.isFile(),()=>false))file=resolve(root,'index.html');
   file=await realpath(file);
   if(!file.startsWith(root+sep)||!(await stat(file)).isFile())return res.writeHead(404).end();
   res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD')return res.end();
   pipeline(createReadStream(file),res,()=>{});
 }catch{res.writeHead(404).end()}
});
service.on('error',end);
service.listen(Number(process.env.PORT||8080),'0.0.0.0');
