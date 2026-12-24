// Vesper Coast. The terrain, building plan and broad phase are independent of Three.js.
// All horizontal and vertical coordinates are metres. Elevation zero is mean sea level.
(function(S){
'use strict';
const {abs,cos,sin,floor,sqrt,min,max,hypot,PI}=Math,{clamp,dist}=S;
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function hash(x,y){
 let n=Math.imul(x,197731)^Math.imul(y,55313)^30512671;
 n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return ((n^n>>>16)>>>0)/4294967296;
}
const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),ease=(a,b,t)=>smooth(clamp((t-a)/(b-a),0,1));
function noise(x,z){
 let i=floor(x),j=floor(z),s=smooth(x-i),t=smooth(z-j);
 return mix(mix(hash(i,j),hash(i+1,j),s),mix(hash(i,j+1),hash(i+1,j+1),s),t);
}
const places=[
 ['Gullwatch',-157,486,39,28,'light','Start at the keeper’s bluff. The lighthouse stairs lead to the lantern deck.'],
 ['Old Landing',-155,265,3,37,'port','Search the red boathouses. Cross the inlet by swimming or use Crown Bridge.'],
 ['Crown Bridge',-167,64,12,36,'bridge','The highway across the fjord. Follow the steel cables to the east bank.'],
 ['Wick Ferry',153,289,3,37,'port','The ferry quay supplies the eastern villages. Check the waterfront crates.'],
 ['Abbey Point',181,-134,34,46,'abbey','Climb the steeple for a clear view of the pass.'],
 ['Copper Mill',510,28,58,47,'mill','Cross the timber yard to reach the processing shed.'],
 ['North Array',-517,-491,191,43,'radar','The station looks down on the western slopes. Patrols guard the radar dome.'],
 ['Hearthstead',451,545,25,48,'farm','The old farm and its turbines mark the south trail.'],
 ['Sable Fort',-548,14,78,49,'fort','Climb the watchtower and walk the parapet above the ruined gate.'],
 ['White Pass',22,-716,200,32,'pass','The last refuge before the snowline. Reach the climbing lodge on the ridge.'],
 ['East Peak',478,-492,168,30,'east','A wind station covers the eastern saddle. Look for the survey hut.'],
 ['Raven Wood',-535,472,51,34,'wood','Follow the logging road between the two sawyers’ cottages.']
].map(([name,x,z,y,r,type,desc],id)=>({name,x,z,y,r,type,id,desc}));
const bends=[[0,[-186,410],[-173,344],1],[1,[-155,166],2],[2,[-165,-119],[-232,-267],[-408,-243],6],[6,[-282,-594],9],[9,[210,-641],10],[10,[398,-282],5],[10,[308,-360],4],[5,[615,246],7],[7,[294,421],3],[3,[162,180],[166,64],4],[4,[251,23],5],[8,[-631,234],11],[11,[-322,558],0],[8,[-347,135],2],[8,[-484,-208],6],[11,[-638,615],[-516,708],[-314,680],0],[4,[109,-338],[98,-488],9]];
const roads=bends.map(row=>row.map(p=>Array.isArray(p)?{x:p[0],z:p[1]}:places[p]));
const peaks=[[-292,-427,145,96],[-408,-601,175,135],[-555,-443,213,147],[32,-722,241,215],[410,-561,180,164],[697,-331,221,99],[-692,-206,154,106],[558,320,98,122],[-606,101,93,123],[-348,465,85,111],[-572,520,61,132],[224,-420,165,131],[374,147,103,107]];
function raw(x,z){
 const n=noise(x/73,z/73)-.5,mid=noise(x/27,z/27)-.5,rough=noise(x/11,z/11)-.5;
 const r=hypot(x,z),coast=848-r+112*(noise(x/166,z/166)-.47)+n*47+mid*17+rough*6;
 const inlet=max(abs(x-9*sin(z*.025))-117-17*sin(z*.012)-16*sin(z*.036)-28*n,-267-z+29*n);
 const shore=min(coast,inlet);
 let mt=0;
 for(const [a,b,h,w] of peaks){
  const dx=x-a,dz=z-b;
  let delta=(dx*dx+dz*dz)/(w*w);if(delta<7)mt=max(mt,h/(1+delta*.97));
 }
 const ridge=(1-abs(noise(x/127,z/127)-.5)*2),detail=.29*ridge+.31*n+.123*mid+.064*rough;
 const crags=ease(-210,-620,z);
 const hills=max(6,mt*(.89+detail)+6+12*n+5*mid+2*rough+crags*(12+72*Math.abs(mid)+54*Math.abs(n)+14*rough));
 let h=shore<0?max(-21,shore*.33):hills*ease(-2,165,shore)*.87+min(12,shore*.143)+rough*.46;
 let road=0;
 if(z< -314)h=min(h,291);
 if(abs(z-64)<43){
  if(abs(x)>100)h=mix(h,12,ease(43,12,abs(z-64))*ease(101,142,abs(x))*ease(243,172,abs(x)));
  if(abs(x)<176&&abs(z-64)<7)road=1;
 }
 for(const p of places){
  let d=hypot(x-p.x,z-p.z);
  if(d<p.r+86)h=mix(h,p.y,ease(p.r+(p.z< -330?86:52),p.r,d));
  if(d<p.r+4)road=max(road,ease(5,1,abs(x-p.x)),ease(6,1,abs(z-p.z))*.86);
 }
 return [h,road];
}
const span=1024,step=4,N=513,cell=(x,z)=>floor(x/16)+floor(z/16)*512;
function terrain(){
 let h=new Float32Array(N*N),road=new Float32Array(N*N);
 if(globalThis.VESPER_DATA){
  let src=atob(globalThis.VESPER_DATA);
  for(let i=0,j=0;i<h.length;i++,j+=3){h[i]=(src.charCodeAt(j)+256*src.charCodeAt(j+1))/200-30;road[i]=src.charCodeAt(j+2)/255}
 }else{
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
  const [y,d]=raw(i*4-span,j*4-span);h[k]=y;road[k]=d;
 }
 // Survey road profiles separately from the peaks. A graded bed and two
 // sloping shoulders remove impassable gradients without flattening a whole valley.
 const dist2=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const minD=new Float32Array(h.length).fill(1000),routeH=h.slice();
 for(let line of roads){
  let length=0,marks=[0];
  for(let i=1;i<line.length;i++){length+=dist2(line[i],line[i-1]);marks.push(length)}
  const source=line[0],end=line[line.length-1];
  let initial=source.y??12,final=end.y??12;
  if(source.id===0&&end.id===1)initial=39;
  for(let i=1;i<line.length;i++){
   let a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
   let L=floor((min(a.x,b.x)-54+span)/4),R=floor((max(a.x,b.x)+54+span)/4);
   let B=floor((min(a.z,b.z)-54+span)/4),U=floor((max(a.z,b.z)+54+span)/4);
   const startMargin=source.r??30,endMargin=end.r??30;
   for(let v=B;v<=U;v++)for(let u=L;u<=R;u++){
    let x=u*4-span-a.x,z=v*4-span-a.z,t=clamp((x*dx+z*dz)/len,0,1);
    let d=hypot(x-t*dx,z-t*dz),k=u+v*N;
    if(d<8)road[k]=max(road[k],ease(7,2,d));
    if(d<minD[k]&&d<54){
     const s=clamp((marks[i-1]+t*sqrt(len)-startMargin)/max(1,length-startMargin-endMargin),0,1);
     let grade=mix(initial,final,s);
     const weight=ease(54,9,d);
     // Preserve the natural shape beside the low coastal tracks.
     if(a.z< -240||b.z< -240||source.id===6||end.id===6||source.id===10||end.id===10){
      minD[k]=d;routeH[k]=mix(h[k],grade,weight);
     }
    }
   }
  }
 }
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
  if(minD[k]>=54)continue;
  const x=i*4-span,z=j*4-span;
  if(places.some(p=>hypot(x-p.x,z-p.z)<p.r+1))continue;
  h[k]=routeH[k];
 }
 // White Pass summit spur. Keep the wind scoured crest connected to the
 // back of the lodge, with an intermediate bench before the last climb.
 for(let z=-724;z<=-616;z+=4)for(let x=-12;x<=124;x+=4){
  const k=(z+span)/4*N+(x+span)/4;
  const px=clamp(x,24,92),pz=clamp(z,-680,-644);
  const d1=hypot(x-px,z+680),d2=hypot(x-92,z-pz);
  const d=min(d1,d2),alt=d1<d2?200+max(0,px-34)*.661:238.338+(pz+680)*.59;
  h[k]=mix(h[k],alt,ease(19,6,d));
  road[k]=max(road[k],ease(6,1,d)*.67);
 }
 for(let pass=0;pass<3;pass++){
  let old=h.slice();
  for(let i=N+1;i<h.length-N-1;i++)if(road[i]>.01)h[i]=mix(old[i],(old[i-1]+old[i+1]+old[i-N]+old[i+N]+old[i]*3)/7,road[i]);
 }
 }
 function sample(x,z,f=h){
  let a=clamp((x+span)/step,0,511.9999),b=clamp((z+span)/step,0,511.9999),i=floor(a),j=floor(b),k=i+j*N;
  a-=i;b-=j;
  return a+b<1?f[k]*(1-a-b)+f[k+1]*a+f[k+N]*b:f[k+N+1]*(a+b-1)+f[k+1]*(1-b)+f[k+N]*(1-a);
 }
 return {h,road,sample};
}
let field;
function island(){
 const {h,road,sample}=field??=terrain(),random=rng(7429);
 const grid=new Map(),walls=[],art=[],trees=[],rocks=[],houses=[],props=[],towers=[],interiors=[];
 function add(kind,x,y,z,w,height,d,data){
  const b={x,y,z,kind,w,h:height,d,l:x-w*.5,r:x+w*.5,f:z-d*.5,b:z+d*.5,t:y+height,data,idx:walls.length};
  walls.push(b);
  for(let i=floor(b.l/16);i<=floor(b.r/16);i++)for(let j=floor(b.f/16);j<=floor(b.b/16);j++){
   let key=i+j*512;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(b);
  }
  return b;
 }
 const near=(x,z)=>grid.get(cell(x,z))||[];
 function area(x,z,r){
  const boxes=[];
  for(let i=floor((x-r)/16);i<=floor((x+r)/16);i++)for(let j=floor((z-r)/16);j<=floor((z+r)/16);j++){
   let objects=grid.get(i+j*512);if(objects)for(let b of objects)
   if(!b.gone&&x+r>b.l&&x-r<b.r&&z+r>b.f&&z-r<b.b&&!boxes.includes(b))boxes.push(b);
  }
  return boxes;
 }
 function house(x,y,z,style=0,w=9,d=9,H=3.85){
  const a=w/2,b=d/2;
  art.push({x,z,w,d});const o={x,y,z,w,d,H,style};houses.push(o);
  interiors.push(o);
  add('floor',x,y-.55,z,w+.5,.69,d+.5);
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    add('facade',x+s*(a+1.04)*.5,y,z+b*k,a-1.04,H,.32,o);
    add('sill',x+a*k,y,z+s*(b+1.11)*.5,.31,H,b-1.11,o);
   }
   add('beam',x,y+2.68,z+b*s,2.12,H-2.68,.33,o);
   add('panel',x+a*s,y,z,.31,1,2.24,o);
   add('panel',x+a*s,y+2.42,z,.31,H-2.42,2.24,o);
  }
  add('loft',x,y+H,z,w+.45,.19,d+.45,o);
  add('cabinet',x+a-1.05,y,z-b+1.24,1.14,1.85,1.4);
  if(w>8)add('table',x-a+1.43,y,z+1.84,1.44,1.04,2.36);
 }
 function tower(x,y,z,type,count){
  // A square stairwell with overlapping landings. The high platform is reached from the last flight.
  towers.push({x,y,z,type,count});
  const radius=3.16;
  if(type==='lantern'||type==='bell'||type==='keep'){
   const H=count*2;
   for(let d of [-1,1]){
    add('shaft',x+d*3.49,y,z,.38,H,8.28);
    for(let s of [-1,1])add('shaft',x+d*2.42,y,z+s*4.01,2.42,H,.33);
   }
   for(let s of [-1,1])add('shaft',x,y+2.94,z+s*4.01,2.44,H-2.94,.33);
  }
  for(const sx of [-1,1])for(const sz of [-1,1])add('post',x+radius*sx,y,z+radius*sz,.39,count*2+1.1,.39);
  for(let i=0;i<count;i++){
   const s=i%2?1:-1,top=y+2*(i+1),side=x+s*1.49;
   for(let j=0;j<10;j++)add('step',side,top-(10-j)*.2,z+s*(j-4.5)*.43,2.14,.2,.435);
   add('landing',x,top-.18,z+s*2.91,5.7,.18,1.53);
   add('baluster',x+s*2.7,top-1.84,z,.12,1.99,4.32);
   add('rail',x,top,z+s*3.67,5.8,1.1,.12);
   if(i===count-1){
    add('landing',x-1.39*s,top-.18,z-s*.74,2.72,.18,5.81);
    add('rail',x-s*2.79,top,z-s*.76,.12,1.07,6);
    add('rail',x-1.38*s,top,z-s*3.64,2.78,1.07,.12);
   }
  }
 }
 function prop(type,x,z,dy=0,width=1.48,depth=1.48,height=1.35){
  const y=sample(x,z)+dy;props.push({type,x,y,z,w:width,d:depth,h:height});
  if(type!=='wire')add(type,x,y-.25,z,width,height+.25,depth);
 }
 for(let p of places){
  const {x,y,z,type}=p;
  if(type==='light'){
   tower(x+11,y,z-9,'lantern',9);house(x-12,y,z-5,0);house(x+10,y,z+11,1,10,7);
   prop('truck',x-8,z+11,0,2.36,5.4,2.16);
   for(let s of [-1,1])for(let j=0;j<3;j++)prop('fence',x+s*(4.6+j*3.2),z-16,0,3.2,.22,1.04);
  }else if(type==='port'){
   const s=x>0?-1:1;
   for(let j=-1;j<=1;j++)house(x-13*s,y,z+j*20,j+1,12,12,4.2);
   for(let j of [-1,1])house(x+13*s,y,z+j*18,0,9,11);
   add('pier',x+44*s,2.52,z,74,.52,5.52);
   for(let j of [-1,1])add('pier',x+72*s,2.52,z+j*8,4,.52,12);
   for(let i=0;i<4;i++)prop('crate',x+s*(6+5*i),z+4);
   prop('truck',x-3*s,z-12,0,2.3,5.4,2.1);
  }else if(type==='bridge'){
   house(x,y,z+13,1);house(167,12,51,2);
   add('bridge',0,10.77,64,350,1.29,10.6);
   for(let s of [-1,1]){
    add('rail',0,12.06,64+s*5.19,309,1.15,.23);
    for(let k of [-1,1])add('support',s*88,-22,64+5.3*k,4.31,65,2.58);
   }
  }else if(type==='fort'){
   tower(x-11,y,z+15,'keep',5);house(x+9,y,z-6,1,12,14,5.3);
   for(let s of [-1,1]){
    add('rampart',x+s*21,y,z,3.4,10,45);
    for(let k of [-1,1])add('rampart',x+s*12,y,z+k*21,17,10,3.4);
    add('rampart',x,y+6.6,z+s*21,7,3.4,3.4);
   }
   add('landing',x-16.2,y+9.8,z+15,6.6,.2,3.4);
  }else if(type==='abbey'){
   house(x,y,z-14,3,15,19,8);tower(x-12,y,z-6,'bell',8);
   for(let s of [-1,1])house(x+s*15,y,z+14,s+1);
  }else if(type==='radar'||type==='east'){
   tower(x-9,y,z-7,type==='radar'?'dome':'wind',7);
   house(x+10,y,z+7,2,11,14);
   if(type==='radar')house(x-13,y,z+11,1,12,8);
  }else if(type==='mill'){
   house(x+16,y,z-11,2,18,23,7.7);house(x-14,y,z+11,0,13,15);
   for(let i=0;i<3;i++)prop('tank',x-14-i*6,z-16,0,5,5,13+i*3);
   for(let i=0;i<6;i++)prop('logs',x+11+i*3.6,z+12,0,3.5,6,2.4);
  }else{
   house(x-10,y,z-6,0,11,11);house(x+11,y,z+6,1,10,9);
   if(type==='farm')for(let j=-1;j<2;j++)prop('wind',x+j*30,z-29,0,2.5,2.5,41);
   if(type==='wood')for(let j=0;j<4;j++)prop('logs',x-8-j*3.5,z+13,0,3.4,6,2.4);
  }
  prop('station',x+2,z-2,0,1.36,.86,1.71);
  prop('crate',x+4,z-3);prop('crate',x+4,z-5);
 }
 // A deterministic forest, with only trunks and rocks acting as solids.
 function plant(x,z,type,scale){
  // Clear a sightline from the lookout and reserve the roads at the bridgeheads.
  if(z<464&&z>370&&x> -148-(464-z)*.28&&x< -132+(464-z)*1.44)return;
  if(abs(z-64)<9&&abs(x)<210)return;
  if(area(x,z,1.35).some(b=>b.kind!=='tree'&&b.kind!=='rock'))return;
  let y=sample(x,z); const object={x,y,z,type,s:scale,angle:random()*PI};
  if(type<2){trees.push(object);add('tree',x,y-1,z,.042*scale,scale*.76,.042*scale)}
  else{rocks.push(object);add('rock',x,y-scale*.47,z,scale*1.25,scale*.94,scale*1.23)}
 }
 for(let i=0;i<16500;i++){
  let x=random()*1700-850,z=random()*1700-850,y=sample(x,z);
  if(y<.7||sample(x,z,road)>.08||abs(z-64)<10&&abs(x)<186||places.some(p=>hypot(x-p.x,z-p.z)<p.r+1))continue;
  let high=y>148,rock=high||random()<.14;
  if(!rock&&noise(x/102,z/102)+random()*.46<.59)continue;
  if(rock&&random()<.36)continue;
  plant(x,z,rock?2:(random()<.25&&y<115?1:0),rock?1+random()**2*5:6+random()*14);
 }
 for(let p of places){
  for(let i=0;i<54;i++){
   const t=random()*PI*2,d=p.r+random()*20,x=p.x+cos(t)*d,z=p.z+sin(t)*d;
   if(sample(x,z)<1||sample(x,z,road)>.05||abs(z-64)<9&&abs(x)<187||p.type==='light'&&z<p.z&&x>p.x-11||p.type==='port'&&abs(z-p.z)<16)continue;
   plant(x,z,random()<.34?1:0,7+random()*11);
  }
 }
 for(const [a,b,t,h] of [[-5.6,-8,0,15],[-6.1,-3,1,8],[6,-4,0,11],[15,-7,1,7],[5,-13,2,2.2],[-4.2,-15,2,1.6],[-5,-16,0,12],[18,-15,0,10]])plant(-157+a,486+b,t,h);
 for(let j=0;j<2;j++){
  prop('fence',-148.8-3.2*j,460,0,3.2,.19,1.08);
  prop('fence',-135.5+3.2*j,460,0,3.2,.19,1.08);
 }
 plant(-148.58,459.1,0,16.34);plant(-133.8,458.91,1,9.71);
 plant(-146.91,458.35,2,1.84);plant(-137.24,458.12,2,2.37);
 const town=(x,z)=>places.reduce((a,p)=>hypot(x-p.x,z-p.z)<hypot(x-a.x,z-a.z)?p:a);
 return {world:true,grid,art,walls,trees,rocks,houses,towers,props,near,area,town,interiors,h,road,sample,places,roads};
}
Object.assign(S,{island,places,roads,rng,hash,noise,mix,ease});
})(globalThis.SF);
