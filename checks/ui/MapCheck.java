package lab.aistudio.frostline;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;
import static lab.aistudio.frostline.Run.*;
class MapCheck {
 public static void main(String[] args) throws Exception {
  int checks=0;
  new File("build").mkdirs();
  for(int[] wh:new int[][]{{900,420},{960,540},{1280,720},{2340,1080},{1440,1080},{2400,1080}}){
   Flight a=new Flight();Run g=a.g;Hud h=new Hud(a);h.onSizeChanged(wh[0],wh[1],0,0);
   g.cinema=false;g.start(true);
   h.go(MAP); float edge=h.mapWidth();
   h.press(0,edge-43,498); assert h.zoom==3;
   float px=h.mx(g.x),pz=h.mz(g.z);
   h.press(0,223,335);h.drag(0,55,105);
   assert h.mx(g.x)<px;
   h.press(2,edge-43,433);
   assert h.mx(g.x)==px&&h.mz(g.z)==pz&&h.pan<0;
   g.board(true);h.go(MAP);
   assert h.trainAcross(-2.27f)<h.trainAcross(2.27f);
   assert h.trainAcross(0)==279;
   for(int i=0;i<8;i++){
    g.x=(i%2==1?1:-1)*2.2f;g.z=i*20+8;g.yaw=(float)Math.PI*(i-4)/4;
    if(args.length>0&&wh[0]==960&&i==3){
     Canvas canvas=new Canvas("render0.png");
     h.onSizeChanged(1200,560,0,0);h.onDraw(canvas);
     ImageIO.write(canvas.b,"png",new File("trainplan.png"));
    }
    assert h.trainAcross(g.x)>232&&h.trainAcross(g.x)<326;
    checks++;
   }
   h.press(0,105,459);assert g.mode==PLAY;
  }
  System.out.println("Recenter, train orientation and marker range passed for "+checks+" car and screen combinations");
 }
}
