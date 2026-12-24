const assert=require('node:assert/strict');
require('../web/assets/topo.js');
for(let src of ['space','island','traversal','combat','match','expedition'])require('../web/src/'+src+'.js');
const t=new SF.Expedition({},{peace:true}),m=t.level,p=t.me;
console.log('Island',m.trees.length,'trees,',m.rocks.length,'boulders,',m.houses.length,'houses,',m.towers.length,'towers');
for(let a of SF.places){
 t.deploy(a.id);assert(SF.clear(m,p.x,p.y,p.z,p.r,p.h),a.name);
 p.input={z:1};for(let i=0;i<130;i++)t.tick(1/90);
 p.input={};for(let i=0;i<210;i++)t.tick(1/90);
 assert((1<<a.id)&t.link,'relay '+a.name+' '+p.x+' '+p.y+' '+p.z+' '+t.range);
}
console.log('All links',t.link,new SF.Expedition({},t.chart).link);
for(let b of m.houses){
 Object.assign(p,{x:b.x,y:b.y,z:b.z+b.d/2+1,grounded:true});
 for(let i=0;i<Math.floor((b.d+1.83)*10);i++){SF.travel(m,p,0,-.1);SF.vertical(m,p,1/90);assert(SF.clear(m,p.x,p.y,p.z,p.r,p.h))}
 assert(p.z<b.z-b.d/2,'house '+JSON.stringify(b));
}
console.log('House entrances clear');
for(const b of m.towers){
 Object.assign(p,{x:b.x-1.49,y:b.y,z:b.z+2.95,grounded:true});
 for(let k=0;k<b.count;k++){
  let s=k%2?1:-1;
  for(let j=0;j<59;j++){SF.travel(m,p,0,s*.1);SF.vertical(m,p,1/90)}
  assert(Math.abs(p.y-(b.y+(k+1)*2))<.015,'flight '+b.type+k+' '+p.y+' '+p.z);
  if(k<b.count-1)for(let j=0;j<30;j++){SF.travel(m,p,-s*.09933,0);SF.vertical(m,p,1/90)}
 }
}
console.log('Tower landings clear');
// Representative high speed approaches and line-of-fire checks. Deliberate
// entrances, low steps and the bridge surface are excluded from wall tests.
let faces=0;
for(const b of m.walls){
 if(!['facade','sill','station','tree','tank','post','truck','cabinet','rampart','crate','support','logs'].includes(b.kind))continue;
 for(let j=0;j<4;j++){
  const dx=[1,-1,0,0][j],dz=[0,0,1,-1][j],x=b.x-dx*(b.w/2+.75),z=b.z-dz*(b.d/2+.75),y=m.sample(x,z);
  if(!SF.clear(m,x,y,z,.36,1.78)||y+.91>b.t||y+.91<b.y||Math.abs(m.sample(b.x,b.z)-y)>.2)continue;
  const q={x,y,z,r:.36,h:1.78,grounded:true};
  const hit=SF.ray(m,x,y+.91,z,dx,0,dz,5);
  assert(hit.d<=.7501,'cover '+b.kind);
  SF.travel(m,q,dx*7,dz*7);
  assert((b.x-q.x)*dx+(b.z-q.z)*dz>=.35,'crossed '+b.kind);
  faces++;
 }
}
console.log(faces,'approach and ray pairs');
let rand=SF.rng(654);
for(let o of SF.places){
 t.deploy(o.id);
 for(let i=0;i<2200;i++){
  if(i%8===0)p.yaw=rand()*6.28;
  if(rand()<.028)SF.enter(m,p);
  SF.travel(m,p,rand()*1.95-.975,rand()*1.95-.975);
  SF.vertical(m,p,1/55);
  assert(SF.clear(m,p.x,p.y,p.z,p.r,p.h),'outside solid '+[o.name,p.x,p.y,p.z]);
 }
}
console.log('26,400 random moves with support checks');
t.deploy(2);p.x=-167;p.z=64;p.y=12.06;p.yaw=Math.PI/2;
SF.action(t,p,'cycle');assert(p.ride);p.input={z:1};
for(let j=0;j<1300;j++)t.tick(1/90);
assert(p.x>167&&p.ride&&p.speed>21,'crossing '+[p.x,p.z,p.y,p.speed]);
SF.action(t,p,'cycle');assert(!p.ride);
console.log('Bridge crossed by bike, acceleration and dismount');
t.deploy(1);p.x=0;p.z=250;p.y=.3;p.input={z:1};
for(let j=0;j<125;j++)t.tick(1/90);
assert(p.swim&&p.y> -1.36&&p.y<-.8);
console.log('Water entry, floating and swimming');
t.deploy(0);t.events=[];SF.action(t,p,'gear');assert(t.shells.length===1);
for(let i=0;i<180;i++)t.tick(1/90);
assert(t.events.some(e=>e.type==='blast')&&!t.shells.length);
console.log('Throwable and blast');
let combat=new SF.Expedition({tier:1});combat.deploy(3);
for(let j=0;j<90*45;j++)combat.tick(1/90);
let shots=combat.events.filter(e=>e.type==='shot');
console.log('Patrol fire',shots.length,'deaths',combat.me.deaths);
assert(shots.length>0);
