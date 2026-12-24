package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
class HullTest {
 public static void main(String[] args){
  Run g=new Run();g.cinema=false;g.start(true);
  for(Fleet.Craft u:g.fleet.ships){
   g.fleet.landed(u);int hits=0;
   for(int i=-55;i<=55;i++) for(int j=-55;j<=55;j++){
    float x=u.x+i*.5f,z=u.z+j*.5f;
    if(i*i+j*j>144&&Hull.intersects(u,x,land(x,z)+.2f,z,.01f,1.5f)){
     assert !g.free(x,z,.53f);hits++;
    }
   }
   int open=0;
   for(int i=-6;i<=6;i++)for(int j=-6;j<=6;j++)if(i*i+j*j<40&&g.free(u.gx+i,u.gz+j,.53f))open++;
   System.out.println("Wreck "+u.id+" exterior probes "+hits+" pickup positions "+open);
   assert hits>0&&open>0;
  }
  for(int i:new int[]{-1,1}){assert !g.free(X[11]-2,Z[11]+24+8*i,.53f);assert !g.free(X[11]+3,Z[11]+24+21*i,.53f);}
 }
}
