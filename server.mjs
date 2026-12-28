import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
const dir=path.dirname(fileURLToPath(import.meta.url));
const dataDir=process.env.DATA_DIR||dir;
fs.mkdirSync(dataDir,{recursive:true});
const file=path.join(dataDir,'farms.json');
let farms={};
try { farms=JSON.parse(fs.readFileSync(file,'utf8')); } catch {}
const players=new Map();
const token=()=>randomBytes(12).toString('hex');
function save(){fs.writeFileSync(file+'.tmp',JSON.stringify(farms));fs.renameSync(file+'.tmp',file);}
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(req.method==='GET' && ['/','/game.js','/world.js'].includes(url.pathname)){
  const name=url.pathname==='/'?'index.html':url.pathname.slice(1);
  res.writeHead(200,{'Content-Type':name.endsWith('html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8'});return res.end(fs.readFileSync(path.join(dir,name)));
 }
 if(req.method!=='POST' || !['/join','/update'].includes(url.pathname))return reply(res,404,{});
 let body='';
 for await(const chunk of req){body+=chunk;if(body.length>2048){reply(res,413,{});return;}}
 let d;try{d=JSON.parse(body)}catch{return reply(res,400,{})}
 if(url.pathname==='/join'){
  let code=String(d.code||'').trim().toUpperCase();
  if(!code){do{code=randomBytes(3).toString('hex').toUpperCase()}while(farms[code]);farms[code]={tiles:{},coins:20};save();}
  if(!Object.hasOwn(farms,code))return reply(res,404,{error:'الغرفة غير موجودة'});
  const id=token();players.set(id,{code,name:String(d.name||'لاعب').slice(0,16),x:11,y:5,seen:Date.now()});
  return reply(res,200,{id,code});
 }
 const p=players.get(d.id);
 if(!p)return reply(res,401,{error:'أعد الدخول'});
 const farm=farms[p.code];p.seen=Date.now();
 if(Number.isInteger(d.x)&&Number.isInteger(d.y)&&d.x>=0&&d.x<28&&d.y>=0&&d.y<22){p.x=d.x;p.y=d.y;}
 if(d.action && Number.isInteger(d.tx)&&Number.isInteger(d.ty)&&d.tx>=0&&d.tx<12&&d.ty>=0&&d.ty<9&&Math.abs(p.x-d.tx)+Math.abs(p.y-d.ty)<=1){
  const k=d.tx+','+d.ty;
  if(d.tx>=2&&d.tx<=9&&d.ty>=2&&d.ty<=6){
   const tile=farm.tiles[k];
   if(d.action==='plant'&&!tile&&farm.coins>=2){farm.tiles[k]={time:Date.now(),water:false};farm.coins-=2;save();}
   else if(d.action==='water'&&tile&&!tile.water){tile.water=true;tile.time=Date.now();save();}
   else if(d.action==='harvest'&&tile&&tile.water&&Date.now()-tile.time>=10000){delete farm.tiles[k];farm.coins+=5;save();}
  }
 }
 for(const [id,q] of players)if(Date.now()-q.seen>15000)players.delete(id);
 return reply(res,200,{farm,players:[...players.values()].filter(q=>q.code===p.code).map(q=>({name:q.name,x:q.x,y:q.y,self:q===p}))});
});
server.listen(process.env.PORT||3000,'0.0.0.0',()=>console.log('Farm running on port '+(process.env.PORT||3000)));
