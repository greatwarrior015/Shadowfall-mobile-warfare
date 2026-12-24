package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
class UiFlow {
 public static void main(String[]a){
  Flight app=new Flight();Run g=app.g;Hud h=new Hud(app);h.onSizeChanged(2340,1080,0,0);g.movies=true;
  g.beginClip(9,HOME);float clock=g.clock;g.tick(2);assert g.clock==clock;
  h.press(0,h.W-61,35);assert g.mode==HOME;
  for(int i=0;i<=8;i++){
   if(i<8){g.stage=i;g.start(false);}else g.board(false);
   assert g.mode==FILM&&g.clipIndex==i&&g.nextScreen==LORE;
   float c=g.clock;g.tick(.4f);assert g.clock==c;
   h.back();assert g.mode==LORE;
   h.press(0,340,450);assert g.mode==FILM&&g.clipIndex==i;
   g.endClip();h.press(0,158,450);assert g.mode==PLAY;
  }
  g.board(true);assert g.mode==FILM&&g.clipIndex==8;g.endClip();assert g.rail&&g.mode==PLAY;h.go(HOME);
  g.start(true);g.endClip();h.press(0,152,445);
  h.press(1,h.W-156,85);assert g.mode==MAP;float x=h.mapWidth();
  h.press(0,x-43,498);assert h.zoom==3;
  float px=h.mx(g.x);h.press(2,190,386);h.drag(2,101,399);assert h.mx(g.x)<px;
  h.press(0,x-43,498);assert h.zoom==1;
  h.press(0,h.mx(Run.X[9]),h.mz(Run.Z[9]));assert h.pin==9;h.press(0,x+104,399);assert g.track==9;
  g.decide(1);g.explore();
  for(int i=0;i<8;i++){
   h.go(MAP);h.press(0,h.mx(Run.X[i]),h.mz(Run.Z[i]));assert h.pin==i;
   h.press(0,x+94,396);assert g.mode==FILM&&g.clipIndex==10+i;
   h.back();assert g.mode==PLAY&&g.watch.site==i;
  }
  System.out.println("Launch, eight mission and train cutscenes, skips, replays, all eight contracts, zoom, pan and marker selection passed");
 }
}
