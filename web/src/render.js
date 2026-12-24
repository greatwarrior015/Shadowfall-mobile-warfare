(function(S,T){
'use strict';
const {sin,cos,abs,min,max,PI}=Math;
const {col,canvas,clamp}=S;
const skins=['Tungsten','Sandstone','Oxide','Glacier'];
const names=['Mara Venn','Noor Sen','Eli Ward'];
const palettes=[0x72735b,0x3b5453,0x64554d];
const models=new Map();
function model(name,mat,skin=0,operator=0,ally=true){
 let key=[name,skin,operator,ally].join('-');
 const actor=name.startsWith('soldier'),palette=[[0x555c5d,0xb0986d,0xb34c24,0x99aab3][skin],0x222528,0x40464c,0x737a78,0xc5ba9c,0xff3714,0x355969,actor&&!ally?0x6c604f:palettes[operator],0x403c32,ally?0x03d3fa:0xff4b20,skin?0x685944:0x8a754d,0x292d2d].map(col);
 if(!models.has(key)){
  const bytes=PARTS[name].map(str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0)));
  const data=new DataView(bytes[0].buffer),idx=new Uint16Array(bytes[1].buffer);
  const geo=new T.BufferGeometry(),pos=[],norm=[],uv=[],colors=[],groups={};
  for(let i=0;i<data.byteLength;i+=11){
   let x=data.getInt16(i,true)/8000,y=data.getInt16(i+2,true)/8000,z=data.getInt16(i+4,true)/8000;
   const c=palette[data.getUint8(i+9)],s=actor?.94+sin(x*387+z*568+y*471)*.065:.89+.13*sin(x*487+z*723+y*135)+.12*cos(x*107+z*251);
   
   colors.push(c.r*s,c.g*s,c.b*s);pos.push(x,y,z);uv.push((x+z)*3,(y+z*.7)*3);
   for(let j=6;j<9;j++)norm.push(data.getInt8(i+j)/127);
  }
  for(let j=0;j<idx.length;j+=3){let id=data.getUint8(idx[j]*11+10);(groups[id]??=[]).push(idx[j],idx[j+1],idx[j+2])}
  for(const [k,a,n] of [['position',pos,3],['normal',norm,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n));
  if(actor){
   // One draw per rig. Segments have one full-weight bone in the bind pose.
   const joints=[],weights=[];
   for(let i=0;i<data.byteLength;i+=11){
    joints.push(data.getUint8(i+10),0,0,0);weights.push(1,0,0,0);
   }
   geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
   geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
   geo.setIndex(new T.BufferAttribute(idx,1));geo.computeBoundingSphere();models.set(key,geo);
  }else{
  let parts=[];
  for(let id in groups){let g=new T.BufferGeometry();g.attributes=geo.attributes;g.setIndex(groups[id]);g.computeBoundingSphere();parts[+id]=g}
  models.set(key,parts);
  }
 }
 const root=new T.Group(),pieces=[];
 const pivots=[[0,0,0],[0,1.46,0],[-.1,.92,0],[-.14,.52,-.03],[.1,.92,0],[.14,.52,-.03],[0,1.34,0],[-.2,1.37,-.03],[.2,1.37,-.03],[-.27,1.11,-.16],[.27,1.16,-.16]];
 if(actor){
  if(name==='soldierFar')return models.get(key);
  const mesh=new T.SkinnedMesh(models.get(key),mat);
  mesh.receiveShadow=true;mesh.frustumCulled=true;mesh.userData.shared=true;
  root.add(mesh);root.mesh=mesh;root.near=mesh.geometry;
  root.far=model('soldierFar',mat,skin,operator,ally);
  pivots.forEach((pivot,k)=>{
   const bone=new T.Bone();bone.position.set(...pivot);
   const parent=k===3||k===5?k-1:k===9||k===10?k-2:k===7||k===8?6:-1;
   if(parent>=0){bone.position.sub(new T.Vector3(...pivots[parent]));pieces[parent].add(bone)}else mesh.add(bone);
   pieces[k]=bone;
  });
  mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(pieces));
 }else models.get(key).forEach((geom,k)=>{
  const mesh=new T.Mesh(geom,mat),piece=new T.Group();
  mesh.userData.shared=true;piece.add(mesh);root.add(piece);pieces[k]=piece;
 });
 root.pieces=pieces;return root;
}
function release(scene){
 let mats=new Set(),tex=new Set(),geos=new Set();
 scene.traverse(o=>{
  if(o.geometry&&!o.userData.shared&&!o.isSprite)geos.add(o.geometry);
  if(o.material)mats.add(o.material);
  if(o.customDepthMaterial)mats.add(o.customDepthMaterial);if(o.isInstancedMesh)o.dispose?.();
  if(o.shadow)o.shadow.dispose();if(o.skeleton)o.skeleton.dispose?.();
 });
 for(let m of mats){for(let k of ['map','bumpMap','alphaMap','envMap'])if(m[k])tex.add(m[k]);m.dispose()}
 for(let x of [...geos,...tex])x.dispose();
}
function weaponMat(map){return new T.MeshStandardMaterial({vertexColors:true,map,color:new T.Color(1.29,1.36,1.36),metalness:.47,roughness:.43,bumpMap:map,bumpScale:.003})}
function makeFlash(){
 return canvas(128,128,(c)=>{
  const r=c.createRadialGradient(64,64,1,64,64,62);
  for(const [n,v] of [[0,'#fff'],[.22,'#fffbd7'],[.54,'#ff981688'],[1,'#ff3b0000']])r.addColorStop(n,v);
  c.fillStyle=r;c.fillRect(0,0,128,128);c.translate(64,64);
  for(let j=0;j<13;j++){c.rotate(1.42);c.fillStyle='#fff5c880';c.beginPath();c.moveTo(-6,0);c.lineTo(2,j%2?60:34);c.lineTo(6,0);c.fill()}
 });
}
class View{
 constructor(canvasEl,assets){
  this.r=new T.WebGLRenderer({canvas:canvasEl,powerPreference:'high-performance',alpha:false,antialias:true,stencil:false});
  this.r.outputEncoding=T.sRGBEncoding;this.r.autoClear=false;this.r.shadowMap.type=T.PCFSoftShadowMap;
  this.assets=assets;this.cam=new T.PerspectiveCamera(66,1,.042,210);
  this.eye=new T.PerspectiveCamera(52,1,.021,4);this.r.info.autoReset=false;
 }
 close(){
  if(this.scene){release(this.scene);release(this.hands);for(let a of [...this.env.mats.tex,...this.env.mats.ts])a.dispose();this.ring.geometry.dispose();this.ring.material.dispose();this.env.haze.dispose();this.cloth.dispose();this.wmat.dispose();this.smat.dispose();this.scene=this.hands=null}
  for(const item of models.values())for(const geo of Array.isArray(item)?item:[item])geo.dispose();
  models.clear();this.r.renderLists.dispose();this.g=null;
 }
 size(){
  let q=this.cfg.quality,w=innerWidth,h=innerHeight;const ratio=w/h;
  const target=min([480,720,1080,1440][q],h*min(devicePixelRatio,q<2?1.45:2.5),this.r.capabilities.maxTextureSize/ratio);
  const rw=Math.round(target*ratio*this.scale),rh=Math.round(target*this.scale);if(this.r.domElement.width!==rw||this.r.domElement.height!==rh)this.r.setSize(rw,rh,false);
  for(let c of [this.eye,this.cam]){c.aspect=ratio;c.updateProjectionMatrix()}
 }
 load(g,cfg){
  this.close();this.g=g;this.cfg=cfg;this.scale=1;this.sample=0;this.frames=0;this.fps=0;
  const q=cfg.quality;this.r.shadowMap.enabled=q>0;
  this.r.shadowMap.autoUpdate=q===3;this.r.shadowMap.needsUpdate=true;
  this.size();const scene=this.scene=new T.Scene();
  this.cam.near=g.world?.085:.042;this.cam.far=g.world?2550:210;this.cam.updateProjectionMatrix();
  this.env=g.world?S.field(scene,g,this.assets,q,this.r):S.buildEnvironment(scene,g,this.assets,q);
  this.light=new T.PointLight(0xffad58,0,6,2);scene.add(this.light);
  this.soldiers=new Map();this.hands=new T.Scene();
  this.hands.add(new T.HemisphereLight(0xddeaff,0xd3a173,1.76));
  const sun=new T.DirectionalLight(0xffe6c7,2.94);sun.position.set(3,5,-2);this.hands.add(sun);
  const rim=new T.DirectionalLight(0xc3dfff,1.57);rim.position.set(-5,2,2);this.hands.add(rim);
  this.wmat=weaponMat(this.env.mats.tex[3]);this.smat=new T.MeshStandardMaterial({skinning:true,vertexColors:true,roughness:.67,metalness:.092,map:this.env.mats.tex[2],color:new T.Color(2.31,2.25,2.1)});
  this.cloth=new T.MeshStandardMaterial({vertexColors:true,map:this.env.mats.tex[2],roughness:.93,color:new T.Color(2.36,2.2,2.05)});this.guns={};this.current=null;this.cockpit=null;this.swimmers=null;this.impulse=0;this.sun=sun;
  this.ring=new T.Mesh(new T.RingGeometry(2.91,3,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.72,side:T.DoubleSide}));
  this.ring.rotation.x=-PI/2;this.rings=[];
  if([3,4].includes(g.mode))for(const f of g.flags){const m=this.ring.clone();m.material=m.material.clone();m.position.set(f.x,.038,f.z);scene.add(m);this.rings.push(m)}
  this.plates=g.targets.map(o=>{
   const tex=canvas(256,384,(c,w,h)=>{
    c.fillStyle='#252b2b';c.fillRect(0,0,w,h);c.strokeStyle='#dfdfcd';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);
    for(let j=0;j<4;j++){c.beginPath();c.arc(128,164,101-j*24,0,7);c.fillStyle=j%2?'#f06629':'#f8e8c9';c.fill()}
    c.fillStyle='#ff732c';c.fillRect(10,337,236,29);
   });
   const m=new T.Mesh(new T.BoxGeometry(.92,1.31,.04),new T.MeshStandardMaterial({map:tex}));
   const pole=new T.Mesh(new T.CylinderGeometry(.04,.05,1.4),new T.MeshStandardMaterial({color:0x353c3c}));
   pole.position.set(o.x,.7,o.z-.081);m.position.set(o.x,1.33,o.z);scene.add(pole,m);
   return {m,o,pole};
  });
  this.effects=[];this.pointer=0;
  const geo=new T.BoxGeometry(1,1,1);
  for(let j=0;j<[22,41,74,106][q];j++){
   const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffb239}));scene.add(m);m.visible=false;this.effects.push({m,l:0});
  }
  this.markers=[];this.mark=0;
  for(let j=0;j<36;j++){
   const d=new T.Mesh(new T.IcosahedronGeometry(.052,0),new T.MeshBasicMaterial({color:0x1f1916}));
   scene.add(d);d.visible=false;this.markers.push(d);
  }
  const f=makeFlash();this.flame=new T.Sprite(new T.SpriteMaterial({map:f,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));
  this.flame.renderOrder=50;this.hands.add(this.flame);
  this.vfx=new T.PointLight(0xff992a,0,.94);this.hands.add(this.vfx);
  this.shells=[];for(let i=0;i<6;i++){const m=new T.Mesh(new T.CylinderGeometry(.079,.079,.156,8),new T.MeshStandardMaterial({color:0x49483a}));m.visible=false;this.shells.push(m);scene.add(m)}
  this.zoom=0;this.sway=0;this.tilt=0;this.lower=0;this.lastY=g.me.y+1.64;
 }
 actor(p){
  if(!this.soldiers.has(p.id)){
   const root=model('soldier',this.smat,0,p.id%3,p.team===this.g.me.team);
   const blob=new T.Mesh(new T.PlaneGeometry(1.59,1.33),new T.MeshBasicMaterial({color:0x080d13,map:this.env.haze,transparent:true,opacity:.94,depthWrite:false}));
   blob.rotation.x=-PI/2;root.blob=blob;this.scene.add(blob,root);this.soldiers.set(p.id,root);
  }
  let m=this.soldiers.get(p.id),v=min(p.speed*.24,1),a=p.walk,k=sin(a)*.55*v;
  m.mesh.castShadow=this.cfg.quality>=2;
  m.mesh.geometry=S.dist(p,this.g.me)>[10,17,25,33][this.cfg.quality]?m.far:m.near;
  const fall=p.alive?0:min(1,((this.g.world?12:2.62)-p.life)*2.8);
  m.visible=!p.offline&&(p.alive||p.life>(this.g.world?9.8:1.03));m.blob.visible=m.visible;
  m.blob.position.set(p.x,p.y+.036,p.z);if(!m.visible)return;
  const pace=sin(a),cycle=cos(a),load=p.reload?sin(PI*min(1,p.reload/p.gun.reload)):0;
  const breath=sin(this.g.time*2.46+p.id);
  const forward=p.input?.z||0,side=p.input?.x||0;
  let stance=clamp((1.78-p.h)*1.26,0,1);
  m.position.set(p.x,p.y+.015+abs(k)*.061+.004*breath-stance*.09,p.z);m.rotation.order='YXZ';
  m.rotation.set(fall*1.49,-p.yaw,p.hurt*.53,'YXZ');m.scale.y=p.h/1.78;
  const b=m.pieces;b[2].rotation.x=k*(forward<0?-1:1)-.28*stance;b[4].rotation.x=-b[2].rotation.x;
  b[2].rotation.z=side*pace*.43;b[4].rotation.z=-side*pace*.43;
  b[3].rotation.x=-.06-stance*.37-max(0,cycle)*.72*v;
  b[5].rotation.x=-.06-stance*.37-max(0,-cycle)*.72*v;
  b[6].rotation.x=p.pitch*.62+p.kick*1.6+(p.reload?-.55:0);
  b[6].rotation.z=p.reload?.32*sin(3*p.reload):.035*cos(a)*v;
  b[1].rotation.x=p.pitch*.61+.042*cycle*v-.19*load;
  b[1].rotation.y=.1*pace*v+.035*breath;
  b[0].rotation.y=pace*.105*v;
  b[6].rotation.y=.057*pace*v;
  b[6].position.y=1.34+.005*breath+.011*cycle*v;
  b[7].rotation.x=-.32*load+.01*k;
  b[8].rotation.x=-.043*load-.02*k;
  b[9].rotation.x=-.58*load;
  b[9].rotation.z=-.42*load;b[9].rotation.y=.35*load;
  b[10].rotation.x=.04*pace*v;
 }
 effect(pos,s,vx,vy,vz,t,c,grav=8){
  const e=this.effects[this.pointer++%this.effects.length];Object.assign(e,{vx,vy,vz,l:t,grav});
  e.m.visible=true;e.m.material.color.setHex(c);e.m.position.copy(pos);e.m.scale.set(s,s,s);e.m.rotation.set(1,2,3);return e;
 }
 event(e){
  const p=this.g.players.find(x=>x.id===e.id);
  if(e.type==='broken'){let m=this.env.breakables[e.idx];if(m)m.visible=false;this.r.shadowMap.needsUpdate=true;return}
  if(!['shot','blast'].includes(e.type))return;
  const end=new T.Vector3(e.x,e.y,e.z),boom=e.type==='blast';
  if(boom||!e.far){
   const n=boom?this.effects.length*.72:e.contact?3:6;
   for(let i=0;i<n;i++){
    const s=boom?.045+.14*Math.random():.024;
    let v=boom?12:2.5;
    this.effect(end,s,(Math.random()-.5)*v,Math.random()*v*.73,(Math.random()-.5)*v,boom?.62:.22,i%2?0xffab25:0x735642);
   }
   if(boom){this.light.position.copy(end);this.light.intensity=17}
   else if(!e.contact){
    const d=this.markers[this.mark++%this.markers.length];d.position.copy(end);d.visible=true;
   }
  }
  if(!p||boom)return;
  const me=p===this.g.me,start=new T.Vector3(p.x,p.y+p.h-.32,p.z);
  if(me){
   const m=this.cam.matrixWorld;start.set(.104*(1-p.aim),-.11,-.86).applyMatrix4(m);
   const dir=new T.Vector3(2,.9,0).applyQuaternion(this.cam.quaternion);
   this.effect(new T.Vector3(.19,-.145,-.44).applyMatrix4(m),.014,dir.x,dir.y,dir.z,.54,0xaa874a).m.scale.y=.039;
  }else start.addScaledVector(new T.Vector3(sin(p.yaw),0,-cos(p.yaw)),.89);
  const d=start.distanceTo(end);
  const tracer=this.effect(start,.012,0,0,0,.062,0xffbf52,0).m;
  tracer.lookAt(end);tracer.position.lerp(end,.49);tracer.scale.z=d*.94;
  this.light.position.copy(start);this.light.intensity=e.quiet?.29:3.24;
 }
 weapon(p,dt){
  const w=p.weapon,ads=p.aim,spec=p.gun;
  if(!this.current||this.current.idGun!==w){
   if(this.current)this.hands.remove(this.current);
   const m=this.current=this.guns[w]??=model('gun'+w,this.wmat,this.cfg.skin,this.cfg.operator);
   m.idGun=w;for(let j of [4,5])if(m.pieces[j])m.pieces[j].children[0].material=this.cloth;this.hands.add(m);
  }
  const m=this.current,parts=m.pieces,run=p.run?1:0;
  parts[3].visible=!!spec.quiet;
  const t=this.g.time,a=p.walk,v=min(p.speed/4.5,1),f=1-ads;
  const progress=p.reload?1-p.reload/spec.reload:0,r=sin(PI*progress),swap=sin(PI*p.swap/.39);
  const inspect=sin(PI*p.inspect/1.91);
  const lean=clamp(p.input?.x||0,-1,1);
  const bob=sin(a/2)*v*.019*f;
  const sight=w===6?.026:.095;
  const stop=S.ray(this.g.level,p.x,p.y+p.h-.14,p.z,sin(p.yaw),0,-cos(p.yaw),1.25).d;
  this.lower+=(clamp((.91-stop)*1.9,0,1)*f-this.lower)*min(1,dt*12);
  this.tilt+=((run*.75+p.slide*.65)*f-this.tilt)*min(1,dt*7);
  m.position.set((.154+bob+this.sway)*f-.152*inspect+.044*r,
   (-.168+abs(bob)*.61+.004*sin(t*2.9))*f-sight*ads-.086*r-.145*swap-.088*this.tilt-.16*this.lower+.023*inspect,
   -(w===6?.464:.429)+p.kick*.81-.118*r-.065*ads+.067*this.lower-.21*inspect);
  m.rotation.set(.063*f+1.48*p.kick-r*(.33+w*.017)-.46*swap-.29*this.tilt-.7*this.lower,
   (.154+bob*.72+this.sway*1.3)*f+.35*r+1.35*inspect-.52*this.tilt,
   -.046*f-.064*lean+.66*r-.36*inspect+.25*this.tilt-.24*this.lower,'YXZ');
  this.sway*=Math.exp(-dt*8);
  const shift=sin(PI*clamp((progress-.12)/.66,0,1));
  parts[1].position.set(-.058*shift,-.29*shift,shift*.076);
  if(parts[4]){
   parts[4].position.set(.017*shift,-.181*shift,.102*shift);
   parts[4].rotation.x=-shift*.32;parts[4].rotation.z=.19*shift;
  }
  const muzzle=new T.Vector3(0,0,-[.57,.39,.624,.8,.669,.657,.182][w]-(spec.quiet?.13:0));
  m.localToWorld(muzzle);this.flame.position.copy(muzzle);
  this.flame.visible=!this.g.noHUD&&!p.ride&&p.fx>.036&&!spec.quiet;
  const s=.241*(w===2?1.61:1)*(ads>.7?.42:1);this.flame.scale.set(s,s,1);this.flame.material.rotation=t*134;
  this.vfx.position.copy(muzzle);this.vfx.intensity=this.flame.visible?3.12:0;
  const dip=p.land||0;
  const inertia=clamp((p.vy||0)*.002,-.026,.019);
  this.impulse+=((dip+inertia)-this.impulse)*min(1,dt*13);
  m.position.y-=this.impulse;
  m.rotation.x-=this.impulse*2+sin(p.mantle/.56*PI)*.32;
  m.position.x+=sin(a)*.0075*v*f;m.rotation.z+=cos(a)*.013*v*f;
  if(this.g.world){
   if(p.swim&&!this.swimmers){
    // Open gloves follow alternating strokes as ground contact gives way to buoyancy.
    const glove=model('paddle',this.cloth,0,this.cfg.operator);
    this.swimmers=[glove,glove.clone()];for(let hand of this.swimmers)this.hands.add(hand);
   }
   if(this.swimmers)this.swimmers.forEach((hand,j)=>{
    hand.visible=p.alive&&p.swim&&!this.g.noHUD;if(!hand.visible)return;
    let s=j?-1:1,phase=p.walk*.72+t*.97+j*PI,reach=.5+.5*cos(phase),pull=sin(phase);
    hand.scale.x=s;hand.position.set(-s*(.292-.163*reach+.041*pull),-.222+.062*reach-.041*pull,-.271-.195*reach);
    hand.rotation.set(-.17-.23*pull,s*(.34-.56*reach),s*(.17-.52*pull),'YXZ');
   });
   this.sun.intensity=this.g.indoor?.82:2.76-1.34*this.g.overcast;
   if(p.ride&&!this.cockpit){this.cockpit=model('bike',this.wmat,0,this.cfg.operator);this.hands.add(this.cockpit)}
   if(this.cockpit){
    const bike=this.cockpit;
    bike.visible=p.ride&&!this.g.noHUD&&p.alive;
    bike.position.set(0,-.218-.033*p.pitch+sin(t*27)*.0011*v-.32*this.impulse,-.533);
    bike.rotation.set(-.051+sin(t*14)*.005*v,.13*p.steer,-.119*p.steer+sin(t*17)*.004*v);
   }
  }
  m.visible=p.alive&&!p.ride&&!p.swim&&!this.g.noHUD&&!(ads>.9&&(w===3||w===4));
 }
 fly(t,outro){
  const c=this.cam,g=this.g,s=t*t*(3-2*t),v=outro?1-s:s,sign=g.chapter%2?-1:1;
  c.fov=47+7*v;c.updateProjectionMatrix();
  c.position.set(sign*(6-6*v),17-12*v,24-2*v);
  c.lookAt(-sign*3,1.65,-10+v*12);
  this.env.update({x:c.position.x,y:c.position.y,z:c.position.z},g.time+t*7,.023);
  for(const p of g.players)if(p!==g.me)this.actor(p);
  this.r.clear();this.r.render(this.scene,c);
 }
 draw(dt){
  const g=this.g,p=g.me,r=this.r,c=this.cam,a=p.walk,t=g.time,v=min(1,p.speed/4);
  const zoom=1+(p.gun.zoom-1)*p.aim;
  c.fov=2*Math.atan(Math.tan(this.cfg.fov*PI/360)/zoom)*180/PI;c.updateProjectionMatrix();
  if(Math.abs(this.lastY-p.y)>4)this.lastY=p.y+p.h-.14;
  this.lastY+=(p.y+p.h-.14-(p.land||0)-(p.ride?.19:0)-this.lastY)*min(1,dt*21);
  c.position.set(p.x,p.alive?this.lastY+.026*sin(a*2)*v*(1-p.aim):.52+p.y,p.z);
  c.rotation.set(p.pitch+p.kick,-p.yaw-p.drift,p.alive?(p.ride?-.046*p.steer:.008*v*sin(a))+p.hurt*.042:.31,'YXZ');
  c.updateMatrixWorld();this.env.update(p,t,dt);
  for(const q of g.players)if(q!==p){if(q.offline||g.world&&S.dist(q,p)>120){const a=this.soldiers.get(q.id);if(a)a.visible=a.blob.visible=false}else this.actor(q)}
  this.plates.forEach(({o,m,pole},i)=>{m.visible=!!g.targets[i];pole.visible=m.visible&&!o.cool;m.position.y=o.cool?.11:1.33;m.rotation.x=o.cool?-1.5:0});
  this.rings.forEach((m,i)=>{const f=g.flags[i];m.visible=g.mode===3||i!==1;m.material.color.setHex(f.team<0?0xffb943:f.team===0?0x62e4f0:0xff6f46)});
  for(const e of this.effects)if(e.l>0){
   e.l-=dt;e.m.visible=e.l>0;e.m.position.x+=dt*e.vx;e.m.position.y+=dt*e.vy;e.m.position.z+=dt*e.vz;
   if(e.grav){e.vy-=dt*e.grav;e.m.rotation.x+=dt*23;e.m.rotation.y+=dt*11}
  }
  for(let i=0;i<this.shells.length;i++){
   const s=g.shells[i],m=this.shells[i];m.visible=!!s;if(s){if(g.world){m.scale.setScalar(.46);m.position.set(s.x,s.y,s.z);continue}let u=s.t/.93;m.position.set(s.x+s.dx*s.d*u,s.y*(1-u)+2.3*sin(u*PI),s.z+s.dz*s.d*u)}
  }
  this.light.intensity*=Math.exp(-dt*21);this.weapon(p,dt);
  r.info.reset();r.clear();r.render(this.scene,c);r.clearDepth();r.render(this.hands,this.eye);
 }
 adapt(elapsed){
  this.sample+=elapsed;this.frames++;
  if(this.sample<1.8)return;
  this.fps=Math.round(this.frames/this.sample);
  if(this.cfg.auto){
   const cap=this.cfg.fps,old=this.scale;
   if(this.fps<cap*.78)this.scale=max(.62,this.scale-.095);
   else if(this.fps>=cap*.94)this.scale=min(1,this.scale+.036);
   if(old!==this.scale)this.size();
  }
  this.sample=this.frames=0;
 }
}
Object.assign(S,{View,model,skins,names,release,weaponMat});
})(SF,THREE);
