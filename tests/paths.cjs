// Conservative dry-land connectivity. Each edge follows one heightfield edge,
// stays clear of inflated scenery bounds and avoids cliffs and deep water.
const assert=require('node:assert/strict');
require('../web/assets/topo.js');for(let f of ['space','island','traversal'])require('../web/src/'+f+'.js');
const m=SF.island(),N=513,h=m.h,L=h.length,pred=new Int32Array(L).fill(-1),block=new Uint8Array(L);
const id=(x,z)=>Math.round((x+1024)/4)+Math.round((z+1024)/4)*N;
const X=k=>(k%N)*4-1024,Z=k=>Math.floor(k/N)*4-1024;
for(let b of m.walls){
 if(b.kind==='bridge'||(b.kind==='rampart'&&b.h<5))continue;
 const a=Math.ceil((b.l+1024-2.45)/4),c=Math.floor((b.r+1024+2.45)/4);
 const d=Math.ceil((b.f+1024-2.45)/4),e=Math.floor((b.b+1024+2.45)/4);
 for(let i=a;i<=c;i++)for(let j=d;j<=e;j++)block[i+j*N]=1;
}
let start=id(-143,463),queue=new Int32Array(L),head=0,tail=1;
queue[0]=start;pred[start]=start;
while(head<tail){
 const k=queue[head++];
 for(let u of [k-1,k+1,k-N,k+N]){
  if(pred[u]>=0||block[u]||h[u]<.25||Math.abs(h[u]-h[k])>4.21)continue;
  pred[u]=k;queue[tail++]=u;
 }
}
let end=0;
for(let k=0;k<L;k++)if(pred[k]>=0&&h[k]>h[end])end=k;
let globalMax=h.reduce((a,b)=>Math.max(a,b),0);console.log('Highest land',globalMax);
let nodes=[...SF.places,{name:'Summit',x:X(end),z:Z(end)}];
let total=0;
for(let o of nodes){
 let at=-1,best=1e9;
 for(let i=0;i<tail;i++){
  let k=queue[i],d=(X(k)-o.x)**2+(Z(k)-o.z)**2;
  if(d<best){best=d;at=k}
 }
 let path=[];
 while(at!==start){path.push(at);at=pred[at]}
 assert(best<=28*28,'separated '+o.name+' distance '+Math.sqrt(best));
 const p={x:X(start),z:Z(start),y:h[start],r:.36,h:1.78,grounded:true,vy:0};
 for(const k of path.reverse()){
  const dx=(X(k)-p.x)/40,dz=(Z(k)-p.z)/40;
  for(let j=0;j<40;j++){SF.travel(m,p,dx,dz);SF.vertical(m,p,.016)}
  assert(Math.hypot(X(k)-p.x,Z(k)-p.z)<.04,'blocked '+o.name+' '+[X(k),Z(k),p.x,p.z]);
 }
 total+=path.length*4;
 console.log(o.name,'route',path.length*4,'m, centre offset',Math.sqrt(best).toFixed(1),'m');
}
console.log('Traversed',total,'metres including repeat segments. Highest reachable ground',h[end].toFixed(1),'m');

assert(globalMax-h[end]<1,'unreachable summit');
