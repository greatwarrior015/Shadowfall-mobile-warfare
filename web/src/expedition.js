// Offline, persistent free roam. Sites can be approached in any order.
(function(S){
'use strict';
const {sqrt,sin,cos,hypot,min,max,atan2,abs,floor,PI}=Math;
const {places,dist,clamp}=S,turn=a=>atan2(sin(a),cos(a));
const bits=n=>n.toString(2).replace(/0/g,'').length;
function spawnAt(p,x,z,m){
 S.reset(p,{x,z});p.y=m.sample(x,z);p.yaw=0;p.ride=false;p.swim=false;
 p.motor=p.steer=p.land=p.impact=0;p.surface='grass';
}
class Expedition{
 constructor(opt={},save={}){
  this.world=true;this.mode=6;this.map=0;this.level=S.island();
  this.time=this.level.clock=0;this.tier=opt.tier??1;this.power=[.26,.49,.72][this.tier];
  this.players=[];this.shells=[];this.targets=[];this.flags=[];this.events=[];this.seq=0;
  this.score=[0,0];this.freeze=0;this.finished=false;
  this.me=S.player(0,opt.name||'Raven',0,false,opt.primary||0,opt.kit||0);
  this.players.push(this.me);this.me.gear=opt.gear||0;
  this.chart=save;this.seen=(save.seen|0)|1;this.link=save.link|0;this.home=save.home||0;
  this.peace=!!save.peace;this.noHUD=false;this.overcast=0;this.wait=0;this.signal=0;
  this.pin=save.pin??0;this.deploy(this.home);
  if(this.home===0&&!(this.link&1)){
   spawnAt(this.me,-142.7,463.3,this.level);
   this.me.yaw=.333;this.me.pitch=-.076;
  }
  this.status=0;this.score[0]=bits(this.link);
  let r=S.rng(401);
  for(const site of places.slice(1)){
   for(let j=0;j<(site.id===8||site.id===6?4:2);j++){
    let a=S.player(this.players.length,'Veil '+(this.players.length+10),1,true,j%2);
    this.players.push(a);a.site=site;a.slot=j;a.seed=r()*6.28;this.post(a);
   }
  }
  this.focus();this.setWeather();this.nearest=this.level.town(this.me.x,this.me.z);
 }
 emit(type,p,data={}){this.events.push({type,id:p?.id,seq:++this.seq,...data})}
 report(text){this.emit('journal',this.me,{text})}
 killed(p,q){
  if(q!==this.me&&p===this.me){this.emit('bonus',p,{value:35,gun:p.weapon});q.life=12}
  if(q===this.me){q.ride=false;q.swim=false;this.report('Returning to '+places[this.home].name)}
 }
 post(a){
  const o=a.site,m=this.level;
  for(let i=0;i<48;i++){
   let u=a.seed+i*2.41+a.slot,r=13+4*(i%3),x=o.x+sin(u)*r,z=o.z+cos(u)*r;
   if(S.clear(m,x,o.y,z,.46,1.85)&&abs(m.sample(x,z)-o.y)<.15){
    spawnAt(a,x,z,m);a.yaw=u+PI;a.homeX=x;a.homeZ=z;return;
   }
  }
  spawnAt(a,o.x,o.z,m);a.homeX=o.x;a.homeZ=o.z;
 }
 focus(){
  const o=places[this.pin];
  this.marker=o?{x:o.x+2,y:o.y,z:o.z-2,name:o.name}:this.chart.custom||null;
 }
 save(){
  Object.assign(this.chart,{link:this.link,seen:this.seen,home:this.home,pin:this.pin,peace:this.peace});
  this.emit('save',this.me);
 }
 deploy(id){
  const a=places[id],p=this.me;
  spawnAt(p,a.x,a.z+6,this.level);
  p.yaw=id===0?.12:0;p.pitch=id===0?-.085:-.03;
  this.home=id;this.nearest=a;this.signal=0;p.shield=3;this.save();
 }
 go(id){
  if(!places[id]||!(this.seen&(1<<id))||!this.me.alive)return false;
  this.deploy(id);this.report('Deployed  /  '+places[id].name);return true;
 }
 target(id,custom){
  this.pin=id;this.chart.custom=custom;this.focus();this.save();
 }
 setWeather(){
  const cycle=this.time*.008;
  this.overcast=this.chart.weather===1?0:this.chart.weather===2?1:clamp((.41-.72*cos(cycle)),0,1);
 }
 interact(p,a){
  if(!p.alive)return true;
  if(a==='cycle'){
   if(p.ride){p.ride=false;p.motor=0;p.vx*=.16;p.vz*=.16;return true}
   if(p.swim||!p.grounded||p.reload>0||!S.clear(this.level,p.x,p.y,p.z,.59,1.84)||this.level.interiors.some(b=>abs(b.x-p.x)<b.w/2&&abs(b.z-p.z)<b.d/2)){
    this.report('Move onto clear, dry ground first');return true;
   }
   p.ride=true;p.motor=p.steer=p.stance=p.slide=p.aim=p.inspect=0;p.pitch=clamp(p.pitch,-.3,.24);return true;
  }
  return !!(p.ride||p.swim&&a!=='jump');
 }
 bot(q,dt){
  const p=this.me,o=q.site,r=dist(p,q),m=this.level;
  if(this.peace||this.link&(1<<o.id)||dist(p,o)>148){q.offline=true;q.input={};return}
  q.offline=false;
  if(!q.alive){q.life-=dt;if(q.life<0)this.post(q);return}
  let i=q.input;
  q.think-=dt;q.search-=dt;q.turn-=dt;
  if(q.think<0){
   q.think=.125+.032*q.slot;
   let a=atan2(p.x-q.x,q.z-p.z);
   q.sees=p.alive&&r<(p.stance===2?25:55)&&
    (q.search>0||r<11||abs(turn(a-q.yaw))<1.39||p.ride&&r<45)&&S.visible(m,q,p);
   if(q.sees){q.goal={x:p.x,z:p.z};q.search=4.2;q.state='engage';
    for(const k of this.players)if(k.site===o&&!k.sees){k.goal=q.goal;k.search=3.2}
   }else if(q.search<0||!q.goal){
    let t=this.time*.19+q.seed;
    q.goal={x:q.homeX+sin(t)*7,z:q.homeZ+cos(t)*7};q.state='patrol';q.enemy=null;
   }else q.state='search';
   if(q.reload>0||q.health<30&&q.sees){
    q.goal={x:q.homeX,z:q.homeZ};q.state='cover';
   }
   if(q.rounds[q.weapon]<1){q.reserve[q.weapon]=120;S.action(this,q,'reload')}
   if(q.turn<=0&&q.speed<.42&&dist(q,q.goal)>1.5){q.avoid=sin(q.seed+this.time*.3)>0?1:-1;q.turn=.72}
  }
  let a=atan2(q.goal.x-q.x,q.z-q.goal.z),err=.048-this.tier*.014;
  let look=q.sees?atan2(p.x-q.x,q.z-p.z)+sin(this.time*3+q.seed)*err:a;
  q.yaw+=clamp(turn(look-q.yaw),-dt*3.4,dt*3.4);
  let pitch=q.sees?atan2(p.y+p.h*.65-q.y-q.h+.14,max(.2,r))+cos(this.time*4.6+q.seed)*err*.81:0;
  q.pitch+=(pitch-q.pitch)*min(1,dt*7);
  i.ads=q.sees;i.fire=false;
  if(q.sees&&!q.rest&&abs(turn(look-q.yaw))<.09&&abs(pitch-q.pitch)<.09&&q.delay<=dt&&!q.reload&&!q.trigger&&p.shield<=0){
   i.fire=true;if(++q.burst>2+this.tier){q.rest=1.12-.11*this.tier;q.burst=0}
  }
  let move=dist(q,q.goal)<1?0:q.sees&&r<22?.13:.51;
  i.x=q.turn>0?q.avoid*.76:q.sees?.39*sin(this.time*1.5+q.seed):move*sin(a-q.yaw);
  i.z=move*cos(a-q.yaw);S.locomotion(this,q,dt);
 }
 tick(dt){
  const p=this.me;this.time+=dt;this.level.clock=this.time;this.setWeather();
  if(!p.alive){if((p.life-=dt)<=0)this.deploy(this.home)}
  else{
   if(p.swim){p.input.fire=false;p.input.ads=false}
   if(p.ride){p.input.fire=false;p.input.ads=false;p.input.sprint=false;p.pitch=clamp(p.pitch,-.63,.62)}
   p.land*=Math.exp(-dt*9);S.locomotion(this,p,dt);
   if(p.impact){S.damage(this,p,p,(p.impact-12)*6);p.impact=0}
   if(p.ride&&p.motor>8&&p.speed<2){p.motor=.4;p.land=.11}
  }
  for(let i=1;i<this.players.length;i++)this.bot(this.players[i],dt);
  for(let j=this.shells.length-1;j>=0;j--)if(!S.coast.throwStep(this,this.shells[j],dt))this.shells.splice(j,1);
  this.wait-=dt;
  if(this.wait<=0){
   this.wait=.2;this.nearest=this.level.town(p.x,p.z);
   this.indoor=this.level.interiors.find(b=>abs(p.x-b.x)<b.w/2&&abs(p.z-b.z)<b.d/2&&p.y<b.y+b.H);
   if(this.pin<0&&this.marker&&dist(p,this.marker)<5){this.target(-1,null);this.report('Waypoint reached')}
  }
  if(!p.alive)return;
  const o=this.nearest,k=1<<o.id;
  if(!(this.seen&k)&&dist(o,p)<o.r*.92){
   this.seen|=k;this.home=o.id;this.save();this.report(o.name+' discovered   /   +80 XP');this.emit('bonus',p,{value:80});
  }
  this.range=hypot(p.x-o.x-2,p.z-o.z+2,p.y-o.y);
  if(this.range<3.35&&!p.ride&&!(this.link&k)){
   this.signal+=dt;
   if(this.signal>1.65){
    this.link|=k;this.signal=0;this.home=o.id;this.score[0]=bits(this.link);
    p.armor=20;p.health=100;p.frags=1;S.ammo(p);p.reload=0;
    const next=places.filter(a=>!(this.link&1<<a.id)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
    this.target(next?.id??-1,null);this.emit('bonus',p,{value:next?125:700});
    this.report(next?'Relay online   /   +125 XP   /   Resupplied':'All twelve relays online   /   +700 XP   /   Free roam');
   }
  }else this.signal=0;
 }
}
S.Expedition=Expedition;S.bits=bits;S.modes[6]='Open world';
})(globalThis.SF);
