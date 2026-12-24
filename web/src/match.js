(function(S){
'use strict';
const {dist,clamp,visible,nav,mapData,reset,player,action,locomotion,blast}=S;
const {min,max,random,cos,sin,atan2,abs,PI}=Math;
const missions=[
 ['First Contact',0,'Ilyas Range • 06:10','Mara Venn', 'Check the three plates. If I tap twice on the radio, you move. No heroics.',
 'Those are live rounds. Black Veil is inside our perimeter. Get to the relay.',
 'Someone sent them our training schedule. Even the coffee breaks.'],
 ['Broken Signal',1,'Tal Esh • 11:20','Noor Sen','An intelligence courier went silent. Bring me the key inside the metro station.',
 'The key carries a list of safe houses. Get it out before they copy it.',
 'Our own director signed that list. Kade sold us out.'],
 ['Dust Storm',0,'Ilyas Pass • 15:40','Mara Venn','Kade has a convoy in the pass. Take down his two fuel drums. I’ll cut off the trucks.',
 'The storm is covering us. Reach the forward antenna and transmit the manifest.',
 'Shipping labels for Black Harbor. Noor, you were right about Kade.'],
 ['Black Harbor',2,'Port Vatra • 17:55','Noor Sen','The port is moving military radios under relief seals. Tag the consignment inside bay four.',
 'I found the broadcast clock. Clear the patrol and reach the boat ramp.',
 'Those radios can fake a border attack. Kade set a time for midnight.'],
 ['Ghost Protocol',4,'Vatra • 23:08','Mara Venn','Cut both repeaters. Keep your suppressor on. My brother is on the other side of that border.',
 'Kade has a third uplink in the mountains. Get our people out.',
 'I hear him, Noor. My brother is still on the line. Take us north.'],
 ['Final Shadow',3,'Vega Ridge • 23:54','Noor Sen','Break into the lab. Put the original recording on their emergency channel.',
 'Kade cut the mains. Hold the transmitter while I route battery power.',
 'Both sides heard the truth. They stood down. Mara just tapped twice. Time to go home.']
];
const calls=['Echo','Rook','Flint','Dune','Ward','Frost','Hawk','Knox','Ash','Volt','Kite','Jade','Lynx','Pike'];
function angle(a){return atan2(sin(a),cos(a))}
function think(g,p,dt){
 const tier=g.tier,ai=p.input;
 p.think-=dt;p.search-=dt;p.awareness-=dt;p.turn-=dt;
 if(p.think<=0){
  p.think=.105+random()*.105;
  let best=1e4,target;
  for(const q of g.players)if(q.team!==p.team&&q.alive){
   const d=dist(p,q),a=angle(atan2(q.x-p.x,p.z-q.z)-p.yaw);
   if(d>42+tier*5||d>5&&abs(a)>1.17&&q!==p.enemy&&p.search<0)continue;
   if(d<best&&visible(g.level,p,q)){best=d;target=q}
  }
  if(target){
   if(p.enemy!==target){p.delay=max(p.delay,.53-tier*.11);p.burst=0}
   p.enemy=target;p.awareness=1.67;p.search=3.6;p.goal={x:target.x,z:target.z};
   for(const ally of g.players)if(ally.bot&&ally.team===p.team&&dist(ally,p)<13&&!ally.enemy){
    ally.search=2.2;ally.goal={...p.goal};
   }
   if((p.health<47||p.reload||!p.rounds[p.weapon])&&p.turn<=0){
    let value=12;p.cover=null;
    for(const b of g.level.walls)if(b.t>1.46&&b.y===0&&!b.gone&&dist(p,b)<11){
     const a=atan2(b.x-target.x,b.z-target.z);
     const spot={x:b.x+sin(a)*(b.w/2+.87),z:b.z+cos(a)*(b.d/2+.87),h:1.78,y:0};
     if(dist(p,spot)<value&&S.clear(g.level,spot.x,0,spot.z,.39,1.79)&&!visible(g.level,target,spot)){p.cover=spot;value=dist(p,spot)}
    }
    p.turn=1.9;
   }
  }else if(p.awareness<0)p.enemy=null;
  p.sees=!!target;
  if(!p.sees&&p.search<0&&(!p.goal||dist(p,p.goal)<1.7||random()<.13)){
   let q=g.level.sites[(p.id+Math.floor(g.time/12))%3];
   if(g.mode===1||g.mode===2||g.mode===0){
    const options=g.players.filter(q=>q.alive&&q.team!==p.team);
    if(options.length&&random()<.57)q=options[Math.floor(random()*options.length)];
    else q={x:random()*38-19,z:random()*42-21};
   }
   if(g.mode===3)q=g.level.sites[(p.id+Math.floor(g.time/23))%3];
   if(g.mode===4)q=g.bomb||g.level.sites[p.id%2?0:2];
   p.goal={x:q.x,z:q.z};p.state='patrol';
  }
  if(p.turn<=0)p.cover=null;
  let dest=p.cover||p.goal||g.level.sites[1];
  p.way=g.nav.next(p,dest);
  if(p.cover)p.state='cover';
  else if(p.sees)p.state='engage';
  else if(p.search>0)p.state='search';
  if(p.rounds[p.weapon]<1||!p.sees&&p.rounds[p.weapon]<p.gun.mag*.34){
   if(!p.reserve[p.weapon])p.reserve[p.weapon]=p.gun.mag*2;
   action(g,p,'reload');
  }
 }
 const enemy=p.enemy,q=p.way||p,d=dist(p,q),goal=atan2(q.x-p.x,p.z-q.z);
 ai.fire=false;ai.ads=false;
 let yaw=goal,pitch=0,v=.69,strafe=0;
 if(enemy&&p.sees&&enemy.alive){
  const r=dist(p,enemy),noise=(.054-.017*tier)*(1+min(.9,r/45));
  const err=sin(g.time*4.51+p.id)*noise;
  yaw=atan2(enemy.x-p.x,p.z-enemy.z)+err;
  pitch=atan2(enemy.y+enemy.h*.69-p.y-p.h+.14,max(.1,r))+cos(g.time*4+p.id)*noise*.66;
  if(!p.cover&&r<19){v=r<4?-.18:.13;strafe=.48*sin(p.id*5.71+g.time*1.85)}
  if(!p.rest&&abs(angle(yaw-p.yaw))<.13&&abs(p.pitch-pitch)<.16&&p.delay<dt&&!p.trigger&&!p.reload&&r<39){
   ai.fire=true;p.burst++;
   if(p.burst>2+tier){p.rest=.6+random()*.55-tier*.16;p.burst=0}
  }
  ai.ads=r>10;
 }
 p.yaw+=clamp(angle(yaw-p.yaw),-dt*5,dt*5);p.pitch+=(pitch-p.pitch)*min(1,dt*9);
 if(!p.sees||p.cover){ai.z=d<.26?0:v*cos(goal-p.yaw);ai.x=d<.26?0:v*sin(goal-p.yaw)}
 else {ai.z=v;ai.x=strafe}
 if(p.reload)p.state='reload';
}
class Match{
 constructor(opt={}){
  this.mode=opt.mode||0;this.chapter=opt.chapter||0;
  this.map=this.mode===5?missions[this.chapter][1]:opt.map||0;
  this.tier=opt.tier??1;this.power=[.37,.63,.85][this.tier];
  this.level=mapData(this.map);this.nav=nav(this.level);
  this.time=0;this.remaining=this.mode===4?105:(opt.seconds||240);this.limit=opt.limit||25;
  this.score=[0,0];this.players=[];this.targets=[];this.shells=[];this.freeze=0;
  this.flags=this.level.sites.map(p=>({...p,value:0,team:-1}));this.stage=0;this.round=1;
  this.attacker=0;this.hold=0;this.network=opt.network;this.events=[];this.seq=0;
  if(this.network)return;
  const size=opt.size||3;
  this.me=this.add(opt.name||'Raven',0,false,opt.primary||0,opt.kit||0);
  this.me.gear=opt.gear||0;
  if(this.mode===0||this.mode===5&&this.chapter===0)this.plates();
  if(this.mode===5){
   this.stage=opt.resume?1:0;this.prepare();
  }else if(this.mode===0){
   for(let i=0;i<2;i++)this.add(calls[i],1,true,i);
  }else for(let i=1;i<2*size;i++)this.add(calls[i-1],this.mode===2?i:i%2,true,[0,1,4,5,2,0][i%6]);
 }
 add(name,team,bot,primary,kit){
  const p=player(this.players.length,name,team,bot,primary,kit);
  this.players.push(p);this.spawn(p,true);return p;
 }
 plates(){
  this.targets=[[-1.72,18.6],[0,14.2],[1.85,17.4]].map(([x,z])=>{
   const b={kind:'plate',x,z,w:.92,d:.16,y:0,h:1.99,t:1.99,l:x-.46,r:x+.46,f:z-.08,b:z+.08};
   this.level.walls.push(b);return {x,z,cool:0,body:b};
  });
  this.nav=nav(this.level);
 }
 spawn(p,fresh){
  const m=this.level;let choices=m.spawns[p.team%2],best=-1e6,chosen=choices[0];
  if(this.mode===2)choices=m.spawns.flat().concat([{x:20,z:18},{x:-20,z:-18}]);
  if(fresh&&(p.id===0||this.network))choices=[m.spawns[p.team%2][0]];
  for(const q of choices){
   if(!S.clear(m,q.x,0,q.z,.36,1.8))continue;
   let v=100;
   for(const a of this.players)if(a!==p&&a.alive)
    v=min(v,dist(q,a)+(a.team===p.team?0:-2));
   v+=random()*1.6;if(v>best){best=v;chosen=q}
  }
  reset(p,chosen);
 }
 emit(type,p,data={}){this.events.push({type,id:p?.id,seq:++this.seq,...data})}
 killed(p,q){if(this.mode===5&&q===this.me){this.emit('lost',p)}}
 prepare(){
  const h=this.chapter,m=missions[h];
  if(this.stage){for(let t of this.targets)t.body.gone=true;this.targets=[];if(h===2)for(const b of this.level.walls)if(b.kind==='drum'&&Math.abs(b.z)<21)b.gone=true}
  this.radio=m[this.stage?5:4];this.radioTime=7;
  if(h!==0||this.stage)this.wave();
  if(this.chapter===5&&this.stage)this.reinforce();this.objectives();
 }
 wave(){
  const count=3+Math.floor(this.chapter/2)+this.tier;
  for(let i=0;i<count;i++){
   const p=this.add(calls[i],1,true,[0,1,4,0,5,1,2][i]);p.shield=0;
   let q=this.level.sites[i%3];
   if(i<3){p.x=q.x;p.z=q.z;p.yaw=PI}
  }
 }
 checkpoint(){
  this.stage=1;this.radio=missions[this.chapter][5];this.radioTime=6;
  this.me.health=100;this.me.armor=20;this.me.frags=1;S.ammo(this.me);
  for(let t of this.targets)t.body.gone=true;this.targets=[];this.hold=0;this.emit('checkpoint',this.me);
  if(this.chapter===0)this.wave();
  // A second squad contests the uplink during the finale.
  if(this.chapter===5)this.reinforce();
 }
 reinforce(){
  for(let j=0;j<3;j++){
   let q=this.add(calls[(this.players.length+1)%calls.length],1,true,[0,4,1][j]);
   q.goal={x:12,z:0};q.search=16;
  }
 }
 objectives(dt=0){
  const h=this.chapter,p=this.me,a=this.level.sites;
  this.radioTime-=dt;
  if(!this.stage){
   const drums=this.level.walls.filter(b=>b.kind==='drum'&&!b.gone&&abs(b.z)<21);
   this.objective=['Hit the three plates','Recover the metro key','Destroy the fuel drums','Tag the radio shipment','Cut the west repeater','Upload the recording'][h];
   this.marker=[this.targets.find(t=>!t.cool),a[1],drums[0],{x:12,z:13},a[0],{x:12,z:0}][h];
   if(!this.marker||h!==0&&h!==2&&dist(p,this.marker)<2.46){this.checkpoint();this.objectives();return}
  }else{
   const left=this.players.filter(q=>q.bot&&q.alive);
   if(h===5&&this.hold<16){
    this.marker={x:12,z:0};if(dist(p,this.marker)<4)this.hold+=dt;
    this.objective='Defend the uplink • '+Math.ceil(16-this.hold)+'s';
   }else if(h===4&&!this.east){
    this.marker=a[2];this.objective='Cut the east repeater';if(dist(p,this.marker)<2.5)this.east=true;
   }else if(left.length){
    this.marker=left.sort((a,b)=>dist(p,a)-dist(p,b))[0];this.objective='Clear Black Veil • '+left.length+' left';
   }else{
    this.marker={x:0,z:-26};this.objective='Reach extraction';
    if(dist(p,this.marker)<3.45)this.finish(0);
   }
  }
 }
 finish(team){if(this.finished)return;this.finished=true;this.winner=team;this.emit('finish',null,{team})}
 award(team){
  if(++this.score[team]>=3){this.finish(team);return}
  this.freeze=3.2;this.notice=(team===0?'Shadowfall':'Black Veil')+' takes round '+this.round;
  this.pending=true;
 }
 demolition(dt){
  const living=this.players.filter(p=>p.alive),def=1-this.attacker;
  if(!living.some(p=>p.team===def))return this.award(this.attacker);
  if(!this.bomb&&(!living.some(p=>p.team===this.attacker)||this.remaining<=0))return this.award(def);
  if(this.bomb&&(this.fuse-=dt)<=0){
   this.emit('blast',null,{...this.bomb,y:1});return this.award(this.attacker);
  }
  let current=null;
  for(const p of living){
   if(p.team!==(this.bomb?def:this.attacker))continue;
   for(const site of this.bomb?[this.bomb]:[this.level.sites[0],this.level.sites[2]]){
    if(dist(p,site)<2.7){current=p;this.site=site;break}
   }if(current)break;
  }
  if(!current||current!==this.user)this.hold=0;
  this.user=current;if(current)this.hold+=dt;
  if(this.hold>=(this.bomb?3:2)){
   this.hold=0;if(this.bomb)return this.award(def);
   this.bomb=this.site;this.fuse=32;this.emit('armed',current);
  }
 }
 tick(dt){
  if(this.finished)return;
  if(this.freeze>0){
   this.freeze-=dt;if(this.freeze<=0&&this.pending){
    this.pending=false;this.round++;this.attacker=1-this.attacker;this.bomb=this.user=null;this.hold=0;
    this.shells=[];this.remaining=105;this.notice='';
    for(const p of this.players)this.spawn(p,true);
   }return;
  }
  this.time+=dt;if(this.mode!==0&&this.mode!==5)this.remaining-=dt;
  for(const t of this.targets)if(this.mode===0){
   t.cool=max(0,t.cool-dt);
   if(!t.cool&&t.body.gone){
    if(this.players.some(p=>Math.abs(t.x-p.x)<.86&&Math.abs(t.z-p.z)<.56))t.cool=.15;
    else t.body.gone=false;
   }
  }
  for(const p of this.players){
   if(p.offline)continue;
   if(!p.alive){
    if(this.mode!==4&&this.mode!==5&&(p.life-=dt)<=0)this.spawn(p,false);
    continue;
   }
   if(p.bot)think(this,p,dt);
   locomotion(this,p,dt);
   for(const q of this.players)if(q.id<p.id&&q.alive&&abs(q.y-p.y)<1.1){
    const d=dist(p,q);if(d<.71){
     let x=(p.x-q.x)/(d||1)||(!d?1:0),z=(p.z-q.z)/(d||1),v=(.71-d)*.5;
     S.travel(this.level,p,x*v,z*v);S.travel(this.level,q,-x*v,-z*v);
    }
   }
  }
  for(let j=this.shells.length-1;j>=0;j--){
   const s=this.shells[j];s.t+=dt;
   if(s.t>.93){this.shells.splice(j,1);blast(this,s.owner,s.x+s.dx*s.d,.44,s.z+s.dz*s.d)}
  }
  if(this.mode===5){if(this.me.alive)this.objectives(dt);return}
  if(this.mode===0)return;
  if(this.mode===4)return this.demolition(dt);
  if(this.mode===3){
   for(const f of this.flags){
    let blue=0,red=0;
    for(const p of this.players)if(p.alive&&dist(f,p)<3.05){if(p.team===0)blue++;else red++}
    if(!blue||!red)f.value=clamp(f.value+dt*(blue-red)*.32,-1,1);
    if(abs(f.value)>=1)f.team=f.value>0?0:1;
    if((f.team===0&&f.value<=0)||(f.team===1&&f.value>=0))f.team=-1;
    if(f.team>=0)this.score[f.team]+=dt*.62;
   }
  }
  if(this.mode===2){
   const [a,b]=[...this.players].sort((a,b)=>b.kills-a.kills);
   if(a.kills>=this.limit||this.remaining<=0)this.finish(a.kills===b.kills?-1:a.team);
  }else if(max(...this.score)>=this.limit||this.remaining<=0){
   const [a,b]=this.score.map(Math.floor);this.finish(a===b?-1:a>b?0:1);
  }
 }
}
Object.assign(S,{Match,missions,think});
})(globalThis.SF);
