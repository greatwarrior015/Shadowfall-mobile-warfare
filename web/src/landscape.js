// GPU terrain material, vegetation, water and the sky. The mesh comes from the same
// triangles that support players. Shared tile edges keep full detail at every LOD.
(function(S,T){
'use strict';
const {abs,sin,cos,min,max,sqrt,hypot,floor,PI}=Math,{clamp,col,hash,noise,mix,ease}=S;
function tileIndices(step){
 const idx=[];
 function edge(a,b,inc,n,anchor){for(let i=0;i<n;i++){let x=a+i*inc;idx.push(anchor,x,x+inc)}}
 for(let j=0;j<64;j+=step)for(let i=0;i<64;i+=step){
  const a=j*65+i,b=a+step,c=a+step*65,d=c+step;
  if(step===1||i>0&&j>0&&i+step<64&&j+step<64){idx.push(a,c,b,b,c,d);continue}
  let o=(a+d)/2;
  if(i===0)edge(a,c,65,step,o);else idx.push(o,a,c);
  if(j+step===64)edge(c,d,1,step,o);else idx.push(o,c,d);
  if(i+step===64)edge(d,b,-65,step,o);else idx.push(o,d,b);
  if(j===0)edge(b,a,-1,step,o);else idx.push(o,b,a);
 }
 return new T.Uint16BufferAttribute(idx,1);
}
function shadows(m,q){
 let s=q>0?2048:1024;
 const tex=S.canvas(s,s,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h);c.scale(s/2048,s/2048);c.translate(1024,1024);
  c.fillStyle='rgba(16,25,34,.42)';
  for(let {x,z,s} of m.trees){
   c.beginPath();c.ellipse(x+s*.31,z+s*.17,s*.55,s*.137,.49,0,2*PI);c.fill();
   c.beginPath();c.arc(x,z,s*.134,0,PI*2);c.fill();
  }
  for(let o of m.rocks){c.beginPath();c.ellipse(o.x+o.s*.17,o.z,o.s,o.s*.75,.48,0,PI*2);c.fill()}
  c.shadowColor='#101f34ab';c.shadowBlur=3;
  for(let b of m.houses){
   c.fillStyle='#202932a8';c.fillRect(b.x-b.w/2-.56,b.z-b.d/2-.56,b.w+1.1,b.d+1.1);
   c.fillStyle='#25304390';c.fillRect(b.x-b.w/2+2,b.z-b.d/2+1,b.w+b.H*.76,b.d+b.H*.42);
  }
  for(let b of m.props){c.fillStyle='#18262d91';c.fillRect(b.x-b.w*.57,b.z-b.d*.59,b.w*1.36,b.d*1.31)}
 });
 tex.encoding=T.LinearEncoding;
 return tex;
}
function landscape(scene,m,assets,q,uni,mats){
 const base=[0,1,2,3].map(i=>S.tile(assets.ground,i,q?512:256,0));
 const shade=shadows(m,q);mats.ts.push(...base,shade);
 let mat=new T.MeshStandardMaterial({map:base[0],roughness:.94,metalness:0,vertexColors:true});
 // Color attribute stores road opacity, damp moss and local terrain occlusion.
 mat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,{shale:{value:base[1]},grit:{value:base[2]},moss:{value:base[3]},cavity:{value:shade},mist:uni.wet});
  sh.vertexShader="varying vec3 vLand; varying float vSlope;\n"+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLand=position;vSlope=normal.y;');
  sh.fragmentShader="varying vec3 vLand; varying float vSlope; uniform sampler2D shale,grit,moss,cavity;uniform float mist;\n"+sh.fragmentShader.replace('#include <map_fragment>',`
    vec2 st=vLand.xz;float y=vLand.y;
    vec2 slopeUV=(st+vec2(.61,.43)*y)/5.6;
    vec3 grassy=mapTexelToLinear(texture2D(map,st*.28)).rgb;
    vec3 gravel=mapTexelToLinear(texture2D(grit,st*.29)).rgb;
    vec3 rocky=mapTexelToLinear(texture2D(shale,slopeUV)).rgb;
    vec2 strata=vec2(st.x-st.y*.63,y*.87+st.y*.24);
    vec3 seam=mapTexelToLinear(texture2D(shale,strata/52.)).rgb;
    float bed=texture2D(shale,strata/147.).y;
    float crag=smoothstep(65.,176.,y);
    rocky=mix(rocky,rocky*(.34+seam*2.8)*(.31+1.01*bed),crag);
    vec3 mossy=mapTexelToLinear(texture2D(moss,st*.235)).rgb;
    float spot=texture2D(grit,st*.028).g-.43;
    float trail=smoothstep(.23,.83,vColor.r+.24*spot);
    float cliff=smoothstep(.072,.44,1.-vSlope+.19*spot+smoothstep(113.,192.,y)*.3);
    float beach=1.-smoothstep(.8,4.1,y+spot*1.85);
    float cover=smoothstep(.21,.8,vColor.g+spot*.63);
    vec3 albedo=mix(grassy*vec3(.86,.88,.80),mossy*.84,cover);
    albedo=mix(albedo,rocky*.71,clamp(cliff+.31*crag,0.,1.));
    albedo=mix(albedo,vec3(.72,.79,.88)*(.58+.38*seam.g),smoothstep(177.,243.,y+spot*70.+bed*20.)*smoothstep(.68,.92,vSlope+(bed-.54)*.21));
    albedo=mix(albedo,gravel*vec3(.89,.9,.92),max(trail*.94,beach));
    float shadow=texture2D(cavity,vec2(.5+st.x/2048.,.5-st.y/2048.)).r;
    float fine=texture2D(map,st*1.35).y;
    diffuseColor.rgb=albedo*(.6+.37*fine)*vColor.b*shadow*(.7+smoothstep(-.06,.6,y)*.31)*(1.-.21*mist)*mix(1.,.78+bed*.22,crag);
   `).replace('#include <color_fragment>','');
 };
 const levels=[1,2,4,8].map(tileIndices),tiles=[];
 for(let v=0;v<8;v++)for(let u=0;u<8;u++){
  let g=new T.BufferGeometry(),pos=[],norm=[],color=[],uv=[],height=-30;
  for(let j=v*64;j<=v*64+64;j++)for(let i=u*64;i<=u*64+64;i++){
   let k=j*513+i,x=i*4-1024,z=j*4-1024,y=m.h[k],a=m.h[k-1]??y,b=m.h[k+1]??y,c=m.h[k-513]??y,d=m.h[k+513]??y;
   height=max(y,height);
   let xx=a-b,zz=c-d,l=sqrt(xx*xx+64+zz*zz);
   pos.push(x,y,z);norm.push(xx/l,8/l,zz/l);uv.push(x/4,z/4);
   let occ=clamp(1+(4*y-a-b-c-d)*.023,.62,1.03);
   color.push(m.road[k],.24*noise(i*.37,j*.37)+.76*noise(i*.071,j*.071),occ);
  }
  if(height<-1)continue;
  for(let [name,list,n] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',color,3]])g.setAttribute(name,new T.Float32BufferAttribute(list,n));
  g.setIndex(levels[1]);g.computeBoundingSphere();
  let mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;scene.add(mesh);
  tiles.push({mesh,x:u*256-896,z:v*256-896});
 }
 return {base,update(p){
  for(let o of tiles){
   const d=max(abs(p.x-o.x),abs(p.z-o.z))-128;
   let id=d<64+q*37?0:d<245+q*94?1:d<768+q*90?2:3;
   o.mesh.geometry.setIndex(levels[id]);o.mesh.visible=d<1240+q*213;
  }
 }};
}
function skies(scene,world,assets,q,uni,mats){
 const sky=new T.Texture(assets.weather);sky.needsUpdate=true;sky.generateMipmaps=false;sky.minFilter=T.LinearFilter;
 mats.ts.push(sky);
 const skyCode=`
 uniform sampler2D heavens;
 uniform float time, wet;
 vec3 horizon(){return mix(vec3(.88,.85,.80),vec3(.565,.631,.686),wet);}
 vec3 heaven(vec3 dir){
  float s=atan(dir.x,-dir.z)/6.2831853+.468+time*.00019;
  float high=max(0.,dir.y-.46);
  float v=clamp(dir.y*1.49+.058-high*high*2.17,.005,.996);
  vec2 u=vec2(abs(fract(s)*2.-1.),v);
  vec3 c=texture2D(heavens,u).rgb;
  c=mix(c,vec3(.114,.253,.415),smoothstep(.485,.855,dir.y));
  float sun=max(dot(dir,normalize(vec3(-.73,.55,-.54))),0.);
  c+=vec3(1.,.69,.29)*(.28*pow(sun,19.)+.71*pow(sun,590.));
  c=mix(c,vec3(.37,.46,.53)*(.43+dot(c,vec3(.3,.45,.25))),wet*.83);
  return mix(horizon(),c,smoothstep(-.018,.105,dir.y));
 }`;
 const uniforms={heavens:{value:sky},time:uni.time,wet:uni.wet};
 const dome=new T.Mesh(new T.SphereGeometry(2110,48,28),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 dir;'+skyCode+'void main(){gl_FragColor=vec4(heaven(normalize(dir)),1.);}'}));
 dome.renderOrder=-120;dome.frustumCulled=false;scene.add(dome);
 const texels=new Uint8Array(513*513*4);
 for(let i=0;i<world.h.length;i++){const k=4*i;texels[k]=clamp((world.h[i]+20)*6,0,255);texels[k+3]=255}
 const shore=new T.DataTexture(texels,513,513,T.RGBAFormat);shore.magFilter=shore.minFilter=T.LinearFilter;shore.needsUpdate=true;mats.ts.push(shore);
 const sea=new T.Mesh(new T.PlaneGeometry(4500,4500,1,1),new T.ShaderMaterial({
  uniforms:{...uniforms,shore:{value:shore}},
  vertexShader:'varying vec3 point;void main(){point=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}',
  fragmentShader:'varying vec3 point;uniform sampler2D shore;'+skyCode+`
  float hash(vec2 p){vec3 k=fract(vec3(p.xyx)*.1031);k+=dot(k,k.yzx+33.33);return fract((k.x+k.y)*k.z);}
  float ripple(vec2 s){vec2 a=floor(s),t=fract(s);t=t*t*(3.-2.*t);return mix(mix(hash(a),hash(a+vec2(1.,0.)),t.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),t.x),t.y);}
  void main(){
   vec2 p=point.xz;vec3 eye=normalize(cameraPosition-point);float d=distance(cameraPosition,point);
   float depth=20.-texture2D(shore,p/2052.+.5).r*42.5;
   float a=ripple(p*vec2(.49,2.6)+vec2(.18,-.78)*time)-.5;
   float b=ripple(p*vec2(2.2,8.)+vec2(-.24,.9)*time)-.5;
   vec3 n=normalize(vec3(.13*a*exp(-d*.023),1.,(.18*b+.22*a)*(.055+.945*exp(-d*.039))));
   vec3 reflected=reflect(-eye,n);
   float fresnel=pow(1.-clamp(dot(eye,n),0.,1.),3.8);
   vec3 under=mix(vec3(.15,.58,.56),vec3(.028,.21,.26),smoothstep(.0,12.,depth));
   vec3 water=mix(under,heaven(reflected)*vec3(.67,.84,.93),.19+.66*fresnel);
   float spark=max(dot(reflected,normalize(vec3(-.73,.55,-.54))),0.);
   water+=vec3(1.,.87,.60)*pow(spark,140.)*(.7+.6*a);
   water+=(.08*a+.05*b)*(1.-smoothstep(60.,420.,d));
   water+=vec3(.67,.81,.76)*(1.-smoothstep(.05,.78,abs(depth+.23*sin(time*2.+p.y))+.46*a+.41*b))*.81;
   water=mix(water,vec3(.81,.845,.86),smoothstep(120.,1570.,d)*.9);
   gl_FragColor=vec4(mix(water*(1.-.21*wet),horizon(),smoothstep(840.,1210.,d)),1.);
  }`}));
 sea.rotation.x=-PI/2;sea.renderOrder=-5;scene.add(sea);
 return p=>dome.position.set(p.x,p.y,p.z);
}
function plants(scene,m,assets,q,uni,mats,rockTex){
 const leaf=new T.Texture(assets.botany);leaf.needsUpdate=true;leaf.anisotropy=2;
 if(!q){leaf.generateMipmaps=false;leaf.minFilter=T.LinearFilter}
 mats.ts.push(leaf);
 const mat=new T.ShaderMaterial({uniforms:{leaf:{value:leaf},time:uni.time,wet:uni.wet,range:{value:[570,785,1020,1390][q]}},
 side:T.DoubleSide,vertexShader:`
 attribute vec4 crown;
 attribute vec3 spec;
 varying vec2 coords;
 varying vec3 tint;
 varying float distanceEye;
 uniform float time,range,wet;
 void main(){
  float kind=spec.y;
  bool small=kind>1.5;
  float h=crown.w;
  vec3 foot=crown.xyz;
  vec3 delta=foot-cameraPosition;
  float dist=length(delta);
  vec2 vv=uv;
  vec2 dir=vec2(cos(spec.x),sin(spec.x));
  if(!small&&dist>62.)dir=normalize(vec2(-delta.z,delta.x)+.001);
  vec2 off=dir*(vv.x-.5)*h*(kind<.5?.76:kind<1.5?1.:1.14);
  vec3 world=foot+vec3(off.x,h*vv.y,off.y);
  world.x+=(.031+wet*.024)*h*vv.y*vv.y*sin((small?2.6:1.23)*time+foot.z*.93+foot.x);
  coords=(vec2(mod(kind,2.),kind<1.5?1.:0.)+mix(vec2(.016,.012),vec2(.984,.977),vv))*.5;
  vec3 tone=kind<.5?vec3(.89,1.,.96):kind<1.5?vec3(1.08,.96,.77):kind<2.5?vec3(.93,.97,.71):vec3(.78,.93,.76);
  tint=tone*spec.z*mix(small?.34:.56,1.16,vv.y)*(1.-wet*.25);
  distanceEye=dist;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  if((!small&&length(delta.xz)<TWIG)||dist>range||(position.z>.5&&dist>62.))gl_Position=vec4(-2.,0.,0.,1.);
 }`,fragmentShader:`
 uniform sampler2D leaf;uniform float wet;varying vec2 coords; varying vec3 tint;varying float distanceEye;
 void main(){
  vec4 c=texture2D(leaf,coords);
  if(c.a<.43)discard;
  float fog=1.-exp(-pow(distanceEye*(.00096+.00116*wet),1.52));
  gl_FragColor=vec4(mix(c.rgb*tint,vec3(.805,.846,.878)-wet*vec3(.23,.19,.16),fog),1.);
 }`});
 // Two intersecting leaf cards nearby. At distance use a single camera-facing impostor.
 function cards(cap,detail){
  const g=new T.InstancedBufferGeometry(),pos=[],uv=[],idx=[];
  for(let j=0;j<detail;j++){let a=j*4;pos.push(0,0,j,1,0,j,1,1,j,0,1,j);uv.push(0,0,1,0,1,1,0,1);idx.push(a,a+1,a+2,a,a+2,a+3)}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const c=new T.InstancedBufferAttribute(new Float32Array(cap*4),4),s=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);
  g.setAttribute('crown',c);g.setAttribute('spec',s);g.instanceCount=0;const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;scene.add(mesh);
  return {reset(){g.instanceCount=0},put(x,y,z,h,rot,t,shade){
   let i=g.instanceCount;if(i>=cap)return;
   c.setXYZW(i,x,y,z,h);s.setXYZ(i,rot,t,shade);g.instanceCount++;
  },flush(){c.needsUpdate=s.needsUpdate=true}};
 }
 const cutoff=[22,31,40,46][q];
 const thicket=S.thicket(scene,m,assets,cutoff,uni,mats,q);
 mat.vertexShader=mat.vertexShader.replace('TWIG',cutoff.toFixed(1)).replace('cos(spec.x),sin(spec.x)','cos(spec.x+position.z*1.57),sin(spec.x+position.z*1.57)');
 const forest=cards(m.trees.length,2),grass=cards([1550,2900,4300,6100][q],2);
 for(let o of m.trees)forest.put(o.x,o.y-.26,o.z,o.s,o.angle,o.type,.81+hash(floor(o.x),floor(o.z))*.28);
 forest.flush();
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.46,1,1,8),new T.MeshStandardMaterial({map:rockTex,color:S.col(0x907b64),roughness:.91}),520);
 trunk.castShadow=true;trunk.frustumCulled=false;scene.add(trunk);
 let stone=new T.IcosahedronGeometry(1,1),v=stone.attributes.position;
 for(let i=0;i<v.count;i++){
  let a=v.getX(i),b=v.getY(i),c=v.getZ(i),scale=.91+.29*sin(a*7.6+c*3.2+b*5.48);
  v.setXYZ(i,scale*a,b*scale,c*scale);
 }
 stone.computeVertexNormals();
 let rocks=new T.InstancedMesh(stone,new T.MeshStandardMaterial({map:rockTex,roughness:.99,color:0xb9b1ac}),m.rocks.length);
 rocks.castShadow=true;rocks.receiveShadow=true;rocks.frustumCulled=false;scene.add(rocks);
 let obj=new T.Object3D(),last={x:1e5,z:1e5},lastGrass={...last};
 return p=>{
  thicket(p);
  if(S.dist(p,last)>15){
   last={x:p.x,z:p.z};trunk.count=rocks.count=0;
   for(let o of m.trees)if(S.dist(p,o)<122&&trunk.count<520){
    obj.position.set(o.x,o.y+o.s*.36-.37,o.z);obj.scale.set(o.s*.023,o.s*.79,o.s*.023);obj.rotation.set(0,o.angle,0);obj.updateMatrix();trunk.setMatrixAt(trunk.count++,obj.matrix);
   }
   for(let o of m.rocks)if(S.dist(p,o)<[175,250,345,445][q]){
    obj.position.set(o.x,o.y-.06*o.s,o.z);obj.scale.set(o.s*.79,o.s*.57,o.s*.71);obj.rotation.set(.13,o.angle,.15);obj.updateMatrix();rocks.setMatrixAt(rocks.count++,obj.matrix);
   }
   trunk.instanceMatrix.needsUpdate=rocks.instanceMatrix.needsUpdate=true;
  }
  if(S.dist(p,lastGrass)<4)return;
  lastGrass={x:p.x,z:p.z};grass.reset();
  let size=[21,28,36,41][q];
  for(let j=floor(p.z)-size;j<=floor(p.z)+size;j++)for(let i=floor(p.x)-size;i<=floor(p.x)+size;i++){
   let d=(i-p.x)**2+(j-p.z)**2;if(d>size*size)continue;
   let r=hash(i,j),x=i+r,z=j+hash(j,i),h=m.sample(x,z);
   if(h<1.3||h>180||m.sample(x,z,m.road)>.45||h<12.8&&abs(z-64)<6&&abs(x)<179)continue;
   if(m.near(x,z).some(b=>b.l-.38<x&&b.r+.38>x&&b.f-.38<z&&b.b+.38>z&&b.y<h+2))continue;
   let fern=r>.76;
   grass.put(x,h-.096,z,(.31+r*.21+hash(i*7,j)*.49)*(fern?1.35:1)*ease(size*size,size*size*.52,d),hash(i+3,j)*PI,fern?3:2,.71+hash(j+7,i)*.39);
  }
  grass.flush();
 };
}
Object.assign(S,{landscape,skies,plants});
})(SF,THREE);
