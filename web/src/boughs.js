(function(S,T){
'use strict';
// A crown of radial, drooping branch layers. Per-tree placement and wind phase
// are shared across material transitions. Grass and the distant forest use cards.
function thicket(scene,m,assets,radius,uni,mats,q){
 const src=new T.Texture(assets.boughs);src.needsUpdate=true;src.anisotropy=2;
 src.encoding=T.sRGBEncoding;mats.ts.push(src);
 const cap=1800+q*3000;
 const geo=new T.PlaneGeometry(1,1,2,2),v=geo.attributes.position;
 for(let i=0;i<v.count;i++){
  const x=v.getX(i),y=v.getY(i)+.5;
  v.setXYZ(i,x,y,-.27*y*y-.17*Math.abs(x));
 }
 geo.computeVertexNormals();
 const material=new T.MeshLambertMaterial({map:src,side:T.DoubleSide,alphaTest:.44,vertexColors:false});
 const cells=new T.InstancedBufferAttribute(new Float32Array(cap*2),2);geo.setAttribute('branchUV',cells);
 const uvCode='vUv=(vUv*.969+.015+branchUV)*.5;';
 material.onBeforeCompile=shader=>{
  shader.uniforms.clock=uni.time;
  shader.vertexShader='uniform float clock; attribute vec2 branchUV;\n'+shader.vertexShader
   .replace('#include <uv_vertex>','#include <uv_vertex>\n'+uvCode)
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(clock*2.1+instanceMatrix[3].x*.8+instanceMatrix[3].z)*.028*position.y;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <output_fragment>','outgoingLight+=diffuseColor.rgb*.21;\n#include <output_fragment>');
 };
 const layer=new T.InstancedMesh(geo,material,cap);layer.frustumCulled=false;layer.receiveShadow=true;
 const depth=new T.MeshDepthMaterial({map:src,alphaTest:.47,depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
 depth.onBeforeCompile=shader=>{shader.vertexShader='attribute vec2 branchUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n'+uvCode)};
 layer.customDepthMaterial=depth;layer.castShadow=q>0;scene.add(layer);
 const o=new T.Object3D(),tint=new T.Color();let prev={x:Infinity,z:Infinity};
 return p=>{
  if(S.dist(p,prev)<3.5)return;
  prev={x:p.x,z:p.z};let j=0;
  for(let b of m.trees){
   if(S.dist(b,p)>radius+4)continue;
   const n=b.type?36:51,seed=S.rng(Math.floor(b.x*3423+b.z*7));
   for(let i=0;i<n&&j<cap;i++,j++){
    const f=i/n,theta=i*2.39996+b.angle;
    let pos=seed()*.045+(b.type?.27+f*.49:.21+f*.65);
    let len=b.s*(b.type?.31-f*.075:.283-f*.141)*(.81+seed()*.39);
    let a=b.type?.58+.53*f:-.66+.96*f;
    o.position.set(b.x,b.y+b.s*pos,b.z);
    o.rotation.set(Math.PI/2-a,theta,0,'YXZ');
    o.scale.set(len*(b.type?1.32:1.06),len,len*.84);o.updateMatrix();
    layer.setMatrixAt(j,o.matrix);cells.setXY(j,seed()>(b.type?.44:.78)?1:0,b.type?0:1);
    let light=.42+seed()*.31+.34*f;
    tint.setRGB(light*.83,light*.92,light*.73);layer.setColorAt(j,tint);
   }
  }
  layer.count=j;layer.instanceMatrix.needsUpdate=true;cells.needsUpdate=true;if(layer.instanceColor)layer.instanceColor.needsUpdate=true;
 };
}
S.thicket=thicket;
})(SF,THREE);
