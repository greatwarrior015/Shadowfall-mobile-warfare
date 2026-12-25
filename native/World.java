package lab.aistudio.frostline;
import java.nio.*;
import java.util.*;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
class World {
 Shine shine=new Shine();
 Rail rail=new Rail();
 interface GPU {void offset(float z);int upload(float[] f,int n);void draw(int id,int n);void dynamic(float[] f,int n);}
 static final String VS="attribute vec3 p;attribute vec3 c;attribute vec2 uv;uniform vec3 eye;uniform float shift;uniform vec4 rot;uniform vec2 lens;varying vec3 col;varying vec2 st;varying float fog;varying highp vec3 wp;void main(){vec3 pos=p+vec3(0.,0.,shift);vec3 d=pos-eye;float z=dot(d.xz,rot.xy);float w=z*rot.w+d.y*rot.z;gl_Position=vec4(dot(d.xz,vec2(rot.y,-rot.x))*lens.x,(d.y*rot.w-z*rot.z)*lens.y,w*1.00038-0.199,w);wp=pos;col=c;st=uv;fog=1.-exp(-dot(d,d)*0.000015);}";
 static final String FS="precision highp float;uniform sampler2D tex;uniform sampler2D atlas,plates,firs,land; uniform vec4 ship;uniform vec4 sun;uniform vec4 burn,wave;uniform vec3 powerColor;uniform float trip;uniform vec3 eye;uniform float flash;varying vec3 col;varying vec2 st;varying float fog;varying highp vec3 wp;void main(){float n=texture2D(tex,st).r;float f=texture2D(tex,st*4.).r;vec3 a=col*(.74+n*.36+f*.14);float light=1.;vec2 uv=fract(st)*.477+.011;vec2 tile=vec2(.5,.5);if(st.x>50.&&st.x<150.)tile=vec2(0.);if(st.x>150.&&st.x<250.)tile=vec2(.5,0.);if(st.x>250.&&st.x<350.)tile=vec2(0.,.5);vec3 material=texture2D(atlas,tile+uv).rgb;if(st.x<50.)a*=.52+material*.78;else if(st.x<150.){vec2 q=fract(st);float soft=clamp(1.-pow(abs(wp.x)/3.29,4.),.24,1.);a=material*vec3(.89,.998,1.16)*(.69+.33*soft);float rz=mod(wp.z+trip-25.-wp.x*.42+30.,60.)-30.;a*=.61+.39*smoothstep(.2,1.79,abs(rz));a+=vec3(.12,.125,.16)*exp(-abs(wp.x+1.02)*1.39)*soft;}else if(st.x<250.)a=col*material*1.15;else if(st.x<350.)a=col*(.39+material*1.83);else a*=.52+.81*material;if(trip<0.&&wp.y<.095&&wp.y>-.02&&(wp.z<200. || (wp.z>740.&&wp.z<870.))&&abs(mod(wp.x+180.,360.)-180.)<5.81){float x=mod(wp.x+180.,360.)-180.;float z=wp.z-(wp.z>740.?740.:0.);float k=abs(mod(z-.34*x+4.,40.)-20.);float shadow=smoothstep(.9,1.1,k);float v=abs(mod(x+1.5,3.)-1.5);float seam=smoothstep(.007,.04,v);float plate=mod(floor(z*.5)+floor(x/3.),2.);light=(.59+.41*shadow)*(.82+.18*seam)*(.944+.056*plate)*(.69+.31*smoothstep(0.,1.7,5.6-abs(x)));light+=.14*exp(-abs(x-1.45))*(.38+n);}a*=vec3(1.04,1.01,.99)*light;a+=vec3(.048,.077,.126)*max(0.,.52-col.g);a+=vec3(.02,.52,.87)*flash*exp(-.34*length(eye-wp));if(st.x>450.&&st.x<550.){ vec4 f=texture2D(firs,vec2(st.x-500.,st.y));if(f.a<.45)discard; a=f.rgb*.96;}else if(st.x>550.){ vec2 sq=vec2(fract(st.x),st.y)*.482+.009; a=texture2D(plates,sq+(st.x>625.?vec2(0.,.5):vec2(.5,0.))).rgb; a*=.73+.5*col.g;}else if(st.x>150.&&st.x<250.){ vec3 field=texture2D(land,vec2(.5+wp.x/2048.,1.-(wp.z+100.)/2048.)).rgb; vec3 road=texture2D(plates,.514+.472*fract(wp.xz*.091)).rgb; float mask=smoothstep(.22,.82,field.g+(.5-n)*.25); a=mix(a,road*.83+.06,mask); a*=mix(vec3(.52,.63,.84),vec3(1.09,1.01,.96),smoothstep(.41,.97,field.r)); a*=.8+.36*field.b; a*=1.-.47*smoothstep(.0,.8,1.-length((wp.xz-ship.xy)*vec2(.047,.071)))*ship.z;}a+=vec3(1.,.355,.08)*burn.w*exp(-.22*length(wp-burn.xyz));if(wave.w>0.){vec3 off=wp-wave.xyz;a+=powerColor*wave.w/(1.+dot(off,off)*.25);}a*=sun.rgb;float m=clamp(fog+smoothstep(16.,110.,-wp.y)*.75,0.,1.);vec3 air=mix(vec3(.68,.756,.845),vec3(.39,.5,.632),smoothstep(0.,130.,-wp.y));gl_FragColor=vec4(mix(a,air*sun.rgb,m),1.);}";
 static final String SKYV="attribute vec2 p;varying vec2 st;uniform vec2 lens;void main(){gl_Position=vec4(p,.9999,1.);st=p/lens;}";
 static final String SKYF="precision highp float;varying vec2 st;uniform sampler2D tex;uniform vec4 rot;uniform float trip;uniform vec4 sun;void main(){float a=rot.w-st.y*rot.z;float u=atan(st.x*rot.y+a*rot.x,a*rot.y-st.x*rot.x);float v=atan(st.y*rot.w+rot.z,length(vec2(a,st.x)));vec2 q=vec2(abs(fract(u/6.2831853+.25)*2.-1.),clamp(.53-v*.602,0.,1.));vec3 t=texture2D(tex,q).rgb;float cap=smoothstep(.64,1.29,v);t=mix(t,vec3(.075,.14,.24),cap);if(trip>=0.){t=mix(t,vec3(dot(t,vec3(.28,.62,.1))),.58)*vec3(.81,.93,1.07);float cloud=smoothstep(.08,.52,-v);float w=sin(u*22.+trip*.006)*.045+sin(u*59.+v*24.+trip*.032)*.021;t=mix(t,vec3(.63,.726,.85)+w,cloud*.84);}gl_FragColor=vec4(mix(t,vec3(.54,.64,.77),smoothstep(.38,.98,-v))*sun.rgb,1.);}";
 static class Part {int id,n;float x,z,r;}
 ArrayList<Part> list=new ArrayList<Part>();
 Mesh m=new Mesh();GPU gpu;
 void part(float x,float z,float r){
  if(m.n==0)return;Part p=new Part();p.id=gpu.upload(m.data,m.n);p.n=m.n/8;p.x=x;p.z=z;p.r=r;list.add(p);m.n=0;
 }
 void build(Run g,GPU out){
  gpu=out;list.clear();Random random=new Random(124);
  rail.bake(m,gpu,g);m.bridge(0,0,200);part(0,100,123);
  for(int i=-1;i<=1;i++){m.bridge(i*360,740,870);part(i*360,805,90);}
  for(int i=0;i<X.length;i++){m.beacon(i);part(X[i],Z[i],65);}
  for(int a=-1100;a<1100;a+=100)for(int b=0;b<1900;b+=100){
   for(int j=a;j<a+100;j+=10)for(int k=b;k<b+100;k+=10){
    if(k<180||k>=760&&k<850)continue;
    int c=abs(j)<12||near(j,k)<42?0x858f98:0xc0ccd6;
    m.terrain(j,k,j+10,k,j,k+10,c);m.terrain(j+10,k+10,j,k+10,j+10,k,c);
   }
   for(Block q:g.blocks)if(q.x>=a&&q.x<a+100&&q.z>=b&&q.z<b+100)m.building(q);
   for(int j=0;j<21;j++){
    float x=a+random.nextInt(100),z=b+random.nextInt(100);
    if(abs(x)>14&&near(x,z)>53&&z>210&&abs(z-805)>78)m.pine(x,z,5+random.nextInt(13));
   }
   part(a+50,b+50,90);
  }
 }
 void render(Run g,float x,float z,float yaw,float view){
  boolean home=g.mode==HOME||g.mode==RESET||g.mode==SET&&g.returnTo==HOME;
  float dx=sinf(yaw),dz=cosf(yaw);
  if(home||g.rail){rail.render(gpu,home?g.time*15:g.trip,z,dz);if(home)return;}else
  for(int j=0;j<list.size();j++){
   Part p=list.get(j);float a=p.x-x,b=p.z-z,d=a*dx+b*dz;
   if(d<-p.r||len(a,b)>440+p.r||abs(a*dz-b*dx)>max(0,d)*view+p.r*(1+view))continue;
   gpu.draw(p.id,p.n);
  }
  for(int j=0;j<g.units.size();j++){
   Unit u=g.units.get(j);float dist=len(u.x-x,u.z-z);
   if(dist<185&&(u.x-x)*dx+(u.z-z)*dz> -4){
    m.pose(u.x,u.y,u.z,u.yaw,u.s);
    m.pipe(-.06f,.036f,-.158f,.65f,.004f,.72f,0x212939,12);
    m.pose(0,0,0,0,1);
   }
  }
  if(m.n>0)gpu.dynamic(m.data,m.n);m.n=0;
  shine.compose(g,(Shine.Output)gpu);
 }
}
