package lab.aistudio.frostline;
import java.util.*;
import static java.lang.Math.*;

final class Run {
 static final int HOME=0,PLAY=1,PAUSE=2,MAP=3,DEAD=4,WON=5,SET=6,RESET=7,LORE=8,ARMORY=9,DECIDE=10,FILM=11;
 final Watch watch=new Watch(this);
 final Fleet fleet=new Fleet(this);
 float inspect;int roundCount;
 int track=-1,ending,storyPage,storyBack=PLAY;
 boolean cinema=true,freeRoam,film;
 boolean movies;
 int clipIndex,nextScreen;
 void beginClip(int index,int next){
  clipIndex=index;nextScreen=next;
  if(movies)mode(FILM);else mode(next);
 }
 void endClip(){if(mode==FILM)mode(nextScreen);}
 void chapter(int page){
  if(!cinema||standalone)return;
  storyPage=page;storyBack=PLAY;beginClip(page,LORE);
 }
 void decide(int path){
  if(path==3&&(perks&56)!=56)return;
  ending=path;started=false;stage=0;boarding=false;clears++;dirty=true;mode(WON);
 }
 void explore(){
  watch.clear();freeRoam=true;standalone=rail=false;track=-1;
  x=X[7];z=Z[7]-10;y=land(x,z)+1.76f;pitch=0;yaw=3.14f;
  units.clear();bolts.clear();pulses.clear();fx.clear();fleet.reset(false);safePlace();spawnMission();
  for(Unit u:units)u.add=true;
  health=100;med=4;reload=delay=hold=dash=boost=aim=freeze=screenFlash=streak=coreNotice=hurt=hit=0;mode(PLAY);note("Last Watch    /   Select any numbered site on the map",3);
 }

