package lab.aistudio.frostline;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
class Scenes{
 static void setup(Run g,int i){
  g.cinema=false;g.start(true);g.time=g.clock=11;g.tip=0;g.fleet.taken=i==0?0:7;
  g.fleet.weapon=i%4;g.ammo=g.capacity();
  if(i==0){g.pitch=.093f;}
  if(i==1){g.board(true);g.trip=52;g.z=14;g.units.get(0).x=-.84f;g.units.get(0).z=23;g.units.get(0).yaw=3.14f;g.railClock=2;g.tip=0;}
  if(i==2||i==3){
   Fleet.Craft u=g.fleet.ships[i-2];
   g.x=u.gx-14;g.z=u.gz-65;g.y=land(g.x,g.z)+1.76f;
   g.yaw=(float)atan2(14,65);g.pitch=.265f;
   g.fleet.tick(.02f);
   g.yaw=(float)atan2(u.x-g.x,u.z-g.z);g.pitch=(float)atan2(u.y-g.y,len(u.x-g.x,u.z-g.z))-.061f;
   if(i==2){g.fleet.call();g.fleet.tick(2);g.fire();}
  }
  if(i==4){g.x=-183;g.z=403;g.y=land(g.x,g.z)+1.76f;g.yaw=-1.16f;}
  if(i==5){g.x=0;g.z=218;g.y=1.76f;g.yaw=0;g.units.get(1).x=-1;g.units.get(1).z=224;g.units.get(1).yaw=3.14159f;g.fire();}
  if(i>=16&&i<=19){
   g.fleet.taken=3;g.fleet.destroyed=3;g.fleet.weapon=2;g.stage=5;
   if(i==16){g.stage=6;g.fleet.taken=g.fleet.destroyed=7;g.fleet.weapon=3;}
   if(i==18){g.stage=0;g.fleet.weapon=0;g.fleet.destroyed=g.fleet.taken=0;}
   g.start(false);g.time=g.clock=11;g.tip=0;
   if(i==16){g.x=1;g.z=1132;g.yaw=0;g.pitch=.21f;}
   else{
    Fleet.Craft u=g.fleet.ships[i==18?0:2];g.x=u.gx-(i==19?3:18);g.z=u.gz-(i==19?54:71);
    g.y=land(g.x,g.z)+1.76f;g.fleet.tick(.02f);
    if(i==17||i==18){
     g.yaw=(float)atan2(u.x-g.x,u.z-g.z);g.pitch=(float)atan2(u.y-g.y,len(u.x-g.x,u.z-g.z))-.127f;
     g.fleet.call();for(int j=0;j<108;j++)g.fleet.tick(.02f);g.tip=0;
    }
    if(i==17){g.fleet.damage(u,1380);g.tip=0;}
    if(i==19){g.fleet.damage(u,9999);for(int j=0;j<119;j++)g.tick(.02f);
     g.yaw=(float)atan2(u.gx-g.x,u.gz-g.z);g.pitch=(float)atan2(u.origin+4-g.y,len(u.gx-g.x,u.gz-g.z));}
   }
   g.y=land(g.x,g.z)+1.76f;
  }
  if(i==20){
   g.x=-1.2f;g.z=214;g.y=1.76f;g.yaw=.019f;g.pitch=.015f;g.units.get(0).x=0;g.units.get(0).z=231;g.units.get(0).yaw=3.13f;
   g.fleet.weapon=4;g.fleet.taken=0;g.ammo=3;g.fire();g.energy(.039f);g.screenFlash=.027f;g.kick=.7f;
  }
  if(i==21){g.board(true);g.fleet.weapon=4;g.ammo=3;g.trip=14;g.z=22;g.yaw=.05f;g.pitch=.073f;g.tip=0;g.units.get(0).x=.4f;g.units.get(0).z=28;g.units.get(0).yaw=3.175f;}
  if(i==22){g.x=-.1f;g.z=221;g.y=1.76f;g.yaw=.01f;g.pitch=.134f;g.units.get(1).x=-.4f;g.units.get(1).z=225;g.units.get(1).yaw=3.035f;g.units.get(1).fire=.12f;}
  if(i==6){g.mode(HOME);}
  if(i==7){g.mode(MAP);g.track=14;}
  if(i==8){g.chapter(0);g.mode(LORE);}
  if(i==9)g.mode(ARMORY);
 }
}
