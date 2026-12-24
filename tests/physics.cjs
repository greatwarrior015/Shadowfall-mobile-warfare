const assert=require('node:assert/strict');require('../web/src/space.js');
const {maps,mapData,nav,clear,travel,vertical,enter,ray}=SF;
for(let id=0;id<maps.length;id++){
 const m=mapData(id),n=nav(m),f=n.field(m.spawns[0][0]);let cases=0;
 for(let p of [...m.sites,...m.spawns.flat()]){
  assert(p&&clear(m,p.x,0,p.z,.4,1.8),JSON.stringify(p));assert(f[n.near(p)]>=0);
 }
 for(let b of m.walls)for(let sign of [-1,1])for(let side of [0,1]){
  if(b.y>0||b.kind==='step'||b.kind==='deck')continue;
  let p={r:.36,h:1.78,x:b.x+(side?sign*(b.w/2+.6):0),z:b.z+(side?0:sign*(b.d/2+.6)),y:0,grounded:true};
  if(!clear(m,p.x,p.y,p.z,p.r,p.h))continue;
  travel(m,p,side?-sign*38:0,side?0:-sign*38);
  assert((side?p.x-b.x:p.z-b.z)*sign>.35);cases++;
 }
 let seed=8923,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 let p={...m.spawns[0][0],r:.36,h:1.78,vy:0,y:0,grounded:true,yaw:0};
 for(let i=0;i<8000;i++){
  p.yaw=random()*6.28;if(random()<.034)enter(m,p);
  travel(m,p,random()*3-1.5,random()*3-1.5);vertical(m,p,1/40);
  assert(clear(m,p.x,p.y,p.z,p.r,p.h));
 }
 console.log(maps[id],m.walls.length,cases,'faces + 8000 steps',m.sites);
}
