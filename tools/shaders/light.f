precision highp float;
varying highp vec2 st;
varying highp vec3 glow;
uniform sampler2D tex;
uniform float beat;
void main(){
 float kind=floor((st.x+2.)*.25);
 vec2 xy=vec2(st.x-kind*4.,st.y);
 float r=length(xy),f=0.,op=0.;vec3 rgb=glow;
 if(kind<.5){f=pow(max(0.,1.-r),3.5)+.64*exp(-r*41.);}
 else if(kind<1.5){float y=abs(xy.y);f=(1.-smoothstep(.79,1.,abs(xy.x)))*(.53*exp(-y*3.5)+1.32*exp(-y*16.));rgb+=.63*exp(-y*16.);}
 else if(kind<2.5){
   f=pow(max(0.,1.-abs(r-.81)*5.),3.)+.19*max(0.,1.-r);
 }else if(kind<3.5){
   vec2 uv=xy*.017-vec2(beat*.074,.04*beat);
   float n=texture2D(tex,uv).r+.41*texture2D(tex,uv*2.77).r+.25*texture2D(tex,uv*5.78).r;
   float t=1.-smoothstep(.16,1.,r+.29*(n-.77));
   rgb=mix(vec3(.68,.03,.003),vec3(1.,.42,.021),t);
   rgb=mix(rgb,vec3(1.,.94,.58),smoothstep(.53,.99,t));
   f=t*glow.r;op=clamp(f*.62,0.,1.);
 }else if(kind<4.5){
   float n=texture2D(tex,xy*.018+vec2(beat*.055,.034*beat)).r;
   op=smoothstep(.0,.9,1.-r+(n-.57)*.39)*glow.r;
   rgb=vec3(.082,.112,.157)+vec3(.082,.072,.063)*n;
   f=op;
 }else if(kind<5.5){
   f=pow(max(0.,1.-r*r),2.);op=.6*f;
 }else{
   vec2 hex=xy*vec2(12.,6.)*(.92+.23*r*r);
   vec2 cell=vec2(1.,1.73205);
   vec2 a=mod(hex,cell)-cell*.5,b=mod(hex-cell*.5,cell)-cell*.5;
   vec2 q=abs(dot(a,a)<dot(b,b)?a:b);
   float grid=smoothstep(.454,.504,max(q.x,dot(q,vec2(.5,.866025))));
   float band=exp(-abs(r-fract(beat*.62))*13.);
   f=(.035+(.13+band*.4)*grid+.28*band+.52*pow(min(1.,r),8.))*(1.-smoothstep(.94,1.,r));
 }
 gl_FragColor=vec4(rgb*f,op);
}
