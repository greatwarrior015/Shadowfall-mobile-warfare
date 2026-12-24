package lab.aistudio.frostline;
import java.awt.*;import java.awt.image.*;import javax.imageio.ImageIO;import java.io.*;import java.util.Random;import static java.lang.Math.*;import static lab.aistudio.frostline.Run.*;
class Atlas{
 static final int n=2048;
 static int ax(float x){return round(x+1024);}
 static int az(float z){return n-round(z+100);}
 static int byteOf(float a){return max(0,min(255,(int)a));}
 static Color fog=new Color(0x081621);
 public static void main(String[] args)throws Exception{
  Run g=new Run(); BufferedImage atlas=new BufferedImage(n,n,BufferedImage.TYPE_INT_RGB);
  BufferedImage tactical=new BufferedImage(1600,1448,BufferedImage.TYPE_INT_RGB);
  Graphics2D graphics=atlas.createGraphics();graphics.setColor(Color.red);graphics.fillRect(0,0,n,n);
  graphics.setColor(Color.yellow);graphics.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
  graphics.setStroke(new BasicStroke(9,BasicStroke.CAP_ROUND,BasicStroke.JOIN_ROUND));
  int[][] roads={{0,1},{1,3},{0,2},{2,3},{2,12},{0,8},{2,9},{4,5},{4,11},{5,7},{5,6},{7,13},{4,10},{6,7},{10,6},{13,6},{10,11},{3,9},{1,8}};
  for(int[] route:roads){
   int a=route[0],b=route[1];graphics.drawLine(ax(X[a]),az(Z[a]),ax(X[b]),az(Z[b]));
  }
  for(int k=0;k<3;k++){
   int x=(k-1)*360;
   graphics.drawLine(ax(X[3]),az(Z[3]),ax(x),az(740));graphics.drawLine(ax(x),az(740),ax(x),az(870));graphics.drawLine(ax(x),az(870),ax(k==2?X[5]:X[4]),az(990));
  }
  for(int j=0;j<X.length;j++){int size=j<8||j>10?45:24;graphics.fillOval(ax(X[j])-size,az(Z[j])-size,2*size,2*size);}
  graphics.setColor(Color.black);
  for(Block q:g.blocks){
   int x=ax(q.x),z=az(q.z),w=round(q.w/2),d=round(q.d/2),h=round(q.h*1.53f);
   graphics.fillPolygon(new int[]{x-w,x+w,x+w,x+w-h,x-w-h,x-w-h},new int[]{z-d,z-d,z+d,z+d+h,z+d+h,z-d+h},6);
  }
  Random rand=new Random(124);
  for(int a=-1100;a<1100;a+=100)for(int b=0;b<1900;b+=100)for(int j=0;j<21;j++){
   float x=a+rand.nextInt(100),z=b+rand.nextInt(100);
   if(abs(x)>14&&near(x,z)>53&&z>210&&abs(z-805)>78){
    float h=5+rand.nextInt(13);
    graphics.fillOval(ax(x)-4,az(z)-3,8,7);
    graphics.fillPolygon(new int[]{ax(x)-2,ax(x)+2,ax(x)-round(h)},new int[]{az(z)-2,az(z)+2,az(z)+round(h)},3);
   }
  }
  graphics.dispose();float[] heights=new float[n*n];float[] shadow=new float[n*n];float[] road=new float[n*n];
  for(int i=0;i<n*n;i++){int x=i%n,z=i/n;heights[i]=land(x-1024,n-z-100);int c=atlas.getRGB(x,z);shadow[i]=c>>16&255;road[i]=c>>8&255;}
  for(int i=n*5;i<n*n-n*5;i++){
   float s=0,r=0;
   for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){s+=shadow[i+j*n+k];r+=road[i+j*n*3+k*3];}
   int x=i%n,z=i/n;
   float slope=(heights[i+n]-heights[i-n]+heights[i+1]-heights[i-1]);
   atlas.setRGB(x,z,(byteOf(118+s*.059f)<<16)|(byteOf(.65f*road[i]+r*.039f)<<8)|byteOf(130+31*slope));
  }
  ImageIO.write(atlas,"png",new File("native/assets/land.png"));
  for(int j=0;j<1448;j++)for(int i=0;i<1600;i++){
   float x=i*1.25f-1000,z=1810-j*1.25f;int u=ax(x),v=az(z),a=atlas.getRGB(u,v);
   float h=heights[u+v*n],sh=(a>>16&255)/255f,curve=abs(h/5-(float)rint(h/5));
   boolean gap=gap(x,z);
   float bright=gap?0:clamp(.64f+(a&255)*.0026f+.0032f*h,.1f,1.4f)*(.56f+.44f*sh);
   if(curve<.072f&&abs(h)>.3f)bright*=.77f;
   float lanes=gap?0:(a>>8&255)*.23f;
   tactical.setRGB(i,j,byteOf(7+bright*21+lanes)<<16|byteOf(15+bright*55+lanes)<<8|byteOf(23+bright*66+lanes));
  }
  graphics=tactical.createGraphics();graphics.setColor(new Color(0x829aa3));for(Block q:g.blocks)graphics.fillRect((int)((q.x+1000-q.w*.5f)*.8),(int)((1810-q.z-q.d*.5f)*.8),max(1,(int)(q.w*.8)),max(1,(int)(q.d*.8)));
  graphics.dispose();ImageIO.write(tactical,"png",new File("native/assets/map.png"));
 }
}
