package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
import static java.lang.Math.*;
class Collision {
 public static void main(String[] args){
  Run g=new Run();g.cinema=false;g.start(true);int walls=0,probes=0;
  for(Block b:g.blocks){
   if(b.color==0x484d58)continue;
   for(int i=-1;i<=1;i+=2)for(int j=0;j<=1;j++){
    float tx=j==0?1:0,tz=1-tx;
    float a=b.x+tx*i*(b.w/2+3),d=b.z+tz*i*(b.d/2+3);
    if(!g.free(a,d,.53f))continue;
    g.x=a;g.z=d;g.sweep(-tx*i*25,-tz*i*25);
    assert g.free(g.x,g.z,.53f);assert ((g.x-b.x)*tx+(g.z-b.z)*tz)*i>=(j==0?b.w:b.d)/2+.5f;
    walls++;
   }
  }
  assert walls>100;
  for(int j=0;j<14;j++){assert !g.free(X[j],Z[j],.53f);g.x=X[j];g.z=Z[j];g.safePlace();assert g.free(g.x,g.z,.53f);assert len(g.x-X[j],g.z-Z[j])<6;}
  for(int i=0;i<8;i++){
   g.stage=i;g.start(false);assert g.free(g.x,g.z,.53f);g.discovered=255;assert g.journey(i);assert g.free(g.x,g.z,.53f);
   for(int a=0;a<2700;a++){g.sweep(sinf(2.45f*a)*8.7f,cosf(5.44f*a)*8.7f);assert g.free(g.x,g.z,.53f);probes++;}
  }
  g.board(true);
  for(Block b:g.cargo){
   g.x=0;g.z=b.z;g.sweep(20*signum(b.x),0);assert abs(g.x)<1.21f;
  }
  g.x=0;g.z=22;g.sweep(0,155);assert g.z<158;
  System.out.println("Solid wall approaches "+walls+", 14 beacon tests, 7 train cargo boxes, "+probes+" swept movements and all spawns passed");
  g.start(true);g.units.clear();g.spawn(g.x, g.z+11,0,false);Unit u=g.units.get(0);
  g.fleet.select(4);g.fleet.swap=g.delay=0;g.yaw=0;g.pitch=(float)atan2(u.y+1.54f-g.y,11);float hp=u.hp;
  g.fire();assert g.pulses.size()==1&&u.hp==hp;g.energy(.024f);assert u.hp==hp;g.energy(.16f);assert u.hp<hp;
  g.fleet.select(0);g.fleet.select(4);assert g.ammo==2;
  System.out.println("Rift travel time, impact damage and charge retention passed");
 }
}
