(function(S,T){
'use strict';
const {PI,sin,cos,max,min,abs,floor}=Math;
function weather(scene,m,q){
 const n=[180,340,560,820][q],geo=new T.BufferGeometry();
 const rows=new Float32Array(n*6),rand=S.rng(82611);
 for(let i=0;i<n;i++){
  let k=i*6;rows[k]=rand()*34-17;rows[k+1]=rand()*27-8;rows[k+2]=rand()*34-17;
  rows[k+3]=rows[k]+.057;rows[k+4]=rows[k+1]-.51;rows[k+5]=rows[k+2];
 }
 geo.setAttribute('position',new T.BufferAttribute(rows,3));
 const drops=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xdeefff,transparent:true,opacity:.4,depthWrite:false}));
 drops.frustumCulled=false;scene.add(drops);
 const birds=new T.Group();scene.add(birds);
 for(let j=0;j<13;j++){
  let g=new T.BufferGeometry(),b=new T.Mesh(g,new T.MeshBasicMaterial({color:0x283335,side:T.DoubleSide}));
  g.setAttribute('position',new T.Float32BufferAttribute([-.96,0,0,0,0,.18,0,0,-.22,0,0,-.22,0,0,.18,.96,0,0],3));
  birds.add(b);
 }
 return (p,t,dt,g)=>{
  for(let j=0;j<birds.children.length;j++){
   let b=birds.children[j],v=b.geometry.attributes.position,a=j*23+t*.121;
   b.position.set(-101+46*sin(a),45+j*.72+3*sin(a*2),380+42*cos(a));b.rotation.y=a-PI/2;
   v.setY(0,.31*sin(t*4+j));v.setY(5,.31*sin(t*4+j));v.needsUpdate=true;
  }
  drops.visible=g.overcast>.28&&!g.indoor;
  if(!drops.visible)return;drops.material.opacity=.35*g.overcast;
  drops.position.set(p.x,p.y,p.z);
  for(let j=1;j<rows.length;j+=6){rows[j]-=dt*17;if(rows[j]<-8)rows[j]+=27;rows[j+3]=rows[j]-.51}
  geo.attributes.position.needsUpdate=true;
 };
}
function field(scene,g,assets,q,renderer){
 const m=g.level;
 const uni={wet:{value:g.overcast},time:{value:0}};
 const haze=S.canvas(96,96,c=>{
  let v=c.createRadialGradient(48,48,3,48,48,46);v.addColorStop(0,'#fff');v.addColorStop(1,'#fff0');c.fillStyle=v;c.fillRect(0,0,96,96);
 });
 const mats=S.surface(assets.field,q,assets.detail);
 const sun=new T.DirectionalLight(0xffe0b2,2.42),hemi=new T.HemisphereLight(0xe1f1ff,0x928576,1.53);
 scene.add(sun,sun.target,hemi);scene.fog=new T.FogExp2(0xc9d9e0,.00112);
 if(q){
  sun.castShadow=true;const s=[0,1024,2048,3072][q],r=[0,34,45,62][q];
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.35,far:250});sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(s,s);sun.shadow.normalBias=.042;sun.shadow.bias=-.00013;
 }
 const land=S.landscape(scene,m,assets,q,uni,mats),sky=S.skies(scene,m,assets,q,uni,mats);
 const plants=S.plants(scene,m,assets,q,uni,mats,land.base[1]),towns=S.towns(scene,m,assets,q,mats),rain=weather(scene,m,q);
 const dry=new T.Color(0xc6d6df),wet=new T.Color(0x83969e);
 let next=0,old={x:Infinity,z:Infinity};
 return {mats,haze,breakables:[],update(p,t,dt){
  uni.time.value=t;uni.wet.value=g.overcast;sky(p);land.update(p);towns(p,t);plants(p);rain(p,t,dt,g);
  hemi.intensity=1.41+.34*g.overcast;
  sun.intensity=2.51-2.18*g.overcast;
  scene.fog.density=.00096+.00155*g.overcast;scene.fog.color.copy(dry).lerp(wet,g.overcast);
  if(S.dist(old,p)>6||abs(p.y-old.y)>3||t>next){
   sun.position.set(p.x-73,p.y+55,p.z-54);
   sun.target.position.set(p.x,p.y,p.z);sun.target.updateMatrixWorld();
   renderer.shadowMap.needsUpdate=true;old={x:p.x,y:p.y,z:p.z};next=t+(q===1?1.8:.53);
  }
 }};
}
S.field=field;
})(SF,THREE);
