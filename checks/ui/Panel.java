package lab.aistudio.frostline;
import java.util.*;import java.awt.Color;import java.awt.Font;import java.awt.Graphics2D;import java.awt.geom.*;import java.awt.image.BufferedImage;import javax.imageio.ImageIO;import java.io.File;
class View{View(Flight a){}int getHeight(){return 420;}int getWidth(){return 900;}}
class Flight{Typeface font(String s){Typeface t=new Typeface();t.i=s.equals("head.ttf")?3:4;return t;}boolean ready=true;void showClip(){}void skipClip(){g.endClip();}boolean videoReady(){return false;}Run g=new Run();void resize(int w,int h){} void soundtrack(boolean s){} Bitmap image(String s){return new Bitmap("native/assets/"+s);}}
class MotionEvent{int getActionMasked(){return 0;}int getActionIndex(){return 0;}int getPointerId(int i){return 0;}int getPointerCount(){return 1;}float getX(int i){return 0;}float getY(int i){return 0;}}
class Shader{enum TileMode{CLAMP} java.awt.Paint value;}
class LinearGradient extends Shader{LinearGradient(float a,float b,float c,float d,int e,int f,TileMode m){value=new java.awt.GradientPaint(a,b,new Color(e,true),c,d,new Color(f,true));}}
class RadialGradient extends Shader{RadialGradient(float a,float b,float r,int[] f,float[] q,TileMode m){value=new java.awt.RadialGradientPaint(a,b,r,q,new Color[]{new Color(0,true),new Color(0,true),new Color(f[2],true)});}}
class Bitmap{BufferedImage im;Bitmap(String path){try{im=ImageIO.read(new File(path));}catch(Exception e){throw new RuntimeException(e);}}}
class RectF extends Rectangle2D.Float{void set(float x,float y,float a,float b){setRect(x,y,a-x,b-y);}}
class Typeface{static final int BOLD=1,ITALIC=2;int i;static Typeface create(String n,int t){Typeface a=new Typeface();a.i=t;return a;}}
class Path extends java.awt.geom.Path2D.Float{enum Direction{CW} void addCircle(float x,float y,float r,Direction d){append(new Ellipse2D.Float(x-r,y-r,r*2,r*2),false);}void close(){closePath();}}
class Rect {int x,y,a,b;void set(int l,int t,int r,int bot){x=l;y=t;a=r;b=bot;}}
class Paint{
 Paint(int f){} enum Align{CENTER,LEFT} enum Style{FILL,STROKE}
 float weight,size;Color color;Shader shader;Align align;boolean stroke,shadow;
 void setColor(int i){color=new Color(i,true);} void setAlpha(int a){}void setStrokeWidth(float w){weight=w;}void setStyle(Style s){stroke=s==Style.STROKE;}void setTextSize(float s){size=s;}void setTextAlign(Align a){align=a;}boolean lite,heavy;
 int family;static Font primary,italic;static{try{primary=Font.createFont(Font.TRUETYPE_FONT,new File("native/assets/head.ttf"));italic=Font.createFont(Font.TRUETYPE_FONT,new File("native/assets/summit.ttf"));}catch(Exception e){throw new Error(e);}}
 void setTypeface(Typeface t){family=t.i;lite=t.i==0;heavy=t.i==2;}Font font(){return family>=3?(family==3?primary:italic).deriveFont(size):new Font("Liberation Sans",lite?0:heavy?3:1,Math.round(size));}
 float measureText(String s){return (float)font().getStringBounds(s,new java.awt.font.FontRenderContext(null,true,true)).getWidth();}void setShadowLayer(float a,float b,float c,int d){shadow=true;}void clearShadowLayer(){shadow=false;}void setShader(Shader s){shader=s;}
}
class Canvas{
 Graphics2D g;BufferedImage b;Stack<AffineTransform> stack=new Stack<AffineTransform>();
 Canvas(String s){b=new Bitmap(s).im;g=b.createGraphics();g.setRenderingHint(java.awt.RenderingHints.KEY_ANTIALIASING,java.awt.RenderingHints.VALUE_ANTIALIAS_ON);g.setRenderingHint(java.awt.RenderingHints.KEY_INTERPOLATION,java.awt.RenderingHints.VALUE_INTERPOLATION_BICUBIC);}
 Stack<java.awt.Shape> clips=new Stack<java.awt.Shape>();void clipRect(float a,float b,float c,float d){g.clip(new Rectangle2D.Float(a,b,c-a,d-b));}void clipPath(Path p){g.clip(p);}void save(){stack.push(g.getTransform());clips.push(g.getClip());}void restore(){g.setTransform(stack.pop());g.setClip(clips.pop());}void scale(float x,float y){g.scale(x,y);}void rotate(float a,float x,float y){g.rotate(Math.toRadians(a),x,y);}
 void init(Paint p){g.setPaint(p.shader!=null?p.shader.value:p.color);g.setStroke(new java.awt.BasicStroke(p.weight));}
 void drawRect(float x,float y,float a,float b,Paint p){init(p);g.fill(new Rectangle2D.Float(x,y,a-x,b-y));}
 void drawCircle(float x,float y,float r,Paint p){init(p);Ellipse2D.Float s=new Ellipse2D.Float(x-r,y-r,r*2,r*2);if(p.stroke)g.draw(s);else g.fill(s);}
 void drawLine(float x,float y,float a,float b,Paint p){init(p);g.draw(new Line2D.Float(x,y,a,b));}
 void drawText(String s,float x,float y,Paint p){init(p);g.setFont(p.font());if(p.align==Paint.Align.CENTER)x-=g.getFontMetrics().stringWidth(s)*.5f;if(p.shadow){g.setColor(new Color(5,16,25,160));g.drawString(s,x,y+1.5f);init(p);}g.drawString(s,x,y);}
 void drawColor(int a){g.setColor(new Color(a,true));g.fillRect(-500,-500,3200,2400);}
 void drawPath(Path o,Paint p){init(p);g.fill(o);}
 void drawArc(RectF r,float a,float b,boolean v,Paint p){init(p);g.draw(new Arc2D.Float(r,-a,-b,Arc2D.OPEN));}
 void translate(float a,float b){g.translate(a,b);}
 void drawBitmap(Bitmap bm,Rect src,RectF dst,Paint p){if(src==null)g.drawImage(bm.im,(int)dst.x,(int)dst.y,(int)dst.width,(int)dst.height,null);
 else g.drawImage(bm.im,(int)dst.x,(int)dst.y,(int)(dst.x+dst.width),(int)(dst.y+dst.height),src.x,src.y,src.a,src.b,null);}
}
public class Panel{
 public static void main(String[]args)throws Exception{
 for(int[] wh:new int[][]{{900,420},{960,540},{1280,720},{2340,1080},{1440,1080},{2400,1080}}){
 Flight a=new Flight();Run g=a.g;Hud h=new Hud(a);h.onSizeChanged(wh[0],wh[1],0,0);
 h.press(0,160,318);assert g.mode==Run.LORE;h.press(0,160,445);assert g.mode==Run.PLAY;float yawBefore=g.yaw;
 h.press(0,137,388);h.drag(0,137,320);h.press(1,h.W-113,382);h.drag(1,h.W-140,360);
 assert g.yaw<yawBefore&&g.move>.9&&g.shoot&&g.ammo==29&&g.pitch>0;
 h.press(2,73,176);assert g.fleet.pass==6;h.press(2,h.W-220,416);assert g.boost>0;
 h.press(3,h.W-61,43);assert g.mode==Run.PAUSE;
 h.press(0,121,354);assert g.mode==Run.PLAY;
 h.press(0,h.W-124,49);assert g.mode==Run.MAP;h.press(0,h.mx(Run.X[9]),h.mz(Run.Z[9]));assert h.pin==9;h.press(0,h.mapWidth()+65,397);assert g.track==9;
 h.go(Run.HOME);h.press(0,160,375);assert g.mode==Run.PLAY&&g.standalone&&g.rail;
 h.press(0,h.W-124,49);assert g.mode==Run.MAP;h.press(0,h.C,417);assert g.mode==Run.PLAY;
 h.go(Run.PAUSE);h.press(0,h.W*.067f+240,411);assert g.mode==Run.ARMORY;
 h.press(0,160,240);assert g.fleet.selected==2;h.press(0,500,150);h.drag(0,543,230);assert g.inspect>.1f;h.back();assert g.mode==Run.PAUSE;
 h.go(Run.HOME);h.press(0,160,430);assert g.mode==Run.SET;h.press(0,133,180);assert g.level==2;h.back();assert g.mode==Run.HOME;
 h.press(0,h.W*.067f+240,424);assert g.mode==Run.RESET;h.back();assert g.mode==Run.HOME;
 g.fleet.taken=7;h.go(Run.ARMORY);h.press(0,150,317);assert g.fleet.selected==3;h.press(0,h.W*.84f,465);assert g.fleet.weapon==3&&g.mode==Run.HOME;
 h.go(Run.PLAY);h.press(0,h.W-118,494);assert g.fleet.weapon==4;
 g.mode(Run.DECIDE);h.press(0,125,459);assert g.mode==Run.DECIDE;g.perks=56;h.press(0,125,459);assert g.mode==Run.WON;h.press(0,125,450);assert g.freeRoam;
 }
 System.out.println("Menus, controls, map, two-finger input, support, arsenal, decoy and free roam passed at six aspect sizes");
 Flight a=new Flight();Run g=a.g;Hud h=new Hud(a);h.onSizeChanged(1200,560,0,0);
 for(int i=0;i<23;i++){
 g.mode(Run.HOME);g.fleet.taken=0;g.started=false;g.clears=g.ending=g.discovered=g.perks=0;g.fleet.weapon=0;g.time=11;
 if(i<10||i>=16)Scenes.setup(g,i);else Scenes.setup(g,0);
 if(i==6){g.started=false;g.fleet.taken=g.fleet.weapon=0;}
 if(i==7){h.pin=14;g.fleet.taken=g.fleet.weapon=0;}
 if(i==9){g.fleet.selected=1;g.fleet.weapon=0;}
 if(i==10)h.go(Run.SET);
 if(i==11)h.go(Run.DECIDE);
 if(i==12)h.go(Run.PAUSE);
 if(i==13){g.decide(3);}
 if(i==14){g.aim=1;g.scope=true;}
 if(i==15){g.mode(Run.DEAD);}
 h.lastMode=g.mode;h.entered=g.time-1;Canvas canvas=new Canvas("render"+(i<6||i==9||i>=16?i:0)+".png");h.onDraw(canvas);ImageIO.write(canvas.b,"png",new File("frame"+i+".png"));
 }
 }
}
