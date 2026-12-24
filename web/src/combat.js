(function(S){
'use strict';
const {clamp,dist,ray,travel,visible,clear,vertical,enter}=S,{abs,min,max,sin,cos,hypot,atan2,PI,random}=Math;
const guns=[
 // name, class, damage, period, recoil, reload, rounds, falloff, cone, handling, zoom, pellets, auto, kick offset
 ['Kestrel 41','Assault rifle',32,.091,.024,1.92,30,32,.012,1,1.52,1,true,.003],
 ['Viper 9','Submachine gun',25,.062,.019,1.58,36,17,.019,1.13,1.34,1,true,-.005],
 ['Breach 12','Shotgun',23,.73,.075,2.48,8,10,.086,.93,1.31,9,false,.012],
 ['Widow H7','Sniper rifle',119,1.13,.086,2.97,5,74,.039,.77,4.5,1,false,-.009],
 ['Rook 68','Marksman rifle',64,.255,.044,2.1,15,51,.014,.89,2.75,1,false,.007],
 ['Atlas 90','Light machine gun',36,.108,.031,3.75,70,36,.023,.79,1.48,1,true,.005],
 ['Tern P9','Sidearm',35,.164,.038,1.32,13,15,.027,1.19,1.26,1,false,-.004]
].map(([name,type,damage,period,kick,reload,mag,reach,spread,speed,zoom,pellets,auto,bias],i)=>({i,name,type,damage,period,kick,reload,mag,reach,spread,speed,zoom,pellets,auto,bias}));
const attachments=['Service kit','Muzzle brake','Extended mag','Suppressor','Precision glass'];
const modes=['Training','Team Deathmatch','Free for All','Domination','Search & Destroy','Campaign'];
function load(i,kit){
 const g={...guns[i]};
 if(kit===1){g.kick*=.68;g.spread*=1.08}
 if(kit===2){g.mag=Math.ceil(g.mag*1.35);g.reload*=1.16;g.speed*=.95}
 if(kit===3){g.quiet=true;g.reach*=.86;g.kick*=.9}
 if(kit===4){g.zoom*=1.45;g.speed*=.94;g.spread*=.9}
 return g;
}
function ammo(p){
 p.weapon=p.primary;p.rounds=[];p.reserve=[];
 for(let i=0;i<7;i++){const g=load(i,i===p.primary?p.kit:0);p.rounds.push(g.mag);p.reserve.push(g.mag*4)}
 p.gun=load(p.weapon,p.kit);
}
function player(id,name,team,bot,primary=0,kit=0){
 const p={id,name,team,bot,primary,kit,kills:0,deaths:0,heads:0,shots:0,hits:0,points:0,
  x:0,y:0,z:0,r:.36,health:100,armor:20,h:1.78,speed:0,stance:0,yaw:0,pitch:0,aim:0,
  input:{},stamina:1,alive:true,life:0,frags:1,gear:0,fx:0,walk:0,mode:0,think:0};
 ammo(p);return p;
}
function reset(p,at){
 Object.assign(p,{x:at.x,z:at.z,y:0,yaw:at.z>0?0:PI,pitch:0,h:1.78,aim:0,speed:0,vx:0,vz:0,vy:0,
  grounded:true,stance:0,alive:true,health:100,armor:20,shield:1.55,life:0,frags:1,fx:0,walk:0,reload:0,
  slide:0,delay:0,inspect:0,swap:0,mantle:0,kick:0,drift:0,hurt:0,stamina:1,trigger:false,
  awareness:0,thought:0,think:0,enemy:null,goal:null,cover:null,search:0,burst:0,rest:0,state:'patrol',
  mode:0,heal:0,run:0,input:{},turn:0});ammo(p);
}
function action(g,p,a){
 if(g.world&&g.interact(p,a))return;
 if(!p.alive||g.finished||g.freeze>0)return;
 switch(a){
 case 'jump':enter(g.level,p);break;
 case 'crouch':
  if(p.speed>5&&p.grounded&&p.slide<=0){p.slide=.61;p.stance=1;g.emit('slide',p)}
  else p.stance=p.stance===1?0:1;break;
 case 'prone':p.stance=p.stance===2?0:2;break;
 case 'reload':
  if(p.rounds[p.weapon]<p.gun.mag&&p.reserve[p.weapon]&&p.reload<=0&&p.swap<=0){
   p.reload=p.gun.reload;p.inspect=0;g.emit('reload',p,{duration:p.reload});
  }break;
 case 'swap':
  if(p.swap>0)break;
  p.weapon=p.weapon===6?p.primary:6;p.gun=load(p.weapon,p.weapon===6?0:p.kit);
  p.swap=.39;p.inspect=p.reload=p.mode=0;g.emit('swap',p);break;
 case 'cycle':
  if(g.mode!==0)break;p.primary=(p.primary+1)%6;ammo(p);p.reload=p.mode=0;p.swap=.31;break;
 case 'inspect':if(!p.reload)p.inspect=p.inspect?0:1.91;break;
 case 'select':if(p.gun.auto)p.mode=1-p.mode;break;
 case 'gear':
  if(!p.frags)break;
  if(p.gear===1){if(p.health>=100)return;p.health=min(100,p.health+65);g.emit('med',p)}
  else{
   let dx=sin(p.yaw),dz=-cos(p.yaw),d=max(.35,ray(g.level,p.x,p.y+1,p.z,dx,0,dz,15).d-.46);
   if(g.world)g.shells.push({x:p.x,z:p.z,y:p.y+1.38,owner:p,vx:dx*18*cos(p.pitch),vy:4+14*sin(p.pitch),vz:dz*18*cos(p.pitch),t:0});
   else g.shells.push({x:p.x,z:p.z,y:p.y+1.31,owner:p,dx,dz,d,t:0});
   g.emit('swap',p);
  }
  p.frags--;break;
 }
}
function locomotion(g,p,dt){
 const i=p.input,t=p.gun;
 for(const k of ['shield','delay','hurt','swap','slide','mantle','inspect','fx','rest','heal'])p[k]=max(0,p[k]-dt);
 const recover=1-Math.exp(-dt*10);p.kick*=1-recover;p.drift*=1-recover;
 if(p.reload>0&&(p.reload-=dt)<=0){
  const j=p.weapon,n=min(p.reserve[j],t.mag-p.rounds[j]);p.rounds[j]+=n;
  if(g.mode!==0)p.reserve[j]-=n;p.reload=0;g.emit('bolt',p);
 }
 if(!p.heal&&p.health<100)p.health=min(100,p.health+dt*9);
 p.aim+=((i.ads&&!p.reload&&!p.inspect&&!p.swap?1:0)-p.aim)*(1-Math.exp(-dt*18*t.speed));
 const target=p.stance===2?.61:p.stance?1.17:1.78;
 const height=p.h+clamp(target-p.h,-dt*5.5,dt*5.5);
 if(height<p.h||clear(g.level,p.x,p.y,p.z,p.r,height))p.h=height;
 const x=i.x||0,z=i.z||0,mag=max(hypot(x,z),1),dx=sin(p.yaw),dz=-cos(p.yaw);
 p.run=i.sprint&&z>.16&&!p.stance&&!i.ads&&!i.fire?(p.stamina>.06?2:1):0;
 p.stamina=clamp(p.stamina+(p.run===2?-.25:p.run?0:.19)*dt,0,1);
 let v=(p.stance===2?1.16:p.stance?2.22:p.run===2?7.98:p.run?6.32:4.57)*t.speed*(1-.43*p.aim);
 if(g.world)v*=p.swim?.54:p.ride?4.95:1;
 let ax=(z*dx-x*dz)*v/mag,az=(z*dz+x*dx)*v/mag;
 if(p.slide||p.mantle){const speed=p.slide?4.3+7*p.slide:3.9;ax=dx*speed;az=dz*speed}
 if(p.ride){
  let gas=clamp(z*25,-6,25),friction=Math.min(1,dt*(z===0?4.9:1.37));
  p.motor+=(gas-p.motor)*friction;
  p.steer+=(x-p.steer)*Math.min(1,dt*5);
  p.yaw+=p.steer*dt*1.46*clamp(p.motor*.3,-1,1);
  ax=dx*p.motor;az=dz*p.motor;
 }
 const accel=1-Math.exp(-dt*(p.ride?6.1:p.swim?4.3:p.grounded?22:9));
 p.vx+=(ax-p.vx)*accel;p.vz+=(az-p.vz)*accel;
 const a=p.x,b=p.z;travel(g.level,p,p.vx*dt,p.vz*dt);vertical(g.level,p,dt);
 p.speed=hypot(a-p.x,b-p.z)/dt;
 const step=Math.floor(p.walk/PI);
 if(p.grounded&&!p.ride)p.walk+=p.speed*dt*2.04;
 if(Math.floor(p.walk/PI)!==step&&p.stance!==2){g.emit('step',p);if(p.speed>3.2)hear(g,p,p.run?17:9)}
 if(i.fire&&!p.ride&&!p.swim){
  p.inspect=0;
  if(!p.rounds[p.weapon])action(g,p,'reload');
  else if(!p.delay&&!p.reload&&!p.swap&&(t.auto&&!p.mode||!p.trigger)){shoot(g,p);p.trigger=true}
 }else p.trigger=false;
}
function hear(g,p,r){
 if(g.network)return;
 for(const b of g.players)if(b.bot&&b.alive&&b.team!==p.team&&!b.enemy&&dist(b,p)<r){
  b.goal={x:p.x,z:p.z};b.search=3.25;b.state='investigate';
 }
}
function damage(g,p,q,amount,head=false){
 if(!q.alive||q.shield>0||p!==q&&p.team===q.team)return;
 if(g.mode===0&&q===g.me)return;
 const absorbed=min(q.armor,amount*.57);q.armor-=absorbed;q.health-=amount-absorbed;q.hurt=.35;q.heal=5.2;
 g.emit('hit',p,{target:q.id,head,amount:Math.ceil(amount),dead:q.health<=0});
 if(q.bot){q.enemy=p;q.awareness=3;q.search=3;q.goal={x:p.x,z:p.z};q.think=0}
 if(q.health>0)return;
 q.health=0;q.alive=false;q.deaths++;q.life=2.62;q.input={};
 if(q!==p){p.kills++;p.points+=100;if(head)p.heads++;if(!p.bot&&g.record)g.record(p,head)}
 if(g.mode===1&&p!==q)g.score[p.team]++;
 g.emit('kill',p,{target:q.id,head,weapon:p.weapon});g.killed(p,q);
}
function blast(g,p,x,y,z){
 g.emit('blast',p,{x,y,z});hear(g,p,48);
 for(const q of g.players)if(q.alive){
  const d=hypot(x-q.x,y-q.y-.86,z-q.z);
  if(d<6.4&&visible(g.level,{x,y,z,h:.2},q))damage(g,p,q,(6.4-d)*36);
 }
}
function shoot(g,p){
 const w=p.gun,i=p.weapon;
 p.delay=w.period;p.shield=0;p.rounds[i]--;p.shots++;
 const angle=p.yaw+p.drift,elevation=p.pitch+p.kick;
 const spread=w.spread*(w.pellets>1?1-.26*p.aim:1-.93*p.aim)*(p.stance?.75:1)*(1+p.speed*.15);
 const y=p.y+p.h-.14;
 let scored=false;hear(g,p,w.quiet?10:40);
 for(let j=0;j<w.pellets;j++){
  const yaw=angle+(random()-.5)*spread*2,pitch=elevation+(random()-.5)*spread*2;
  const dx=sin(yaw)*cos(pitch),dy=sin(pitch),dz=-cos(yaw)*cos(pitch);
  let {d,object}=ray(g.level,p.x,y,p.z,dx,dy,dz,g.world?280:110),who,head=false,target;
  for(const q of g.players){
   if(q===p||!q.alive||q.team===p.team)continue;
   // Spherical head, elliptical chest and lower body. Reject hits behind cover.
   for(let k=0;k<3;k++){
    const r=k===0?.205:k===1?.312:.254,scale=r/(q.h*[.117,.242,.255][k]);
    const a=q.x-p.x,b=(q.y+q.h*[.899,.571,.244][k]-y)*scale,c=q.z-p.z;
    const A=dx*dx+dy*dy*scale*scale+dz*dz,B=a*dx+b*dy*scale+c*dz,disc=B*B-A*(a*a+b*b+c*c-r*r);
    if(disc<0)continue;
    let t=(B-Math.sqrt(disc))/A;
    if(t>0&&t<d){who=q;d=t;head=k===0}
   }
  }
  for(const t of g.targets){
   if(t.cool||!dz)continue;
   let hit=(t.z-p.z)/dz;
   if(hit>0&&hit<d&&abs(p.x+dx*hit-t.x)<.46&&abs(y+dy*hit-1.33)<.65){d=hit;target=t;who=null}
  }
  const end={x:p.x+dx*d,y:y+dy*d,z:p.z+dz*d};
  if(j===0)g.emit('shot',p,{...end,weapon:i,quiet:w.quiet,contact:!!(who||target),far:d>=(g.world?279:109)});
  if(who){
   if(who.shield<=0)scored=true;
   damage(g,p,who,w.damage*(head?2.04:1)*clamp(1-(d-w.reach)/max(12,w.reach*1.24),.34,1)*(p.bot?g.power:1),head);
  }else if(target){target.cool=1.6;target.body.gone=true;scored=true;p.points+=25;g.emit('target',p)}
  else if(object&&object.kind==='drum'){object.gone=true;g.emit('broken',p,{idx:g.level.walls.indexOf(object)});blast(g,p,object.x,.71,object.z)}
 }
 if(scored)p.hits++;
 const k=w.kick*(p.aim>.45?.81:1)*(p.stance?.7:1);
 p.kick=min(.14,p.kick+k);p.drift+=w.bias+sin(p.shots*1.71)*k*.27;p.fx=.09;
}
Object.assign(S,{guns,attachments,modes,load,ammo,player,reset,action,locomotion,damage,blast,shoot});
})(globalThis.SF);
