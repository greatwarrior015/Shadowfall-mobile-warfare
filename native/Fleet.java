package lab.aistudio.frostline;
import java.util.*;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;

final class Fleet {
 static final String[] guns={"ION","VOLTA","HELIOS","BOREAL","RIFT"};
 static final String[] types={"Pulse carbine","Arc conductor","Solar mortar","Piercing lance","Gravity projector"};
 static final String[] spec={"Rapid plasma pulses. Aim for glowing optics.","Lightning leaps to three additional targets.","Solar wave bursts in a 12 m radius.","Pierces armor and aligned enemies.","Implodes on contact. Pulls and stuns a group."};
 static final String[] names={"Vesper","Pyre","Eclipse"};
 static final float[] baseX={76,481,211},baseZ={310,506,1072};
 static final int[] color={0x54eaff,0xc685ff,0xff873f,0x51ffbc,0xff52ad};
 static final int[] clip={30,24,7,9,3};
 static final float[] rate={.127f,.166f,.64f,.48f,1.08f};
 static final float[] damage={49,92,338,405,524};
 static final class Craft {
  int id,phase;float shield;float x,y,z,rot,bank,hp,max,alert,attack,fall,cool,flare,gx,gz,cy,dx,dz,origin;
  boolean down,owned;
  Craft(int index){id=index;}
 }
 static final class Beam {float x,y,z,a,b,c,t,life,width;int col;boolean arc;}
 final Run g;
 final Craft[] ships={new Craft(0),new Craft(1),new Craft(2)};
 ArrayList<Beam> beams=new ArrayList<Beam>();
 int taken,destroyed,weapon,burst,selected,savedWeapon;
 float pass,cool,launchX,launchZ,heading,jetX,jetY,jetZ,airNext,swap,alert,shake;
 float scan,saveTime;
 int[] ammo={-1,-1,-1,-1,-1};
 Fleet(Run r){g=r;}
 int needed(){return g.stage==0?0:g.stage==2?1:g.stage==5?2:-1;}
 Craft objective(){
  int i=needed();return !g.rail&&i>=0&&!ships[i].owned?ships[i]:null;
 }
 void reset(boolean fresh){
  if(fresh){taken=destroyed=weapon=0;cool=0;}
  if(!has(weapon))weapon=0;
  for(Craft u:ships){
   int i=u.id;
   u.owned=(taken&(1<<i))!=0;u.down=u.owned||(destroyed&(1<<i))!=0;
   u.phase=0;u.shield=u.alert=0;u.attack=4+i;u.fall=u.flare=0;
   u.hp=u.max=(i==0?2490:i==1?4450:7190)*(.76f+g.level*.24f);
   u.gx=baseX[i];u.gz=baseZ[i];u.x=u.gx;u.z=u.gz;u.origin=land(u.x,u.z);
   u.y=u.origin+29;u.rot=(float)atan2(g.x-u.x,g.z-u.z);u.bank=0;
   if(u.down)landed(u);
  }
  pass=swap=shake=0;beams.clear();Arrays.fill(ammo,-1);g.ammo=g.capacity();
 }
 void clearEffects(){pass=shake=0;beams.clear();}
 boolean has(int i){return i==0||i==4||i>0&&i<4&&(taken&(1<<(i-1)))!=0;}
 void select(int i){
  if(!has(i)||i==weapon||g.mode==DEAD)return;
  ammo[weapon]=g.ammo;weapon=i;g.reload=0;g.ammo=ammo[i]<0?g.capacity():ammo[i];
  g.shoot=g.scope=false;g.delay=.34f;g.kick=0;swap=.42f;g.noise(17);g.dirty=true;
  if(g.ammo==0)g.load();
 }
 void cycle(){for(int i=1;i<5;i++)if(has((weapon+i)%5)){select((weapon+i)%5);return;}g.note("Bring down Vesper to salvage Volta",2);}
 void beam(float x,float y,float z,float a,float b,float c,int col,float w,float life,boolean arc){
  Beam q=new Beam();q.x=x;q.y=y;q.z=z;q.a=a;q.b=b;q.c=c;q.col=col;q.width=w;q.t=q.life=life;q.arc=arc;
  beams.add(q);
 }
 void landed(Craft u){
  u.down=true;u.fall=0;u.x=u.gx+6;u.z=u.gz+6;u.rot=.7f+u.id;u.bank=-.58f;u.y=land(u.x,u.z)-.3f;
 }
 void damage(Craft u,float amount){
  if(u.down||u.fall>0)return;
  u.alert=12;u.flare=.115f;g.hit=.16f;g.spark=1;
  if(u.shield>0){amount*=.16f;u.shield=max(0,u.shield-amount/390);}
  u.hp-=amount;
  if(u.hp>0&&u.shield<=0&&u.phase<1+u.id&&u.hp<u.max*(1-(u.phase+1f)/(u.id+2))){
   u.phase++;u.shield=2.1f+u.id*.39f;g.noise(5);
   u.attack=min(u.attack,2.12f);
   g.note(names[u.id]+" shield up    /    Dash out of the strike",2);
  }
  if(u.hp<=0){
   u.fall=2.05f;u.dx=u.x;u.dz=u.z;u.cy=u.y;u.attack=7;destroyed|=1<<u.id;g.dirty=true;
   g.noise(16);g.effect(u.x,u.y,u.z,0xff540b);g.kills++;g.spark=2;
   g.track=14+u.id;
   g.note(names[u.id]+" down   /   Recover the glowing core",3.6f);
  }
 }
 void call(){
  if(cool>0||pass>0){g.note("Kite rearming   /   "+(int)ceil(cool)+" s",1.4f);return;}
  if(!strike(false)){g.note("Move within 180 m of a target",1.8f);return;}
  pass=6;cool=42;burst=0;airNext=.68f;heading=g.yaw;launchX=g.x;launchZ=g.z;jetY=g.y+38;
  jetX=g.x-68*cosf(heading)+sinf(heading)*44;jetZ=g.z+68*sinf(heading)+cosf(heading)*44;
  g.noise(15);g.note("KITE   /   Six seconds of cover. Move!",2.2f);
 }
 boolean strike(boolean execute){
  Unit victim=null;Craft target=null;float score=10000;
  for(Unit u:g.units){
   float d=len(u.x-g.x,u.z-g.z);if(d>161)continue;
   float s=d+26*abs(angle((float)atan2(u.x-g.x,u.z-g.z)-g.yaw));
   if(s<score){score=s;victim=u;}
  }
  if(!g.rail)for(Craft u:ships)if(!u.down&&u.fall<=0){
   float d=len(u.x-g.x,u.z-g.z);if(d>180)continue;
   float s=d*.44f+47*abs(angle((float)atan2(u.x-g.x,u.z-g.z)-g.yaw));
   if(s<score){score=s;target=u;}
  }
  if(victim==null&&target==null)return false;
  if(!execute)return true;
  float a,b,c;
  if(target!=null){a=target.x;b=target.y;c=target.z;damage(target,139);}
  else{a=victim.x;b=victim.y+1;c=victim.z;g.harm(victim,victim.type==3?105:183);g.splash(a,b,c,8,89,victim);}
  beam(jetX,jetY,jetZ,a,b,c,0xffd172,.17f,.29f,false);
  g.noise(18);g.effect(a,b,c,0xff820c);
  return true;
 }
 void tick(float dt){
  swap-=dt;shake=max(0,shake-dt*1.9f);cool-=dt;
  for(int j=beams.size()-1;j>=0;j--)if((beams.get(j).t-=dt)<0)beams.remove(j);
  if(pass>0){
   pass-=dt;airNext-=dt;float d=(3-pass)*26;
   jetX=launchX+d*cosf(heading)+sinf(heading)*50;jetZ=launchZ-d*sinf(heading)+cosf(heading)*50;
   jetY+=dt*4*cosf(pass);
   if(airNext<=0&&burst<9){strike(true);airNext+=.58f;burst++;}
  }
  if(g.rail)return;
  for(Craft u:ships){
   if(u.down){
    if(!u.owned&&len(g.x-u.gx,g.z-u.gz)<6.5f){
     taken|=1<<u.id;u.owned=true;select(u.id+1);g.noise(19);g.health=100;
     if(g.track==14+u.id)g.track=-1;
     g.note(guns[weapon]+" recovered   /   "+spec[weapon],5);
    }
    continue;
   }
   float d=len(u.x-g.x,u.z-g.z);
   u.flare-=dt;u.shield=max(0,u.shield-dt);
   if(u.fall>0){
    u.fall-=dt;float t=1-u.fall/2.05f;
    u.x=u.dx+(u.gx+6-u.dx)*t;u.z=u.dz+(u.gz+6-u.dz)*t;u.y=u.cy+(u.origin-u.cy)*t*t;u.bank-=dt*1.57f;u.rot+=dt;
    if(u.fall<=0){
     landed(u);g.safePlace();g.effect(u.x,u.y+2,u.z,0xff4001);g.noise(16);shake=max(shake,clamp(1-d/150,.06f,.68f));
    }continue;
   }
   float a=g.clock*(.34f+u.id*.058f)+1.6f*u.id;
   u.x=u.gx+23*sinf(a);u.z=u.gz+15*cosf(a*1.47f);
   u.y=u.origin+29+4*sinf(a*2.31f)+4*u.id;u.bank=.19f*cosf(a);
   u.rot=(float)atan2(g.x-u.x,g.z-u.z);
   u.alert-=dt;
   if(d<109||u.alert>0&&d<200){
    float was=u.attack;u.attack-=dt;
    if(was>1.7f&&u.attack<=1.7f){u.dx=g.x;u.dz=g.z;g.noise(20);}
    if(u.attack<=0){
     u.attack=5.6f-.64f*u.id;
     if((u.id>=1||u.hp<u.max*.52f)&&d<140&&d>14){
      for(int i=-1;i<=1;i+=2){
       Bolt bolt=new Bolt();bolt.x=u.x+i*8*cosf(u.rot);bolt.y=u.y-1.4f;bolt.z=u.z-i*8*sinf(u.rot);
       float speed=39/max(12,d);bolt.u=(g.x-bolt.x+i*1.6f*cosf(u.rot))*speed;bolt.w=(g.z-bolt.z-i*1.6f*sinf(u.rot))*speed;
       bolt.v=(g.y-bolt.y-.4f)*speed;bolt.dmg=(10+u.id*3)*(.78f+.22f*g.level);bolt.t=4.7f;g.bolts.add(bolt);
      }
     }
     float y=land(u.dx,u.dz);
     beam(u.x,u.y-1,u.z,u.dx,y,u.dz,0xff542b,.59f,.5f,false);g.effect(u.dx,y+.6f,u.dz,0xff820c);g.noise(3);
     float err=len(g.x-u.dx,g.z-u.dz);if(err<7&&g.boost<=0)g.injury((32+u.id*7)*(.62f+g.level*.38f)*(1-.48f*err/7),u.rot+3.14159f);
     if(err<20)shake=.35f;
    }
   }else u.attack=max(u.attack,2.41f);
  }
 }
}
