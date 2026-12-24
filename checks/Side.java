package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
class Side{
 public static void main(String[]args){
 Run g=new Run();g.cinema=false;g.start(true);
 for(int i=11;i<=13;i++){
  g.x=X[i];g.z=Z[i];g.tick(.016f);assert (g.perks&(1<<(i-8)))==0;
  for(int j=g.units.size()-1;j>=0;j--){Unit u=g.units.get(j);if(Math.abs(u.ox-X[i])<17&&Math.abs(u.oz-Z[i])<20)g.units.remove(j);}
  g.tick(.016f);assert (g.perks&(1<<(i-8)))!=0;
 }
 assert (g.perks&56)==56;assert !g.journey(2);g.x=X[2];g.z=Z[2];g.tick(.016f);g.x=-200;g.z=350;assert g.journey(2);
 g.stage=3;g.board(false);g.start(false);assert g.rail;
 for(int j=0;j<4000&&g.mode==PLAY;j++)g.tick(.016f);assert g.mode==DEAD;g.start(false);assert g.boarding&&g.rail&&g.health==100;
 System.out.println("Shard guards, overdrive unlock, fast travel, train defeat and retry OK");
 }
}
