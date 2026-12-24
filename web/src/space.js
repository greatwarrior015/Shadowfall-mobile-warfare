// Metres. Y is up. Forward at yaw zero is negative Z. Shared with the match server.
(function(S){
'use strict';
const {abs,min,max,hypot,floor,sin,cos}=Math;
const maps=['Desert Outpost','Urban Crisis','Black Harbor','Frozen Frontier','Operation Nightfall'];
const clamp=(n,a,b)=>max(a,min(n,b)), dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function mapData(id){
 const walls=[],sites=[],art=[];
 function part(kind,x,z,w,d,h,y=0,tag=''){
  const b={kind,x,z,w,d,y,h,tag,l:x-w/2,r:x+w/2,f:z-d/2,b:z+d/2,t:y+h};
  walls.push(b); return b;
 }
 function house(x,z,w,d,tag,level=1){
  // The portal and overhead slab are separate solids. Interior is navigable.
  const a=w/2,c=d/2,H=3.45,L=level*H;
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    part('wall',x+k*(a+1.16)/2,z+s*c,a-1.16,.33,H,0,tag);
    part('wall',x+s*a,z+k*(c+1.05)/2,.33,c-1.05,H,0,tag);
   }
   part('lintel',x,z+s*c,2.32,.33,.96,2.49);
   part('lintel',x+s*a,z,.33,2.1,.96,2.49);
  }
  part('roof',x,z,w+.6,d+.6,.34,H);
  if(level>1)part('upper',x,z,w,d,L-H,3.79,tag);
  art.push({kind:'house',x,z,w,d,tag,h:L+.34});
  part('case',x-a+1.05,z+c-1.13,1.55,1.46,1.41);
 }
 function bin(x,z,turn=0,tag='ox'){
  part('freight',x,z,turn?2.6:6.35,turn?6.35:2.6,2.66,0,tag);
 }
 function pad(x,z,turn=0){
  part('barrier',x,z,turn?.61:3.85,turn?3.85:.61,1.08);
 }
 function truck(x,z){part('truck',x,z,2.36,5.22,2.03)}
 function stack(x,z,h=1.28){part('case',x,z,1.65,1.5,h)}
 function drum(x,z){part('drum',x,z,.77,.77,1.05)}
 function terrace(x,z,dir){
  part('deck',x,z,5.6,5,1.98);
  for(let j=0;j<9;j++)part('step',x,z+dir*(2.75+j*.5),2.25,.5,.198*(9-j));
  part('barrier',x,z-dir*2.14,4,.51,.89,1.98);
 }
 for(const s of [-1,1]){
  part('perimeter',s*23.3,0,.6,61, id===2&&s===1?1.35:3.25);
  part('perimeter',0,30.3*s,47,.6,3.25);
  for(const k of [-1,1]){
   part('pole',k*21.65,23.4*s,.36,.36,9);
   pad(11*k,23*s); stack(18.5*k,26.1*s);
  }
  if(id===0){bin(-s*5.45,21*s,0,s===1?'blue':'ox');pad(4.8*s,21*s)}
  if(id===1){truck(-s*5.8,21*s);pad(s*4.7,s*19);stack(-s*3.7,22.7*s)}
  if(id===2){bin(s*6.1,20.9*s,0,'blue');stack(-s*4.65,s*20.4,1.48);stack(-s*6.41,s*20.4,2.43)}
  if(id===3){pad(s*5,20.8*s);pad(-s*5,20.8*s);stack(s*8,21.2*s)}
  if(id===4){stack(-s*5,21.3*s);bin(s*5.36,21.4*s,0,'ox');pad(-s*4.82,s*19.8)}
  drum(-s*8,19*s);
 }
 switch(id){
  case 0:
   house(-13,11,8,11,'01'); house(13,-11,8,11,'02');
   house(14,12.2,8,8.6,'OPS',2);house(-14,-12.2,8,8.6,'HQ',2);
   truck(5.2,13.3);truck(-5.2,-13.3);
   bin(-6,3,1,'blue');bin(6,-3,1);
   pad(-1,9);pad(1,-9); stack(3.25,4.7);stack(-3.25,-4.7);
   terrace(-19,1.4,-1);terrace(19,-1.4,1);
   break;
  case 1:
   house(0,0,9,10,'METRO',3);
   for(const s of [-1,1]){
    house(14*s,15*s,9,9,'07',4);house(14*s,-9*s,9,12,'18',2);
    truck(6.8*s,-2*s);stack(-2*s,13*s);pad(-5.6*s,8*s);
    bin(-15*s,18*s);terrace(18*s,3*s,1*s);
   } break;
  case 2:
   house(-15,1,10,14,'PORT',2);house(12,13,10,8,'04');
   house(13,-14,9,9,'05');
   bin(-13,-15);bin(-14,15,1);truck(-6,10);terrace(-6,-13,1);
   for(const s of [-1,1]){bin(4*s,-3*s,1,s<0?'blue':'ox');pad(1,10*s);bin(14*s,2*s,0,'blue');}
   break;
  case 3:
   house(-12,0,8,12,'LAB',2);house(12,0,8,12,'DNA',2);
   for(const s of [-1,1]){bin(6*s,12*s);truck(-13*s,14*s);pad(-4*s,8*s,1);stack(1.8*s,5*s);terrace(18*s,-14*s,1*s);}
   break;
  case 4:
   for(const s of [-1,1]){
    house(9*s,12*s,9,10,'09',3);house(13*s,-10*s,10,8,'13',4);
    truck(18*s,7*s);bin(6*s,-1*s,1,'blue');pad(1*s,8*s);terrace(18*s,-1*s,1*s);
    stack(2.4*s,-14*s);drum(3*s,-12*s);
   }break;
 }
 for(const s of [-1,1]){stack(8*s,26.4*s);drum(6*s,26*s)}
 // Pick a clear marker even on maps with different central lanes.
 const spawns=[[],[]];
 const level={id,walls,sites,art,spawns};
 for(let team=0;team<2;team++)for(const x of [0,3,-3,12,-12,16,-16]){
  const p={x,z:team?-27:27}; if(clear(level,x,0,p.z,.43,1.9))spawns[team].push(p);
 }
 for(const x of [-12,0,12]){
  let best=Infinity,spot;
  for(let j=-6;j<=6;j++)for(let k=-6;k<=6;k++){
   let d=hypot(j,k); if(d>=best||!clear(level,x+j,0,k,1.4,2))continue;
   best=d;spot={x:x+j,z:k};
  }
  sites.push(spot);
 }
 return level;
}
function overlaps(b,x,z,r){return x+r>b.l&&x-r<b.r&&z+r>b.f&&z-r<b.b}
function clear(level,x,y,z,r,h){
 if(level.world)return S.coast.clear(level,x,y,z,r,h);
 if(abs(x)>23-r||abs(z)>30-r)return false;
 for(const b of level.walls)if(!b.gone&&b.t>y+.001&&b.y<y+h-.001&&overlaps(b,x,z,r))return false;
 return true;
}
// Resolve each horizontal component in small increments. Only a step or explicit
// mantle can raise the body. Recheck the entire capsule envelope at the new height.
function travel(level,p,x,z){
 if(level.world)return S.coast.travel(level,p,x,z);
 let n=max(1,Math.ceil(max(abs(x),abs(z))/.095)), r=p.r;
 for(let i=0;i<n;i++)for(let axis=0;axis<2;axis++){
  if(!(axis?z:x))continue;
  const a=p.x+(axis?0:x/n),c=p.z+(axis?z/n:0);
  if(abs(a)>23-r||abs(c)>30-r)continue;
  let lift=0,blocked=false;
  for(const b of level.walls)if(!b.gone&&b.t>p.y+.001&&b.y<p.y+p.h-.001&&overlaps(b,a,c,r)){
   if(b.t-p.y<=.233&&p.grounded&&b.kind==='step'||b.t-p.y<=.233&&p.grounded&&b.kind==='deck')lift=max(lift,b.t-p.y);
   else{blocked=true;break}
  }
  if(!blocked&&(!lift||clear(level,a,p.y+lift,c,r,p.h))){p.x=a;p.z=c;p.y+=lift}
 }
}
function vertical(level,p,dt){
 if(level.world)return S.coast.vertical(level,p,dt);
 p.vy-=19*dt; let y=p.y+p.vy*dt;
 p.grounded=false;
 for(const b of level.walls)if(!b.gone&&overlaps(b,p.x,p.z,p.r)){
  if(p.y>=b.t-.001&&y<b.t){y=b.t;p.vy=0;p.grounded=true}
  if(p.y+p.h<=b.y+.001&&y+p.h>b.y){y=b.y-p.h;p.vy=0}
 }
 if(y<=0){y=p.vy=0;p.grounded=true}
 p.y=y;
}
function enter(level,p){
 if(level.world)return S.coast.enter(level,p);
 if(!p.grounded)return;
 p.stance=0;p.slide=0;
 const dx=sin(p.yaw),dz=-cos(p.yaw);
 for(const b of level.walls)if(!b.gone&&overlaps(b,p.x+dx*.68,p.z+dz*.68,p.r)&&b.t>p.y+.28&&b.t-p.y<1.56&&b.kind!=='perimeter'){
  if(clear(level,p.x,b.t+.025,p.z,p.r,p.h)){
   p.vy=Math.sqrt(38*(b.t-p.y+.065));p.mantle=.56;p.grounded=false;return;
  }
 }
 p.vy=4.98;p.grounded=false;
}
function ray(level,x,y,z,dx,dy,dz,range){
 if(level.world)return S.coast.ray(level,x,y,z,dx,dy,dz,range);
 let near=range,object=null;
 const ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10);
 for(const b of level.walls){
  if(b.gone||b.kind==='plate')continue;
  let a=(b.l-x)*ix,c=(b.r-x)*ix,d=(b.f-z)*iz,e=(b.b-z)*iz;
  let t=max(min(a,c),min(d,e),0),f=min(max(a,c),max(d,e),near);
  if(t>f)continue;
  a=(b.y-y)*iy;c=(b.t-y)*iy;t=max(t,min(a,c));
  if(t<=min(f,max(a,c))){near=t;object=b}
 }
 if(dy<0&&-y/dy<near){near=-y/dy;object=null}
 return {d:near,object};
}
function visible(m,p,q){
 let x=q.x-p.x,z=q.z-p.z,y=(q.y||0)+(q.h||1.7)*.71-(p.y+p.h-.14),d=hypot(x,y,z)||.01;
 return ray(m,p.x,p.y+p.h-.14,p.z,x/d,y/d,z/d,d).d>=d-.025;
}
// Unit grid flow fields. Bots use the same radius as the movement solver.
function nav(level){
 const N=47*61,open=new Uint8Array(N),queue=new Int16Array(N);
 for(let i=0;i<N;i++)open[i]=+clear(level,i%47-23,0,floor(i/47)-30,.44,1.77);
 function key(p){return Math.round(p.x)+23+(Math.round(p.z)+30)*47}
 function near(p){
  let c=key(p);if(open[c])return c;
  let best=Infinity,at;
  for(let i=0;i<N;i++)if(open[i]){const d=(i%47-23-p.x)**2+(floor(i/47)-30-p.z)**2;if(d<best){best=d;at=i}}
  return at;
 }
 const cache=new Map();
 function field(to){
  let dest=near(to);if(cache.has(dest))return cache.get(dest);
  const delta=new Int16Array(N).fill(-1);queue[0]=dest;delta[dest]=0;
  let n=1;
  for(let j=0;j<n;j++){
   const i=queue[j];for(const h of [1,-1,47,-47])if(open[i+h]&&delta[i+h]===-1){
    queue[n++]=i+h;delta[i+h]=delta[i]+1;
   }
  }
  if(cache.size>28)cache.clear();
  cache.set(dest,delta);return delta;
 }
 return {open,near,field,next(p,q){
  const i=near(p),f=field(q);let best=i;
  for(const j of [i+1,i-1,i-47,i+47])if(f[j]>=0&&f[j]<f[best])best=j;
  if(i===best)return q;
  return {x:best%47-23,z:floor(best/47)-30};
 }};
}
Object.assign(S,{maps,clamp,dist,mapData,clear,travel,vertical,enter,ray,visible,nav});
})(globalThis.SF=globalThis.SF||{});
