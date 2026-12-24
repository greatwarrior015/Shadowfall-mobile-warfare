(function(S){
'use strict';
class Client{
 constructor(a,endpoint,credentials){
  this.a=a;this.endpoint=endpoint;this.login=credentials;this.seq=0;this.last=0;this.retries=0;this.connect();
 }
 send(m){if(this.ws?.readyState===1)this.ws.send(JSON.stringify(m))}
 connect(){
  const a=this.a;
  this.ws=new WebSocket(this.endpoint);
  this.ws.onopen=()=>this.send(this.login);
  this.ws.onmessage=e=>this.handle(JSON.parse(e.data));
  this.ws.onclose=()=>{
   if(this.closed)return;
   if(this.joined&&this.retries++<5){
    if(a.g)a.g.notice='Reconnecting…';
    this.timer=setTimeout(()=>this.connect(),1600);
   }else this.fail('Connection lost. Check the server address.');
  };
 }
 handle(m){
  const a=this.a;
  if(m.op==='error')return this.fail(m.reason);
  if(m.op==='lobby'){
   this.joined=true;const line=document.getElementById('netStatus');
   if(line)line.textContent='Waiting for a second player  /  '+S.maps[m.map]+'  /  '+m.profile.xp+' online XP';
  }
  if(m.op==='start'){
   this.retries=0;this.joined=true;
   if(!a.g){
    let g=new S.Match({mode:1,network:true,map:m.map,limit:15,seconds:180});
    for(let d of m.players){let p=g.add(d.name,d.team,false,d.primary,d.kit);p.gear=d.gear}
    g.me=g.players[m.id];this.yaw=g.me.yaw;this.pitch=0;
    a.start(1,false,g);
   }
  }
  if(m.op==='waiting'&&a.g)a.g.notice='Opponent disconnected • waiting';
  if(m.op!=='state'||!a.g)return;
  let g=a.g;
  g.notice='';g.time=m.time;g.remaining=m.remaining;g.score=m.score;
  for(let pp of m.players){
   const p=g.players[pp.id];
   if(p===g.me&&(!p.alive&&pp.alive)){this.yaw=pp.yaw;this.pitch=0}
   Object.assign(p,pp);p.gun=S.load(pp.weapon,pp.weapon===6?0:p.kit);
  }
  for(const id of m.broken){
   g.level.walls[id].gone=true;
   const b=a.view?.env?.breakables?.[id];if(b)b.visible=false;
  }
  if(a.active)g.events.push(...m.events);
  g.winner=m.winner;g.finished=m.finished;
  if(g.finished){this.closed=true;if(!a.active)a.end()}
 }
 update(input,now){
  const p=this.a.g.me;p.yaw=this.yaw;p.pitch=this.pitch;
  if(now-this.last>29||input.fire!==this.fire){
   this.send({op:'input',seq:++this.seq,yaw:this.yaw,pitch:this.pitch,...input});this.last=now;this.fire=input.fire;
  }
 }
 close(){this.closed=true;clearTimeout(this.timer);this.login=null;this.ws.close()}
 fail(reason){this.close();this.a.net=null;this.a.leave();this.a.online();this.a.note(reason)}
}
S.networkUI=(Game,btn,primary,tag,safe)=>{
 Game.prototype.online=function(){
  let site=location.protocol==='https:'?'wss://'+location.host+'/match':location.hostname==='127.0.0.1'||location.hostname==='localhost'?'ws://'+location.host+'/match':'';
  if(window.AndroidGame||window.ART)site='';
  this.panel('online','Network lobby','<div class="split flow"><section class="stack">'+tag('Private server  /  1 vs 1')+
   '<p>Enter the address of a running Shadowfall server. Both players can use the same room code or leave it blank for matchmaking on the selected map. No shared server is included.</p>'+
   '<input type="url" id="endpoint" placeholder="wss://server.example/match" value="'+safe(this.endpoint||site)+'">'+
   '<input type="text" id="code" placeholder="Room code (optional)" maxlength="9"></section><section class="stack">'+
   tag('Team Deathmatch  /  '+S.maps[this.cfg.map])+'<input type="text" id="username" placeholder="Online callsign" maxlength="16"><input id="secret" type="password" placeholder="Server password" autocomplete="off">'+
   '<label class="row"><input type="checkbox" id="create">Create account on first use</label></section></div>'+
   '<div class="between"><small>Use a trusted server and a unique password</small>'+primary('connect','Find match')+'</div>','battle','Multiplayer');
 };
 Game.prototype.connect=function(){
  const val=k=>document.getElementById(k).value;
  let url;
  try{url=new URL(val('endpoint'));if(url.protocol!=='wss:'&&!(url.protocol==='ws:'&&['localhost','127.0.0.1'].includes(url.hostname)))throw Error()}
  catch{return this.note('Enter a WSS server URL or local development address.')}
  const login={op:'login',name:val('username'),password:val('secret'),create:document.getElementById('create').checked,code:val('code'),primary:this.cfg.primary,gear:this.cfg.gear,map:this.cfg.map,kit:this.cfg.kit};
  this.endpoint=url.href;this.net=new Client(this,url.href,login);
  this.panel('queue','Matchmaking','<div class="banner"><h3>'+safe(login.name)+'</h3><p id="netStatus">Connecting…</p></div>'+btn('disconnect','Cancel','choice'),'disconnect','Cancel');
 };
};
})(SF);
