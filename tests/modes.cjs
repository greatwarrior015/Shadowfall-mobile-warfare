const assert=require('node:assert/strict');
for(const f of ['space','combat','match'])require('../web/src/'+f+'.js');
let seed=127;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const {Match,action,shoot,clear,enter,travel,vertical,damage}=SF;
function tick(g,t,dt=.02){for(let j=0;j<Math.ceil(t/dt);j++)g.tick(dt)}
function range(mode=0){
 const g=new Match({mode});g.players.length=1;return g;
}
for(let i=0;i<7;i++){
 const g=range(),p=g.me;
 if(i===6)action(g,p,'swap');else for(let n=0;n<i;n++)action(g,p,'cycle');
 tick(g,.42);assert.equal(p.weapon,i);let m=p.gun.mag;
 p.input={fire:true};tick(g,.03);assert.equal(p.rounds[i],m-1);
 p.input={};action(g,p,'reload');assert(p.reload>0);tick(g,p.gun.reload+.1);assert.equal(p.rounds[i],m);
}
console.log('7 load, fire and reload tests passed');
{
 let g=range(),p=g.me;p.input={z:1,sprint:true};tick(g,.51);
 assert(p.run===2);action(g,p,'crouch');tick(g,.12);assert(p.slide>0);tick(g,.75);
 p.input={};action(g,p,'prone');tick(g,.28);assert(p.h<.64);
 action(g,p,'prone');tick(g,.37);assert(p.h>1.77);
 p.x=3.7;p.z=22;p.yaw=0;p.input={z:1};tick(g,.38);assert(p.z>21.61);
 action(g,p,'jump');let y=0;
 for(let j=0;j<60;j++){g.tick(1/90);y=Math.max(p.y,y)}
 assert(y>1&&p.z<21,'mantle '+y+' '+p.z);
 console.log('Sprint, slide, crouch, prone and mantle passed');
}
{
 let g=new Match({mode:1,size:1,limit:2});let [p,q]=g.players;
 Object.assign(q,{bot:false,shield:0,x:0,z:22});p.aim=1;p.pitch=0;
 for(let j=0;j<8&&q.alive;j++){p.kick=p.drift=0;shoot(g,p)}
 assert(!q.alive&&g.score[0]===1);tick(g,2.8);assert(q.alive&&q.health===100);
 q.shield=0;damage(g,p,q,500);g.tick(.01);assert(g.finished&&g.winner===0);
}
{
 let g=new Match({mode:2,size:2,limit:2});let [p,q,r]=g.players;
 q.shield=r.shield=0;damage(g,p,q,250);damage(g,p,r,250);g.tick(.01);assert(g.finished&&g.winner===0);
}
{
 let g=new Match({mode:3,size:1,limit:3});let [p,q]=g.players;q.bot=false;
 Object.assign(p,g.level.sites[1]);tick(g,11);assert(g.finished&&g.winner===0);
}
{
 let g=new Match({mode:4,size:1});let [p,q]=g.players;q.bot=false;
 Object.assign(p,g.level.sites[0]);tick(g,2.4);assert(g.bomb);
 p.z=10;Object.assign(q,g.bomb);tick(g,3.4);assert(g.pending&&g.score[1]===1);
 tick(g,3.3);assert(g.attacker===1&&!g.bomb);Object.assign(q,g.level.sites[2]);tick(g,36);
 assert.equal(g.score[1],2);tick(g,3.4);p.shield=0;damage(g,q,p,500);tick(g,.05);assert(g.finished&&g.winner===1);
}
console.log('Match scoring, respawn, FFA, capture, plant, defuse, detonation, side swap and elimination passed');
for(let i=0;i<6;i++){
 const g=new Match({mode:5,chapter:i}),p=g.me;
 if(i===0){
  for(let t of [...g.targets]){
   p.yaw=Math.atan2(t.x-p.x,p.z-t.z);p.pitch=0;p.aim=1;p.kick=p.drift=0;
   shoot(g,p);assert(t.cool,'plate '+t.x);g.tick(.02);
  }
 }else if(i===2){
  for(let n=0;n<3&&g.marker?.kind==='drum';n++){
   let o=g.marker;p.x=o.x;p.z=o.z-Math.sign(o.z)*7;p.yaw=o.z>0?Math.PI:0;p.pitch=-.154;p.kick=p.drift=0;p.shield=10;shoot(g,p);assert(o.gone);g.tick(.02);
  }
 }else{p.x=g.marker.x;p.z=g.marker.z;g.tick(.02)}
 assert(g.stage===1,'chapter '+i);assert(g.events.some(e=>e.type==='checkpoint'));
 const resume=new Match({mode:5,chapter:i,resume:true});assert(resume.players.length>2);assert(resume.stage===1);
 assert(g.players.every(q=>clear(g.level,q.x,q.y,q.z,q.r,q.h)));
 for(let q of g.players.slice(1)){q.shield=0;damage(g,p,q,333)}
 for(let j=0;j<5&&!g.finished;j++){
  assert(g.marker);p.x=g.marker.x;p.z=g.marker.z;tick(g,i===5?17:.1);
 }
 assert(g.finished&&g.winner===0,'Extraction chapter '+i);console.log('Chapter',i+1,'checkpoint, resume, extraction passed');
}
for(let id=0;id<5;id++){
 let g=new Match({mode:1,map:id,size:3,tier:1,seconds:40});
 for(let i=0;i<1350&&!g.finished;i++){
  g.tick(1/30);
  for(const p of g.players)assert(clear(g.level,p.x,p.y,p.z,p.r,p.h)&&Number.isFinite(p.x));
 }
 assert(g.finished);
 console.log(SF.maps[id],'full AI clock, total kills',g.score[0]+g.score[1], 'shot events',g.events.filter(e=>e.type==='shot').length);
}