 static final float[] X={0,-370,390,0,-340,320,0,450,-520,490,-200,-837,819,652};
 static final float[] Z={248,475,420,680,990,970,1200,1340,250,610,1310,1391,381,1599};
 static final String[] place={"Vega landing","Kestrel mine","Radiant arrays","North spillway","Rime station","Black ice depot","Crown citadel","Rescue pad","Scout cache","Capacitor vault","Medical shelter","Orion wreck","Cryo refinery","Echo observatory"};
 static final String[] order={"Secure Vega landing","Cut the west uplink","Disable the east array","Board the night train","Recover the flight codes","Sabotage the hangar","Destroy the Marshal","Reach extraction"};
 static final String[] brief={"Shoot the glowing ship core and collect Volta.","Clear the mine and approach its beacon.","Take out the array garrison and recover Helios.","Clear the station. Approach the blue signal to board.","Clear Rime station and retrieve the flight codes.","Salvage Boreal. Arm the charges at the beacon.","Hit the optics. Survive both reinforcement waves.","Secure the landing zone for evacuation."};
 static final int[] counts={3,5,5,4,6,7,4,4};
 static final class Block{float x,z,y,w,d,h;int color; Block(float a,float b,float c,float e,float f,int col){x=a;z=b;y=land(x,z);w=c;d=e;h=f;color=col;}}
 static class Unit {float x,z,ox,oz,y,yaw,hp,max,fire,armor,coolant,evade,evadeWait,step,side,burst,s,moving,flash,alert,stun;int type,id;boolean add; }
 static class Bolt {float x,y,z,u,v,w,t,dmg;}
 static class Pulse{
  float x,y,z,ox,oy,oz,vx,vy,vz,a,b,c,damage,t,life,dist,direction;
  int weapon;boolean critical,core,engine,burst;
  Unit target;Fleet.Craft ship;
 }
 ArrayList<Pulse> pulses=new ArrayList<Pulse>();
 static class Fx {float x,y,z,t;int c;}
 ArrayList<Block> blocks=new ArrayList<Block>();
 ArrayList<Unit> units=new ArrayList<Unit>();
 ArrayList<Bolt> bolts=new ArrayList<Bolt>();
 ArrayList<Fx> fx=new ArrayList<Fx>();
 Random r=new Random(152);
 int mode,stage,level=1,perks,kills,best,clears,last,ammo,med,returnTo,reinforce,serial,quality=1;
 boolean rail,boarding,standalone;
 int discovered,trainWave,baseKills;
 float trip,railClock,screenFlash,streak,coreNotice;
 float traceX,traceY,traceZ;
 ArrayList<Block> cargo=new ArrayList<Block>();
 boolean active,sound=true,scope,shoot,dirty,begin,started;
 float x,z,y,yaw,pitch,speed,strafe,move,time,clock,health,hurt,reload,kick,delay,hit,dash,boost,regen,bob,aim,hold,tip,sensitivity=1,enemyAngle,stagger,spark,freeze;
 String text="";
 interface Audio {void play(int id);}
 Audio audio;
 void noise(int i){if(sound&&audio!=null)audio.play(i);}
 float lightR(){return rail?.88f:.91f+.12f*cosf(clock*.014f);}
 float lightG(){return rail?.95f:.94f+.054f*cosf(clock*.014f);}
 float lightB(){return rail?1.02f:1.0f-.033f*cosf(clock*.014f);}
 static float sinf(float x){return (float)sin(x);}
 static float cosf(float x){return (float)cos(x);}
 static float clamp(float x,float lo,float hi){return max(lo,min(hi,x));}
 static float len(float a,float b){return (float)sqrt(a*a+b*b);}
 static float angle(float a){return (float)atan2(sin(a),cos(a));}
 static float ground(float a,float b){
  if(b<190)return b<10?0:-84;
  if(b>=760&&b<=850)return -72;
  float h=(13*sinf(a*.012f+.9f)*cosf(b*.017f)+7*sinf((a+b)*.027f)+3*cosf(a*.052f-b*.045f));
  h+=max(0,abs(a)-922)*.69f+max(0,b-1710)*.71f;
  h+=clamp((abs(a)-490)/236,0,1)*(26+25*sinf(b*.017f)*cosf(a*.016f))+clamp((b-1330)/270,0,1)*(18+17*cosf(a*.019f));
  float k=min(clamp((b-190)/60,0,1),clamp((abs(b-805)-55)/65,0,1));
  for(int i=0;i<X.length;i++) k=min(k,clamp((len(a-X[i],b-Z[i])-52)/54,0,1));
  return h*k;
 }
 static float land(float a,float b){
  if(b<200||b>=740&&b<=870)return 0;
  float i=10*(float)floor(a*.1f),j=10*(float)floor(b*.1f),u=(a-i)*.1f,v=(b-j)*.1f;
  if(u+v<1)return (1-u-v)*ground(i,j)+u*ground(i+10,j)+v*ground(i,j+10);
  return (u+v-1)*ground(i+10,j+10)+(1-u)*ground(i,j+10)+(1-v)*ground(i+10,j);
 }
 static boolean gap(float x,float z){return z<191&&abs(x)>5.25f||z>749&&z<861&&min(abs(x),abs(abs(x)-360))>5.25f;}
 Run(){
  for(int i=0;i<7;i++)cargo.add(new Block(i%2==0?2.27f:-2.27f,16+i*20,1.85f,2.48f,1.57f,0x434958));
  for(int i=0;i<X.length;i++){
   float a=X[i],b=Z[i];
   if(i==11)blocks.add(new Block(a,b+24,35,6.7f,5.6f,0));
   if(i==12)for(int j=-1;j<=1;j++)blocks.add(new Block(a+j*18,b+24,15.2f,15.2f,30,0));
   if(i==13)blocks.add(new Block(a,b+25,28.3f,28.3f,20,0));
   if(i<8)for(int side=-1;side<=1;side+=2){
    float width=i%3==0?5.5f:i%3==1?9.2f:2.62f;
    blocks.add(new Block(a+side*28,b+26,width,width,15,0));
   }
   for(int j=0;j<(i<8?7:2);j++){
    float t=j*2.4f+i*.66f+.9f,rad=j%2==0?32:19;
    float u=a+rad*sinf(t),v=b+rad*cosf(t);
    if(abs(u-a)<7||abs(v-b)<6)continue;
    blocks.add(new Block(u,v,j%3==0?12:6,j%3==0?9:4,j%3==0?7:3.1f,j%3==0?0x66768a:j%2==0?0xb05b36:0x3b555f));
   }
   for(int s:new int[]{-1,1})blocks.add(new Block(a+s*7,b-10,4,2,1.55f,0x4f5863));
  }
  for(int i=0;i<313;i++){
   float a=r.nextInt(1930)-965,b=205+r.nextInt(1560);
   if(abs(b-805)<85||abs(a)<18||near(a,b)<78)continue;
   blocks.add(new Block(a,b,4+r.nextInt(7),4+r.nextInt(6),2+r.nextInt(6),0x484d58));
  }
  // Orion: both fallen spars and two engine housings stand outside the main hull.
  for(int side=-1;side<=1;side+=2){
   blocks.add(new Block(X[11]-2,Z[11]+24+8*side,5.64f,5.64f,5,0));
   for(int i=0;i<=24;i++)blocks.add(new Block(X[11]-8+i*.5f,Z[11]+24+23*side*i/24f,2.72f,3.13f,3.05f,0));
  }
  indexWorld();
 }
 // Colliders are indexed once by 25 metre cells. Avoid a full world scan when strafing.
 static final int columns=84;
 ArrayList<Block>[] solid;
 ArrayList<Block> trees=new ArrayList<Block>();
 float weaponLower;
 void index(Block q){
  for(int j=(int)((q.x+1050-q.w*.5f-2)/25);j<=(int)((q.x+1050+q.w*.5f+2)/25);j++)
   for(int k=(int)((q.z+50-q.d*.5f-2)/25);k<=(int)((q.z+50+q.d*.5f+2)/25);k++){
    if(j<0||j>=columns||k<0||k>=77)continue;
    int n=j+columns*k;
    if(solid[n]==null)solid[n]=new ArrayList<Block>();
    solid[n].add(q);
   }
 }
 @SuppressWarnings("unchecked")
 void indexWorld(){
  solid=(ArrayList<Block>[])new ArrayList[columns*77];
  for(Block q:blocks)index(q);
  Random pines=new Random(124);
  for(int a=-1100;a<1100;a+=100)for(int b=0;b<1900;b+=100)for(int j=0;j<21;j++){
   float x=a+pines.nextInt(100),z=b+pines.nextInt(100);
   if(abs(x)>14&&near(x,z)>53&&z>210&&abs(z-805)>78){
    float h=5+pines.nextInt(13);
    Block trunk=new Block(x,z,.12f+h*.041f,.12f+h*.041f,h,0);
    index(trunk);trees.add(trunk);
   }
  }
  for(int i=0;i<14;i++){Block post=new Block(X[i],Z[i],2.64f,2.64f,2.54f,0); index(post);blocks.add(post);}
  // Guard rails continue beyond the cliff where the deck joins the bank.
  for(int i=-1;i<=1;i++)for(int s=-1;s<=1;s+=2){
   index(new Block(360*i+5.52f*s,805,.27f,130,1.18f,0));
   if(i==0)index(new Block(5.52f*s,100,.27f,200,1.18f,0));
  }
 }
 static float near(float a,float b){float m=999;for(int j=0;j<X.length;j++)m=min(m,len(a-X[j],b-Z[j]));return m;}
 boolean free(float a,float b,float radius){
  if(rail){
   if(abs(a)>3.26f-min(.44f,radius)||b<1.5f||b>157.61f)return false;
   for(int i=0;i<cargo.size();i++){Block q=cargo.get(i);if(abs(a-q.x)<q.w*.5f+min(.46f,radius)+.09f&&abs(b-q.z)<q.d*.5f+.55f)return false;}
   return true;
  }
  if(abs(a)>1000||b<2||b>1810||gap(a,b))return false;
  ArrayList<Block> cell=solid[(int)((a+1050)/25)+columns*(int)((b+50)/25)];
  if(cell!=null)for(int i=0;i<cell.size();i++){
   Block q=cell.get(i);float extra=q.color==0x484d58?.578f*(q.w+q.d)*.5f:0;
   float margin=radius+(q.color==0?.025f:.239f);
   if(abs(a-q.x)<max(q.w*.5f,extra)+margin&&abs(b-q.z)<max(q.d*.5f,extra)+margin)return false;
  }
  if(fleet!=null)for(Fleet.Craft u:fleet.ships)if(u.down&&abs(a-u.x)<33&&abs(b-u.z)<33){
   if(Hull.intersects(u,a,land(a,b)+.14f,b,radius,1.79f))return false;
  }
  return true;
 }
 void safePlace(){
  if(free(x,z,.53f))return;
  float a=x,b=z;
  for(int j=1;j<=140;j++)for(int k=0;k<12;k++){
   float u=a+.29f*j*sinf(2.4f*k),v=b-.29f*j*cosf(2.4f*k);
   if(free(u,v,.53f)){x=u;z=v;y=land(u,v)+1.76f;return;}
  }
 }
 void sweep(float a,float b){
  int n=1+(int)(max(abs(a),abs(b))/.17f);
  float u=a/n,v=b/n;
  for(int j=0;j<n;j++){
   if(free(x+u,z,.53f))x+=u;
   if(free(x,z+v,.53f))z+=v;
  }
 }
 boolean wall(float a,float h,float b,float dx,float dy,float dz,float maxD){
  ArrayList<Block> geometry=rail?cargo:blocks;
  for(int i=0;i<geometry.size();i++){
   Block q=geometry.get(i);
   if(abs(a-q.x)>maxD+q.w*.5f||abs(b-q.z)>maxD+q.d*.5f)continue;
   float ix=1/(abs(dx)<.00001f?.00001f:dx),iz=1/(abs(dz)<.00001f?.00001f:dz);
   float l=(q.x-q.w/2-a)*ix,r=(q.x+q.w/2-a)*ix,n=(q.z-q.d/2-b)*iz,f=(q.z+q.d/2-b)*iz;
   float start=max(0,max(min(l,r),min(n,f))),end=min(maxD,min(max(l,r),max(n,f)));
   if(end>=start&&h+dy*(dy>0?start:end)<q.y+q.h&&h+dy*(dy>0?end:start)>q.y-2)return true;
  }
  if(!rail)for(Fleet.Craft u:fleet.ships)if(u.down&&abs(u.x-a)<maxD+33&&abs(u.z-b)<maxD+33){
    for(float t=0;t<maxD;t+=.31f)if(Hull.intersects(u,a+t*dx,h+dy*t,b+t*dz,.05f,.08f))return true;
  }
  for(float t=2;t<maxD;t+=3)if(h+dy*t<land(a+t*dx,b+t*dz)-.1f)return true;
  return false;
 }
 void note(String s,float d){text=s;tip=d;}
 void mode(int m){mode=m;shoot=scope=false;strafe=move=0;}
 int capacity(){int n=Fleet.clip[fleet.weapon];return (perks&2)!=0?(int)(1.47f*n):n;}
 void start(boolean reset){
  weaponLower=0;
  if(reset){watch.medals=0;ending=roundCount=0;stage=perks=kills=last=discovered=0;boarding=false;}
  rail=false;standalone=false;
  units.clear();bolts.clear();pulses.clear();fx.clear();kills=last;
  x=stage==0?-61:X[stage-1];z=stage==0?212:Z[stage-1]-4;y=land(x,z)+1.76f;
  if(stage==4){x=0;z=901;y=land(x,z)+1.76f;}
  yaw=(float)atan2(X[stage]-x,Z[stage]-z);pitch=0;health=100;med=(perks&4)!=0?4:2;ammo=capacity();
  clock=hold=kick=hit=hurt=screenFlash=streak=coreNotice=dash=delay=boost=aim=reload=stagger=regen=bob=freeze=0;active=false;started=dirty=true;reinforce=0;
  track=-1;freeRoam=false;fleet.reset(reset);safePlace();mode(PLAY);if(boarding&&stage==3){board(false);return;}spawnMission();note(brief[stage],4);chapter(stage);
 }
 void tripWave(){
  trainWave++;noise(5);
  float z0=trainWave==1?41:trainWave==2?97:151;
  for(int i=0;i<3;i++)spawn(i==1?-1.05f:1.04f,z0-10+i*6,i==1?1:i==2?2:0,false);
  note(trainWave==1?"Clear the roofs. Reach the engine.":trainWave==2?"Interceptors on the middle cars":"Last guard at the locomotive",2.6f);
 }
 void board(boolean arcade){
  track=-1;weaponLower=0;fleet.clearEffects();freeRoam=false;standalone=arcade;rail=true;railClock=trip=0;trainWave=0;
  Arrays.fill(fleet.ammo,-1);if(arcade)fleet.cool=0;
  if(!arcade){boarding=true;last=kills;dirty=true;}
  else kills=0;
  units.clear();bolts.clear();pulses.clear();fx.clear();x=0;z=3;y=1.76f;yaw=pitch=0;
  health=100;med=(perks&4)!=0?4:2;ammo=capacity();kick=aim=reload=delay=dash=boost=hit=hurt=coreNotice=screenFlash=streak=bob=0;
  mode(PLAY);tripWave();if(!arcade)chapter(8);else if(movies)beginClip(8,PLAY);
 }
 void leaveArcade(){
  standalone=rail=false;kills=last;units.clear();bolts.clear();pulses.clear();fx.clear();mode(HOME);
 }
 boolean journey(int marker){
  if(rail||marker<0||marker>7||(discovered&(1<<marker))==0)return false;
  for(Unit u:units)if(u.alert>0&&len(x-u.x,z-u.z)<68){note("Evade nearby hostiles before travel",3);mode(PLAY);return false;}
  for(Fleet.Craft u:fleet.ships)if(!u.down&&u.alert>0&&len(u.x-x,u.z-z)<145){note("Lose the pursuing ship before travel",2);mode(PLAY);return false;}
  x=X[marker];z=Z[marker]-5;y=land(x,z)+1.76f;yaw=(float)atan2(X[stage]-x,Z[stage]-z);pitch=0;
  safePlace();bolts.clear();pulses.clear();mode(PLAY);note(place[marker],2);return true;
 }
 void spawnMission(){
  int n=counts[stage];
  for(int i=0;i<n;i++){
   float a=X[stage]+sinf(6.28f*i/n)*16,b=Z[stage]+cosf(6.28f*i/n)*16;
   int type=stage==6&&i==0?3:i%4==1&&stage>0?2:i%3==0?1:0;
   spawn(a,b,type,false);
  }
  if(stage==0){spawn(-20,219,0,false);spawn(12,276,1,false);}
  for(int i=11;i<14;i++)if((perks&(1<<(i-8)))==0){
   for(int j=-1;j<=1;j++)spawn(X[i]+j*12,Z[i]-12+j*3,j+1,true);
  }
  if(stage==4||stage==5)for(int j=-1;j<=1;j++)spawn(360*j,895,2,true);
  for(int j=0;j<9;j++){float a=r.nextInt(1100)-550,b=310+r.nextInt(1010);if(near(a,b)>95&&abs(b-805)>100)spawn(a,b,j%3,true);}
 }
 void spawn(float a,float b,int type,boolean add){
  Unit u=new Unit();float ox=a,oz=b;
  for(int j=1;j<=150&&!free(a,b,rail?.48f:1.08f);j++){
   float rad=.46f*j;a=ox+rad*sinf(2.4f*j);b=oz+rad*cosf(2.4f*j);
   if(rail){a=clamp(a,-2.5f,2.5f);b=clamp(b,3,154);}
  }
  u.stun=-1;u.id=serial++;u.x=u.ox=a;u.z=u.oz=b;u.type=type;u.y=land(a,b);u.add=add;
  u.s=type==3?2.05f:type==1?1.23f:type==2?.92f:1;
  u.max=u.hp=(type==3?5380:type==1?754:type==2?384:452)*(.71f+.29f*level);
  u.armor=type==3?740:type==1?177:0;u.evadeWait=.43f+1.2f*r.nextFloat();
  u.fire=.94f+r.nextFloat()*1.22f;u.side=r.nextBoolean()?1:-1;u.yaw=3.14f;units.add(u);
 }
 void wave(){
  reinforce++;for(int i=-1;i<=1;i+=2)spawn(X[stage]+i*25,Z[stage]+(reinforce==1?18:-21),reinforce==1?0:1,false);
  note("Reinforcements inbound",2);noise(5);
 }
 int left(){int n=0;for(int i=0;i<units.size();i++)if(!units.get(i).add)n++;return n;}
 void load(){if(ammo<capacity()&&reload<=0){reload=fleet.weapon==4?2.16f:1.55f;scope=false;noise(1);}}
 void roll(){if(dash<=0){dash=4;boost=.27f;noise(6);}}
 void heal(){if(med>0&&health<100){health=min(100,health+58);med--;noise(4);note("Trauma foam applied",1.6f);}}
 void effect(float a,float h,float b,int c){Fx f=new Fx();f.x=a;f.y=h;f.z=b;f.c=c;f.t=c==0xff4001?2.4f:c==0xff540b?1.1f:c==0xff820c?.81f:.34f;fx.add(f);}
 void injury(float amount,float direction){
  if(mode!=PLAY)return;
  health=max(0,health-amount);hurt=1;regen=6;noise(7);enemyAngle=direction;
  if(health<=0)mode(DEAD);
 }
 void harm(Unit u,float dmg){
  if(u.hp<=0)return;
  if(u.armor>0&&u.stun<=0){float used=min(u.armor,dmg*.76f);u.armor-=used;dmg-=used;if(u.armor<1)effect(u.x,u.y+2*u.s,u.z,0x83dfff);}
  u.hp-=dmg;u.coolant=7;if(u.evadeWait<=0&&u.type!=3){u.evade=.34f;u.side*=-1;u.evadeWait=2.9f;}u.alert=7;u.flash=.089f;hit=.124f;
  if(!freeRoam&&u.type==3&&u.hp<u.max*(reinforce==0?.7f:.34f)&&reinforce<2)wave();
  if(u.hp<=0){units.remove(u);effect(u.x,u.y+u.s,u.z,0xff540b);noise(3);kills++;hit=.24f;spark=2;}
 }
 void splash(float a,float b,float c,float radius,float power,Unit ignore){
  for(int i=units.size()-1;i>=0;i--){
   Unit u=units.get(i);if(u==ignore)continue;
   float d=len(len(a-u.x,c-u.z),b-u.y-1);
   if(d<radius)harm(u,power*(1-.62f*d/radius));
  }
 }
 void chain(Unit first){
  Unit u=first;
  int[] struck={first.id,-1,-1,-1};
  for(int j=1;j<4;j++){
   float best=26;Unit next=null;
   for(int i=0;i<units.size();i++){
    Unit v=units.get(i);if(v.id==struck[0]||v.id==struck[1]||v.id==struck[2])continue;
    float d=len(u.x-v.x,u.z-v.z);if(d<best){best=d;next=v;}
   }
   if(next==null)return;
   fleet.beam(u.x,u.y+1.45f,u.z,next.x,next.y+1.52f,next.z,Fleet.color[1],.106f,.24f,true);
   struck[j]=next.id;harm(next,92-j*12);u=next;
  }
 }
 void fire(){
  if(mode!=PLAY||reload>0||delay>0||fleet.swap>0)return;
  if(ammo==0){load();return;}
  int w=fleet.weapon;
  ammo--;delay=Fleet.rate[w];kick=1;streak=w<2?.083f:.175f;screenFlash=.09f;noise(w==0?0:w==4?24:11+w);
  float dx=sinf(yaw),dz=cosf(yaw),slope=(float)tan(pitch);
  Unit target=null;boolean head=false,gut=false;float closest=w==3?275:203;
  for(int i=0;i<units.size();i++){
   Unit u=units.get(i);float a=u.x-x,b=u.z-z,d=a*dx+b*dz;
   if(d<=0||d>closest)continue;
   float err=abs(a*dz-b*dx),h=y+d*slope-u.y,pad=d*(scope?.006f:.013f)*(1.28f-.23f*level);
   if(err>u.s*.87f+pad||h<-.12f-pad||h>u.s*2.97f+pad||wall(x,y,z,dx,slope,dz,d))continue;
   target=u;closest=d;gut=abs(h-u.s*1.54f)<u.s*.205f+pad*.18f&&err<u.s*.33f+pad*.24f;head=abs(h-u.s*2.6f)<u.s*.36f+pad*.27f&&err<u.s*.52f+pad*.35f;
  }
  Fleet.Craft ship=null;boolean engine=false;
  if(!rail)for(Fleet.Craft u:fleet.ships){
   if(u.down||u.fall>0)continue;
   float a=u.x-x,b=u.z-z,d=a*dx+b*dz;if(d<=0||d>=closest)continue;
   float side=abs(a*dz-b*dx),up=abs(y+slope*d-u.y);
   if(side>(14+2.9f*u.id)||up>4.75f||wall(x,y,z,dx,slope,dz,d-3))continue;
   ship=u;closest=d;engine=side<3.3f&&up<3.25f;target=null;
  }
  if(ship==null&&target==null&&wall(x,y,z,dx,slope,dz,closest)){
   float low=0;for(int j=0;j<9;j++){float mid=(low+closest)*.5f;if(wall(x,y,z,dx,slope,dz,mid))closest=mid;else low=mid;}
   closest=low;
  }
  traceX=x+closest*dx;traceY=y+slope*closest;traceZ=z+closest*dz;
  float dmg=Fleet.damage[w]*((perks&1)!=0?1.25f:1);
  if((perks&56)==56&&++roundCount%5==0){dmg*=2;screenFlash=.14f;noise(10);}
  Pulse shot=new Pulse();
  shot.ox=x;shot.oy=y;shot.oz=z;shot.direction=yaw;
  shot.vx=dx;shot.vy=slope;shot.vz=dz;shot.dist=closest;
  shot.a=traceX;shot.b=traceY;shot.c=traceZ;shot.damage=dmg;shot.weapon=w;
  float q=aim>.55f?.048f:.194f,h=sinf(pitch),l=cosf(pitch);
  shot.x=x+dx*l+dz*q+dx*h*q;shot.y=y+h-.79f*q*l;shot.z=z+dz*l-dx*q+dz*h*q;
  shot.target=target;shot.ship=ship;shot.critical=head;shot.core=gut;shot.engine=engine;
  shot.life=max(.074f,min(.82f,len(closest,closest*slope)/(w==4?139:w==3?336:226)));
  pulses.add(shot);
  pitch=clamp(pitch+(scope?.00091f:.0023f)*(w>1?2:1),-1.21f,1.21f);
  if(ammo==0)load();
 }
 void energy(float dt){
  for(int j=pulses.size()-1;j>=0;j--){
   Pulse p=pulses.get(j);p.t+=dt;
   if(p.burst){if(p.t>.43f)pulses.remove(j);continue;}
   if(p.t<p.life)continue;
   p.burst=true;p.t=0;
   if(p.target!=null&&p.target.hp>0){
    Unit v=p.target;float d=max(.12f,len(v.x-p.ox,v.z-p.oz));
    float y1=v.y+v.s*(p.critical?2.61f:p.core?1.54f:1.94f);
    if(!wall(p.ox,p.oy,p.oz,(v.x-p.ox)/d,(y1-p.oy)/d,(v.z-p.oz)/d,d)){p.a=v.x;p.b=y1;p.c=v.z;}
    else p.target=null;
   }else p.target=null;
   if(p.ship!=null){p.a=p.ship.x;p.b=p.ship.y;p.c=p.ship.z;}
   impact(p);
  }
 }
 void impact(Pulse shot){
  Unit target=shot.target;Fleet.Craft ship=shot.ship;
  boolean head=shot.critical,gut=shot.core,engine=shot.engine;
  float x=shot.ox,y=shot.oy,z=shot.oz,yaw=shot.direction;
  float closest=shot.dist,dx=shot.vx,dz=shot.vz,slope=shot.vy;
  float traceX=shot.a,traceY=shot.b,traceZ=shot.c,dmg=shot.damage;int w=shot.weapon;
  spark=0;
  if(ship!=null){
   fleet.damage(ship,dmg*(engine?1.96f:.83f));effect(traceX,traceY,traceZ,w==2?0xff820c:0x83dfff);
  }else if(target!=null){
   Unit u=target;
   if(head)dmg*=w>=3?1.48f:1.89f;
   else if(gut){dmg*=1.49f;if(u.stun<=-.85f){u.stun=u.type==3?.16f:.44f;u.fire=max(.31f,u.fire);coreNotice=.63f;noise(10);}}
   else if(w!=3&&(u.type==1||u.type==3)&&cosf(u.yaw-yaw)<-.62f)dmg*=.58f;
   for(int j=0;j<units.size();j++){Unit v=units.get(j);if(v!=u&&len(v.x-u.x,v.z-u.z)<48)v.alert=5;}
   spark=head||gut?1:0;effect(traceX,traceY,traceZ,0xffbb42);
   if(w==3)u.armor=0;harm(u,dmg);if(w==1)chain(u);
   if(w==3){
    float far=closest;
    for(int j=units.size()-1;j>=0;j--){
     Unit v=units.get(j);if(v==u)continue;
     float a=v.x-x,b=v.z-z,d=a*dx+b*dz;
     if(d>closest&&d<270&&abs(a*dz-b*dx)<1.56f&&abs(y+d*slope-v.y-1.65f)<2&&!wall(x,y,z,dx,slope,dz,d)){
      harm(v,dmg*.89f);far=max(far,d);
     }
    }
    traceX=x+far*dx;traceY=y+far*slope;traceZ=z+far*dz;
   }
  }
  if(w==2){splash(traceX,traceY,traceZ,12,314,target);fleet.shake=.122f;}
  if(w==4){
   splash(traceX,traceY,traceZ,15,407,target);
   for(Unit v:units){
    float d=len(v.x-traceX,v.z-traceZ);
    if(d>14||abs(traceY-v.y)>9)continue;
    v.stun=max(v.stun,v.type==3?.16f:.91f);
    if(v.type==3)continue;
    for(int i=0;i<10;i++){
     float nx=v.x+(traceX-v.x)*.044f,nz=v.z+(traceZ-v.z)*.044f;
     if(free(nx,nz,.86f)){v.x=nx;v.z=nz;v.y=land(nx,nz);}
    }
   }
   fleet.shake=.249f;noise(25);
  }
 }
 void missile(Unit u,float d,float vx,float vz,float offset){
  Bolt b=new Bolt();b.x=u.x;b.y=u.y+u.s*1.92f;b.z=u.z;
  float v=u.type==2?57:u.type==3?39:31;
  float lead=min(.65f,d/v)*(.38f+.15f*level);
  b.u=(x-b.x+vx*lead+cosf(u.yaw)*offset)*v/d;b.w=(z-b.z+vz*lead-sinf(u.yaw)*offset)*v/d;b.v=(y-b.y-.35f)*v/d;
  b.t=6;b.dmg=(u.type==2?31:u.type==3?20:15)*(.68f+.32f*level);
  bolts.add(b);if(d<70)noise(2);
 }
 void ai(Unit u,float dt,float vx,float vz){
  float a=x-u.x,b=z-u.z,d=max(.5f,len(a,b));if(d>165)return;
  u.flash-=dt;u.alert-=dt;u.stun-=dt;u.coolant-=dt;u.evade-=dt;u.evadeWait-=dt;
  if(u.coolant<0&&(u.type==1||u.type==3))u.armor=min(u.type==1?177:740,u.armor+dt*(u.type==3?75:32));
  if(u.stun>0){u.moving=0;return;}
  boolean see=d<(u.type==2?124:u.alert>0?150:83)&&!wall(u.x,u.y+u.s*2,u.z,a/d,(y-u.y-u.s*2)/d,b/d,d);
  if(u.add&&abs(u.ox)>625&&len(u.x-u.ox,u.z-u.oz)>46&&!see)u.alert=0;
  if(see)u.alert=4;
  if(u.type==3&&see&&u.hp<u.max*.35f)u.fire-=dt*.47f;
  float mx=0,mz=0;
  if(u.alert>0){
   u.yaw=(float)atan2(a,b);
   float run=d>(u.type==2?48:22)?1:d<10?-.7f:0;
   float side=(!see?1.35f:u.type==2?.55f:.87f)*u.side;
   if(u.evade>0)side*=rail?1.41f:2.38f;
   if(u.type==0&&see&&d>24&&u.id%2==0){side*=1.38f;run=.79f;}
   if(!see&&u.alert>0)run=.78f;
   if(abs(u.x)<6&&u.z<190)side*=.35f;
   mx=(run*a+side*b)/d;mz=(run*b-side*a)/d;
   if(see){
    u.fire-=dt;
    if(u.fire<=0){
     missile(u,d,vx,vz,0);
     if(u.type==3){missile(u,d,vx,vz,-2.9f);missile(u,d,vx,vz,2.9f);}
     if(u.burst>0){u.burst--;u.fire=.23f;}else{u.burst=u.type==2?0:u.type==1||u.type==3?2:1;u.fire=(u.type==2?3.25f:2.15f+r.nextFloat())*(1.25f-.2f*level);if(r.nextBoolean())u.side*=-1;}
    }
   }
  }else{
   float tx=u.ox+6*sinf(clock*.46f+u.id)-u.x,tz=u.oz+5*cosf(clock*.46f+u.id)-u.z;
   mx=clamp(tx,-.36f,.36f);mz=clamp(tz,-.36f,.36f);u.yaw=(float)atan2(mx,mz);
  }
  if(rail&&u.alert>0&&abs(u.x)>2.6f)mx=-u.x*.6f;
  float k=dt*(u.type==0?5.4f:3.8f);
  if(free(u.x+k*mx,u.z,1))u.x+=k*mx;else u.side*=-1;
  if(free(u.x,u.z+k*mz,1))u.z+=k*mz;else if(see)u.side*=-1;
  u.moving=len(mx,mz);u.step+=k*u.moving*3;u.y=land(u.x,u.z);
 }
 void tick(float dt){
  time+=dt;if(mode!=PLAY)return;
  clock+=dt;tip-=dt;screenFlash-=dt;streak-=dt;coreNotice-=dt;
  if(rail){
   railClock+=dt;float oldTrip=trip;trip+=dt*(32+4*sinf(railClock*.314f));
   if((int)(trip/20)!=(int)(oldTrip/20))noise(9);
   if((int)(trip/60)!=(int)(oldTrip/60))noise(11);
  }hit-=dt;hurt=max(0,hurt-dt*2);dash-=dt;boost-=dt;delay-=dt;regen-=dt;kick=max(0,kick-9*dt);
  aim+=((scope?1:0)-aim)*min(1,dt*15);
  if(regen<0&&health<60)health=min(60,health+5*dt);
  if(reload>0){reload=max(0,reload-dt);if(reload==0)ammo=capacity();}
  float k=boost>0?30:scope?4.3f:shoot?6.5f:rail?7.8f:12;
  float f=boost>0&&abs(strafe)+abs(move)<.3f?1:move;
  float vx=k*(sinf(yaw)*f+cosf(yaw)*strafe),vz=k*(cosf(yaw)*f-sinf(yaw)*strafe);
  float old=x,oz=z;
  sweep(vx*dt,vz*dt);
  float contact=free(x+1.15f*sinf(yaw),z+1.15f*cosf(yaw),.38f)?0:1;
  weaponLower+=(contact-weaponLower)*min(1,13*dt);
  speed=len(old-x,oz-z)/dt;bob+=speed*dt*1.65f;
  y=land(x,z)+1.76f+.041f*sinf(bob)+(rail?.023f*sinf(trip*1.04f)+.039f*sinf(trip*.23f):0);
  fleet.tick(dt);if(mode!=PLAY)return;
  energy(dt);if(shoot)fire();
  for(int i=0;i<units.size();i++)ai(units.get(i),dt,vx,vz);
  for(int i=bolts.size()-1;i>=0;i--){
   Bolt b=bolts.get(i);b.t-=dt;
   if(b.t<=0||wall(b.x,b.y,b.z,b.u/48,b.v/48,b.w/48,48*dt)){bolts.remove(i);continue;}
   b.x+=b.u*dt;b.y+=b.v*dt;b.z+=b.w*dt;
   if(len(b.x-x,b.z-z)<.86f&&abs(b.y-y+.53f)<1.18f){
    bolts.remove(i);if(boost>0)continue;
    injury(b.dmg,(float)atan2(-b.u,-b.w));
    if(health<=0){mode(DEAD);return;}
   }
  }
  for(int i=fx.size()-1;i>=0;i--)if((fx.get(i).t-=dt)<0)fx.remove(i);
  if(rail){
   if(left()==0){
    if(trainWave<3){if(z>=trainWave*53-9)tripWave();}
    else if(z>=151){
     if(standalone){mode(WON);return;}
     fleet.clearEffects();rail=false;boarding=false;x=0;z=901;y=1.76f;pitch=0;yaw=(float)atan2(X[4],Z[4]-z);
     finishStage();
    }
   }
   return;
  }
  for(int i=0;i<8;i++)if((discovered&(1<<i))==0&&len(x-X[i],z-Z[i])<20){discovered|=1<<i;dirty=true;note("Travel point  /  "+place[i],2);}
  for(int i=8;i<X.length;i++)if((perks&(1<<(i-8)))==0&&len(x-X[i],z-Z[i])<6){
   if(i>=11){
    boolean guarded=false;for(Unit u:units)if(u.add&&abs(u.ox-X[i])<17&&abs(u.oz-Z[i])<20)guarded=true;
    if(guarded){note("Clear the site guards to recover the shard",1.2f);continue;}
    perks|=1<<(i-8);dirty=true;noise(4);
    note((perks&56)==56?"Overdrive unlocked  /  every fifth round deals double damage":"Signal shard recovered    /    "+Integer.bitCount(perks&56)+" of 3",4);continue;
   }
   perks|=1<<(i-8);dirty=true;noise(4);note(i==8?"Piercing rounds  +25%":i==9?"Magazine capacity upgraded":"Extra trauma kits unlocked",3);
   if(i==10)med+=2;
  }
  if(track>=0&&track<14&&(!freeRoam||watch.site<0)&&len(X[track]-x,Z[track]-z)<(track<8?10:5)&&(track<8||(perks&(1<<(track-8)))!=0))track=-1;
  if(freeRoam){watch.tick(dt);return;}
  float d=len(X[stage]-x,Z[stage]-z);
  if(fleet.objective()!=null)return;

  if(stage==5&&left()==0){
   if(d<9)hold+=dt;else hold=0;
   if(hold<5)return;
  }
  if(d<9&&left()==0){
   if(stage==3)board(false);else finishStage();
  }
 }
 void finishStage(){
   last=kills;best=max(best,last);stage++;dirty=true;noise(4);
   if(stage==8){stage=7;if(cinema)mode(DECIDE);else decide(1);return;}
   units.clear();bolts.clear();pulses.clear();reinforce=0;hold=0;track=-1;spawnMission();health=100;med=(perks&4)!=0?4:2;
   note("Checkpoint saved    /    "+brief[stage],4);chapter(stage);
 }
}
