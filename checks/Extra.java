package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
class Extra{
 public static void main(String[]args){
  Run g=new Run();g.fleet.taken=g.fleet.destroyed=7;g.discovered=255;g.explore();
  for(int i=0;i<8;i++){
   g.units.clear();g.watch.start(i);assert g.journey(i);
   int n=0;
   for(int j=0;j<2000&&g.watch.site>=0;j++){
    g.tick(.02f);
    for(int k=g.units.size()-1;k>=0;k--){Unit u=g.units.get(k);if(!u.add){g.harm(u,100000);n++;}}
   }
   System.out.println(Watch.titles[i]+" enemies "+n+" wave check "+g.watch.complete(i));assert g.watch.complete(i)&&g.watch.site<0&&n>2;
  }
  assert g.watch.medals==255;
  g.watch.start(4);g.watch.clear();assert g.left()==0&&g.watch.site==-1;
  g.start(true);assert g.watch.medals==0&&g.fleet.taken==0;g.mode(PLAY);g.fleet.reset(true);
  for(int i=0;i<3;i++){
   Fleet.Craft u=g.fleet.ships[i];
   g.x=u.gx;g.z=u.gz-51;g.y=land(g.x,g.z)+1.76f;u.hp=u.max*.45f;u.attack=1.72f;
   g.fleet.tick(.05f);assert u.dx==g.x;g.x+=12;g.health=100;g.fleet.tick(1.71f);assert g.health==100;
   assert g.bolts.size()>=2;g.bolts.clear();
  }
  System.out.println("Eight Last Watch objectives and three ship volleys passed");
 }
}
