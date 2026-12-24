precision highp float;
uniform sampler2D plates,tex;
uniform float pulse,beat;
uniform vec4 pose;
uniform vec3 lightColor;
varying highp vec3 point,normal,albedo,viewdir;
varying highp float rough,depth;
void main(){
 vec3 V=normalize(viewdir),N=normalize(normal);
 if(dot(N,V)<0.)N=-N;
 vec3 R=reflect(-V,N);
 vec3 L=normalize(vec3(-.42,.76,.55));
 float nv=clamp(dot(N,V),0.,1.),nl=max(.0,dot(N,L));
 float edge=pow(1.-nv,3.);
 vec2 tuv=(point.xz+point.yy*vec2(.35,.91))*(depth>0.?.147:.224);
 float grain=texture2D(tex,tuv*2.83).r;
 vec3 m=texture2D(plates,.019+.46*fract(tuv)).rgb;
 float a=clamp(abs(rough)+.105*(grain-.5),.15,.91);
 vec3 base=albedo*(.42+1.04*m)*(.88+.24*grain);
 float metallic=1.-smoothstep(.4,.7,a);
 float window=pow(max(0.,dot(L,R)),mix(122.,7.,a));
 float strip=pow(clamp(1.-abs(R.y-.19),0.,1.),23.);
 float second=pow(max(0.,dot(R,normalize(vec3(.67,.15,-.77)))),63.);
 vec3 reflection=vec3(.071,.109,.17)+smoothstep(-.31,.5,R.y)*vec3(.26,.36,.45)+vec3(1.,.87,.71)*window*2.15+vec3(.71,.86,1.)*(strip*.67+second*1.24);
 vec3 color=base*(.42+.21*N.y+nl*vec3(.86,.701,.58))+
 reflection*(vec3(.094+.59*edge)+.61*base*metallic);
 color+=lightColor*pulse*(.13+.41*max(0.,N.z)+.19*edge);
 color+=vec3(.16,.36,.49)*edge*.67;
 if(rough<0.)color=albedo*(1.22+.21*sin(beat*5.+point.z*12.))+.13*albedo.gbr;
 if(pose.w<-.5&&rough>=0.){
  float lines=.74+.4*texture2D(plates,fract(tuv*.74)*.46+vec2(.51,.011)).b;
  vec3 wear=texture2D(plates,fract(tuv*1.63)*.469+vec2(.513,.012)).rgb;
  color*=lines*(.62+.36*smoothstep(.05,.92,point.y))*(.68+.51*wear);
  color+=.36*vec3(.5,.6,.7)*smoothstep(.62,.72,grain)*(.4+.6*edge);
  color+=.076*max(0.,N.y)*vec3(.72,.78,.85);
  color+=albedo*(.16+.28*max(0.,dot(N,vec3(.43,.24,-.73))));
  color+=vec3(.94,.56,.27)*(.13+.32*edge)*max(0.,dot(N,normalize(vec3(.47,.42,-.81))));
  color+=vec3(.41,.67,.91)*pow(1.-nv,4.)*.57;
 }
 if(pose.w==0.&&depth>0.&&rough>0.){
  vec2 seam=abs(fract(point.xz*vec2(.62,.39)+point.y*.18)-.5);
  float boundary=1.-smoothstep(.475,.5,max(seam.x,seam.y));
  color*=mix(.69,1.08,boundary);
  color+=edge*vec3(.09,.13,.18);
 }
 if(depth==0.&&rough>0.){
   color*=.89+.12*smoothstep(-.75,.54,point.y);
   color+=vec3(.118,.17,.228)*max(0.,N.y)*metallic;
  }
 color=color/(.91+.26*color);
 color=mix(color,vec3(.64,.723,.826),1.-exp(-depth*depth*.0000072));
 gl_FragColor=vec4(color,1.);
}
