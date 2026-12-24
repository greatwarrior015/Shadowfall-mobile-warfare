package lab.aistudio.frostline;
import java.util.*;import static java.lang.Math.*;import static lab.aistudio.frostline.Run.*;
class Trial {
 static int w=1030,h=925;static boolean[] open=new boolean[w*h];static int[] q=new int[w*h],dist=new int[w*h];static int[] dirs={1,-1,w,-w};
 static int at(float x,float z){return Math.round(x/2)+515+Math.round(z/2)*w;}
 static float xx(int p){return (p%w-515)*2;}static float zz(int p){return p/w*2;}
 static void bfs(int goal){
  Arrays.fill(dist,-1);dist[goal]=0;q[0]=goal;int n=1;
  for(int i=0;i<n;i++)for(int d:dirs){int j=q[i]+d;if(open[j]&&dist[j]<0){dist[j]=dist[q[i]]+1;q[n++]=j;}}
 }
 static void assertTrue(boolean b,String s){if(!b)throw new AssertionError(s);}
 public static void main(String[]args){
  Run r=new Run();r.cinema=false;for(int i=0;i<open.length;i++)open[i]=r.free(xx(i),zz(i),.88f);
  bfs(at(0,6));for(int i=0;i<X.length;i++){int d=dist[at(X[i],Z[i]-4)];System.out.println(place[i]+" path "+d*2);assertTrue(d>0,"No route");}
  r.start(true);for(int j=0;j<3600&&r.mode==PLAY;j++)r.tick(1/60f);assertTrue(r.mode==DEAD,"Idle should lose");
  r.start(false);r.mode(PAUSE);r.tick(.2f);assertTrue(r.clock==0,"Pause");r.mode(PLAY);
  for(int j=0;j<3;j++)r.fire();
  r.load();for(int j=0;j<100;j++)r.tick(1/60f);assertTrue(r.ammo==30,"Reload");
  for(int i=0;i<3;i++){Run a=new Run();a.cinema=false;a.start(true);a.x=X[8+i];a.z=Z[8+i];a.tick(.01f);assertTrue(a.perks==(1<<i),"cache");}
  Run arcade=new Run();arcade.cinema=false;arcade.stage=2;arcade.last=9;arcade.board(true);
  arcade.tick(.03f);assertTrue(arcade.trip>0,"Locomotion");
  float travel=arcade.trip;arcade.mode(PAUSE);arcade.tick(1);assertTrue(travel==arcade.trip,"train pause");arcade.mode(PLAY);
  Unit t=arcade.units.get(0);t.x=0;t.z=10;arcade.pitch=(float)atan2(1.55f-arcade.y,7);arcade.fire();assertTrue(!arcade.pulses.isEmpty(),"pulse launched");arcade.energy(.18f);assertTrue(t.stun>0,"core");
  arcade.leaveArcade();assertTrue(arcade.stage==2&&arcade.last==9&&!arcade.rail,"standalone");
  arcade.boarding=true;arcade.stage=3;arcade.start(false);assertTrue(arcade.rail&&arcade.z==3,"train save");
  int prev=-1;int goal=-1;float sim=0;
  for(int tick=0;tick<36000&&r.mode==PLAY;tick++){
   if(tick%1800==0)System.out.printf("at %.1f %.1f hp %.1f left %d loot %d train %b%n",r.x,r.z,r.health,r.left(),r.fleet.taken,r.rail);
   if(prev!=r.stage){System.out.println("stage "+r.stage+" at "+sim+" kills "+r.kills);prev=r.stage;}
   float a=X[r.stage],b=Z[r.stage]-4;if(len(a-r.x,b-r.z)<28&&r.left()>0&&!(r.stage==3&&r.hold<30)){
    float nearest=999;
    for(Unit u:r.units)if(!u.add&&len(r.x-u.x,r.z-u.z)<nearest){nearest=len(r.x-u.x,r.z-u.z);a=u.x;b=u.z;}
   }
   Fleet.Craft ship=r.fleet.objective();
   if(ship!=null&&r.left()==0){a=ship.gx;b=ship.gz;}
   if(goal<0||len(xx(goal)-a,zz(goal)-b)>7){goal=at(a,b);if(!open[goal]){int n=goal;for(int j=0;j<150;j++){int v=at(a+j*.11f*sinf(j*2.4f),b+j*.11f*cosf(j*2.4f));if(open[v]){goal=v;break;}}}bfs(goal);}
   int id=at(r.x,r.z);int best=id;
   for(int j:dirs)if(dist[id+j]>=0&&dist[id+j]<dist[best])best=id+j;
   float dx=xx(best)-r.x,dz=zz(best)-r.z;float l=max(.5f,len(dx,dz));dx/=l;dz/=l;
   if(r.rail){dx=0;dz=1;}
   Unit target=null;float d=130;
   for(Unit u:r.units){
    float m=len(u.x-r.x,u.z-r.z);
    if(m<d&&!r.wall(r.x,r.y,r.z,(u.x-r.x)/m,(u.y+2.58f*u.s-r.y)/m,(u.z-r.z)/m,m)){d=m;target=u;}
   }
   r.shoot=target!=null;
   if(target!=null){
    r.yaw=(float)atan2(target.x-r.x,target.z-r.z);r.pitch=(float)atan2(target.y+2.57f*target.s-r.y,d);
   }else if(ship!=null&&!ship.down&&ship.fall<=0&&len(ship.x-r.x,ship.z-r.z)<140){
    r.shoot=true;float dd=len(ship.x-r.x,ship.z-r.z);
    r.yaw=(float)atan2(ship.x-r.x,ship.z-r.z);r.pitch=clamp((float)atan2(ship.y-r.y,dd),-1.21f,1.21f);
    if(dd<70&&!r.wall(r.x,r.y,r.z,sinf(r.yaw),(float)tan(r.pitch),cosf(r.yaw),dd-3)){dx=dz=0;}
   }else if(r.ammo<r.capacity()/2)r.load();
   if(r.fleet.cool<=0&&r.shoot)r.fleet.call();
   if(r.rail&&target!=null&&d<18)dz=0;
   if(r.health<49)r.heal();
   r.move=dx*sinf(r.yaw)+dz*cosf(r.yaw);r.strafe=dx*cosf(r.yaw)-dz*sinf(r.yaw);
   r.tick(1/30f);sim+=1/30f;
  }
  System.out.println("end "+r.mode+" "+sim+" seconds "+r.kills+" kills "+r.x+","+r.z+" hp "+r.health+" left "+r.left());
  assertTrue(r.mode==WON&&r.fleet.taken==7,"campaign");
  for(int i=1;i<4;i++){Run t1=new Run();t1.stage=7;t1.start(false);assert t1.mode==LORE;t1.mode(PLAY);t1.finishStage();assert t1.mode==DECIDE;
   if(i==3){t1.decide(i);assert t1.mode==DECIDE;t1.perks=56;}
   t1.decide(i);assert t1.ending==i&&t1.mode==WON;t1.explore();assert t1.freeRoam;
  }
  Run f=new Run();f.cinema=false;f.start(true);f.fleet.call();assert f.fleet.pass==6;for(int j=0;j<365;j++)f.tick(1/60f);
  assert f.fleet.pass<=0&&f.fleet.burst==9&&f.fleet.cool>35;f.fleet.call();assert f.fleet.pass<=0;
  for(Fleet.Craft u:f.fleet.ships){assert f.free(u.gx,u.gz,.5f);f.fleet.damage(u,1e5f);f.start(false);assert u.down;f.x=u.gx;f.z=u.gz;f.tick(.01f);assert u.owned;}
  f.start(false);assert f.fleet.taken==7&&f.fleet.weapon==3;f.fleet.cycle();assert f.fleet.weapon==4;f.fleet.cycle();assert f.fleet.weapon==0;
  System.out.println("All endings, support timers, wrecks and checkpoint recovery OK");
 }
}
