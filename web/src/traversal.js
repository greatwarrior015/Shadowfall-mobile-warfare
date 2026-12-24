// Swept walking, support transitions, wave height, throwing and cover queries.
(function(S){
'use strict';
const {abs,cos,sin,min,max,hypot,floor,sqrt}=Math,{clamp}=S;
function clear(m,x,y,z,r,h){
 return abs(x)<1015-r&&abs(z)<1015-r&&y>=m.sample(x,z)-.015&&!m.area(x,z,r).some(b=>b.t>y+.002&&b.y<y+h-.002);
}
function travel(m,p,x,z){
 const n=Math.max(1,Math.ceil(Math.max(abs(x),abs(z))/.098)),r=p.r;
 for(let i=0;i<n;i++)for(let j=0;j<2;j++){
  let dx=j?0:x/n,dz=j?z/n:0;
  if(!(dx||dz))continue;
  let a=p.x+dx,b=p.z+dz,g=m.sample(a,b),base=m.sample(p.x,p.z);
  if(abs(a)>1014||abs(b)>1014)continue;
  let rise=g-base,feet=p.y,old=p.y;
  if(g>feet+.001){
   if(!p.grounded&&g>feet+.105||rise>(p.ride?.98:1.65)*abs(dx+dz)+.002)continue;
   feet=g;
  }
  if(p.grounded&&abs(base-old)<.021&&rise<0&&rise>-.17)feet=g;
  let blocked=false,boxes=m.area(a,b,r);
  for(let o of boxes){
   if(o.t<=feet+.002||o.y>=feet+p.h-.002)continue;
   if(p.grounded&&o.t-old<.243&&['step','floor','landing','bridge','pier','rampart'].includes(o.kind))feet=o.t;
   else{blocked=true;break}
  }
  if(blocked||feet!==old&&boxes.some(o=>o.t>feet+.002&&o.y<feet+p.h-.002))continue;
  p.x=a;p.z=b;p.y=feet;
 }
}
function vertical(m,p,dt){
 let g=m.sample(p.x,p.z),wave=-1.21+.054*sin(m.clock*1.7+p.x*.6+p.z*.31);
 if(!Number.isFinite(wave))wave=-1.21;
 let seabed=g;g=max(g,wave);
 let start=p.y,was=p.grounded;
 p.vy-=17.8*dt;let end=start+p.vy*dt;
 p.surface='grass';
 for(let b of m.area(p.x,p.z,p.r)){
  if(b.t<=start+.002&&b.t>g){g=b.t;p.surface=b.kind==='bridge'?'stone':'wood'}
  if(b.y>=start+p.h-.002&&end+p.h>b.y){end=b.y-p.h;p.vy=0}
 }
 p.grounded=false;
 if(end<=g+.001||was&&g>=start-.219&&p.vy<=0){
  if(p.vy<-4)p.land=clamp(-p.vy*.009,0,.14);
  if(p.vy<-12&&g>=0)p.impact=-p.vy;
  end=g;p.vy=0;p.grounded=true;
 }
 p.swim=seabed<-.84&&end<-.79;
 if(p.swim){p.ride=false;p.motor=0;p.stance=0;p.slide=0;p.surface='water';p.h=1.78}
 else if(end<.12)p.surface='water';
 else if(p.surface==='grass'&&(m.sample(p.x,p.z,m.road)>.28||p.y>154))p.surface='stone';
 p.y=end;
}
function enter(m,p){
 if(!p.grounded||p.ride)return;
 p.stance=0;p.slide=0;
 let dx=sin(p.yaw),dz=-cos(p.yaw);
 for(let b of m.area(p.x+.69*dx,p.z+.69*dz,p.r)){
  let h=b.t-p.y;
  if(h>.3&&h<1.58&&clear(m,p.x,b.t+.05,p.z,p.r,p.h)){
   p.vy=sqrt(35.6*(h+.12));p.mantle=.51;p.grounded=false;return;
  }
 }
 p.vy=p.swim?3.7:5.02;p.grounded=false;
}
function ray(m,x,y,z,dx,dy,dz,range){
 let d=range,object=null;
 const ix=1/(dx||1e-10),iy=1/(dy||1e-10),iz=1/(dz||1e-10);
 // Traverse each crossed spatial cell, including short diagonal corner crossings.
 let i=floor(x/16),j=floor(z/16),ax=dx>=0?1:-1,az=dz>=0?1:-1;
 let tx=dx?((i+(ax>0?1:0))*16-x)*ix:Infinity,tz=dz?((j+(az>0?1:0))*16-z)*iz:Infinity;
 for(let k=0;k<190;k++){
  const row=m.grid.get(i+512*j);
  if(row)for(let b of row){
   if(b.gone)continue;
   let a=(b.l-x)*ix,c=(b.r-x)*ix,f=(b.f-z)*iz,h=(b.b-z)*iz,u=(b.y-y)*iy,v=(b.t-y)*iy;
   let t=max(min(a,c),min(f,h),min(u,v),0);
   if(t<=min(max(a,c),max(f,h),max(u,v),d)){d=t;object=b}
  }
  if(min(tx,tz)>d)break;
  if(tx<tz){i+=ax;tx+=abs(ix)*16}else{j+=az;tz+=abs(iz)*16}
 }
 const surface=t=>y+dy*t-max(m.sample(x+dx*t,z+dz*t),-.02);
 for(let t=0;t<d;){
  let n=min(t+.96,d);
  if(surface(n)<0){
   for(let k=0;k<8;k++){let u=(t+n)*.5;if(surface(u)<0)n=u;else t=u}
   return {d:n,object:null};
  }
  t=n;
 }
 return {d,object};
}
function throwStep(g,s,dt){
 s.t+=dt;s.vy-=12.7*dt;
 for(const k of ['x','y','z']){
  const a='v'+k,u=s[k];s[k]+=s[a]*dt;
  if(!clear(g.level,s.x,s.y-.056,s.z,.056,.112)||s.y<.03){
   s[k]=u;s[a]*=-.4;s.vx*=.89;s.vz*=.89;
  }
 }
 if(s.t>=1.76){S.blast(g,s.owner,s.x,s.y,s.z);return false}
 return true;
}
S.coast={clear,travel,enter,vertical,ray,throwStep};
})(globalThis.SF);
