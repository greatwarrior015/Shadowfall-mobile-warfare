attribute vec3 p,c;
attribute vec4 uv;
uniform vec3 eye,origin;
uniform vec4 rot,pose;
uniform vec2 lens;
uniform float scale,beat;
varying highp vec3 point,normal,albedo,viewdir;
varying highp float rough,depth;
vec2 turn(vec2 p,float a){return mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
vec3 spin(vec3 r){
 r.xy=turn(r.xy,pose.z);
 r.yz=turn(r.yz,-pose.y);
 r.xz=turn(r.xz,-pose.x);
 return r;
}
void main(){
 point=p.xzy;
 vec3 pos=spin(point*scale)+origin;
 normal=spin(c.xzy);
 float material=uv.w;
 if(pose.w<-.5){
  float key=floor((uv.w+1.6)*.25);
  material-=4.*key;
  vec3 local=point,n=c.xzy;
  float gait=pose.y,lean=pose.z;
  float bounce=.045*abs(gait)+.012*sin(beat*4.+origin.x);
  float a=-lean;
  vec2 pivot=vec2(1.26,-.09);
  vec2 off=vec2(bounce,0.);
  if(key==1.){a+=.049*sin(beat*3.+origin.z);pivot=vec2(2.31,.17);off.y+=lean*.79;}
  if(key>=2.&&key<6.){
   float side=mod(key,2.)<.5?1.:-1.;
   a=side*gait*.49;
   pivot=vec2(1.23,-.1);
   if(key>=4.){
    vec2 knee=vec2(.69,.164);
    off+=turn(knee-pivot,a)-(knee-pivot);
    pivot=knee;
    a+=max(0.,-gait*side)*.55;
   }
  }
  if(key>=6.){
   float swing=key<7.?-.19:.067;
   a+=gait*swing+.023*sin(beat*4.3+origin.z);
   pivot=vec2(2.11,0.);
   off.y+=lean*.71;
  }
  local.yz=turn(local.yz-pivot,a)+pivot+off;
  n.yz=turn(n.yz,a);
  local.xz=turn(local.xz,-pose.x);
  n.xz=turn(n.xz,-pose.x);
  pos=origin+local*scale;
  normal=n;
 }
 vec3 d=pos-eye;
 if(pose.w>.5)d=pos;
 viewdir=-d;
 albedo=uv.rgb;
 rough=material;
 vec3 r=d;
 if(pose.w<.5){
  float z=dot(d.xz,rot.xy);
  r=vec3(dot(d.xz,vec2(rot.y,-rot.x)),d.y*rot.w-z*rot.z,z*rot.w+d.y*rot.z);
 }
 depth=pose.w<.5?length(d):0.;
 gl_Position=vec4(r.xy*lens,r.z*1.00038-.199,r.z);
 if(pose.w>1.5){
   vec3 m=spin(point-vec3(0.,-.18,origin.x));
   gl_Position=vec4(m.xy*vec2(lens.x/lens.y,1.)*scale+vec2(.30,.09),m.z*.12,1.);
   viewdir=vec3(0.,0.,-10.)-m;
 }
}
