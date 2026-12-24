'use strict';
// Node 24. The browser sends inputs only. This process owns simulation time,
// collisions, weapons, damage, respawns, the clock and results.
const {DatabaseSync}=require('node:sqlite'),http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const WS=require('faye-websocket');
for(const f of ['space','combat','match'])require('../web/src/'+f+'.js');
const db=new DatabaseSync(process.env.SF_DB||'players.db');
db.exec('CREATE TABLE IF NOT EXISTS profiles(name TEXT PRIMARY KEY,salt TEXT,hash BLOB,xp INTEGER DEFAULT 0,kills INTEGER DEFAULT 0,wins INTEGER DEFAULT 0)');
const rooms=new Map(),users=new Map(),logins=new Map();
const port=Number(process.env.PORT||8120),host=process.env.HOST||'127.0.0.1';
const root=path.resolve(__dirname,'../web');
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),name=decodeURIComponent(url.pathname);
  const file=path.resolve(root,'.'+(name==='/'?'/index.html':name));
  const mime={'.txt':'text/plain','.html':'text/html','.js':'application/javascript','.css':'text/css','.ttf':'font/ttf','.png':'image/png','.webmanifest':'application/manifest+json','.ogg':'audio/ogg'}[path.extname(file)];
  if(!file.startsWith(root+path.sep)||!mime||!fs.statSync(file).isFile())throw Error();
  res.writeHead(200,{'Content-Type':mime,'X-Content-Type-Options':'nosniff'});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end()}
});
function send(s,msg){if(s?.readyState===1)s.send(JSON.stringify(msg))}
function error(s,reason){send(s,{op:'error',reason})}
function clean(v,max=6){return Number.isInteger(v)&&v>=0&&v<max?v:0}
function input(s,m){
 let entry=s.user,p=entry?.p,room=entry?.room;
 if(!p||!room.started||room.g.finished||s!==entry.socket)return;
 if(m.op==='idle'){p.input={};return}
 if(m.op==='action'){
  if(['jump','crouch','prone','gear','swap','reload','inspect','select'].includes(m.key))SF.action(room.g,p,m.key);
  return;
 }
 if(m.op!=='input'||![m.x,m.z,m.yaw,m.pitch,m.seq].every(Number.isFinite)||m.seq<=entry.seq)return;
 entry.seq=m.seq;entry.last=Date.now();
 p.input={x:SF.clamp(m.x,-1,1),z:SF.clamp(m.z,-1,1),ads:m.ads===true,sprint:m.sprint===true,fire:m.fire===true};
 p.yaw=m.yaw%(2*Math.PI);p.pitch=SF.clamp(m.pitch,-1.36,1.3);
}
function auth(s,m,ip){
 if(s.busy||s.user)return;
 const name=String(m.name||'').toLowerCase(),password=m.password;
 if(!/^[a-z0-9_-]{3,16}$/.test(name)||typeof password!=='string'||password.length<8||password.length>80)return error(s,'Use 3–16 letters or digits and an 8–80 character password.');
 let rate=logins.get(ip);
 if(!rate||Date.now()-rate.t>60000)logins.set(ip,rate={count:0,t:Date.now()});
 if(++rate.count>32)return error(s,'Please wait before signing in again.');
 s.busy=true;
 const old=db.prepare('SELECT * FROM profiles WHERE name=?').get(name);
 const salt=old?.salt||crypto.randomBytes(16).toString('hex');
 crypto.scrypt(password,salt,32,(err,key)=>{
  s.busy=false;if(s.readyState!==1)return;
  if(err||old&&!crypto.timingSafeEqual(key,old.hash))return error(s,'Sign-in failed. Check your callsign and password.');
  if(!old){
   if(!m.create)return error(s,'No account found. Select Create account on first use.');
   if(!db.prepare('INSERT OR IGNORE INTO profiles(name,salt,hash) VALUES(?,?,?)').run(name,salt,key).changes)return error(s,'Callsign unavailable.');
  }
  const active=users.get(name);if(active&&active.socket?.readyState===1)return error(s,'Account already connected.');
  if(active&&!active.room.g.finished){
   s.user=active;active.socket=s;active.seq=-1;active.p.offline=false;active.gone=0;
   return welcome(active);
  }
  const map=clean(m.map,5),code=String(m.code||'').toUpperCase();
  if(code&&!/^[A-Z0-9]{3,9}$/.test(code))return error(s,'Room codes need 3–9 letters or digits.');
  const id=code?'private-'+code:'queue-'+map;
  let room=rooms.get(id);
  if(room?.started&&code)return error(s,'This private match is full.');
  if(!room||room.started){
   room={g:new SF.Match({network:true,mode:1,map,limit:15,seconds:180}),members:[],id,created:Date.now()};
   rooms.set(id,room);
  }
  const p=room.g.add(name,room.members.length,false,clean(m.primary),clean(m.kit,5));
  p.gear=clean(m.gear,2);
  const entry={name,socket:s,p,room,seq:-1,last:Date.now()};
  room.members.push(entry);users.set(name,entry);s.user=entry;
  room.started=room.members.length===2;
  if(room.started){
   if(!code){rooms.delete(id);room.id='match-'+crypto.randomUUID();rooms.set(room.id,room)}
   for(const u of room.members)welcome(u);
  }else welcome(entry);
 });
}
function welcome(u){
 const r=u.room;
 send(u.socket,{op:r.started?'start':'lobby',map:r.g.map,id:u.p.id,
  players:r.members.map(a=>({id:a.p.id,name:a.name,team:a.p.team,primary:a.p.primary,kit:a.p.kit,gear:a.p.gear})),
  profile:db.prepare('SELECT wins,kills,xp FROM profiles WHERE name=?').get(u.name)});
}
server.on('upgrade',(req,socket,head)=>{
 if(req.url!=='/match'||!WS.isWebSocket(req))return socket.destroy();
 const allowed=process.env.SF_ORIGINS?.split(',');
 if(allowed&&!allowed.includes(req.headers.origin))return socket.destroy();
 const s=new WS(req,socket,head,null,{maxLength:4096,ping:15});let count=0,mark=Date.now();
 let timer=setTimeout(()=>{if(!s.user)s.close()},18000);
 s.on('message',e=>{
  if(Date.now()-mark>1000){mark=Date.now();count=0}
  if(++count>105)return s.close();
  try{let m=JSON.parse(e.data);if(m.op==='login')auth(s,m,req.socket.remoteAddress);else input(s,m)}catch{error(s,'Invalid message')}
 });
 s.on('error',()=>s.close());
 s.on('close',()=>{
  clearTimeout(timer);
  const u=s.user;if(u&&u.socket===s){
   u.gone=Date.now();u.p.input={};u.p.offline=true;u.socket=null;
   if(!u.room.started){rooms.delete(u.room.id);users.delete(u.name)}
  }
 });
});
const fields='id x y z yaw pitch h speed walk grounded alive health armor kills deaths shots heads hits points rounds reserve weapon reload swap inspect aim kick drift fx hurt delay shield slide run life frags mode stance'.split(' ');
function transmit(room){
 const g=room.g;
 const packet={op:'state',time:g.time,remaining:g.remaining,score:g.score,finished:!!g.finished,winner:g.winner,
  players:g.players.map(p=>Object.fromEntries(fields.map(k=>[k,p[k]]))),
  events:g.events.splice(0),broken:g.level.walls.flatMap((o,i)=>o.gone?[i]:[])};
 for(const u of room.members)send(u.socket,packet);
}
let then=performance.now(),budget=0,turn=0;
setInterval(()=>{
 const now=performance.now();budget+=Math.min(.12,(now-then)/1000);then=now;
 while(budget>=1/60){
  budget-=1/60;turn++;
  for(const [id,r] of rooms){
   if(!r.started){
    if(Date.now()-r.created>180000){error(r.members[0].socket,'Matchmaking timed out.');r.members[0].socket?.close();rooms.delete(id);users.delete(r.members[0].name)}
    continue;
   }
   const g=r.g,missing=r.members.find(u=>u.gone);
   for(const u of r.members)if(Date.now()-u.last>440)u.p.input={};
   if(missing){
    if(Date.now()-missing.gone>20000)g.finish(1-missing.p.team);
    else{if(turn%60===0)for(const u of r.members)send(u.socket,{op:'waiting'});continue}
   }
   g.tick(1/60);
   if(turn%3===0||g.finished)transmit(r);
   if(g.finished){
    rooms.delete(id);
    for(const u of r.members){
     const win=+(g.winner===u.p.team);
     db.prepare('UPDATE profiles SET xp=xp+?,kills=kills+?,wins=wins+? WHERE name=?').run(60+win*100+u.p.kills*35,u.p.kills,win,u.name);
     users.delete(u.name);u.socket?.close();
    }
   }
  }
 }
},8);
server.listen(port,host,()=>console.log('Shadowfall ready on '+host+':'+port));
