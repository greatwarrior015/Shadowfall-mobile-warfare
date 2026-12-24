(function(S,T){
'use strict';
const {PI,sin,cos,abs,max,min,floor}=Math, R=PI/2;
const col=v=>new T.Color(v).convertSRGBToLinear();
function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;let ctx=c.getContext('2d');draw(ctx,w,h);
 let t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;
}
function tile(image,i,size,wash=i===2?.57:0){
 const t=canvas(size,size,(c,w,h)=>{
  const l=image.width/2;c.drawImage(image,i%2*l+5,floor(i/2)*l+5,l-10,l-10,0,0,w,h);
  // Reduce directional lighting in the albedo. Metal detail modulates the base tint.
  if(wash){c.fillStyle='rgba(255,255,255,'+wash+')';c.fillRect(0,0,w,h)}
 });
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=4;return t;
}
function mat(opts){return new T.MeshStandardMaterial(opts)}
function surface(image,q,detail){
 const ts=[0,1,2,3].map(i=>tile(image,i,q===0?256:512));
 const tex=[0,1,2,3].map(i=>tile(detail,i,q===0?256:512,[0,0,.245,.373][i]));
 const stone=(i,roughness,metalness,bumpScale)=>mat({vertexColors:true,map:ts[i],roughness,metalness,
  ...(q>=2?{bumpMap:ts[i],bumpScale}:{})});
 return {tex,door:mat({map:tex[0],vertexColors:true,roughness:.62,metalness:.18}),
  office:mat({map:tex[1],vertexColors:true,roughness:.36,metalness:.17}),
  patina:mat({map:tex[3],vertexColors:true,roughness:.62,metalness:.27}),
  sand:stone(0,.94,0,.041),cement:stone(1,.85,0,.032),iron:stone(2,.54,.3,.017),
  road:stone(3,.86,.035,.022),glass:mat({vertexColors:true,roughness:.19,metalness:.48}),
  plain:mat({vertexColors:true,roughness:.76}),sign:new T.MeshBasicMaterial({vertexColors:true}),ts};
}
// Static geometry is transformed and batched by material. Vertices retain
// world-scale UVs, split normals, edge dirt and local contact darkening.
class Batch{
 constructor(scene,mats){this.scene=scene;this.mats=mats;this.bins={};this.box=new T.BoxGeometry();this.cyl={};this.tmp=new T.Object3D()}
 add(key,geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0,scale=2.96){
  const b=this.bins[key]??={p:[],n:[],u:[],c:[],idx:[]},start=b.p.length/3;
  const o=this.tmp;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);o.updateMatrix();
  const v=new T.Vector3(),n=new T.Vector3(),cc=col(color),norm=new T.Matrix3().getNormalMatrix(o.matrix);
  const {position,normal}=geo.attributes;
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(o.matrix);n.fromBufferAttribute(normal,i).applyMatrix3(norm).normalize();
   b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);
   let light=this.world?1:key==='sign'?1:.72+.28*min(1,max(0,v.y)*1.54);
   if(key==='cement')light*=.92+sin(v.z*3+v.x*6)*.058;
   b.c.push(cc.r*light,cc.g*light,cc.b*light);
   if(key==='door'||key==='office')b.u.push(geo.attributes.uv.getX(i),geo.attributes.uv.getY(i));
   else b.u.push((abs(n.x)>.65?v.z:v.x)/scale,(abs(n.y)>.65?v.z:v.y)/scale);
  }
  if(geo.index)for(let i=0;i<geo.index.count;i++)b.idx.push(geo.index.array[i]+start);
  else for(let i=0;i<position.count;i++)b.idx.push(i+start);
 }
 block(x,y,z,w,h,d,c,k='iron',rx=0,ry=0,rz=0){this.add(k,this.box,x,y,z,w,h,d,c,rx,ry,rz)}
 pipe(x,y,z,r,h,c,rx=0,rz=0,k='iron',n=10,r2=1){
  const geo=this.cyl[n+'-'+r2]??=new T.CylinderGeometry(r2,1,1,n);
  this.add(k,geo,x,y,z,r,h,r,c,rx,0,rz);
 }
 line(a,b,r,c,k='iron',n=7){
  const v=new T.Vector3(...a),u=new T.Vector3(...b),p=v.clone().lerp(u,.5),d=u.sub(v);
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),e=new T.Euler().setFromQuaternion(q);
  const g=this.cyl[n]??=new T.CylinderGeometry(1,1,1,n);
  this.add(k,g,p.x,p.y,p.z,r,d.length(),r,c,e.x,e.y,e.z);
 }
 bake(){
  for(const [k,b] of Object.entries(this.bins)){
   const g=new T.BufferGeometry();
   for(const [key,v,l] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(key,new T.Float32BufferAttribute(v,l));
   g.setIndex(b.idx);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,this.mats[k]);mesh.receiveShadow=true;
   mesh.castShadow=!['sign','sand','road','glass','out'].includes(k);this.scene.add(mesh);
  }
  this.box.dispose();for(let g of Object.values(this.cyl))g.dispose();this.bins={};
 }
}
const charcoal=0x353b3e,steel=0x828486,oil=0x1c2424,gold=0xf7a434,ivory=0xe4e0cb,rust=0xb44724,cyan=0x67ddf5;
function label(scene,text,w,h,x,y,z,back,fg='#e8e4cf',yaw=0){
 const tex=canvas(512,160,(c,a,b)=>{
  if(back){c.fillStyle=back;c.fillRect(0,0,a,b)}
  c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
  c.font='bold 131px Head, sans-serif';c.fillText(text,a/2,74,488);
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<4500;i++){c.fillStyle='rgba(0,0,0,.43)';c.fillRect(Math.random()*a,Math.random()*b,Math.random()*6,1.65)}
 });
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:.38,transparent:true,depthWrite:false}));
 m.position.set(x,y,z);m.rotation.y=yaw;scene.add(m);return m;
}
function truck(b,x,z){
 const box=b.block.bind(b),pipe=b.pipe.bind(b),c=0x998268;
 box(x,.56,z,1.94,.51,4.8,charcoal);box(x,.96,z,2.19,.57,4.87,c);
 box(x,1.57,z+.16,2.1,.89,2.13,oil);box(x,2,z+.16,2.23,.115,2.28,c);
 box(x,1.29,z-1.71,2.11,.23,1.45,c,'patina');
 box(x,1.19,z+2.52,1.93,.58,.046,0xa39170,'patina');
 pipe(x-.57,1.29,z+2.56,.404,.18,0x181a19,R,0,'plain',18);
 pipe(x-.57,1.29,z+2.66,.21,.028,0x85837e,R,0,'iron',12);
 box(x+.41,1.08,z+2.55,.53,.19,.023,0xbbb8a1);
 for(let k=0;k<6;k++)box(x+.23+k*.064,1.08,z+2.57,.038,.11,.019,oil);
 for(let k=0;k<7;k++)box(x,1.08+.08*k,z+2.46,1.97,.026,.041,charcoal);
 for(let j=0;j<4;j++)box(x,2.061,z-.76+j*.58,2.21,.056,.067,oil);
 pipe(x-.95,2.31,z+1.14,.012,1.38,oil);
 for(let j=0;j<6;j++)box(x,1.434,z-1.52-.098*j,.94,.052,.057,charcoal);
 for(let s of [-1,1]){
  box(x,1.62,z+.16+s*1.07,1.95,.64,.04,0x354c55,'glass');
  box(x+s*1.12,1.49,z-.85,.16,.23,.25,oil);
  box(x+s*1.112,.67,z,.09,.16,2.21,charcoal);
  for(let j=0;j<2;j++)box(x+s*1.117,1.136,z-.2+j*.97,.053,.06,.28,oil);
  box(x+s*1.06,1.49,z+1.86,.14,.59,1.23,c);
  box(x+s*1.06,1.64,z+.16,.055,.6,2.07,0x3d5256,'glass');
  for(let j=-1;j<=1;j++)box(x+s*1.04,1.58,z+.17+j*1.05,.115,.88,.11,c);
  for(let a of [-1,1]){
   pipe(x+s*1.006,.51,z+a*1.69,.51,.35,0x18191b,0,R,'plain',18);
   pipe(x+s*1.183,.51,z+a*1.69,.303,.03,steel,0,R,'iron',12);
   pipe(x+s*1.21,.51,z+a*1.69,.165,.047,charcoal,0,R);
   for(let j=0;j<12;j++)box(x+s*1.014,.51+.5*sin(j*PI/6),z+a*1.69+.5*cos(j*PI/6),.377,.13,.061,0x292a29,'plain',-j*PI/6);
   box(x+s*.9,1,z+a*2.465,.29,.15,.074,a>0?rust:ivory);
  }
  box(x,.72,z+2.49*s,2.32,.25,.23,charcoal);box(x,1.44,z+2.39,2.1,.52,.12,c);
 }
 for(let j=-5;j<=5;j++)box(x+j*.12,1,z-2.44,.08,.34,.041,oil);
 box(x,1.83,z+.27,2.32,.14,.12,charcoal);
}
function crate(b,x,z,w,d,h,y){
 const box=b.block.bind(b);
 box(x,y+h/2,z,w-.04,h-.06,d-.04,0xafa476,'patina');
 for(const s of [-1,1]){
  for(let j=0;j<3;j++){
   let x1=x+(j-1)*(w*.5-.12),z1=z+(j-1)*(d*.5-.12);
   box(x1,y+h*.5,z+s*d*.5,.068,h,.054,charcoal);
   box(x+s*w*.5,y+h*.5,z1,.054,h,.068,charcoal);
   box(x1,y+h,z,.071,.05,d,charcoal);
  }
  for(let j of [.062,h-.062])box(x,y+j,z,w+.044,.099,d+.048,0x565745);
  box(x+.36,y+h*.58,z+s*(d/2+.004),.32,.18,.019,ivory);
  box(x-.41,y+h*.8,z+s*(d/2+.02),.26,.094,.061,oil);
  for(let j=0;j<4;j++)box(x+.25+j*.038,y+h*.58,z+s*(d/2+.017),.024,.13,.008,oil);
 }
}
function buildEnvironment(scene,g,assets,q){
 let seed=998;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const id=g.map,snow=id===3,night=id===4,port=id===2,city=id===1||night,desert=!port&&!city&&!snow;
 const mats=surface(assets.field,q,assets.detail),b=new Batch(scene,mats);
 const box=b.block.bind(b),pipe=b.pipe.bind(b),line=b.line.bind(b);
 const sheet=new T.PlaneGeometry(1,1);
 const detail=(kind,x,y,z,w,h,rot,c=0xffffff)=>b.add(kind,sheet,x,y,z,w,h,1,c,0,rot);
 const dark=night?0x394659:0x495864,paint=port?0x4d8895:snow?0x6589ac:0xcd672e;
 const skyTex=new T.Texture(snow?assets.alpine:assets.sky);skyTex.encoding=T.sRGBEncoding;skyTex.needsUpdate=true;skyTex.wrapS=T.MirroredRepeatWrapping;
 const dome=new T.SphereGeometry(148,60,24);
 let uv=dome.attributes.uv;
 for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*2+(snow?.306:.19),Math.min(.999,Math.max(.001,(uv.getY(j)-.5)*(snow?1.75:2.39)+(snow?.44:.088))));
 const sky=new T.Mesh(dome,new T.MeshBasicMaterial({map:skyTex,fog:false,side:T.BackSide,color:night?0x162748:snow?0xc0d5ee:0xffffff,depthWrite:false}));sky.renderOrder=-5;scene.add(sky);
 scene.fog=new T.FogExp2(night?0x253b56:snow?0xc4d3d7:desert?0xe0c1a0:0xb7b9b6,snow?.024:night?.022:.013);
 scene.background=scene.fog.color;
 const sun=new T.DirectionalLight(night?0x9fbcff:snow?0xfff5ed:0xffe1b6,night?.58:snow?1.24:1.89);
 sun.position.set(22,31,-18);scene.add(sun);
 const hemi=new T.HemisphereLight(night?0x88baff:0xc3d9fc,night?0x45445f:0xc1a388,night?.73:1.27);scene.add(hemi);
 if(q>=1){
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-38,right:38,bottom:-39,top:39,near:.2,far:93});
  const size=[0,1024,2048,3072][q];sun.shadow.mapSize.set(size,size);sun.shadow.bias=-.00036;sun.shadow.normalBias=.034;
 }
 if(snow){
  const tex=new T.Texture(assets.firs);tex.encoding=T.sRGBEncoding;tex.needsUpdate=true;
  const trees=new T.MeshLambertMaterial({map:tex,alphaTest:.51,side:T.DoubleSide,color:0xc3d0df});
  const grove=new T.InstancedMesh(new T.PlaneGeometry(1,1),trees,78),o=new T.Object3D();
  let uv=grove.geometry.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setX(j,.003+uv.getX(j)*.494);
  for(let i=0;i<78;i++){
   const side=i%2?1:-1,d=i%3===0,h=8+rnd()*14;
   o.position.set(d?rnd()*80-40:side*(27+rnd()*14),h*.47,d?side*(35+rnd()*11):rnd()*65-32);
   o.scale.set(h*.8,h,1);o.rotation.y=d?rnd()*.31:side*R+rnd()*.45;o.updateMatrix();grove.setMatrixAt(i,o.matrix);
  }
  grove.frustumCulled=false;scene.add(grove);
  const frost=canvas(256,256,(c,w,h)=>{
   c.fillStyle='#e6ecf5';c.fillRect(0,0,w,h);
   for(let j=0;j<42000;j++){c.fillStyle=rnd()<.5?'#77889e2b':'#ffffff8a';c.fillRect(rnd()*w,rnd()*h,rnd()*3,1.4)}
  });
  frost.wrapS=frost.wrapT=T.RepeatWrapping;
  mats.snow=mat({map:frost,vertexColors:true,roughness:.85,bumpMap:frost,bumpScale:.012});
 }
 b.add(snow?'snow':desert?'sand':'road',b.box,0,-.105,0,92,.2,94,snow?0xffffff:0xeeeeee,0,0,0,desert?4.8:5.6);
 if(!snow){
  if(desert)b.add('road',b.box,0,-.013,0,8.5,.028,60,0xf5e6cd,0,0,0,4.21);
  for(let j=-14;j<15;j++){
   if(j%2===0)box(0,.005,j*2,.1,.007,1.81,0xd8c690,'cement');
   for(let s of [-1,1])box(s*3.77,.005,j*2,.095,.008,1.92,0xe2dcb8,'cement');
  }
 }
 // AO/contact layer also grounds props on the low preset.
 const ao=canvas(q===0?512:1024,q===0?512:1024,(c,w)=>{
  c.translate(w/2,w/2);c.scale(w/64,w/64);
  for(const p of g.level.walls){
   if(p.gone||p.y>0||p.kind==='drum')continue;
   for(let k=0;k<12;k++){
    c.fillStyle='rgba(15,15,21,.075)';let u=.011+k*k*.009;
    c.fillRect(p.l-u,p.f-u,p.w+2*u,p.d+2*u);
   }
   if(!q){c.fillStyle='rgba(20,23,38,.23)';c.fillRect(p.l-p.h*.37,p.f+p.h*.38,p.w+p.h*.33,p.d)}
  }
  for(let p of g.level.art){
   c.fillStyle='rgba(5,15,24,.53)';c.fillRect(p.x-p.w*.5,p.z-p.d*.5,p.w,p.d);
  }
  for(let j=0;j<1220;j++){
   c.fillStyle='rgba(50,39,25,.08)';c.fillRect((rnd()-.5)*48,(rnd()-.5)*60,rnd()*.18,rnd()*.09);
  }
 });
 const contact=new T.Mesh(new T.PlaneGeometry(64,64),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false}));
 contact.rotation.x=-R;contact.position.y=.015;contact.renderOrder=1;scene.add(contact);
 const breakables={};
 for(const [idx,o] of g.level.walls.entries()){
  const {kind,x,z,w,d,h,y,t,tag}=o;if(o.gone||o.kind==='plate')continue;
  if(snow&&['roof','case','freight','perimeter','barrier','deck'].includes(kind)){
   box(x,t+.034,z,w+.047,.1,d+.04,0xf7fbff,'snow');
  }
  switch(kind){
  case 'truck':truck(b,x,z);break;
  case 'case':crate(b,x,z,w,d,h,y);break;
  case 'pole':
   pipe(x,h/2,z,.18,h,dark,0,0,'iron',10,.56);
   for(let j=0;j<=3;j++)box(x,h-1+j*.28,z,1.23,.093,.1,steel);
   box(x,h,z,1.6,.85,.26,oil);box(x,h,z+.145,1.45,.76,.04,ivory,'sign');break;
  case 'drum':{
   const obj=new T.Group(),dr=new Batch(obj,mats);
   dr.pipe(x,.51,z,.375,1.02,rust,0,0,'iron',18);
   for(let i of [.04,.32,.73,1])dr.pipe(x,i,z,.39,.055,charcoal,0,0,'iron',18);
   dr.pipe(x,.58,z,.38,.165,gold);dr.bake();scene.add(obj);breakables[idx]=obj;break;
  }
  case 'freight':{
   let long=w>d,L=long?w:d,D=long?d:w,C=tag==='ox'?0xaf4c2e:0x396075;
   function rib(u,h,v,a,j,l,c){box(x+(long?u:v),h,z+(long?v:u),long?a:l,j,long?l:a,c)}
   rib(0,1.3,0,L-.14,2.57,D-.13,C);
   for(let s of [-1,1]){
    for(let j=0;j<23;j++)rib((j-11)*.26,1.32,s*(D/2-.07),.128,2.45,.125,C);
    for(let j of [.13,2.56])rib(0,j,s*D/2,L,.19,.094,dark);
    for(let k of [-1,1]){
     rib(s*(L/2-.071),1.32,k*(D/2-.04),.16,2.64,.123,dark);
     rib(s*(L/2-.055),1.34,k*.61,.092,2.34,1.15,C);
     for(const t of [.34,.88])rib(s*L/2,1.32,t*k,.055,2.33,.061,steel);
     rib(s*L/2,1,tiny(k),.081,.076,.5,steel);
    }
    rib(s*L/2,1.83,.56,.064,.29,.32,gold);
   }
   function tiny(k){return k*.61}
   for(const side of [-1,1])detail('door',x+(long?(L/2+.054)*side:0),1.32,z+(long?0:(L/2+.054)*side),2.54,2.57,long?R*side:side===1?0:PI,tag==='ox'?0xffb592:0xffffff);
   for(let j=-1;j<=1;j+=2){
    for(let k=-1;k<=1;k+=2)rib(j*L*.5,1.32,k*.88,.135,2.38,.032,steel);
   }
   label(scene,'LV - 309',1.32,.42,x+(long?1.8:D/2+.02),1.89,z+(long?D/2+.02:1.78),null,undefined,long?0:R);break;
  }
  case 'perimeter':{
   box(x,h/2,z,w,h,d,0xb5afa1,'cement');
   box(x,h-.15,z,w+.1,.23,d+.1,charcoal);
   if(id===2&&x>22)break;
   for(let u=-floor(max(d,w)*.5)+1;u<max(d,w)*.5;u+=4){
    let a=x+(d>w?0:u),v=z+(d>w?u:0);
    box(a,h*.5,v,d>w?.73:.28,h+.04,d>w?.28:.73,0xd6d0be,'cement');
    pipe(a,h+.47,v,.043,1.05,charcoal);
   }
   for(let j=0;j<4;j++)box(x,h+.16+j*.23,z,w>d?w:.019,.018,d>w?d:.019,charcoal);
   break;
  }
  case 'barrier':{
   const u=w>d;
   box(x,y+.19,z,w,.38,d,ivory,'cement');
   box(x,y+h/2,z,u?w:.36,h,u?.36:d,ivory,'cement');
   box(x,y+.76,z,u?w:.37,.31,u?.37:d,0x484844,'patina');
   for(let s of [-1,1]){
    box(x,y+.26,z,u?w:.626,.055,u?.626:d,0xaa9678,'cement');
    box(x+(u?s*1.29:0),y+.123,z+(u?0:s*1.29),u?.38:.629,.15,u?.629:.38,0x2d2924);
   }
   for(let j=-3;j<=3;j++){
    if(u)box(x+j*.51,y+.76,z,.22,.321,.379,gold,'iron',0,0,-.46);
    else box(x,y+.76,z+j*.51,.379,.321,.22,gold,'iron',.46);
   }
   for(let k of [-1,1])pipe(x+(u?k:0),y+h,z+(u?0:k),.047,.16,oil);break;
  }
  case 'deck':case 'step':
   box(x,h/2,z,w,h,d,kind==='deck'?steel:dark,'cement');
   box(x,h-.04,z,w+.023,.073,d+.016,kind==='step'?0xd29843:charcoal);break;
  case 'roof':
   box(x,y+h/2,z,w,h,d,charcoal);box(x,t,z,w+.03,.056,d+.03,paint);break;
  default:
   box(x,y+h/2,z,w,h,d,snow?0xdddfe8:0xe3d6bc,'cement');
   if(y===0){box(x,.48,z,w+.02,.93,d+.021,dark,'cement');box(x,1,z,w+.024,.16,d+.026,paint)}
  }
 }
 for(const p of g.level.art){
  const {x,z,w,d,h,tag}=p;
  for(const s of [-1,1]){
   const z1=z+s*(d/2+.19);
   for(let j of [-1,1]){
    box(x+1.19*j,1.25,z1,.16,2.5,.114,oil);box(x+w*.5*j,1.73,z1,.26,3.46,.18,dark);
    box(x+s*(w/2+.19),1.25,z+1.06*j,.1,2.5,.16,oil);
   }
   box(x,2.5,z1,2.57,.23,.16,charcoal);box(x,2.73,z1,.88,.09,.24,0xffe9b1,'sign');
   label(scene,tag,1.78,1.05,x+s*(w*.25+ .44),2,z1+s*.018,null,'#272b2d',s<0?PI:0);
   label(scene,tag,2.08,1.3,x+s*(w*.5+.19),2,z-s*(d*.26+.32),null,'#34302b',s*R);
   box(x-s*2.59,2.04,z1,1.7,1.04,.13,oil);
   for(let j=0;j<8;j++)box(x-s*2.59,1.59+.126*j,z1+.113*s,1.73,.062,.14,steel,'iron',.26*s);
   for(let j=0;j<3;j++)pipe(x+s*(w/2-.52-j*.13),1.68,z1,.053,3.44,j===0?rust:charcoal);
   if(h>5)for(let j=4.89;j<h;j+=3.45){
    detail('office',x,j+.01,z+s*(d*.5+.168),w-.12,2.68,s===1?0:PI);
    detail('office',x+s*(w*.5+.161),j,z,d-.34,2.76,s*R);
    for(let k=-1;k<=1;k++){
     box(x+k*2.44,j,z+s*(d*.5+.05),2.17,1.46,.132,oil);
     box(x+k*2.44,j,z+s*(d*.5+.135),2,1.32,.05,night&&rnd()<.35?0xffd595:0x466070,night?'sign':'glass');
     box(x+k*2.44,j,z+s*(d*.5+.185),.081,1.34,.08,charcoal);
     box(x+k*2.44,j-.79,z+s*(d*.5+.205),2.36,.16,.33,dark);
    }
    box(x+s*(w*.5+.04),j,z,.1,1.57,d-.92,0x435665,'glass');
    for(let k=-2;k<=2;k++)box(x+s*(w*.5+.1),j,z+k*(d-1)/5,.13,1.61,.23,charcoal);
   }
   if(h>5)box(x,h,z+s*d*.5,w+.44,.28,.34,charcoal);
   box(x,h+.29,z+s*d*.48,w,.63,.19,dark);
   box(x+s*w*.48,h+.29,z,.19,.63,d,dark);
  }
  // Rooftop air plant, antenna and mast stays.
  box(x+1,h+.62,z,2.94,1.28,1.94,0x92968e);
  for(let s of [-1,1])for(let j=0;j<10;j++)box(x+1,h+.2+j*.098,z+s,.0+2.57,.056,.06,charcoal);
  pipe(x-2,h+1.88,z,.094,4.06,steel);
  for(let j=0;j<4;j++)box(x-2,h+2.99+j*.31,z,1.24,.041,.066,oil);
  line([x-2,h+2.85,z],[x-3,h,z-3],.015,oil);line([x-2,h+2.85,z],[x-1,h,z+3],.015,oil);
  if(night){const lamp=new T.PointLight(0xff9b4e,3.41,10,1.6);lamp.position.set(x,2.57,z+d*.5+.65);scene.add(lamp)}
 }
 // Non-playable skyline beyond the boundary. The harbour gets cranes and the
 // city has a second row of office blocks with window strips and water tanks.
 for(const s of [-1,1]){
  if(city)for(let j=0;j<22;j++){
   const a=(rnd()-.5)*94,x=j%2?s*(32+rnd()*13):a,z=j%2?a:s*(39+rnd()*12),h=12+floor(rnd()*28);
   box(x,h*.5,z,10,h,9,0x8a8c8a,'cement');
   for(let y=3;y<h-1;y+=3){
    box(x,y,z,10.11,1.58,9.13,0x364454,'glass');
    if(night&&rnd()<.5)box(x+2,y,z,2,1.23,9.18,0xffd8a4,'sign');
   }
   box(x,h+.6,z,8,1.4,6,steel);
  }
  const x=s*12,z=-s*34;
  for(let u of [-1,1])for(let v of [-1,1]){
   box(x+u*1.93,4,z+v*1.93,.38,8,.38,charcoal);
   for(let y=0;y<7;y+=4)line([x+u*1.93,y,z+v*1.93],[x-u*1.93,y+4,z+v*1.93],.096,dark);
  }
  box(x,8,z,6.5,.54,6.5,steel);box(x,9.36,z,4.85,2.62,4.85,0xc4bfa7,'cement');
  box(x,9.65,z,5.03,1.24,5.03,0x223947,'glass');
  for(const a of [-1,1])detail('office',x,9.63,z+2.54*a,4.92,1.98,a>0?0:PI);
  box(x,10.86,z,6.16,.49,6.16,oil);box(x,10.52,z,5.3,.18,5.3,paint);
  for(let j=-2;j<=2;j++){
   box(x+j*1.18,9.7,z,.083,1.62,5.15,charcoal);box(x,9.7,z+j*1.18,5.15,1.62,.083,charcoal);
  }
  pipe(x,13.36,z,.075,5.1,steel);pipe(x,15.92,z,.116,.24,0xff4a17,0,0,'sign');
  for(let j=0;j<6;j++){
   const a=-18+5*j,c=s*39;
   pipe(a,3.66,c,2.23,8,0xa49d91,0,0,'cement',16,.81);
   for(const h of [3,6.6,7.5])pipe(a,h,c,h<6?2.14:1.97,.31,rust);
  }
  if(port){
   box(41,8,s*16,3,16,3,gold);
   line([41,16,s*16],[24,24,s*16],.69,gold);line([41,23,s*16],[24,24,s*16],.19,charcoal);
   line([41,13,s*16],[41,23,s*16],.34,gold);line([26,23,s*16],[26,7,s*16],.058,oil);
   box(26,6,s*16,2,2,2,dark);
  }
  // Wires above play space.
  for(let j=0;j<3;j++)for(let k=0;k<16;k++){
   const sag=i=>8.71-j*.44-2.4*sin(PI*i/16);
   line([s*21.65,sag(k),-23.4+46.8*k/16],[s*21.65,sag(k+1),-23.4+46.8*(k+1)/16],.017,oil);
  }
 }
 for(let k=0;k<3;k++){
  const x=[-7,18,4][k],z=[-32,-38,36][k],h=[22,14,18][k];
  for(let s of [-1,1]){
   line([x+s*1.1,0,z],[x+s*.35,h,z],.105,rust);
   for(let j=0;j<h-1;j+=2){
    const w=1.1-j*.75/h;
    line([x+s*w,j,z],[x-s*(w-.07),j+2,z],.046,j%6===0?ivory:rust);
   }
   box(x+s*.63,h-2,z,.48,2.49,.43,ivory);
  }
  pipe(x,h,z,.074,3.3,charcoal);pipe(x,h+1.7,z,.127,.25,0xff5421,0,0,'sign');
  for(let j=0;j<12;j++){
   let a=j/12,bb=(j+1)/12;
   line([x-9*a,h-3-6*a-1.3*sin(PI*a),z],[x-9*bb,h-3-6*bb-1.3*sin(PI*bb),z],.023,oil);
  }
 }
 // Wind-frayed palms, scrub, rubble, and drainage grates.
 if(desert||port)for(let j=0;j<13;j++){
  const x=(j%2?1:-1)*(24+rnd()*7),z=rnd()*62-31,H=6+rnd()*6;
  pipe(x,H*.5,z,.31,H,0x644331,0,0,'cement',8,.55);
  for(let k=0;k<12;k++){
   const a=2*PI*k/12,dx=cos(a),dz=sin(a),t=H+rnd()*1.87;
   const leaf=()=>rnd()>.5?0x51613e:0x7b7743;
   line([x,H,z],[x+dx*1.78,t,z+dz*1.78],.1,leaf());
   for(let u=0;u<7;u++){
    let d=1+u*.39;
    line([x+dx*d,t-.3*(d-1.5)**2,z+dz*d],[x+dx*(d+.56),t-.32*(d-1)**2,z+dz*(d+.56)],.21-u*.019,leaf(),'plain',4);
   }
  }
 }
 if(q)for(let j=0;j<210;j++){
  const x=(rnd()>.5?1:-1)*(4.33+18.3*rnd()),z=rnd()*57-28;
  if(j%3===0)for(let k=0;k<7;k++){
   const a=rnd()*PI*2;line([x,0,z],[x+.22*cos(a),.09+.31*rnd(),z+.22*sin(a)],.027,desert?0x968148:0x66643a,'plain',3);
  }
  else box(x,.03,z,.07+rnd()*.14,.055+rnd()*.055,.05+rnd()*.23,0x968977,'cement',.16,rnd()*3,.14);
 }
 // Strapped supply bundles and slack cable runs on the roofs.
 for(const {x,z,h,w,d} of g.level.art){
  for(let side of [-1,1]){
   for(let k=0;k<10;k++){
    let t=k/10,tt=(k+1)/10;
    line([x+(t-.5)*w,h-.16-.42*sin(t*PI),z+(d*.5+.25)*side],[x+(tt-.5)*w,h-.16-.42*sin(tt*PI),z+(d*.5+.25)*side],.02,oil);
   }
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=-15+10*j;
   label(scene,(s<0?'N':'S')+'0'+(j+1),2.7,1.25,x,1.84,s*29.97,'#29312f','#e2dbbf',s<0?0:PI);
  }
 }
 b.bake();
 const particles=new T.BufferGeometry(),n=[60,130,260,440][q],v=new Float32Array(n*3);
 for(let i=0;i<n;i++){v[i*3]=rnd()*53-26;v[i*3+1]=rnd()*15;v[i*3+2]=rnd()*65-32}
 particles.setAttribute('position',new T.BufferAttribute(v,3));
 const flecks=new T.Points(particles,new T.PointsMaterial({color:snow?0xffffff:0xffddaf,size:snow?.057:.034,transparent:true,opacity:snow?.83:.47,depthWrite:false}));scene.add(flecks);
 const haze=canvas(128,128,(c,w,h)=>{
  let gradient=c.createRadialGradient(64,64,0,64,64,63);gradient.addColorStop(0,'rgba(255,255,255,.85)');gradient.addColorStop(.46,'rgba(255,255,255,.4)');gradient.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gradient;c.fillRect(0,0,w,h);
 });
 const smoke=[];
 if(q)for(let j=0;j<(q===1?13:26);j++){
  let s=new T.Sprite(new T.SpriteMaterial({map:haze,color:0x3e3932,depthWrite:false,transparent:true,opacity:.45}));
  scene.add(s);smoke.push(s);
 }
 let sea;
 if(port){sea=new T.Mesh(new T.PlaneGeometry(76,94),mat({color:0x31576a,roughness:.2,metalness:.37,map:mats.ts[2],bumpMap:mats.ts[2],bumpScale:.35}));
  sea.position.set(57,.018,0);sea.rotation.x=-R;sea.geometry.translate(5,0,0);scene.add(sea)}
 return {sky,sun,haze,breakables,mats,update(p,t,dt){
  sky.position.set(p.x,p.y,p.z);
  const gust=.5+.5*sin(.143*t);scene.fog.density=(snow?.022:night?.019:.011)+gust*(g.mode===5&&g.chapter===2?.036:.004);
  for(let j=0;j<n;j++){
   v[j*3]+=dt*(.22+gust*1.2);if(v[j*3]>26)v[j*3]=-26;
   v[j*3+1]-=dt*(snow?1.85:.22);if(v[j*3+1]<0)v[j*3+1]=15;
  }
  particles.attributes.position.needsUpdate=true;
  for(let j=0;j<smoke.length;j++){
   const s=smoke[j],u=(j/smoke.length+t*.066)%1,k=4+u*16;
   s.position.set(-17+u*u*13+sin(j*13)*2,u*21+2,-31+cos(j)*2);s.scale.set(k,k,1);s.material.opacity=.62*(1-u);
  }
  if(sea)sea.position.y=.028+.015*sin(t);
 }};
}
Object.assign(S,{buildEnvironment,canvas,col,Batch,surface,label,tile});
})(SF,THREE);
