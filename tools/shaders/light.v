attribute vec3 p,c;
attribute vec2 uv;
uniform vec3 eye;
uniform vec4 rot;
uniform vec2 lens;
varying highp vec2 st;
varying highp vec3 glow;
void main(){
 vec3 d=p-eye;float z=dot(d.xz,rot.xy);float w=z*rot.w+d.y*rot.z;
 gl_Position=vec4(dot(d.xz,vec2(rot.y,-rot.x))*lens.x,(d.y*rot.w-z*rot.z)*lens.y,w*1.00038-.199,w);
 st=uv;glow=c;
}
