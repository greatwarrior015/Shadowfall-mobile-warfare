// The solid plan drives the occupied volumes. Weatherboards, reveals, framing,
// braces, equipment, joinery and rigging are batched into local material draws.
(function(S,T){
'use strict';
const {sin,cos,abs,hypot,PI,min,max,floor}=Math;
const R=PI/2,iron=0x43494b,paint=0xe3ded0,oak=0xb59a72,black=0x232627,gold=0xffac32,red=0xbe492c,lead=0x848780;
function materials(m,a,q){
 for(let [i,k] of ['barn','stone','slate','plank'].entries()){
  const map=S.tile(a.craft,i,q===0?256:512,0);
  m.ts.push(map);m[k]=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.88,bumpMap:q>=2?map:null,bumpScale:.044});
 }
 m.warm=new T.MeshBasicMaterial({vertexColors:true});
}
function architecture(B,b){
 const {x,y,z,H,w,d,style}=b,a=w/2,c=d/2;
 const key=['barn','stone','plank','stone'][style],window=0x9bacb2;
 const block=B.block.bind(B),bar=B.line.bind(B);
 const trim=style===0?paint:style===2?iron:oak;
 block(x,y-.16,z,w+.5,.6,d+.5,0xb6b1a7,'stone');
 block(x,y+.122,z,w-.14,.06,d-.14,0xb19475,'plank');
 for(let s of [-1,1]){
  let X=x+s*a,Z=z+s*c;
  for(let h of [-1,1]){
   block(x+s*(a+1.04)/2,y+H/2,z+c*h,a-1.04,H,.32,0xfefcf3,key);
   block(X,y+H/2,z+h*(c+1.11)/2,.31,H,c-1.11,0xfefbf3,key);
   block(X,y+H*.5,z+h*c,.47,H+.06,.45,trim,'plain');
   block(x+h*1.078,y+1.45,Z,.145,2.78,.51,trim,'plain');
   block(X,y+1.72,z+h*1.13,.44,1.69,.134,trim,'plain');
   for(let k=0;k<4;k++)block(x+h*(a*.53+.36)+s*(k%2)*.71,y+.83+floor(k*.5)*.6,Z+s*.175,.64,.52,.038,style===0?0x596465:0x46595c,'glass');
   let wx=x+h*(a*.53+.36)+s*.355;
   block(wx,y+1.1,Z+s*.2,1.54,.06,.08,trim,'plain');
   block(wx,y+1.08,Z+s*.23,.061,1.33,.08,trim,'plain');
   for(let k of [-1,1]){
    block(wx+k*.74,y+1.09,Z+s*.224,.096,1.34,.16,trim,'plain');
    block(wx,y+1.09+k*.667,Z+s*.22,1.64,.084,.15,trim,'plain');
   }
  }
  block(x,y+2.68+(H-2.68)*.5,Z,2.12,H-2.68,.33,0xf9f6ee,key);
  block(x,y+2.735,Z,2.41,.18,.54,trim,'plain');
  block(X,y+.5,z,.31,1,2.24,0xf9f7ee,key);
  block(X,y+2.42+(H-2.42)*.5,z,.31,H-2.42,2.24,0xfaf6f1,key);
  for(let k of [1,2.42])block(X,y+k,z,.52,.12,2.45,trim,'plain');
  for(let k of [-.53,0,.53])block(X,y+1.71,z+k,.052,1.42,.075,trim,'plain');
  block(X,y+1.69,z,.069,.069,2.22,trim,'plain');
  for(let k of [.32,H-.16]){
   for(let v of [-1,1])block(x+v*(a+1.04)/2,y+k,Z,a-1.04,.21,.42,trim,'plain');
   block(X,y+k,z,.45,.21,d+.32,trim,'plain');
  }
  // Bottom trim ends at the doorway, so break it visually with the sill above.
  const pitch=style===3?.76:style===2?.27:.51;
  const rise=(a+.49)*Math.tan(pitch);
  block(x+s*(a+.49)/2,y+H+rise*.5,z,(a+.64)/cos(pitch),.27,d+1.3,0xdcdedc,'slate',0,0,-s*pitch);
  for(let j=0;j<13;j++){
   let h=rise/13;
   block(x,y+H+h*(j+.5),Z,w*(1-(j+.4)/13),h+.015,.32,0xf2ede6,key);
  }
  for(let h of [-1,1])bar([x,y+H+rise+.05,z+(c+.65)*h],[x+s*(a+.54),y+H,z+(c+.65)*h],.13,trim,'plain',6);
  block(x+s*(a+.5),y+H,z,.23,.34,d+1.2,trim,'plain');
  B.pipe(x+s*(a+.3),y+H*.5,z-c+.32,.075,H,iron);
  for(let j=0;j<=4;j++)block(X-s*.215,y+H-.3,z-c+j*d*.25,.18,.65,.19,oak,'plank');
  // Interior rafters and lamps.
  for(let j=-1;j<=1;j++)block(x,y+H-.18,z+j*c*.59,w,.32,.18,0x8f7053,'plank');
  B.pipe(x+s*1.53,y+2.31,Z+s*.33,.12,.38,black);
  B.pipe(x+s*1.53,y+2.33,Z+s*.34,.124,.22,0xffca73,0,0,'warm');
 }
 block(x,y+H+.075,z,w+.45,.19,d+.45,0x816c57,'plank');
 block(x+a*.52,y+H+1.14,z-c*.52,.86,3.45,.77,0xc0b9ae,'stone');block(x+a*.52,y+H+2.89,z-c*.52,1.04,.2,.95,iron);
 const cx=x+a-1.05,cz=z-c+1.24;
 block(cx,y+.98,cz,1.14,1.77,1.4,0x798077,'iron');
 for(let j of [-1,1]){
  block(cx+.263*j,y+1.01,cz+.705,.465,1.61,.04,0x6d756c,'iron');
  for(let k=0;k<5;k++)block(cx+.263*j,y+1.62-.064*k,cz+.749,.34,.025,.027,black,'plain');
  block(cx+.11*j,y+1.02,cz+.75,.04,.18,.062,lead);
 }
 if(w>8){
  const q=x-a+1.43;
  block(q,y+.965,z+1.84,1.45,.15,2.36,0xf6e8db,'plank');
  for(let i of [-1,1])for(let j of [-1,1])block(q+i*.56,y+.55,z+1.84+j,.12,.91,.12,iron);
  block(q,y+1.053,z+1.61,.81,.016,.58,0xe1d7b6,'plain',0,.27);
  B.pipe(q+.27,y+1.17,z+2.32,.11,.24,lead);
  block(q-.39,y+1.19,z+2.23,.41,.32,.62,0x535948);
 }
 // Exposed braces, piping and suspended enamel lighting.
 for(let t of [-1,1]){
  const zz=z+t*(d/2-.53);
  block(x,y+H-.83,zz,w-.25,.17,.19,0x82624a,'plank');
  for(let s of [-1,1])bar([x+s*(a-.27),y+H-1.42,zz],[x+s*(a-1.7),y+H-.29,zz],.088,oak,'plank',5);
  let xx=x+t*(a-.31);
  block(xx,y+H-1.33,z+2.1,.09,.78,.79,0x413b32,'plank');
  block(xx-t*.062,y+H-1.33,z+2.1,.07,.66,.66,0xbcb991,'plain');
 }
 for(let j=-1;j<=1;j++){
  const Z=z+j*d*.31,Y=y+H-.66;
  B.pipe(x,Y+.31,Z,.025,.62,black);B.pipe(x,Y,Z,.37,.23,iron,0,0,'iron',12,.31);
  B.pipe(x,Y-.14,Z,.242,.078,0xffcd88,0,0,'warm');
 }
 if(style===3||H>5.5){
  // Tinted clerestory windows above the entrances, separate from the open lower windows.
  for(let s of [-1,1])for(let side of [-1,1])for(let level=0;level<2;level++){
   let xx=x+side*(a-.8-level*1.83),zz=z+s*(c+.185);
   block(xx,y+H-2.22,zz,1.15,2.33,.18,0x354247,'glass');
   for(let t of [-1,1]){
    block(xx+t*.63,y+H-2.22,zz,.15,2.6,.36,0xcfbdae,'stone');
    block(xx,y+H-2.22+t*1.24,zz,1.48,.16,.41,0xc9b9a5,'stone');
   }
   block(xx,y+H-2.22,zz,1.18,.08,.29,iron);
   block(xx,y+H-2.22,zz,.07,2.34,.29,iron);
  }
 }
 if(style===3){
  for(let s of [-1,1])for(let i=0;i<5;i++){
   let Z=z+(i-2)*3.66,xx=x+s*(a+.3);
   block(xx,y+H*.48,Z,.62,H*.96,.61,0xc9bdae,'stone');
   block(xx,y+H-.4,Z,.94,.32,.93,0xe0d3c2,'stone');
  }
  B.pipe(x,y+H+2.31,z+c+.24,1.37,.17,iron,R,0,'iron',24);
  B.pipe(x,y+H+2.31,z+c+.35,1.18,.06,0xf29c4d,R,0,'warm',24);
  for(let j=0;j<8;j++)block(x,y+H+2.31,z+c+.39,.067,2.51,.06,iron,'plain',0,0,PI*j/8);
 }
}
function balustrade(B,b,wood){
 const {x,y,z,w,h,d}=b;
 let c=wood?oak:lead,k=wood?'plank':'iron',L=max(w,d),n=Math.ceil(L/(L>40?5:2));
 for(let j=0;j<=n;j++){
  const off=(j/n-.5)*L;
  B.block(x+(w>d?off:0),y+h*.5,z+(w>d?0:off),.132,h+.11,.132,c,k);
 }
 for(let j of [.41,.94])B.block(x,y+h*j,z,w,.111,d,c,k);
}
function tower(B,o,rotors){
 const b=B.block.bind(B);
 const {x,z,y,type}=o,h=o.count*2,Y=y+h;
 if(['lantern','bell','keep'].includes(type)){
  const white=type==='lantern',wall=white?'cement':'stone';
  // Full stair enclosure, raised thresholds, belt courses and arched light reveals.
  for(let s of [-1,1]){
   b(x+s*3.49,y+h*.5,z,.38,h,8.28,white?0xe5e3da:0xcbbdb1,wall);
   for(let j of [-1,1]){
    b(x+s*2.42,y+h*.5,z+j*4.01,2.42,h,.33,white?0xe4e2d8:0xcbbdb1,wall);
    b(x+s*3.54,y+h*.5,z+j*4.01,.4,h,.45,white?0x92908a:0x94867a,'stone');
    b(x+s*1.22,y+1.52,z+j*4.01,.22,3.16,.55,iron,'plain');
   }
   b(x,y+(h+2.94)/2,z+s*4.01,2.44,h-2.94,.33,white?0xe7e6dc:0xcbbdb1,wall);
   b(x,y+3.11,z+s*4.01,2.96,.27,.61,iron);
   for(let j=0;j<o.count;j++){
    let a=y+1.05+2*j;
    for(let k=0;k<2;k++){
     const stripe=white&&[2,3,6,7].includes(j),scale=k?8.39:7.41;
     let xx=x+(k?3.69*s:0),zz=z+(k?0:4.193*s);
     if(stripe)b(xx,a,zz,k?.08:scale,2,k?scale:.08,0xb22e22,'iron');
     if(j%2===0&&(k||j>0)){
      b(xx,a,zz,k?.28:1.42,1.79,k?1.42:.28,0x403931,'plain');
      b(xx+(k?.15*s:0),a,zz+(k?0:.15*s),k?.058:1.19,1.52,k?1.19:.058,0x253641,'glass');
      for(let h of [-1,1])b(xx,a+h*.848,zz,k?.49:1.62,.14,k?1.62:.49,paint,'plain');
      b(xx,a,zz,k?.44:.092,1.58,k?.092:.44,iron);
      b(xx,a,zz,k?.44:1.22,.076,k?1.22:.44,iron);
     }
     if(j%2)b(xx,y+2*j+1.99,zz,k?.41:scale,.13,k?scale:.41,white?paint:lead,'plain');
    }
    if(j%2===0){
     b(x+3.21*s,a+.13,z,.13,.6,.42,iron);
     b(x+3.13*s,a+.13,z,.086,.42,.27,0xf5d09e,'warm');
    }
   }
   b(x+s*3.32,Y-.35,z,.98,.68,8.74,iron);
   b(x,Y-.35,z+3.73*s,7.55,.68,1.11,iron);
  }
 }
 for(let s of [-1,1])for(let j=0;j<h-1;j+=4){
  let k=j%8===0?1:-1;
  B.line([x+s*3.14,y+j,z+3.13*k],[x+s*3.14,y+min(j+4,h),z-3.13*k],.114,iron);
  B.block(x+s*3.13,y+j+.3,z,.28,.26,6.46,iron);
 }
 for(let i=0;i<o.count;i++){
  let s=i%2?1:-1;
  B.line([x+2.63*s,y+2*i+.89,z-2.15*s],[x+2.63*s,y+2*i+2.89,z+2.15*s],.069,gold);
  B.line([x+2.31*s,y+2*i-.08,z-2.15*s],[x+2.31*s,y+2*i+1.88,z+2.15*s],.112,iron);
  for(let j=0;j<=4;j++)B.pipe(x+2.63*s,y+i*2+.43+j*.5,z+s*(j-2)*1.075,.047,.89,iron);
 }
 for(let i of [-1,1])for(let j of [-1,1])B.pipe(x+i*2.72,Y+1.59,z+j*3.14,.12,3.34,iron);
 B.block(x,Y+3.31,z,6.8,.34,7.71,0x625953,'plank');
 if(type==='lantern'||type==='bell'){
  B.pipe(x,Y+3.82,z,3.38,.68,type==='lantern'?red:iron,0,0,'iron',16,.89);
  B.pipe(x,Y+5.34,z,2.41,2.47,type==='lantern'?0xffc064:0x926e39,0,0,type==='lantern'?'warm':'iron',16,.94);
  for(let i=0;i<16;i++)B.pipe(x+sin(i*PI/8)*2.58,Y+5.21,z+cos(i*PI/8)*2.58,.081,2.85,black);
  for(let n of [4.23,5.52,6.48])B.pipe(x,Y+n,z,2.69,.137,iron,0,0,'iron',16);
  let r=type==='bell'?7:2;
  B.pipe(x,Y+6.61+r/2,z,3.41,r,type==='bell'?0x6e7773:red,0,0,'iron',16,.047);
  B.pipe(x,Y+7+r,z,.066,1.78,black);
 }else if(type==='dome'){
  B.pipe(x,Y+4.4,z,3.22,2,iron,0,0,'iron',16);
  let sphere=new T.IcosahedronGeometry(4.96,2);B.add('plain',sphere,x,Y+9.1,z,1,1,1,0xe7e4dc);
  let edge=new T.EdgesGeometry(sphere);
  let v=edge.attributes.position;
  for(let j=0;j<v.count;j+=2){
   const point=k=>[x+v.getX(k),Y+9.1+v.getY(k),z+v.getZ(k)];
   B.line(point(j),point(j+1),.024,lead,'plain',4);
  }
  edge.dispose();sphere.dispose();
 }else if(type==='wind'){
  B.pipe(x,Y+9,z,.52,13,paint,0,0,'plain',12,.47);rotors.push({x,y:Y+15,z:z+.98,r:8});
 }else B.pipe(x,Y+5,z,4,3.48,0x5e615f,0,0,'slate',4,.16);
}
function bridge(B){
 for(let i of [-1,1])for(let side of [-1,1]){
  for(let j=0;j<6;j++){
   const x=i*(30+j*22);
   B.pipe(x,15.1,64+4.95*side,.08,6.05,iron);
   B.line([x,18.1,64+4.95*side],[x,18.51,64+3.1*side],.077,iron);
   B.block(x,18.51,64+3.14*side,.31,.14,.91,paint,'warm');
  }
 }
 B.block(0,11.386,64,350,1.29,10.6,0x888784,'cement');
 B.block(0,12.047,64,350,.028,10.1,0x818381,'road');
 for(let i=-21;i<=21;i++)B.block(i*8,12.066,64,4,.015,.14,paint,'plain');
 for(let s of [-1,1]){
  const z=64+5.3*s;
  B.block(0,12.072,64+s*4.55,332,.017,.13,paint,'plain');
  B.block(0,10.7,z,351,.59,.33,iron);
  for(let n of [-1,1]){
   const x=n*88;
   B.block(x,10.5,z,4.3,65,2.58,0xb26344,'iron');
   for(let s of [-1,1])B.block(x+s*2.05,26.9,z,.39,32,2.85,0x89482f,'iron');
   for(let j=0;j<7;j++)B.block(x,13.2+j*4.9,z,4.8,.28,2.91,0x843d28,'iron');
   B.block(x,4.25,64,8.8,10.91,18.6,0xaaa79d,'cement');
   for(let h of [18,37.5,42])B.block(x,h,64,3,1.44,12,0xb26344,'iron');
   B.line([x,20,64-4*s],[x,36.8,64+4*s],.56,0x99432e);
   B.pipe(x,43.58,z,.44,1.3,0xff5b24,0,0,'warm');
  }
  let pos=j=>[j,abs(j)<=88?18+.00322*j*j:42.9-(abs(j)-88)*.448,z];
  for(let x=-152;x<152;x+=4){
   let a=pos(x);B.line(a,pos(x+4),.175,iron);
   if(x%8===0)B.line([x,12.5,z],a,.051,lead);
  }
 }
}
function prop(B,o,rotors){
 const {type,x,y,z,w,h,d}=o,b=B.block.bind(B),pipe=B.pipe.bind(B);
 if(type==='fence'){balustrade(B,o,true);return}
 if(type==='crate'){
  b(x,y+h/2,z,w,h,d,0xc8b59a,'plank');
  for(let i of [-1,1]){
   b(x+i*w*.38,y+h*.51,z,.1,h+.045,d+.05,iron);
   b(x,y+h*.51,z+i*d*.42,w+.05,h+.056,.082,iron);
  }
 }else if(type==='station'){
  b(x,y+.76,z,1.34,1.51,.82,0x50584d);
  b(x,y+1,z+.419,1,.64,.08,black);b(x,y+1.09,z+.47,.82,.32,.025,0x8beed2,'warm');
  for(let i=-2;i<=2;i++)b(x+i*.18,y+.812,z+.489,.069,.056,.01,i===0?gold:lead,'warm');
  for(let i=0;i<5;i++)b(x-.1,y+.19+i*.075,z+.432,.76,.04,.05,black);
  b(x,y+1.55,z,1.44,.143,.99,gold);
  pipe(x-.52,y+2.04,z-.19,.031,2,iron);
  pipe(x-.52,y+3.06,z-.19,.058,.11,red,0,0,'warm');
 }else if(type==='logs'){
  for(let k=0;k<4;k++)for(let j=0;j<4-k;j++)pipe(x+(j-(3-k)*.5)*.796,y+.33+k*.63,z,.397,6-.21*sin(k+j),oak,R,0,'plank');
 }else if(type==='tank'){
  pipe(x,y+h*.5,z,2.52,h,lead,0,0,'iron',18);
  for(let i=0;i<5;i++)pipe(x,y+i*h/5,z,2.61,.18,iron,0,0,'iron',20);
  pipe(x,y+h+.91,z,2.56,2,paint,0,0,'iron',18,.12);
  for(let i=0;i<h/.46;i++)b(x,y+.46*i,z+2.62,.8,.045,.048,gold);
  for(let s of [-1,1])pipe(x+s*.41,y+h/2,z+2.6,.042,h,iron);
 }else if(type==='truck'){
  b(x,y+.76,z,2.4,.8,5.56,0x41473c);b(x,y+1.56,z+1,2.22,1.32,2.06,0x606556);
  b(x,y+1.72,z+1.13,2.257,.66,1.85,0x4c616b,'glass');b(x,y+2.23,z+1,2.41,.16,2.28,0x464b43);
  b(x,y+1.36,z+2.21,2.23,.315,.98,0x505949);b(x,y+.72,z+2.81,2.56,.31,.2,black);
  b(x,y+1.49,z-1.41,2.34,1.39,2.68,0x64644f,'plain');
  for(let i=-1;i<2;i++)b(x,y+1.52,z-1.45+i*1.04,2.37,1.46,.068,iron);
  for(let s of [-1,1]){
   for(let k of [-1,1]){
    pipe(x+s*1.07,y+.56,z+k*1.78,.59,.51,black,0,R,'iron',18);
    pipe(x+s*1.36,y+.56,z+k*1.78,.334,.12,lead,0,R,'iron',12);
    b(x+s*1.1,y+1.74,z+1+k*.93,.099,.91,.11,0x606556);
   }
   b(x+s*.88,y+1.07,z+2.827,.36,.23,.122,0xffd695,'warm');
   b(x+s*1.24,y+1.82,z+1.85,.19,.29,.134,iron);
  }
  for(let i=-4;i<=4;i++)b(x+i*.155,y+1,z+2.835,.086,.29,.04,black);
 }else if(type==='wind'){
  pipe(x,y+20,z,1.46,40,paint,0,0,'plain',14,.49);b(x,y+40,z,2.62,2.7,5.1,paint,'plain');
  rotors.push({x,y:y+40,z:z+3,r:22});
 }
}
function towns(scene,m,a,q,mats){
 materials(mats,a,q);const rotors=[],groups=[];
 function group(site){
  let node=new T.Group();scene.add(node);let B=new S.Batch(node,mats);B.world=true;
  if(site===null)bridge(B);
  const belongs=o=>site&&S.dist(o,site)<105&&m.town(o.x,o.z)===site||!site&&S.dist(o,m.town(o.x,o.z))>=105;
  for(let o of m.houses)if(belongs(o))architecture(B,o);
  for(let o of m.towers)if(belongs(o))tower(B,o,rotors);
  for(let o of m.props)if(belongs(o))prop(B,o,rotors);
  for(let b of m.walls){
   if(!['step','landing','post','rampart','pier','rail'].includes(b.kind))continue;
   if(b.w>180?site:!belongs(b))continue;
   const {x,y,z,w,h,d,kind}=b;
   if(kind==='rail'){balustrade(B,b,false);continue}
   if(kind==='rampart'){
    B.block(x,y+h/2,z,w,h,d,0xc3b9a7,'stone');
    const l=max(w,d);for(let j=-l/2+.7;j<l/2;j+=2.12)B.block(x+(w>d?j:0),y+h+.55,z+(w>d?0:j),1.13,1.1,1.12,0xb5ac96,'stone');
   }else if(kind==='pier'){
    B.block(x,y+h/2,z,w,h,d,paint,'plank');
    for(let k=0;k<=max(w,d);k+=4)for(let s of [-1,1]){
     let X=x+(w>d?k-w/2:s*1.83),Z=z+(w>d?s*2.55:k-d/2);
     B.pipe(X,-8.67,Z,.245,24.2,oak,0,0,'plank');
     B.pipe(X,3.41,Z,.275,.13,lead);
    }
   }else B.block(x,y+h/2,z,w,h,d,kind==='post'?iron:0xd8c0a3,kind==='post'?'iron':'plank');
  }
  B.bake();if(site)groups.push({node,site});
 }
 group(null);for(let p of S.places)group(p);
 for(let o of rotors){
  let node=o.mesh=new T.Group();scene.add(node);node.position.set(o.x,o.y,o.z);
  let B=new S.Batch(node,mats);B.world=true;
  B.pipe(0,0,0,o.r*.059,2,paint,R,0,'plain',12,.55);
  for(let i=0;i<3;i++){
   let a=i*2*PI/3;
   B.line([0,0,0],[o.r*sin(a),o.r*cos(a),.7],o.r*.038,paint,'plain',6);
   B.line([o.r*sin(a)*.94,o.r*cos(a)*.94,.7],[o.r*sin(a),o.r*cos(a),.7],o.r*.039,red,'plain',6);
  }
  B.bake();
 }
 return (p,time)=>{
  for(const {node,site} of groups)node.visible=S.dist(site,p)<[560,840,1070,1480][q];
  for(let rotor of rotors)rotor.mesh.rotation.z=rotor.x+time*.76;
 };
}
S.towns=towns;
})(SF,THREE);
