package lab.aistudio.frostline;
import android.graphics.*;
import android.view.*;
import java.util.*;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
class Hud extends View {
 final Flight app;final Run g;final Fleet f;
 final Bitmap key,story,atlas;
 final Paint p=new Paint(3);final RectF dst=new RectF();final Rect src=new Rect();final Path path=new Path();
 Canvas c; Shader shade,edges,top;float W,C,H=540,unit,pad,ax,ay,lookX,lookY,fireX,fireY,px,py,orbitX;
 int stick=-1,look=-1,trigger=-1,orbit=-1,pin=-1;
 final int white=0xfff0f7f9,ice=0xff79f7e3,sun=0xffffb955,red=0xffff684f,ink=0xff071520,steel=0xffafc6d4,fade=0xbc061421,gray=0x603f606e;
 final String[] levels={"Scout","Veteran","Elite"},res={"Eco","Balanced","High"},names={"STRIDER","BASTION","LANCER","MARSHAL"},compass={"N","NE","E","SE","S","SW","W","NW"};
 final Typeface bold=Typeface.create("sans-serif-medium",Typeface.BOLD),body=Typeface.create("sans-serif",0);
 final Typeface headline,heavy;
 int lastMode=-1;float entered,transition;
 Hud(Flight a){super(a);headline=a.font("head.ttf");heavy=a.font("summit.ttf");g=a.g;f=g.fleet;app=a;key=a.image("key.png");story=a.image("story.png");atlas=a.image("map.png");setFocusable(true);}
 protected void onSizeChanged(int w,int h,int ow,int oh){
  if(h<=0||w<=0)return;unit=min(h/H,w/900f);pad=(h/unit-H)*.5f;W=w/unit;C=W/2;app.resize(w,h);
  shade=new LinearGradient(0,0,W*.69f,0,0xfe03101a,0x05041223,Shader.TileMode.CLAMP);
  top=new LinearGradient(0,-pad,0,145,0x9c03101a,0x00041223,Shader.TileMode.CLAMP);
  edges=new RadialGradient(C,270,W*.59f,new int[]{0,0,0x88000c1b},new float[]{0,.47f,1},Shader.TileMode.CLAMP);
 }
 void box(float x,float y,float w,float h,int col){p.setColor(col);c.drawRect(x,y,x+w,y+h,p);}
 void line(float x,float y,float a,float b,float stroke,int col){p.setStrokeWidth(stroke);p.setColor(col);c.drawLine(x,y,a,b,p);}
 void dot(float x,float y,float r,int col){p.setColor(col);c.drawCircle(x,y,r,p);}
 void ring(float x,float y,float r,float w,int col){p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(w);dot(x,y,r,col);p.setStyle(Paint.Style.FILL);}
 void arc(float x,float y,float r,float a,float end,float w,int col){
  dst.set(x-r,y-r,x+r,y+r);p.setStyle(Paint.Style.STROKE);p.setStrokeWidth(w);p.setColor(col);c.drawArc(dst,a,end,false,p);p.setStyle(Paint.Style.FILL);
 }
 void poly(int color,float... xy){
  path.reset();path.moveTo(xy[0],xy[1]);for(int i=2;i<xy.length;i+=2)path.lineTo(xy[i],xy[i+1]);path.close();p.setColor(color);c.drawPath(path,p);
 }
 void plate(float x,float y,float w,float h,int color){float k=min(10,h*.23f);poly(color,x+k,y,x+w,y,x+w,y+h-k,x+w-k,y+h,x,y+h,x,y+k);}
 void label(String t,float x,float y,float s,int color,boolean mid,float bound,boolean lite){
  p.setColor(color);p.setTextSize(s);p.setTypeface(lite?body:s>43?heavy:s>=17?headline:bold);p.setTextAlign(mid?Paint.Align.CENTER:Paint.Align.LEFT);
  if(bound>0){float w=p.measureText(t);if(w>bound)p.setTextSize(s*bound/w);}
  if(g.mode==PLAY&&!lite&&color!=ink)p.setShadowLayer(3,0,1,0xe9040d17);
  c.drawText(t,x,y,p);p.clearShadowLayer();
 }
 void text(String t,float x,float y,float s,int col){label(t,x,y,s,col,false,0,false);}
 void fit(String t,float x,float y,float s,int col,float w){label(t,x,y,s,col,false,w,false);}
 void body(String t,float x,float y,float s,int col,float w){label(t,x,y,s,col,false,w,true);}
 void center(String t,float x,float y,float s,int col){label(t,x,y,s,col,true,0,false);}
 void bg(Shader shader){p.setShader(shader);box(0,-pad,W,H+pad*2,white);p.setShader(null);}
 void art(Bitmap image,float x,float y,float w,float h,int tile){
  p.setColor(white);dst.set(x,y,x+w,y+h);
  if(tile<0)c.drawBitmap(image,null,dst,p);else{
   int u=(tile%2)*627,v=(tile/2)*627;src.set(u+5,v+5,u+622,v+622);c.drawBitmap(image,src,dst,p);
  }
 }
 void keyArt(){
  float h=H+pad*2,w=max(W,h*2.345f),height=w/2.345f;
  art(key,(W-w)*.58f,270-height*.5f,w,height,-1);bg(shade);
  for(int i=0;i<38;i++){float t=g.time*(5+i%10);dot((i*143+t*.3f)%W,540-(i*97+t)%540,i%3*.54f+.32f,(i%4==1?0x70ffcc8a:0x56ccecff));}
 }
 void arrow(float x,float y,float r,int col){line(x-r*.55f,y-r,x+r*.35f,y,2,col);line(x+r*.35f,y,x-r*.55f,y+r,2,col);}
 void button(String t,float x,float y,float w,boolean main){
  int col=main?0xff092832:white;
  if(main){plate(x-2,y-2,w+4,53,0x5586fff1);plate(x-4,y-4,w+8,57,0x1a56ead6);}
  plate(x,y,w,49,main?0xff79f7e3:0xe00c2233);
  if(!main){
   line(x,y+10,x+10,y,1,0x877d9fad);line(x,y+10,x,y+49,1,0x877d9fad);
   line(x,y+48,w+x-11,y+48,.75f,0x649dc1cf);
   line(w+x-11,y+48,w+x,y+38,.85f,0x649dc1cf);line(w+x,y,w+x,y+38,.85f,0x649dc1cf);
  }else{
   float q=(g.time*.43f)%1.62f;
   if(q<1){
    float r=x+13+(w-48)*q;
    poly(0x56eafffb,r,y+47,r+21,y+1,r+34,y+1,r+13,y+47);
    line(r+17,y+46,r+38,y+1,2,0x4feafffb);
   }
  }
  line(x+10,y+.6f,x+w,y+.6f,1,main?white:0x608fbbcc);
  if(main){for(int i=0;i<4;i++)line(x+w-62+i*5,y+48,x+w-36+i*5,y+1,2,0x17214e5a);}
  fit(t,x+18,y+32,main?23:20,col,w-51);
  if(t.equals("REPLAY"))poly(ice,x+w-26,y+17,x+w-14,y+24,x+w-26,y+31);
  else if(t.equals("SETTINGS")){ring(x+w-22,y+24,7,2,steel);dot(x+w-22,y+24,2,ice);}
  else{arrow(x+w-21,y+24,5.7f,col);if(main)arrow(x+w-28,y+24,5.7f,col);}
 }
 void logo(float x,float y){
  for(int i=0;i<3;i++){float a=x+i*8;poly(i==2?sun:ice,a,y+13,a+7,y-2,a+13,y-2,a+6,y+13);}
 }
 void band(String s,float x){logo(x,38);text(s,x+45,51,13,ice);}
 void frame(){
  c.drawColor(ink);
  for(float i=16;i<W;i+=37)line(i,0,i,540,1,0x0f81b8c6);
  for(float i=16;i<540;i+=37)line(0,i,W,i,1,0x0f81b8c6);
 }
 boolean in(float x,float y,float l,float t,float w,float h){return x>=l&&x<=l+w&&y>=t&&y<t+h;}
 boolean tap(float x,float y,float l,float t,float w){return in(x,y,l,t-3,w,55);}
 void go(int m){
  if(m==HOME){if(g.standalone)g.leaveArcade();g.freeRoam=false;}
  if(m==ARMORY||m==SET){g.returnTo=g.mode;if(m==ARMORY){f.selected=f.weapon;g.inspect=0;}}
  if(m==MAP){zoom=1;cx=0;cz=905;pan=-1;}
  if(m==MAP)pin=g.track>=0?g.track:g.rail?-1:f.objective()!=null&&!g.freeRoam?14+f.objective().id:g.stage;
  stick=look=trigger=orbit=-1;g.mode(m);
 }
 void back(){switch(g.mode){
  case FILM:app.skipClip();break;case PLAY:go(PAUSE);break;case PAUSE:case MAP:go(PLAY);break;case ARMORY:case SET:go(g.returnTo);break;case LORE:go(PLAY);break;case DECIDE:break;default:go(HOME);
 }}
 void home(){
  keyArt();float x=W*.067f;
  band("K A R O    /    2 1 8 9",x);
  fit("FROSTLINE",x-4,166,109,white,W*.465f);
  text("A  F  T  E  R  L  I  G  H  T",x+4,205,25,sun);
  for(int k=0;k<22;k++){float h=3+9*abs(cosf(k*2.411f+g.time*3.1f)*sinf(g.time*2+k*.24f));box(x+249+k*4,196-h/2,2,h,0xd4f4a963);}
  float end=min(W*.46f,x+417);
  for(int i=0;i<8;i++)box(x+(end-x)/8*i,236,(end-x)/8-6,3,i<g.stage||!g.started&&g.ending>0?ice:i==g.stage?sun:0x8048586a);
  String checkpoint=g.boarding?"Summit Express":place[g.stage];
  text(g.started?"0"+(g.stage+1)+"     "+checkpoint:g.ending>0?"Campaign complete     /     Karo valley":"Campaign     /     The missing convoy",x,270,17,white);
  button(g.started?"CONTINUE":g.ending>0?"FREE ROAM":"BEGIN CAMPAIGN",x,292,345,true);
  button("TRAIN RAID",x,352,166,false);button("ARSENAL",x+178,352,167,false);
  button("SETTINGS",x,412,166,false);if(g.started||g.ending>0)button("NEW RUN",x+178,412,167,false);
  text(levels[g.level].toUpperCase(Locale.US)+"     /     "+(Integer.bitCount(f.taken)+2)+" OF 5 WEAPONS",x,504,12,steel);
  plate(W-211,467,177,42,0x96051929);dot(W-191,488,3.7f,ice);text("OFFLINE    /    V  5.1",W-179,493,12,white);
 }
 void homeTouch(float x,float y){
  float a=W*.067f;
  if(tap(x,y,a,292,345)){if(!g.started&&g.ending>0)g.explore();else{
    boolean rift=f.weapon==4;g.start(!g.started);if(rift){f.weapon=4;g.ammo=g.capacity();}
   }g.noise(23);}
  else if(tap(x,y,a,352,166)){g.board(true);g.noise(23);}
  else if(tap(x,y,a+178,352,167))go(ARMORY);
  else if(tap(x,y,a,412,166))go(SET);
  else if((g.started||g.ending>0)&&tap(x,y,a+178,412,167))go(RESET);
 }
 void settings(){
  frame();float a=W*.069f,b=W*.515f;
  band("F R O S T L I N E     /     0 5",a);text("SETTINGS",a-3,136,54,white);
  String[] keys={"Difficulty","Look sensitivity","Audio","Render quality"};
  String[] vals={levels[g.level],Math.round(g.sensitivity*100)+"%",g.sound?"On":"Off",res[g.quality]};
  for(int i=0;i<4;i++){
   float y=164+i*63;
   plate(a,y,331,51,0xff102738);text(keys[i],a+20,y+31,16,steel);
   text(vals[i],a+198,y+31,16,ice);arrow(a+310,y+25,6,white);
  }
  button("DONE",a,441,331,true);
  text("FIELD MANUAL",b,128,27,sun);
  String[] info={"Move with your left thumb. Drag right to aim.","Hold and slide the trigger to track a target.","Aim at optics or the exposed abdomen.","Double arrows dash in your travel direction.","Tap the aircraft for six seconds of air cover.","Walk to a wreck core to recover a weapon.","Tap the ammo panel to equip Rift or switch.","Tap the radar. Red marks enemies, gold marks your route."};
  for(int i=0;i<info.length;i++){box(b,169+i*37,4,4,ice);body(info[i],b+17,176+i*37,16,white,W-b-60);}
 }
 void settingsTouch(float x,float y){
  float a=W*.069f;if(tap(x,y,a,441,331)){back();return;}
  if(!in(x,y,a,157,331,252))return;
  int i=(int)((y-157)/63);
  if(i==0)g.level=(g.level+1)%3;
  if(i==1){g.sensitivity+=.15f;if(g.sensitivity>1.76f)g.sensitivity=.55f;}
  if(i==2){g.sound=!g.sound;app.soundtrack(true);}
  if(i==3){g.quality=(g.quality+1)%3;app.resize(getWidth(),getHeight());}
  g.dirty=true;
 }
 void status(){
  int m=g.mode;float x=W*.067f;
  if(m==RESET||m==WON)keyArt();else{bg(shade);box(0,-pad,W,H+pad*2,0x47031425);}
  band(g.standalone?"SUMMIT EXPRESS":g.freeRoam?"FREE ROAM":"KARO   /   CHAPTER  0"+(g.stage+1),x);
  String title=m==PAUSE?"PAUSED":m==DEAD?"SIGNAL LOST":m==WON?"LINE CLEAR":"NEW RUN?";
  fit(title,x-3,162,66,white,W*.63f);
  String context=g.rail?"Breach the locomotive":g.freeRoam?"Karo valley":order[g.stage];
  text(m==RESET?"Replace your current campaign?":m==WON?"Summit Express secured":context,x,216,22,sun);
  String s=m==RESET?"All campaign weapons, routes and shards will reset.":m==WON?"Your campaign checkpoint is safe.":g.rail?"Clear the three rooftop squads. Reach the engine.":g.freeRoam?"Open the map and start a Last Watch contract.":brief[g.stage];
  fit(s,x,251,16,white,W*.67f);
  body(m==RESET?"Completed run count and best score will be kept.":m==DEAD?"Dodge the red strike circle. Use cover to regenerate.":g.kills+" hostiles down     /     "+(Integer.bitCount(f.taken)+2)+" weapons     /     "+Integer.bitCount(g.perks&56)+" shards",x,279,16,steel,W*.65f);
  button(m==PAUSE?"RESUME":m==RESET?"START OVER":m==WON?"RAID AGAIN":"RETRY",x,325,200,true);
  button(m==RESET?"CANCEL":m==WON?"HOME":"SETTINGS",x+214,325,167,false);
  if(m==PAUSE||m==DEAD){
   button("HOME",x,388,200,false);
   if(m==PAUSE)button("ARSENAL",x+214,388,167,false);
  }
 }
 void statusTouch(float x,float y){
  int m=g.mode;float a=W*.067f;
  if(tap(x,y,a,325,200)){
   if(m==PAUSE)go(PLAY);else if(m==RESET)g.start(true);else if(g.standalone)g.board(true);else if(g.freeRoam)g.explore();else g.start(false);
  }else if(tap(x,y,a+214,325,167))go(m==WON||m==RESET?HOME:SET);
  else if(tap(x,y,a,388,200)&&(m==PAUSE||m==DEAD))go(HOME);
  else if(tap(x,y,a+214,388,167)&&m==PAUSE)go(ARMORY);
 }
 final String[] chapterTitles={"The second voice","Six seconds late","Borrowed fire","Last departure","The flight log","A false sunrise","The collector","One open channel","Summit Express","The last signal","A clean sky","The long watch","Afterlight"};
 final String[][] lines={
  {"My sister Nila went down in the pass last winter.","Today her voice came through on a dead channel.","“Ira, stop the train. There are 312 people on it.”","Then I heard the same message in my own voice."},
  {"The distress call repeats every six seconds.","Something at the mine is learning our voices.","Nila always signed off with two taps on the mic.","I can hear them underneath the loop."},
  {"We cut the uplink. The signal kept talking.","An alien gunship is carrying the next transmitter.","Its solar weapon could burn through the ice gate.","Kite has one pass before it needs to rearm."},
  {"The Marshal is steering the convoy into the ravine.","A woman on the night shift has jammed the brakes","with a wrench. She bought us a little time.","I need to get aboard at North Spillway."},
  {"A brass tag hangs from the driver's console.","It's Nila's. On the back, in tiny scratched letters,","a flight code and a date. Yesterday.","She's alive. Somewhere north of Rime."},
  {"The hangar stores a map of every stolen voice.","A pilot has been changing the coordinates,","one digit each night, to lead the ships away.","I know that stubborn handwriting."},
  {"The Marshal keeps our dead in a signal archive.","It plays their voices until the living answer.","Nila opens a channel. Two taps. A long breath.","“Ira, whatever it offers you, keep firing.”"},
  {"The train is still. One of the 312 turns on a lamp.","Another lifts a red scarf to the window.","At the rescue pad a lone pilot waves us in.","The sky behind her is filling with ships."},
  {"The doors are welded shut. I climb onto the roof.","Beneath my boots, someone knocks twice.","I tap back. For a moment the whole train answers.","Three squads stand between me and the engine."},
  {"“I can burn the archive and fly us all home.”","Nila looks up. “Or I stay here and use the voices","as a lure. That gives the next valley time.”","Three shards could send a decoy without a pilot."},
  {"I burn the archive. The borrowed voices fall quiet.","All 312 reach the coast. Nila walks off the ramp","and straight into my arms. We have no recording","of our mother now. We sing her song together."},
  {"The fleet turns north after a single, singing light.","All 312 passengers reach the coast by morning.","Every night I leave a channel open for my sister.","On the seventh night, two taps break the silence."},
  {"Three shards carry a ghost train into the clouds.","The ships give chase. Nila and I bring 312 home.","We keep the archive. Each evening at the station","a family gets to hear one more goodnight."}
 };
 final int[] tiles={0,2,2,1,0,2,0,1,1,2,3,0,3};
 void narrative(){
  int j=g.mode==LORE?g.storyPage:g.mode==DECIDE?9:9+g.ending;
  c.drawColor(ink);float a=W*.053f,h=min(W*.532f,565),b=W-h+4,maxW=W*.458f;
  frame();art(story,b,270-h/2,h,h,tiles[j]);
  p.setShader(new LinearGradient(b,0,b+h*.35f,0,ink,0x00071520,Shader.TileMode.CLAMP));box(b,0,h*.36f,540,white);p.setShader(null);
  for(int i=0;i<2;i++){
   float k=W-43,v=i==0?38:502;line(k,v,k-30,v,1.3f,0xa1ffeac7);line(k,v,k,v+(i==0?30:-30),1.3f,0xa1ffeac7);
  }
  if(j<=8){
   float r=W-254;
   plate(r,448,196,39,0xc8071521);
   for(int i=0;i<9;i++)box(r+16+4*i,468-7*sinf(g.time*4+i)*sinf(i*.36f),2,5+13*sinf(g.time*4+i)*sinf(i*.36f),ice);
   text(j==8?"CAR  01  /  08":"IRA    /    FIELD LOG",r+64,473,12,white);
  }
  band(j<8?"KARO   /   CHAPTER   0"+(j+1):j==8?"TRANSIT   /   NORTHBOUND":j==9?"DECISION   /   RESCUE PAD":"EPILOGUE    /    0"+(j-9),a);
  fit(chapterTitles[j].toUpperCase(Locale.US),a,127,58,white,maxW);
  box(a,141,44,2.5f,sun);box(a+49,141,maxW-58,1,gray);
  for(int k=0;k<4;k++)body(lines[j][k],a,175+27*k,18,0xffdceaf0,maxW);
  if(j==9){
   button("BURN THE ARCHIVE",a,306,min(365,maxW),false);
   button("LET NILA STAY",a,370,min(365,maxW),false);
   boolean ok=(g.perks&56)==56;
   button(ok?"LAUNCH THE DECOY":"DECOY LOCKED    /    "+Integer.bitCount(g.perks&56)+" OF 3 SHARDS",a,434,min(365,maxW),ok);
  }else if(j>9){
   text("312 EVACUATED    /    "+g.kills+" HOSTILES DOWN",a,340,14,sun);
   button("FREE ROAM",a,421,178,true);button("HOME",a+192,421,141,false);
  }else{
   plate(a,287,maxW,107,0xed0d2534);box(a,301,3,93,sun);
   diamond(a+22,314,8,sun);diamond(a+22,314,4,ink);
   fit(j==8?"TAKE THE LOCOMOTIVE":order[j].toUpperCase(Locale.US),a+40,322,24,sun,maxW-55);
   fit(j==8?"Clear three waves and move along the rooftops.":brief[j],a+17,349,15,white,maxW-26);
   String note=j==0?"Slide left to move. Drag right to aim. Hold to fire.":j==8?"8 CARS     /     3 SQUADS     /     1 LOCOMOTIVE":j==7?"SIGNAL SHARDS    "+Integer.bitCount(g.perks&56)+" / 3":"KITE   /   AIR SUPPORT     •     6 SECONDS";
   fit(note,a+17,375,13,steel,maxW-30);
   button(j==8?"BOARD TRAIN":"DEPLOY",a,427,219,true);
   button("REPLAY",a+235,427,min(160,maxW-235),false);
  }
 }
 void storyTouch(float x,float y){
  float a=W*.053f;
  if(g.mode==LORE){if(tap(x,y,a,427,219))go(PLAY);else if(tap(x,y,a+235,427,min(160,W*.458f-235)))g.beginClip(g.storyPage,LORE);return;}
  if(g.mode==DECIDE){for(int i=0;i<3;i++)if(tap(x,y,a,306+64*i,365)){if(i==2&&(g.perks&56)!=56)return;g.decide(i+1);g.noise(19);}return;}
  if(tap(x,y,a,421,178))g.explore();else if(tap(x,y,a+192,421,141))go(HOME);
 }
 void armory(){
  int i=f.selected,col=0xff000000|Fleet.color[i];float x=.055f*W,b=W*.375f;
  box(0,-pad,W*.321f,H+2*pad,0xff07121e);band("A R S E N A L    /    "+(2+Integer.bitCount(f.taken))+" OF 5",x);
  for(int k=0;k<5;k++){
   int hue=0xff000000|Fleet.color[k];float y=78+70*k;
   plate(x,y,.235f*W,62,k==i?0xff23404e:0xff112232);
   box(x,y+9,k==i?5:2,51,hue);text(Fleet.guns[k],x+18,y+29,20,k==i?hue:white);
   text(k==f.weapon?"EQUIPPED":f.has(k)?Fleet.types[k]:"Locked   /   "+Fleet.names[k-1],x+18,y+52,13,steel);
  }
  button("BACK",x,447,.235f*W,false);
  text(Fleet.guns[i],b,75,44,col);text(Fleet.types[i],b,103,17,white);
  for(int k=0;k<20;k++)box(b+k*W*.028f,374,k%5==0?9:4,1.2f,k%5==0?col:gray);
  center("DRAG TO ROTATE",W*.66f,350,11,steel);
  fit(Fleet.spec[i],b,408,16,white,W*.56f);
  text("POWER   "+(int)Fleet.damage[i]+"      /      CELL   "+Fleet.clip[i],b,447,14,col);
  fit(f.has(i)?i==0||i==4?"Standard loadout":"Salvaged from "+Fleet.names[i-1]:"Recover the core of "+Fleet.names[i-1],b,476,14,steel,W*.317f);
  button(f.weapon==i?"ACTIVE":f.has(i)?"EQUIP":"LOCKED",W*.737f,441,W*.2f,f.has(i)&&f.weapon!=i);
 }
 void armTouch(int id,float x,float y){
  if(x<W*.32f){if(y>=78&&y<428){f.selected=(int)((y-78)/70);g.inspect=0;}
   else if(y>435)back();
  }else if(tap(x,y,W*.737f,441,W*.2f)){if(f.has(f.selected)){f.select(f.selected);back();}}
  else {orbit=id;orbitX=x;}
 }
 float cx=0,cz=905,zoom=1,panX,panY;
 int pan=-1;
 float guideX,guideZ;boolean guideOn;
 float mapWidth(){return min(W*.608f,W-349);}
 float factor(){return .264f*zoom;}
 float mx(float x){return mapWidth()*.5f+(x-cx)*factor();}
 float mz(float z){return 267+(cz-z)*factor();}
 float locX(int i){return i<14?Run.X[i]:f.ships[i-14].down?Fleet.baseX[i-14]:f.ships[i-14].x;}
 float locZ(int i){return i<14?Run.Z[i]:f.ships[i-14].down?Fleet.baseZ[i-14]:f.ships[i-14].z;}
 void mapClamp(){
  float h=max(0,1000-mapWidth()*.5f/factor()),v=max(0,905-250/factor());
  cx=clamp(cx,-h,h);cz=clamp(cz,905-v,905+v);
 }
 void route(float a,float b,float d,float e){
  float len=len(a-d,b-e);if(len<1)return;
  line(a,b,d,e,3.4f,0x88031524);
  int n=1+(int)(len/9);
  for(int j=0;j<n;j++){
   float q=(float)j/n,t=(j+.67f)/n;
   line(a+(d-a)*q,b+(e-b)*q,a+(d-a)*t,b+(e-b)*t,2.25f,sun);
  }
 }
 void arrowhead(float x,float y,float a,float size){
  c.save();c.rotate(a*57.29578f,x,y);
  poly(0x3889ffec,x,y,x-size*2,y-size*2.95f,x+size*2,y-size*2.95f);
  dot(x,y,size,0xff022334);
  chevron(x,y,size*.94f,white);chevron(x,y,size*.64f,0xff16cebc);
  c.restore();
 }
 void hostile(float x,float y,int type,float r){
  diamond(x,y,r+1.3f,ink);diamond(x,y,r,type==3?0xffff9645:0xffff5348);
  if(type==3)dot(x,y,r*.38f,white);
 }
 boolean done(int i){return i<8?(g.discovered&(1<<i))!=0:i<14?(g.perks&(1<<(i-8)))!=0:f.ships[i-14].owned;}
 int tint(int i){return done(i)?steel:i<8?ice:i<11?0xff90c4ff:i<14?0xffc698ff:sun;}
 String site(int i){return i<14?place[i]:Fleet.names[i-14];}
 void diamond(float x,float y,float r,int color){poly(color,x,y-r,x+r,y,x,y+r,x-r,y);}
 void chevron(float x,float y,float r,int color){poly(color,x,y-r,x+r*.84f,y+r*.76f,x,y+r*.36f,x-r*.84f,y+r*.76f);}
 void legend(float edge){
  float a=25,step=(edge-118)/6;
  plate(18,493,edge-108,33,0xea041623);
  float y=509;
  for(int i=0;i<6;i++){
   float x=a+i*step+9;
   if(i==0)chevron(x,y,7,ice);
   else if(i==1)hostile(x,y,0,5.6f);
   else if(i==2){ring(x,y,7,1.2f,ice);center("1",x,y+3.5f,10,white);}
   else if(i==3){box(x-5,y-5,10,10,0xff90c4ff);box(x-3,y-3,6,6,ink);}
   else if(i==4){diamond(x,y,7,0xffc698ff);diamond(x,y,3,ink);}
   else{chevron(x,y,7,sun);dot(x,y+5,1.4f,sun);}
   fit(i==0?"YOU":i==1?"FOE":i==2?"SITE":i==3?"CACHE":i==4?"SHARD":"SHIP",x+11,y+4,12,white,step-24);
  }
 }
 float trainAcross(float lateral){return 279+lateral*9;}
 void trainPlan(float a){
  band("TRANSIT     /     SUMMIT EXPRESS",a);
  float size=(W-2*a)/8,step=size/20;int car=(int)(g.z/20);
  text("Northbound",a,142,44,white);
  text("CAR    0"+(car+1)+"    /    08          WAVE    0"+g.trainWave+"    /    03",a,177,15,ice);
  float end=W-a;
  label(max(0,round(154-g.z))+" m    /    ENGINE",end-69,140,17,sun,true,138,false);
  line(a,217,end-9,217,1.4f,0x887cf4df);
  for(int i=0;i<8;i++){
   float l=a+i*size;
   plate(l,232,size-4,94,i==car?0xff245063:0xff152f43);
   line(l+5,240,l+size-5,240,1.2f,i==car?ice:gray);
   line(l+5,318,l+size-9,318,1,i==car?ice:gray);
   center("0"+(i+1),l+size*.5f,207,14,i==car?ice:steel);
   if(i==car)line(l,217,l+size-4,217,3,ice);
   if(i!=7)box(l+size-4,270,4,18,0xff7197a6);
   for(int k=1;k<4;k++)line(l+size*k*.25f,244,l+size*k*.25f,314,.8f,gray);
  }
  for(Block block:g.cargo){
   float xx=a+(block.z-block.d/2)*step,yy=trainAcross(block.x-block.w/2);
   box(xx,yy,block.d*step,block.w*9,0xff668598);
   line(xx,yy,xx+block.d*step,yy+block.w*9,1,ink);
  }
  float pos=a+g.z*step,py=trainAcross(g.x),goal=a+154*step;
  if(pos<goal)route(pos,py,goal,279);
  diamond(goal,279,10,sun);diamond(goal,279,5,ink);
  for(Unit u:g.units)hostile(a+u.z*step,trainAcross(u.x),u.type,6);
  ring(pos,py,14,1.4f,ice);arrowhead(pos,py,g.yaw+1.5707963f,10);
  text("Clear all three squads and reach the front of car 08.",a,377,19,white);
  button("RETURN",a,431,191,true);
  hostile(end-187,456,0,6);text("HOSTILE",end-171,461,13,steel);
  box(end-87,450,12,12,0xff668598);text("CARGO",end-64,461,13,steel);
 }
 void map(){
  frame();float a=W*.05f,b=mapWidth()+26,w=W-b-33;
  if(g.rail){trainPlan(a);return;}
  float edge=mapWidth();c.save();c.clipRect(0,0,edge,540);
  box(0,0,edge,540,0xff0a1c28);art(atlas,mx(-1000),mz(1810),factor()*2000,factor()*1810,-1);
  box(0,0,edge,540,0x1b0b1a21);
  if(pin>=0){
   float ex=locX(pin),ez=locZ(pin),q=crossing(ex,ez),v=mx(g.x),u=mz(g.z);
   if(q<999){
    float p1=mz(ez>g.z?741:869),p2=mz(ez>g.z?869:741);
    route(v,u,mx(q),p1);route(mx(q),p1,mx(q),p2);v=mx(q);u=p2;
   }
   route(v,u,mx(ex),mz(ez));
  }
  if(zoom<1.2f){center("F R A C T U R E",edge*.5f,299,10,0xff73a7b9);}
  for(int i=0;i<17;i++){
   float x=mx(locX(i)),y=mz(locZ(i));int col=tint(i);
   if(x<0||x>edge||y<0||y>540)continue;
   if(i==pin||i==g.stage&&!g.freeRoam){
    ring(x,y,16,1.4f,i==pin?sun:white);
    if(i==pin)ring(x,y,17+4*(1+sinf(g.time*3)),1.25f,0x92ffcc84);
   }
   dot(x,y,11.8f,ink);
   if(i<8){
    if(g.freeRoam&&g.watch.complete(i))col=sun;
    ring(x,y,10,1.33f,col);center(""+(i+1),x,y+4.3f,13,col);
    if(zoom>1||i!=0&&i!=3&&i!=5){
     String name=site(i).toUpperCase(Locale.US);
     float size=name.length()*6.33f+13,u=clamp(x,size/2+5,edge-size/2-5),v=y+26;
     plate(u-size/2,v-11,size,16,0xd5051520);label(name,u,v,10.5f,white,true,size-7,false);
    }
   }else if(i<11){box(x-5,y-5,10,10,col);box(x-3,y-3,6,6,ink);}
   else if(i<14){diamond(x,y,7,col);diamond(x,y,3,ink);}
   else{chevron(x,y,7,col);dot(x,y+5,1.4f,col);}
  }
  for(Unit u:g.units)if(len(u.x-g.x,u.z-g.z)<154)hostile(mx(u.x),mz(u.z),u.type,zoom>1?4:2.5f);
  float u=mx(g.x),v=mz(g.z);ring(u,v,18,1.4f,ice);arrowhead(u,v,g.yaw,11);
  c.restore();
  plate(20,13,174,35,0xdc041723);logo(32,25);text("KARO   /   "+(zoom>1?"3X":"1X"),77,36,14,white);
  dot(edge-39,40,22,ink);chevron(edge-39,33,8,ice);center("N",edge-39,55,11,white);
  legend(edge);
  if(zoom>1){
   dot(edge-43,433,23,ink);ring(edge-43,433,10,1.5f,ice);
   line(edge-43,419,edge-43,427,1.7f,ice);line(edge-43,439,edge-43,447,1.7f,ice);
   line(edge-57,433,edge-49,433,1.7f,ice);line(edge-37,433,edge-29,433,1.7f,ice);
   dot(edge-43,433,2.4f,ice);
  }
  dot(edge-43,498,24,ink);ring(edge-43,498,22,1,ice);
  line(edge-52,498,edge-34,498,2,white);if(zoom<1.5f)line(edge-43,489,edge-43,507,2,white);
  box(edge,0,2,540,0x906bc7bd);
  int k=pin>=0?pin:g.stage;
  text("TACTICAL MAP",b,51,21,ice);box(b,75,w,1,gray);
  fit(site(k).toUpperCase(Locale.US),b,132,36,white,w);
  text(Math.round(len(locX(k)-g.x,locZ(k)-g.z))+" m    /    "+(k<8?done(k)?"TRAVEL POINT":"UNDISCOVERED":done(k)?"RECOVERED":k<11?"UPGRADE":k<14?"SIGNAL SHARD":f.ships[k-14].down?"WRECK":"GUNSHIP"),b,164,14,tint(k));
  String details=k<8?order[k]:k==8?"Amplifies pulse damage by 25%.":k==9?"Expand all weapon magazines.":k==10?"Carry two more trauma kits.":k<14?"Clear the guards and approach the shard.":"Salvage   /   "+Fleet.guns[k-13]+"   "+Fleet.types[k-13];
  if(k<8&&g.freeRoam)details=Watch.titles[k]+(g.watch.complete(k)?"    /    CLEARED":"");
  fit(details,b,211,17,white,w);
  fit(k<8?g.freeRoam?Watch.goals[k]:brief[k]:k>=14?Fleet.spec[k-13]:"Travel within six metres to collect.",b,238,15,steel,w);
  box(b,264,w,1,gray);
  fit(g.freeRoam?"LAST WATCH     /     "+Integer.bitCount(g.watch.medals)+" OF 8 SECURED":"WEAPONS   "+(2+Integer.bitCount(f.taken))+" / 5      SHARDS   "+Integer.bitCount(g.perks&56)+" / 3",b,302,14,ice,w);
  fit(zoom>1?"Drag to pan. Tap a marker to track it.":"Tap + to zoom in on your position.",b,332,15,white,w);
  fit(g.freeRoam?"Start a contract at any numbered site.":"All three shards unlock the decoy ending.",b,357,14,steel,w);
  button(g.freeRoam&&k<8?(g.watch.site==k?"CANCEL":g.watch.complete(k)?"REPLAY":"START"):g.track==k?"CLEAR PIN":"TRACK",b,381,w*.48f,true);button(k<8&&done(k)?"TRAVEL":g.freeRoam?"UNPIN":"MISSION",b+w*.52f,381,w*.48f,false);
  button("RETURN",b,444,w,false);
 }
 void mapTouch(int id,float x,float y){
  if(g.rail){go(PLAY);return;}
  float b=mapWidth()+26,w=W-b-33;
  if(zoom>1&&len(x-mapWidth()+43,y-433)<30){
   pan=-1;cx=g.x;cz=g.z;mapClamp();g.noise(22);return;
  }
  if(len(x-mapWidth()+43,y-498)<31){
   if(zoom>1){zoom=1;cx=0;cz=905;}else{zoom=3;cx=g.x;cz=g.z;mapClamp();}
   g.noise(22);return;
  }
  if(x<=mapWidth()&&zoom>1){pan=id;panX=x;panY=y;}
  if(tap(x,y,b,444,w)){go(PLAY);return;}
  if(tap(x,y,b,381,w*.48f)){if(g.freeRoam&&pin>=0&&pin<8){
    if(g.watch.site==pin){g.watch.clear();g.track=-1;g.note("Contract cancelled",2);}
    else{g.watch.start(pin);if(g.movies){g.beginClip(pin+10,PLAY);return;}}
   }else g.track=g.track==pin?-1:pin;
   go(PLAY);return;}
  if(tap(x,y,b+.52f*w,381,w*.48f)){
   if(pin>=0&&pin<8&&done(pin)){g.journey(pin);go(PLAY);}else{g.track=-1;go(PLAY);}return;
  }
  float best=20;for(int i=0;i<17;i++){float d=len(x-mx(locX(i)),y-mz(locZ(i)));if(d<best){pin=i;best=d;g.noise(22);}}
 }
 boolean project(float x,float y,float z){
  float dx=x-g.x,dz=z-g.z,dy=y-g.y,z0=dx*sinf(g.yaw)+dz*cosf(g.yaw),q=z0*cosf(g.pitch)+dy*sinf(g.pitch);
  if(q<.25f)return false;
  float mag=(270+pad)*(1.59f+g.aim*1.74f)/q;
  px=C+mag*(dx*cosf(g.yaw)-dz*sinf(g.yaw));py=270-mag*(dy*cosf(g.pitch)-z0*sinf(g.pitch));
  return px>24&&px<W-24&&py>58&&py<480;
 }
 float crossing(float x,float z){
  if(min(z,g.z)>=861||max(z,g.z)<=749||g.rail)return 1000;
  float best=9999,x0=0;
  for(int i=-1;i<=1;i++){
   float a=i*360,dist=len(a-g.x,clamp(g.z,749,861)-g.z)+len(a-x,clamp(z,749,861)-z);
   if(dist<best){best=dist;x0=a;}
  }
  return x0;
 }
 void bearings(){
  guideOn=false;
  float deg=g.yaw*57.29578f;int k=round(deg/5);
  for(int i=k-10;i<=k+10;i++){
   float x=C+(i*5-deg)*2.77f;int d=(i+72)%72;
   if(d%9==0)center(compass[d/9],x,29,13,white);
   else box(x,19,1,d%3==0?9:5,0xbdd7ebef);
  }
  poly(ice,C-4,35,C+4,35,C,40);
  float x=0,z=154;String nav="ENGINE";int color=ice;
  int idx=g.track;Fleet.Craft ship=f.objective();
  if(!g.rail){
   if(idx<0&&g.freeRoam){if(g.watch.site<0)return;idx=g.watch.site;}
   if(idx<0&&ship!=null)idx=14+ship.id;
   if(idx<0)idx=g.stage;
   x=locX(idx);z=locZ(idx);
   nav=site(idx);color=tint(idx);
   if(idx>=14){
    Fleet.Craft u=f.ships[idx-14];
    if(!u.down&&u.fall<=0){x=u.x;z=u.z;nav=Fleet.names[idx-14];}
    else if(!u.owned)nav="SALVAGE";
   }else if(g.track<0){
    color=ice;nav="BEACON";
    if(g.left()>0&&len(x-g.x,z-g.z)<84){
     float d=999;for(Unit u:g.units)if(!u.add&&len(u.x-g.x,u.z-g.z)<d){d=len(u.x-g.x,u.z-g.z);x=u.x;z=u.z;color=red;nav="HOSTILE";}
    }
   }
  }
  if(g.freeRoam&&g.watch.site>=0&&idx==g.watch.site&&g.watch.wave>0&&!g.watch.defend()){
   float d=999;for(Unit u:g.units)if(!u.add&&len(u.x-g.x,u.z-g.z)<d){d=len(u.x-g.x,u.z-g.z);x=u.x;z=u.z;color=red;nav="HOSTILE";}
  }
  float cross=crossing(x,z);
  if(cross<999){
   boolean north=z>g.z;
   float gate=north?740:870;
   if(abs(g.x-cross)<4.6f||g.z>=749&&g.z<=861)gate=north?870:740;
   z=gate;x=cross;nav="CROSSING";color=sun;
  }
  guideOn=true;guideX=x;guideZ=z;
  float delta=angle((float)atan2(x-g.x,z-g.z)-g.yaw)*57.29578f;
  float pos=C+clamp(delta*2.77f,-139,139);diamond(pos,41,4.5f,color);
  if(abs(delta)>51){c.save();c.rotate(delta<0?180:0,pos,41);arrow(pos+12,41,4,color);c.restore();}
  String dist=nav+"    "+round(len(x-g.x,z-g.z))+" m";
  label(dist,C,61,13,white,true,213,false);
 }
 void targets(){
  boolean warn=false;float tx=0,ty=0;Unit lock=null;float best=96;
  for(Unit u:g.units){
   if(len(u.x-g.x,u.z-g.z)>160||!project(u.x,u.y+1.78f*u.s,u.z))continue;
   float e=len(px-C,py-270);
   if(e<best&&project(u.x,u.y+3.35f*u.s,u.z)){
    best=e;lock=u;tx=px;ty=py;
   }
  }
  if(lock!=null){
   Unit u=lock;float d=len(u.x-g.x,u.z-g.z);
   if(d>0&&!g.wall(g.x,g.y,g.z,(u.x-g.x)/d,(u.y+1.83f*u.s-g.y)/d,(u.z-g.z)/d,d)){
    ty=min(ty,222);if(ty>92&&d<11)ty=max(92,ty-11);plate(tx-43,ty-21,86,25,fade);center(names[u.type],tx,ty-6,11,white);
    box(tx-35,ty,70,2.4f,0xff132b39);box(tx-35,ty,70*u.hp/u.max,2.4f,red);if(u.armor>0)box(tx-35,ty-3,70*u.armor/(u.type==3?740:177),1.66f,ice);
   }
  }
  if(!g.rail)for(Fleet.Craft u:f.ships){
   float dist=len(g.x-u.x,g.z-u.z);
   if(u.owned||dist>240)continue;
   if(u.down){
    if(project(u.gx,u.origin+2.66f,u.gz)){diamond(px,py,9,sun);diamond(px,py,5,ink);center(Fleet.guns[u.id+1],px,py-15,13,sun);}
    continue;
   }
   if(u.fall>0)continue;
   if(u.attack<1.7f&&len(g.x-u.dx,g.z-u.dz)<7)warn=true;
   if(project(u.x,u.y+6.9f,u.z)&&abs(px-C)<C*.71f&&!(px>W-286&&py<185)){
    py=max(g.tip>0?154:110,min(py,400));float t=py-35;
    if(abs(px-C)<88&&t<285&&t>202)t=192;
    plate(px-74,t,148,29,fade);center(Fleet.names[u.id].toUpperCase(Locale.US)+"   /   "+(u.shield>0?"SHIELD":(int)ceil(100*u.hp/u.max)+"%"),px,t+16,12,u.shield>0?ice:white);
    box(px-61,t+21,122,3,gray);box(px-61,t+21,122*max(0,u.hp/u.max),3,u.shield>0?ice:sun);
   }
  }
  if(warn){plate(C-105,123,210,31,0xde8e2418);center("STRIKE LOCK   /   DASH",C,144,14,white);}
 }
 void reticle(){
  if(g.aim>.65f){
   ring(C,270,191+W*.5f,W,0xbc000e17);ring(C,270,189,3,0xff071321);ring(C,270,183,1,ice);
   for(int i=0;i<4;i++){line(C+41,270,C+181,270,1.2f,0x96000818);for(int j=1;j<=6;j++)box(C+18*j,266,1,9,0xa0071b24);c.rotate(90,C,270);}
  }
  float r=7+g.kick*10+(g.scope?0:3);
  dot(C,270,2.7f,ink);dot(C,270,1.7f,white);
  for(int i=0;i<4;i++){box(C+r-1,268.3f,10,3.4f,0xad0c1520);box(C+r,269.2f,8,1.6f,white);c.rotate(90,C,270);}
  if(g.hit>0){
   c.save();c.rotate(45,C,270);
   for(int i=0;i<4;i++){box(C+9,268.9f,11,2.2f,g.spark==2?red:g.spark==1?sun:ice);c.rotate(90,C,270);}c.restore();
  }
  if(g.hurt>0){
   int a=(int)(g.hurt*97)<<24;box(0,-pad,W,H+pad*2,a|0xb91d09);
   c.save();c.rotate(angle(g.enemyAngle-g.yaw)*57.29578f,C,270);
   arc(C,270,81,-113,46,4,red);chevron(C,183,6,red);c.restore();
  }
  if(g.coreNotice>0)center("CORE STUN",C,311,13,sun);
  else if(g.reload>0){arc(C,270,27,-90,360*(1-g.reload/(f.weapon==4?2.16f:1.55f)),2.4f,ice);center("RECHARGING",C,317,12,white);}
  else if(g.hold>0&&g.stage==5){arc(C,270,31,-90,72*g.hold,3,sun);center("ARMING   "+(int)ceil(5-g.hold)+" s",C,321,14,sun);}
 }
 void halo(float x,float y,float r,boolean on,int col){
  dot(x,y,r+2.5f,0x30071d27);dot(x,y,r+1.2f,on?0x9d215963:0x74061725);ring(x,y,r,1.1f,on?col:0x9fcde5ed);
  ring(x,y,r-6,1,0x2967bdcf);arc(x,y,r-1,211,68,1,0x99eaf8ff);
  arc(x,y,r-3,-60,63,1.8f,col);arc(x,y,r-3,120,63,1.8f,col);
 }
 void trigger(){
  float x=W-113,y=382;
  int col=0xff000000|Fleet.color[f.weapon];
  boolean active=trigger>=0;
  halo(x,y,52,active,col);ring(x,y,44,1,0x70e4ffff);
  if(active)dot(x,y,42,0x4957c2df);
  for(int j=0;j<4;j++)arc(x,y,48,j*90+9,72f*clamp(4f*g.ammo/g.capacity()-j,0,1),2.4f,col);
  float q=active?3*sinf(g.time*45):1.1f*sinf(g.time*3.3f);
  dot(x,y,17+q,(0x23ffffff&col));dot(x,y,10+q,(0x76ffffff&col));dot(x,y,6,col);dot(x,y,3.4f,white);
  c.save();c.rotate((g.time*(active?260:20))%360,x,y);
  for(int i=0;i<3;i++){
   arc(x,y,20+q,15,88,2.3f,white);poly(white,x+14,y+15,x+26,y+17,x+23,y+4);c.rotate(120,x,y);
  }
  c.restore();
 }
 final Path clip=new Path();
 void radar(){
  float x=W-156,y=86,r=60,s=g.rail?1.09f:.364f;
  dot(x,y,r+5,0xca01111d);
  c.save();clip.reset();clip.addCircle(x,y,r,Path.Direction.CW);c.clipPath(clip);c.rotate(-57.29578f*g.yaw,x,y);
  if(!g.rail){
   art(atlas,x-(g.x+1000)*s,y-(1810-g.z)*s,2000*s,1810*s,-1);
   box(x-r-40,y-r-40,r*3.4f,r*3.4f,0x3a071625);
   for(int k=0;k<14;k++){
    float u=x+(Run.X[k]-g.x)*s,v=y-(Run.Z[k]-g.z)*s;
    if(len(u-x,v-y)<r){ring(u,v,4,1.5f,k>=8?0xffdfa5ff:ice);dot(u,v,1.5f,white);}
   }
  }else{
   float u=x-g.x*s;box(u-11,y-180,22,360,0xff476176);
   for(int i=0;i<8;i++)box(u-10,y+(g.z-20*i)*s,20,1.6f,ice);
  }
  ring(x,y,31,1,0x5ab7e0f4);
  if(guideOn){
   float a=(guideX-g.x)*s,b=(g.z-guideZ)*s,k=min(1,52/max(.1f,len(a,b)));
   route(x,y,x+a*k,y+b*k);
   diamond(x+a*k,y+b*k,7,ink);diamond(x+a*k,y+b*k,5,sun);diamond(x+a*k,y+b*k,2,ink);
  }
  for(int j=0;j<g.units.size();j++){
   Unit u=g.units.get(j);float a=(u.x-g.x)*s,b=(g.z-u.z)*s;
   if(len(a,b)<r)hostile(x+a,y+b,u.type,u.type==3?6:4);
  }
  if(!g.rail)for(Fleet.Craft u:f.ships)if(!u.down){
   float a=x+(u.x-g.x)*s,b=y+(g.z-u.z)*s;
   if(len(a-x,b-y)<r){chevron(a,b,8,ink);chevron(a,b,6,red);dot(a,b+5,1.8f,sun);}
  }
  c.restore();
  arrowhead(x,y,0,10);
  // A second bearing outside the player's arrow keeps point-blank contacts visible.
  for(int j=0;j<g.units.size();j++){
   Unit u=g.units.get(j);float a=u.x-g.x,b=u.z-g.z,d=len(a,b)*s;
   if(d>=14)continue;
   float heading=angle((float)atan2(a,b)-g.yaw)*57.29578f-90;
   arc(x,y,15.5f,heading-12,24,4.8f,ink);
   arc(x,y,15.5f,heading-12,24,2.8f,u.type==3?sun:red);
  }
  ring(x,y,r,1.45f,0xffc4dce4);arc(x,y,r+2,-128,76,2,ice);
  float n=x-sinf(g.yaw)*r,m=y-cosf(g.yaw)*r;dot(n,m,8,ink);center("N",n,m+4,11,white);
  if(guideOn){
   float angle=angle((float)atan2(guideX-g.x,guideZ-g.z)-g.yaw);
   float d=len(guideX-g.x,guideZ-g.z);
   if(abs(angle)>.78f&&d>6){
    float q=C+clamp(angle/.78f,-1,1)*min(305,C*.59f);
    c.save();c.rotate(angle>0?90:-90,q,242);chevron(q,242,11,sun);c.restore();
    center(round(d)+" m",q,267,13,white);
   }else if(d>16&&abs(angle)>.09f){
    float q=C+clamp((float)tan(angle)*(270+pad)*(1.59f+g.aim*1.74f),-C*.6f,C*.6f);
    diamond(q,181,9,ink);diamond(q,181,7,sun);diamond(q,181,4,ink);
   }
  }
 }
 void icons(){
  radar();
  float x=W-58,y=44;
  x=W-61;halo(x,y,23,false,white);box(x-7,y-8,5,16,white);box(x+2,y-8,5,16,white);
  x=73;y=176;halo(x,y,31,f.pass>0,ice);
  if(f.cool>0&&f.pass<=0){arc(x,y,31,-90,360*(1-f.cool/42),2.8f,ice);center(""+(int)ceil(f.cool),x,y+6,17,white);}
  else poly(f.pass>0?sun:ice,x,y-18,x+3,y-13,x+4,y-3,x+17,y+6,x+17,y+10,x+4,y+6,x+3,y+12,x+8,y+16,x+8,y+18,x,y+16,x-8,y+18,x-8,y+16,x-3,y+12,x-4,y+6,x-17,y+10,x-17,y+6,x-4,y-3,x-3,y-13);
  center(f.pass>0?"KITE   "+(int)ceil(f.pass)+" s":"AIR SUPPORT",x,y+46,11,white);
  y=274;halo(x,y,27,false,white);box(x-10,y-3,20,6,white);box(x-3,y-10,6,20,white);
  dot(x+20,y+17,10,ink);center(""+g.med,x+20,y+21,12,ice);
  x=W-71;y=263;halo(x,y,31,g.scope,ice);ring(x,y,11,2,white);dot(x,y,2,ice);
  for(int i=0;i<4;i++){box(x+9,y-1,8,2,white);c.rotate(90,x,y);}
  x=W-213;y=316;halo(x,y,29,g.reload>0,white);arc(x,y,11,-33,286,2.8f,white);
  poly(white,x-4,y-17,x+5,y-10,x-4,y-5);if(g.reload>0)arc(x,y,29,-90,360*(1-g.reload/(f.weapon==4?2.16f:1.55f)),2,ice);
  x=W-220;y=416;halo(x,y,31,g.boost>0,ice);
  if(g.dash>0){arc(x,y,31,-90,360*(1-g.dash/4),2.5f,ice);center(""+(int)ceil(g.dash),x,y+6,17,white);}
  else for(int i=-1;i<1;i++){float q=x+i*12;poly(white,q-2,y-11,q+4,y-11,q+13,y,q+4,y+11,q-2,y+11,q+6,y);}
  trigger();
  x=stick<0?137:ax;y=stick<0?388:ay;
  dot(x,y,55,0x48031722);ring(x,y,54,1,0x7de0f8ff);
  for(int i=0;i<4;i++){arc(x,y,49,10,70,1.6f,0x98cef1f9);chevron(x,y-45,4,0xc2d8ffff);c.rotate(90,x,y);}
  float u=x+g.strafe*39,v=y-g.move*39;dot(u,v,22,0x4ce7f5f9);ring(u,v,22,1.6f,white);dot(u,v,4,ice);
 }
 void vitals(){
  int col=g.health<32?red:ice;
  plate(32,470,228,48,fade);box(46,490,14,4,col);box(51,485,4,14,col);text(""+(int)ceil(g.health),70,501,21,white);
  for(int j=0;j<10;j++){float x=119+j*12;box(x,488,10,9,gray);box(x,488,10*clamp(g.health*.1f-j,0,1),9,col);}
  float x=W-251;col=0xff000000|Fleet.color[f.weapon];
  plate(x,465,219,53,fade);box(x,476,3,42,col);
  box(x+11,468,195,2,gray);box(x+11,468,195f*g.ammo/g.capacity(),2,col);
  text(Fleet.guns[f.weapon],x+17,489,22,col);text("SWITCH",x+17,505,10,steel);
  arrow(x+72,501,4,white);arrow(x+78,501,4,white);
  text((g.ammo<10?"0":"")+g.ammo,x+109,503,31,white);text("/  "+g.capacity(),x+152,502,14,steel);
 }
 void play(){
  bg(edges);bg(top);
  int left=g.left();
  String title=g.rail?"Summit Express":g.freeRoam?"Karo valley":order[g.stage];
  String sub=g.rail?"WAVE   0"+g.trainWave+" / 03     •     "+(int)(115+14*sinf(.314f*g.railClock))+" km/h":g.freeRoam?"FREE ROAM     /     "+g.kills+" DOWN":left+" HOSTILES   /   "+(f.objective()!=null?f.objective().down?"SALVAGE":"SHIP ACTIVE":g.stage==5?"ARM CHARGES":"BEACON");
  if(g.freeRoam&&g.watch.site>=0){
   Watch o=g.watch;title=Watch.titles[o.site];
   sub=o.wave==0?"REACH   /   "+place[o.site]:o.defend()?"HOLD WITHIN 12 m   /   "+(int)o.control+" OF "+o.duration()+" s":"WAVE   "+o.wave+" / "+o.total()+"     /    "+left+" HOSTILES";
  }
  plate(30,23,240,62,fade);box(30,36,3,49,sun);diamond(52,46,8,sun);diamond(52,46,4,ink);
  fit(title.toUpperCase(Locale.US),70,51,21,white,190);fit(sub,49,72,11,steel,210);
  bearings();targets();reticle();vitals();icons();
  if(g.tip>0){
   float w=min(475,W-410);plate(C-w*.5f,90,w,28,fade);label(g.text,C,109,14,white,true,w-22,false);
  }
 }
 protected void onDraw(Canvas canvas){
  synchronized(g){
   if(unit<=0)return;
   c=canvas;c.save();c.scale(unit,unit);c.translate(0,pad);
   if(lastMode!=g.mode){lastMode=g.mode;entered=g.time;}
   transition=clamp((g.time-entered)*3.4f,0,1);
   if(g.mode==FILM){
    app.showClip();
    if(!app.videoReady()){
     box(0,-pad,W,H+pad*2,0xff030a12);logo(C-14,263);
     arc(C,270,31,g.time*170,104,1.6f,ice);
    }
    plate(W-119,22,93,33,0x78031824);text("SKIP",W-101,44,13,white);arrow(W-49,38,5,ice);
   }else if(!app.ready){keyArt();band("FROSTLINE     /     LOADING",W*.067f);}
   else if(g.mode==PLAY)play();
   else{
    stick=look=trigger=-1;
    if(g.mode==MAP)map();else if(g.mode==HOME)home();else if(g.mode==SET)settings();
    else if(g.mode==ARMORY)armory();
    else if(g.mode==LORE||g.mode==DECIDE||g.mode==WON&&!g.standalone)narrative();
    else status();
    if(transition<1&&g.mode!=MAP&&g.mode!=PAUSE)box(0,-pad,W,H+2*pad,((int)(141*(1-transition)*(1-transition))<<24)|0x040e15);
   }
   c.restore();
  }
 }
 void aim(float dx,float dy){
  float k=.00285f*g.sensitivity/(g.scope?2.35f:1);
  g.yaw=angle(g.yaw+k*dx);g.pitch=clamp(g.pitch-k*dy,-1.21f,1.21f);
 }
 void press(int id,float x,float y){
  if(g.mode==FILM){if(x>W-160&&y<96)app.skipClip();return;}
  if(g.mode!=PLAY){
   int prev=g.mode;
   if(prev==MAP)mapTouch(id,x,y);else if(prev==HOME)homeTouch(x,y);else if(prev==SET)settingsTouch(x,y);
   else if(prev==ARMORY)armTouch(id,x,y);
   else if(prev==LORE||prev==DECIDE||prev==WON&&!g.standalone)storyTouch(x,y);
   else statusTouch(x,y);
   if(g.mode!=prev||prev==SET)g.noise(21);return;
  }
  if(y<85&&x>W-91){go(PAUSE);return;}
  if(len(x-W+156,y-86)<81||y<92&&x<274){go(MAP);return;}
  if(len(x-73,y-176)<43){f.call();return;}
  if(len(x-73,y-274)<39){g.heal();return;}
  if(len(x-W+71,y-263)<43){if(g.reload<=0)g.scope=!g.scope;return;}
  if(len(x-W+220,y-416)<42){g.roll();return;}
  if(len(x-W+213,y-316)<41){g.load();return;}
  if(y>456&&x>W-264){f.cycle();return;}
  if(len(x-W+113,y-382)<69&&trigger<0){trigger=id;fireX=x;fireY=y;g.shoot=true;g.fire();return;}
  if(x<W*.42f&&stick<0){stick=id;ax=x;ay=y;if(len(x-137,y-388)<76){ax=137;ay=388;}drag(id,x,y);return;}
  if(look<0){look=id;lookX=x;lookY=y;}
 }
 void drag(int id,float x,float y){
  if(g.mode==MAP){if(id==pan&&zoom>1){cx-=(x-panX)/factor();cz+=(y-panY)/factor();panX=x;panY=y;mapClamp();}return;}
  if(g.mode==ARMORY){if(id==orbit){g.inspect+=(x-orbitX)*.012f;orbitX=x;}return;}
  if(id==stick){float d=max(51,len(x-ax,y-ay));g.strafe=(x-ax)/d;g.move=(ay-y)/d;}
  if(id==look){aim(x-lookX,y-lookY);lookX=x;lookY=y;}
  if(id==trigger){aim(x-fireX,y-fireY);fireX=x;fireY=y;}
 }
 public boolean onTouchEvent(MotionEvent e){
  synchronized(g){
   if((!app.ready&&g.mode!=FILM)||unit<=0)return true;
   int a=e.getActionMasked(),i=e.getActionIndex(),id=e.getPointerId(i);
   if(a==0||a==5)press(id,e.getX(i)/unit,e.getY(i)/unit-pad);
   else if(a==2&&(g.mode==PLAY||g.mode==ARMORY||g.mode==MAP))for(int j=0;j<e.getPointerCount();j++)drag(e.getPointerId(j),e.getX(j)/unit,e.getY(j)/unit-pad);
   else if(a==1||a==6||a==3){
    if(stick==id||a==3){stick=-1;g.move=g.strafe=0;}if(look==id||a==3)look=-1;if(trigger==id||a==3){trigger=-1;g.shoot=false;}
    if(pan==id||a==3)pan=-1;
    if(orbit==id||a==3)orbit=-1;
   }
  }
  return true;
 }
}
