package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
import static java.lang.Math.*;
import java.util.Arrays;
final class Shine {
 static final String[] meshes={"ion","volta","helios","boreal","ship0","ship1","ship2","kite","warden0","warden1","warden2","warden3","rift"};
 interface Output{
  void model(int index,float x,float y,float z,float yaw,float pitch,float roll,float scale,float flash,boolean hand);
  void light(float[] values,int n);
 }
 float[] buf=new float[16384];
 int n;float dx,dz,up,cp;
 Run g;
 void v(float x,float y,float z,int col,float scale,float u,float v){
  if(n+8>buf.length)buf=Arrays.copyOf(buf,buf.length*2);
  buf[n++]=x;buf[n++]=y;buf[n++]=z;buf[n++]=((col>>16)&255)*scale/255;buf[n++]=((col>>8)&255)*scale/255;buf[n++]=(col&255)*scale/255;buf[n++]=u;buf[n++]=v;
 }
 void rect(float x,float y,float z,float a,float b,float c,float i,float j,float k,int col,float size,int kind){
  float l=kind*4;
  v(x-a-i,y-b-j,z-c-k,col,size,l-1,-1);v(x+a-i,y+b-j,z+c-k,col,size,l+1,-1);v(x+a+i,y+b+j,z+c+k,col,size,l+1,1);
  v(x-a-i,y-b-j,z-c-k,col,size,l-1,-1);v(x+a+i,y+b+j,z+c+k,col,size,l+1,1);v(x-a+i,y-b+j,z-c+k,col,size,l-1,1);
 }
 void spot(float x,float y,float z,float r,int col,float bright,int kind){
  rect(x,y,z,dz*r,0,-dx*r,-dx*up*r,cp*r,-dz*up*r,col,bright,kind);
 }
 void ray(float x,float y,float z,float a,float b,float c,int col,float width,float bright){
  float ex=a-x,ey=b-y,ez=c-z,vx=x-g.x,vy=y-g.y,vz=z-g.z;
  float i=ey*vz-ez*vy,j=ez*vx-ex*vz,k=ex*vy-ey*vx;
  float f=width/max(.0001f,(float)sqrt(i*i+j*j+k*k));
  rect((x+a)*.5f,(y+b)*.5f,(z+c)*.5f,ex*.52f,ey*.52f,ez*.52f,i*f,j*f,k*f,col,bright,1);
 }
 void arc(float x,float y,float z,float a,float b,float c,int col,float size,float power){
  float d=min(.85f,len(a-x,c-z)*.032f),px=x,py=y,pz=z;
  for(int i=1;i<=14;i++){
   float t=i/14f,noise=i==14?0:d*sinf(t*3.14f),seed=i*148.8f+(int)(g.time*32)*14;
   float x1=x+(a-x)*t+noise*sinf(seed),y1=y+(b-y)*t+noise*cosf(seed*2.3f),z1=z+(c-z)*t+noise*sinf(seed*.35f);
   ray(px,py,pz,x1,y1,z1,col,size*2.4f,power);
   px=x1;py=y1;pz=z1;
  }
 }
 void hull(Output gpu,Fleet.Craft u){
  float d=len(u.x-g.x,u.z-g.z);if(d>420)return;
  float sn=sinf(u.rot),cs=cosf(u.rot);
  int col=Fleet.color[u.id+1];
  gpu.model(4+u.id,u.x,u.y,u.z,u.rot,u.down?.27f:.18f,u.bank,1,max(0,u.flare*6),false);
  if(!u.down){
   float cx=u.x+sn*8,cy=u.y-2.59f,cz=u.z+cs*8;
   if(u.shield>0){
    float radius=19.5f+u.id*2.9f;
    float bias=13,alpha=min(1,u.shield*2.6f)*(.68f+max(0,3*u.flare));
    rect(u.x+sn*bias,u.y,u.z+cs*bias,cs*radius,0,-sn*radius,0,radius*.49f,0,0x60dfff,alpha,6);
   }
   float p=1+.39f*sinf(4*g.time);
   spot(cx,cy,cz,9,col,p*1.16f,0);
   rect(cx,cy,cz,dz*15,0,-dx*15,0,.94f,0,col,p*.72f,1);
   for(int i=-1;i<=1;i+=2){
    spot(u.x+sn*5.45f+i*cs*6.21f,u.y-1.34f+i*u.bank*6.1f,u.z+cs*5.45f-i*sn*6.21f,3.9f,col,1,0);
   }
   if(u.attack<1.7f&&u.fall<=0){
    float y=land(u.dx,u.dz)+.31f;
    rect(u.dx,y,u.dz,8.6f,0,0,0,0,8.6f,0xff4214,1.22f,2);
    rect(u.dx,y+.046f,u.dz,5*u.attack,0,0,0,0,5*u.attack,0xffbd5e,1.1f,2);
    ray(cx,cy,cz,u.dx,y,u.dz,0xff2826,.153f,1.4f);
    spot(cx,cy,cz,15,0xff350c,2-u.attack*.5f,0);
   }
   if(u.fall>0||u.hp<u.max*.32f){
    for(int i=0;i<6;i++){
     float t=(g.time*1.3f+i/6f)%1;
     spot(u.x+5*cs+t*3,u.y+t*10,u.z-5*sn,2.5f+t*2,0xffffff,(1-t)*1.21f,t<.42?3:4);
    }
   }
  }else if(!u.owned){
   float y=u.origin+1.45f+.22f*sinf(g.time*2);
   gpu.model(u.id+1,u.gx,u.origin+1.35f,u.gz,g.time*1.4f,.08f,.17f,.37f,.42f,false);
   ray(u.gx,y-.98f,u.gz,u.gx,y+49,u.gz,col,.82f,.9f);
   spot(u.gx,y,u.gz,5,col,1.5f,0);
   rect(u.gx,y-1,u.gz,4,0,0,0,0,4,col,1,2);
  }
 }
 void explosion(Fx f){
  boolean ship=f.c==0xff4001,spark=f.c==0x83dfff||f.c==0xffbb42;
  float maxTime=ship?2.4f:f.c==0xff540b?1.1f:f.c==0xff820c?.81f:.34f;
  float age=maxTime-f.t,t=age/maxTime,q=1-t,r=ship?13:spark?.92f:f.c==0xff820c?4:2.76f;
  if(!spark){
   for(int i=0;i<7;i++){
    float d=r*(.18f+.64f*t);
    spot(f.x+d*cosf(i*4.1f),f.y+r*t*(.85f+.19f*i),f.z+d*sinf(i*4.1f),r*(.42f+t),0xffffff,q*.82f,4);
   }
   spot(f.x,f.y,f.z,r*3.6f,0xff7828,1.45f*q*q,0);
   if(t<.61f)spot(f.x,f.y,f.z,r*(.18f+t*3.5f),0xffb153,(.61f-t)*1.22f,2);
   for(int i=0;i<6;i++){
    float d=r*t*1.22f;
    spot(f.x+d*sinf(i*8),f.y+d*(.22f+.21f*i),f.z+d*cosf(i*8),r*(.81f+.34f*sinf(i*47))*q,0xffffff,q*1.14f,3);
   }
  }
  int amount=g.quality==0?9:ship?48:spark?10:22;
  for(int i=0;i<amount;i++){
   float vx=sinf(i*68.6f)*r*(1.87f+cosf(i*23.55f)),vz=cosf(i*13.17f)*r*2.17f,vy=(1.04f+sinf(i*128.469f)*1.42f)*r;
   float dt=.059f*q,x=f.x+vx*t,y=f.y+vy*t-6*age*age,z=f.z+vz*t;
   ray(x,y,z,x-dt*vx,y-dt*(vy-12*age*maxTime),z-dt*vz,f.c==0x83dfff?0x58f7ff:0xffb23c,.025f+r*.008f,q*1.94f);
  }
 }
 void atmosphere(){
  // Wind-driven snow advected in world space, with a stronger slipstream at speed.
  int count=g.quality==0?76:g.quality==1?164:241;
  float time=g.time;
  for(int i=1;i<=count;i++){
   float wind=.43f+(i%7)*.19f;
   float a=i*16.353f+time*wind-g.x,b=i*2.3f-time*(.6f+.38f*wind)-g.y;
   float d=i*8.954f-(g.rail?g.trip*.79f:time*.62f)-g.z;
   a-=28*floor((a+14)/28);b-=14*floor((b+7)/14);d-=28*floor((d+14)/28);
   float front=a*dx+d*dz;if(front<.86f)continue;
   float fade=min(1,min(front-.85f,14-max(abs(a),abs(d))));
   float radius=.011f+(i%6)*.002f;
   if(g.rail)ray(g.x+a,g.y+b,g.z+d,g.x+a+.026f,g.y+b-.022f,g.z+d-.22f,0xd0eeff,radius,fade*.48f);
   else spot(g.x+a,g.y+b,g.z+d,radius,0xe5efff,fade*.53f,5);
  }
  if(g.rail)return;
  for(int k=8;k<14;k++)if((g.perks&(1<<(k-8)))==0&&len(g.x-X[k],g.z-Z[k])<95){
   float a=X[k],b=Z[k];int col=k<11?0x4ca7ff:0xbb5dff;
   spot(a,2.51f,b,5,col,1+.25f*sinf(g.time*3),0);
   rect(a,.07f,b,6.9f,0,0,0,0,6.9f,col,.73f,2);
   for(int j=0;j<10;j++){
    float t=g.time*.56f+j*2.4f;
    spot(a+1.6f*sinf(t),.57f+((time+j*.49f)%4),b+1.6f*cosf(t),.25f,col,1.36f,0);
   }
  }
  if(len(g.x-X[6],g.z-Z[6])<280){
   float y=32,z=Z[6]+15;
   boolean online=!g.freeRoam&&g.stage<=6;
   int col=online?0xff4d21:0x62dfeb;
   for(int i=0;i<20;i++){
    float a=i*.314159f+g.time*.36f;
    spot(19*sinf(a),y+19*cosf(a),z,2.9f,col,.73f,0);
    if(online&&i%5==0)arc(19*sinf(a),y+19*cosf(a),z,0,y,z,col,.057f,.49f);
   }
   if(online){
    spot(0,y,z,9,col,1.8f,0);spot(0,y,z,5.8f,col,.92f,2);
    ray(0,y,z,0,3,z-15,col,1.03f,.95f);
   }
  }
 }
 void compose(Run run,Output gpu){
  g=run;Fleet fleet=g.fleet;
  dx=sinf(g.yaw);dz=cosf(g.yaw);up=sinf(g.pitch);cp=cosf(g.pitch);n=0;
  if(!g.rail)for(Fleet.Craft u:fleet.ships)hull(gpu,u);
  if(fleet.pass>0){
   float a=fleet.heading+1.571f;
   gpu.model(7,fleet.jetX,fleet.jetY,fleet.jetZ,a,-.06f,.23f*sinf(fleet.pass),1,0,false);
   for(int i=-1;i<=1;i+=2){
    float x=fleet.jetX+i*3.13f*cosf(a),z=fleet.jetZ-i*3.13f*sinf(a);
    ray(x-5*sinf(a),fleet.jetY,z-5*cosf(a),x-36*sinf(a),fleet.jetY-1.68f,z-36*cosf(a),0x87fafa,.48f,.72f);
    spot(x-6*sinf(a),fleet.jetY,z-6*cosf(a),4,0x77eaff,1.21f,0);
   }
  }
  for(int j=0;j<g.units.size();j++){
   Unit u=g.units.get(j);float distance=len(u.x-g.x,u.z-g.z);
   if(distance>187||((u.x-g.x)*dx+(u.z-g.z)*dz< -4))continue;
   if(u.armor>8&&u.flash>0)spot(u.x,u.y+u.s*1.79f,u.z,u.s*1.68f,0x65c8ff,u.flash*6,6);
   float gait=sinf(u.step*.61f)*min(1,u.moving+.08f);
   gpu.model(8+u.type,u.x,u.y,u.z,u.yaw,gait,u.stun>0?.31f:.038f*sinf(g.time*3+u.id),u.s,max(0,u.flash*4),false);
   if(distance>115)continue;
   spot(u.x+sinf(u.yaw)*.55f*u.s,u.y+2.63f*u.s,u.z+cosf(u.yaw)*.55f*u.s,.39f*u.s,u.type==2?0x32e4ff:0xff410e,.91f,0);
   if(u.fire<.48f){
    float m=u.type==2?1.69f:1.34f;
    spot(u.x+(sinf(u.yaw)*m+.62f*cosf(u.yaw))*u.s,u.y+u.s*1.86f,u.z+(cosf(u.yaw)*m-.62f*sinf(u.yaw))*u.s,.91f*u.s,0xff390c,1.14f,0);
   }
  }
  for(int i=0;i<g.fx.size();i++)explosion(g.fx.get(i));
  for(int i=0;i<fleet.beams.size();i++){
   Fleet.Beam b=fleet.beams.get(i);float power=b.t/b.life;
   if(b.arc)arc(b.x,b.y,b.z,b.a,b.b,b.c,b.col,b.width,power);
   else ray(b.x,b.y,b.z,b.a,b.b,b.c,b.col,b.width*4,power*1.4f);
  }
  for(int i=0;i<g.bolts.size();i++){
   Bolt b=g.bolts.get(i);
   ray(b.x,b.y,b.z,b.x-.073f*b.u,b.y-.073f*b.v,b.z-.073f*b.w,0xff5d0b,.28f,1.3f);
   spot(b.x,b.y,b.z,1.42f,0xff3206,1.5f,0);
  }
  for(Pulse p:g.pulses){
   int col=Fleet.color[p.weapon];float r=p.weapon==4?.56f:p.weapon>=2?.34f:.209f;
   if(!p.burst){
    float t=min(1,p.t/p.life),tail=max(0,t-.034f/p.life);
    float x=p.x+(p.a-p.x)*t,y=p.y+(p.b-p.y)*t,z=p.z+(p.c-p.z)*t;
    float a=p.x+(p.a-p.x)*tail,b=p.y+(p.b-p.y)*tail,c=p.z+(p.c-p.z)*tail;
    float size=r*(.7f+.34f*sinf(t*13)+.13f*len(x-g.x,z-g.z));
    size=min(size,3.9f*r);size=min(size,max(.052f,.039f*len(x-g.x,z-g.z)));
    if(p.weapon==1)arc(a,b,c,x,y,z,col,size*.17f,1.18f);
    else ray(a,b,c,x,y,z,col,size*.49f,1.09f);
    spot(x,y,z,size*4.77f,col,2.63f,0);
    spot(x,y,z,size*1.1f,col,1.55f,2);
    spot(x,y,z,size*.65f,0xc4edff,2.61f,5);
    if(p.weapon==4||p.weapon==2)spot(x,y,z,size*1.87f,col,1,2);
   }else{
    float t=p.t/.43f,k=1-t,d=p.weapon==4?12:p.weapon==2?9:p.weapon==3?3:2.3f;
    spot(p.a,p.b,p.c,d*(p.weapon==4?k:.16f+t),col,1.2f*k,2);
    spot(p.a,p.b,p.c,d*1.61f,col,2.21f*k*k,0);
    if(p.weapon>=2)rect(p.a,p.b,p.c,d*t,0,0,0,0,d*t,col,k*1.78f,2);
    for(int i=0;i<7;i++){
     float q=t*1.34f*d,theta=i*8.843f;
     spot(p.a+q*sinf(theta),p.b+q*cosf(theta)*.66f,p.c+q*sinf(i*17.2f),d*.084f,col,k*1.4f,0);
    }
   }
  }
  if(g.streak>0){
   float k=g.aim>.5f?.048f:.185f;
   float x=g.x+dx*cp+dz*k+dx*up*k,y=g.y+up-.81f*k*cp,z=g.z+dz*cp-dx*k+dz*up*k;
   int col=Fleet.color[fleet.weapon];float power=min(1,10*g.streak);
   spot(x,y,z,.165f,col,.84f*power,2);
   if(g.aim<.55f){
    spot(x,y,z,.21f,col,1.42f*power,0);
    rect(x,y,z,dz*.36f,0,-dx*.36f,-dx*up*.012f,cp*.012f,-dz*up*.012f,col,power,1);
   }
  }
  if(!g.rail&&(!g.freeRoam||g.watch.site>=0)){
   int stage=g.freeRoam?g.watch.site:g.stage;
   float x=X[stage],z=Z[stage];
   if(g.freeRoam&&g.watch.defend())rect(x,.19f,z,14.8f,0,0,0,0,14.8f,0x32e5d0,.85f,2);
   if(len(x-g.x,z-g.z)<310){
    ray(x,2,z,x,67,z,0x6dfbff,.84f,.69f);
    spot(x,3.4f,z,6,0x39ecff,.95f,0);
   }
  }
  atmosphere();
  if(n>0)gpu.light(buf,n);
  if(!g.film&&g.aim<.98f){
   float spring=g.kick,lower=.49f*g.weaponLower+sinf(3.14159f*g.reload/(fleet.weapon==4?2.16f:1.55f))+clamp(fleet.swap/.42f,0,1);
   float x=1.92f+.033f*sinf(g.bob*.5f)-g.aim*1.96f,y=-1.54f+.034f*cosf(g.bob)+.018f*sinf(g.time*2)-lower*2.74f-g.aim*1.44f;
   float a=4.1f-.315f*spring;
   gpu.model(fleet.weapon==4?12:fleet.weapon,x,y,a,-.186f-.44f*lower,.126f+.038f*spring-.46f*lower,-.043f+lower*.96f,1,max(0,g.screenFlash*9),true);
  }
 }
}
