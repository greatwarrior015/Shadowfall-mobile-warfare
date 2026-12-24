package lab.aistudio.frostline;
import java.awt.*;
import java.awt.geom.*;
import java.awt.image.BufferedImage;
import java.io.*;
import javax.imageio.ImageIO;
import java.util.Random;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
class Relief {
 static final int w=1600,h=1448;
 static int x(float a){return round(.8f*(a+1000));}
 static int y(float b){return round(.8f*(1810-b));}
 static int mix(int a,int b,double k){
  k=max(0,min(1,k));int c=0;for(int i=0;i<=16;i+=8)c|=((int)(((a>>i)&255)*(1-k)+((b>>i)&255)*k))<<i;return c;
 }
 static double grain(int x,int y){
  int n=x*117315763+y*337289267;n=(n^(n>>>15))*65473473;n=n^(n>>>19);return ((n&65535)/65536.)-.5;
 }
 static double noise(float x,float y,int d){
  x=x/d;y=y/d;int a=(int)x,b=(int)y;double t=x-a,u=y-b;
  return (grain(a,b)*(1-t)+grain(a+1,b)*t)*(1-u)+(grain(a,b+1)*(1-t)+grain(a+1,b+1)*t)*u;
 }
 static final int[][] roads={{0,1},{1,3},{0,2},{2,3},{2,12},{0,8},{2,9},{4,5},{4,11},{5,7},{5,6},{7,13},{4,10},{6,7},{10,6},{13,6},{10,11},{3,9},{1,8}};
 public static void main(String[] args)throws Exception{
  Run g=new Run();BufferedImage map=new BufferedImage(w,h,BufferedImage.TYPE_INT_RGB);
  float[] z=new float[w*h];float[] alt=new float[w*h];
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
   float a=i*1.25f-1000,b=1810-j*1.25f;int id=i+j*w;
   alt[id]=land(a,b);
   double n=noise(i,j,35)*6+noise(i,j,9)*3+noise(i,j,4)*1.45+noise(i,j,2)*.69+grain(i,j)*.28;
   z[id]=(float)(alt[id]+n*clamp(abs(alt[id])*.15f,.2f,1));
  }
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){
   float a=i*1.25f-1000,b=1810-j*1.25f;int id=i+j*w;
   double slope=(z[max(0,id-1)]-z[min(z.length-1,id+1)])*.36+(z[max(0,id-w)]-z[min(z.length-1,id+w)])*.39;
   double relief=alt[id]+slope*4,grain=grain(i,j),hue=noise(i,j,19);
   int rgb=mix(0x112b37,0x466172,(relief+14)*.035);
   rgb=mix(rgb,0xb1cbd2,(relief-12)*.027);
   rgb=mix(rgb,slope>0?0xd6e8f2:0x03111e,abs(slope)*.39);
   rgb=mix(rgb,0x03202a,.13+grain*.13+hue*.17);
   double contour=abs(alt[id]/8.-rint(alt[id]/8.));
   if(abs(alt[id])>.45&&contour<.048)rgb=mix(rgb,0x9bc5d2,.31);
   if(gap(a,b)){
    rgb=mix(0x071925,0x10728b,.17+.076*grain+.17*hue);
    float edge=b<200?191-b:min(b-749,861-b);
    rgb=mix(rgb,0x459bab,.59*exp(-edge*.095));
   }
   map.setRGB(i,j,rgb);
  }
  Graphics2D v=map.createGraphics();v.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
  v.setColor(new Color(8,28,29,132));
  for(Block tr:g.trees){int a=x(tr.x),b=y(tr.z);v.fillOval(a-2,b-2,4,4);v.drawLine(a,b,a-3,b+3);}
  for(int k=0;k<2;k++){
   v.setStroke(new BasicStroke(k==0?5:2,BasicStroke.CAP_ROUND,BasicStroke.JOIN_ROUND));
   v.setColor(k==0?new Color(0x0c1e2b):new Color(0xc3b699));
   for(int[] pair:roads){int m=pair[0],n=pair[1];v.drawLine(x(X[m]),y(Z[m]),x(X[n]),y(Z[n]));}
   for(int t=-1;t<=1;t++){
    int a=x(t*360);v.drawLine(x(0),y(680),a,y(739));v.drawLine(a,y(739),a,y(870));
    v.drawLine(a,y(870),x(t==1?320:-340),y(990));}
  }
  for(int j=-1;j<2;j++){int a=x(j*360);v.setColor(new Color(0x081b24));v.fillRect(a-6,y(866),13,99);v.setColor(new Color(0xd1ac72));v.drawRect(a-6,y(866),13,99);}
  for(int i=0;i<14;i++){v.setColor(new Color(10,24,31,119));v.fillOval(x(X[i])-34,y(Z[i])-34,68,68);}
  for(Block b:g.blocks){
   int a=x(b.x-b.w/2),k=y(b.z+b.d/2),u=max(2,round(b.w*.8f)),v1=max(2,round(b.d*.8f));
   v.setColor(new Color(4,10,18,183));v.fillRect(a-2,k+2,u+3,v1+3);
   v.setColor(new Color(b.color==0x484d58?0x527080:0xb9b9b3));v.fillRect(a,k,u,v1);
  }
  v.setStroke(new BasicStroke(1));v.setColor(new Color(131,204,226,58));for(int i=0;i<1600;i+=160){v.drawLine(i,0,i,h);v.drawLine(0,i,w,i);}
  v.dispose();ImageIO.write(map,"png",new File("native/assets/map.png"));
 }
}
