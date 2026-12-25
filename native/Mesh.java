package lab.aistudio.frostline;
import java.util.*;
import static java.lang.Math.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
class Mesh {
 float[] data=new float[8192];int n;float tx,ty,tz,cs=1,sn,scale=1,tint=1;
 static final int iron=0x333e4b,edge=0x68798a,dark=0x141b26,white=0xbcc3c3,rust=0xc66832,cyan=0x156faff,red=0x1ff3010,gold=0x1ffbe58;
 void pose(float x,float y,float z,float a,float s){tx=x;ty=y;tz=z;cs=cosf(a);sn=sinf(a);scale=s;}
 void vertex(float x,float y,float z,int c,float l,float u,float v){
  if(n+8>data.length)data=Arrays.copyOf(data,data.length*2);
  data[n++]=tx+(x*cs+z*sn)*scale;data[n++]=ty+y*scale;data[n++]=tz+(z*cs-x*sn)*scale;
  l=c>=0x1000000?1.6f:l*tint;
  data[n++]=((c>>16)&255)*l/255;data[n++]=((c>>8)&255)*l/255;data[n++]=(c&255)*l/255;data[n++]=u;data[n++]=v;
 }
 void quad(float x,float y,float z,float u,float v,float w,float a,float b,float d,int c,float l){
  float s=len(len(u,v),w)*.24f,t=len(len(a,b),d)*.24f;
  vertex(x,y,z,c,l,0,0);vertex(x+u,y+v,z+w,c,l,s,0);vertex(x+a,y+b,z+d,c,l,0,t);
  vertex(x+u,y+v,z+w,c,l,s,0);vertex(x+a+u,y+b+v,z+d+w,c,l,s,t);vertex(x+a,y+b,z+d,c,l,0,t);
 }
 void box(float a,float h,float b,float w,float y,float d,int c){
  float x=a-w/2,z=b-d/2,k=h-y/2;
  quad(x,k,z,w,0,0,0,0,d,c,.43f);quad(x,k+y,z,w,0,0,0,0,d,c,1.18f);
  quad(x,k,z,w,0,0,0,y,0,c,.76f);quad(x,k,z+d,w,0,0,0,y,0,c,.65f);
  quad(x,k,z,0,y,0,0,0,d,c,1);quad(x+w,k,z,0,y,0,0,0,d,c,.55f);
 }
 void pipe(float x,float y,float z,float r,float h,float top,int c,int count){
  for(int i=0;i<count;i++){
   float a=6.283185f*i/count,b=6.283185f*(i+1)/count,j=cosf(a),k=sinf(a),u=cosf(b),v=sinf(b),l=.72f-.27f*j-.09f*k;
   vertex(x+j*r,y,z+k*r,c,l,0,0);vertex(x+u*r,y,z+v*r,c,l,1,0);vertex(x+j*top,y+h,z+k*top,c,l+.08f,0,1);
   if(top>0){
    vertex(x+u*r,y,z+v*r,c,l,1,0);vertex(x+j*top,y+h,z+k*top,c,l+.08f,0,1);vertex(x+u*top,y+h,z+v*top,c,l+.08f,1,1);
    vertex(x+u*top,y+h,z+v*top,c,1.14f,1,0);vertex(x+j*top,y+h,z+k*top,c,1.14f,0,1);vertex(x,y+h,z,c,1.14f,0,0);
   }
  }
 }
 void bar(float a,float b,float c,float d,float e,float f,float r,int col){
  float x=d-a,y=e-b,z=f-c,sz=len(x,y),i=sz>.001f?-y*r/sz:r,j=sz>.001f?x*r/sz:0;
  quad(a-i/2,b-j/2,c-r/2,x,y,z,i,j,0,col,.86f);quad(a-i/2,b-j/2,c+r/2,x,y,z,i,j,0,col,.65f);
  quad(a-i/2,b-j/2,c-r/2,x,y,z,0,0,r,col,.49f);quad(a+i/2,b+j/2,c-r/2,x,y,z,0,0,r,col,1.13f);
 }
 void shadow(float x,float y,float z,float w,float d){quad(x-w/2,y+.026f,z-d/2,w,0,0,0,0,d,0x242937,.92f);}
 void robot(Unit u){
  float s=u.s;pose(u.x,u.y,u.z,u.yaw,s);
  float stride=sinf(u.step),h=.054f*abs(stride);
  int plate=u.type==0?0x8394a4:u.type==1?0xab733f:u.type==2?0x405755:0xa02e1e;
  tint=u.flash>0?1.85f:1;
  pipe(.24f,.065f,.18f,1.03f,.009f,1.03f,0x272b31,10);
  pipe(0,1.02f+h,0,.37f,.53f,.34f,dark,8);
  for(int i=-1;i<=1;i+=2){
   float a=i*.36f,b=a*1.39f,j=.28f*stride*i,k=max(0,j*.55f);
   box(b,.15f+k,j,.44f,.27f,.68f,dark);
   box(b,.23f+k,j+.14f,.46f,.16f,.49f,edge);
   bar(b,.28f+k,j,a,.78f+h,.18f+j*.65f,.31f,plate);
   bar(a,.78f+h,.18f+j*.65f,a,1.31f+h,-.08f,.33f,iron);
   box(a,.78f+h,.23f+j*.65f,.4f,.35f,.29f,plate);
   box(a,.8f+h,.39f+j*.65f,.23f,.086f,.035f,dark);
   bar(b+.19f*i,.26f+k,j,a+.19f*i,.71f+h,.17f+j*.65f,.097f,dark);
   bar(b+.19f*i,.36f+k,j,a+.19f*i,.62f+h,.17f+j*.65f,.074f,white);
   box(b,.17f+k,j+.35f,.39f,.067f,.033f,edge);
   box(a,.81f+h,.416f+j*.65f,.106f,.05f,.038f,gold);
   box(a,1.31f+h,0,.43f,.29f,.6f,plate);
  }
  pose(u.x,u.y+h*s,u.z,u.yaw,s);
  pipe(0,1.4f,0,.42f,.58f,.81f,plate,8);pipe(0,1.98f,0,.81f,.33f,.62f,iron,8);
  box(0,1.92f,.64f,.65f,.41f,.16f,dark);box(0,1.94f,.73f,.23f,.11f,.03f,red);
  for(int i=-1;i<=1;i+=2){
   float a=i*.86f;
   box(a,2.04f,0,.48f,.67f,.81f,plate);box(a,2.39f,0,.5f,.1f,.84f,edge);
   box(a,2.2f,.42f,.43f,.09f,.04f,u.type==3?gold:rust);
   bar(i*.67f,2.38f,.4f,i*1.18f,2.17f,.4f,.15f,plate);
   for(int j=0;j<4;j++){
    box(a,1.85f+j*.069f,.42f,.32f,.046f,.043f,dark);
    box(a,1.54f,.91f+.08f*j,.314f,.31f,.038f,edge);
   }
   bar(i*.21f,1.69f,.72f,i*.57f,2.08f,.59f,.145f,edge);
   bar(i*.22f,2.18f,.58f,i*.63f,2.28f,.38f,.164f,plate);
   bar(i*.16f,1.86f,.768f,i*.38f,2.095f,.7f,.045f,red);
   pipe(i*.51f,1.49f,-.56f,.205f,1.06f,.2f,dark,8);
   pipe(i*.51f,2.42f,-.56f,.21f,.097f,.21f,red,8);
   pipe(a,1.55f,-.06f,.2f,.43f,.22f,dark,6);
   box(a,1.53f,.26f,.45f,.46f,.95f,iron);
   box(a,1.54f,.94f,.26f,.26f,u.type==2?1.47f:.65f,dark);
   box(a,1.54f,u.type==2?1.69f:1.28f,.16f,.16f,.06f,u.fire<.55f?gold:red);
   if(u.type==1||u.type==3){box(i*.55f,2.41f,-.34f,.56f,.6f,.82f,plate);for(int j=0;j<3;j++)box(i*.55f,2.25f+j*.14f,.09f,.44f,.08f,.06f,dark);}
   if(u.type==3)pipe(i*.89f,2.41f,0,.19f,.65f,.14f,edge,6);
  }
  pipe(0,2.31f,0,.31f,.22f,.34f,dark,8);pipe(0,2.48f,.11f,.45f,.32f,.35f,plate,8);
  box(0,2.6f,.494f,.64f,.24f,.19f,dark);
  pipe(0,2.803f,.104f,.34f,.106f,.211f,edge,8);
  box(0,2.76f,.47f,.72f,.069f,.316f,plate);
  for(int i=-1;i<=1;i+=2){
   bar(i*.18f,2.29f,.51f,i*.33f,2.58f,.55f,.095f,iron);
   box(i*.34f,2.61f,.31f,.14f,.24f,.32f,plate);
  }
  box(0,2.62f,.6f,.57f,.098f,.04f,red);box(0,2.62f,.63f,.21f,.08f,.04f,gold);
  box(-.32f,2.82f,-.13f,.044f,.63f,.044f,dark);
  tint=1;pose(0,0,0,0,1);
 }
 void terrain(float x,float z,float a,float b,float e,float f,int col){
  float y=ground(x,z),c=ground(a,b),d=ground(e,f),k=clamp(.92f+(c-y)*.041f+(d-y)*.026f,.44f,1.32f);
  if(abs(c-y)+abs(d-y)>6)col=0x657180;
  float t=col==0x657180?300:200;if(t==200)col=0xc3cbd1;
  vertex(x,y,z,col,k,t+x*.064f,z*.064f);vertex(a,c,b,col,k,t+a*.064f,b*.064f);vertex(e,d,f,col,k,t+e*.064f,f*.064f);
 }
 void bridge(float x,float from,float to){
  for(float z=from;z<to;z+=10){
   box(x,-.54f,z+5,11.8f,1.08f,10,iron);
   for(int j=0;j<5;j++){
    quad(x-4.6f,.012f,z+j*2,9.2f,0,0,0,0,1.96f,0x515c6a,.97f);
    for(int i=-1;i<=1;i+=2){
     box(x+5.52f*i,.55f,z+j*2,.09f,1.23f,.11f,edge);
     box(x+i*4.6f,.044f,z+j*2,.47f,.06f,.84f,dark);
     box(x+i*4.6f,.09f,z+j*2,.2f,.022f,.56f,cyan);
     box(x+3.85f*i,.038f,z+j*2+1,.12f,.02f,1.86f,0xd4a05c);
     quad(x+2.67f*i-.38f,.04f,z+j*2+.32f,.76f,0,0,0,0,1.36f,dark,1);
     for(int a=0;a<5;a++)quad(x+2.67f*i-.35f,.05f,z+j*2+.41f+a*.24f,.7f,0,0,0,0,.07f,edge,.86f);
    }
   }
   for(int i=-1;i<=1;i+=2){
    for(float y:new float[]{.48f,1.12f})box(x+5.52f*i,y,z+5,.083f,.082f,10,dark);
    box(x+5.83f*i,-.92f,z+5,.5f,.94f,10,dark);
   }
   if((int)(z-from)%40!=20)continue;
   for(int i=-1;i<=1;i+=2){
    float a=x+i*6.44f;
    box(a,-24,z,1.36f,68,1.9f,dark);box(a,5,z-.99f,1.08f,9,.22f,iron);
    for(int j=0;j<6;j++)box(a,j*2,z,1.66f,.27f,2.41f,edge);
    bar(a,3.2f,z,x+i*.74f,9.45f,z,.96f,dark);bar(a,3.2f,z-.51f,x+i*.74f,9.45f,z-.51f,.42f,iron);
    box(a,4,z-1.13f,.14f,2.9f,.07f,rust);
    for(int j=0;j<18;j++)box(a+i*.96f,.5f+j*.54f,z,.67f,.055f,.09f,edge);
    box(a+i*1.28f,5,z,.083f,10,.1f,dark);
    box(x+i*5.44f,9.47f,z-.96f,.81f,.81f,.34f,iron);box(x+i*5.44f,9.47f,z-1.19f,.49f,.49f,.13f,gold);
    if(z+40<=to)for(int j=0;j<10;j++){
     float y=11-4*sinf(j*.31416f),y2=11-4*sinf((j+1)*.31416f);
     for(int m=0;m<2;m++)bar(a,y+m*.36f,z+j*4,a,y2+m*.36f,z+j*4+4,.145f,dark);
     box(a,y*.5f,z+j*4,.046f,y,.046f,iron);
    }
   }
   for(int j=0;j<2;j++)box(x,8.91f+j*1.77f,z,14,.48f,1.6f,iron);
   for(int i=-5;i<6;i++)bar(x+i-1,i%2==0?9:10.6f,z,x+i,i%2==0?10.6f:9,z,.37f,dark);
   box(x,9.64f,z,3.1f,2.55f,2.3f,dark);
   int number=(int)((z-from)/40)+1;
   int code=new int[]{0,6,91,79,102,109}[number];
   for(int side=-1;side<=1;side+=2){
    for(int n=0;n<7;n++)if((code&(1<<n))!=0){
     if(n==0||n==3||n==6)box(x,10.41f-(n==0?0:n==3?1.5f:.75f),z+side*1.18f,.94f,.13f,.08f,white);
     else box(x+(n<=2?-.465f:.465f)*side,(n==1||n==5)?10.05f:9.29f,z+side*1.18f,.13f,.69f,.08f,white);
    }
    for(int k=-1;k<=1;k+=2)box(x+k*1.31f,9.64f,z+side*1.18f,.04f,1.78f,.06f,cyan);
   }
  }
 }
 void building(Block b){
  float x=b.x,z=b.z,y=b.y,h=b.h,w=b.w,d=b.d;
  if(b.color==0)return;
  if(b.color==0x484d58){
   float r=(w+d)*.282f;
   int off=n;pipe(x,y-3,z,r,h+2,r*.74f,0x767e89,7);pipe(x,y+h-1,z,r*.74f,1.17f,r*.48f,0xb7c4d6,7);
   for(int j=off;j<n;j+=8){data[j+6]=300+(data[j]+data[j+2])*.11f;data[j+7]=(data[j+1]+data[j+2]*.4f)*.19f;}return;
  }
  int first=n;
  box(x,y+h*.5f,z,w,h,d,b.color);for(int j=first+96;j<first+288;j+=8){
   data[j+6]=(h>5?600:650)+.5f+((j-first)<192?(data[j]-x)/w:(data[j+2]-z)/d)*.981f;
   data[j+7]=.991f-(data[j+1]-y)/h*.981f;
  }
  box(x,y+h,z,w+.3f,.24f,d+.3f,white);
  for(int i=-1;i<=1;i+=2){
   float a=z+i*d*.5f;
   for(int j=0;j<=w;j++)box(x-w/2+j,y+h*.5f,a,.13f,h,.19f,iron);
   if(h>5){
    box(x,y+5,a,w-.8f,1.1f,.31f,dark);
    for(int j=0;j<7;j++)box(x-4.5f+1.5f*j,y+5,a,1.33f,.7f,.36f,0x517787);
    box(x,y+2,a,4,4,.36f,dark);box(x,y+3.92f,a,4,.12f,.42f,gold);
    for(int j=0;j<4;j++)box(x,y+7.22f+j*.48f,z,5,.46f,4,steel(j));
    for(int j=0;j<4;j++)box(x+w*i*.5f,y+1+j*1.52f,z,.19f,.11f,d+.22f,iron);
    box(x+w*i*.5f,y+3,z,.26f,5,2.74f,dark);
    box(x+w*i*.5f,y+3,z,.31f,4.2f,.5f,rust);
   }
  }
 }
 int steel(int j){return j%2==0?iron:edge;}
 void beacon(int i){
  float x=X[i],z=Z[i];
  pipe(x,0,z,3,.2f,2.76f,iron,12);pipe(x,.2f,z,1.32f,2,.9f,dark,8);
  pipe(x,2.21f,z,.92f,.27f,.92f,i>=8?gold:cyan,8);
  pipe(x,2.5f,z,.16f,6,.07f,edge,6);
  if(i==11){
   float b=z+24;
   for(int j=-6;j<=6;j++){
    float a=x+2.53f*j,y=2.94f+j*.18f;
    box(a,y,b,2.5f,5.12f,5.86f,j%4==0?rust:edge);
    box(a,y+2.6f,b,2.59f,.35f,5.39f,white);box(a,y+.61f,b-2.94f,1.83f,1.42f,.34f,dark);
    box(a,y+.74f,b-3.16f,1.52f,.94f,.05f,j%3==0?gold:iron);
    box(a,y-1.58f,b-2.96f,2.56f,.26f,.19f,rust);
   }
   for(int j=-1;j<=1;j+=2){
    bar(x+8,5,b,x+18,15,b+j*2,1.68f,iron);
    bar(x+16,13,b+j*2,x+18,15,b+j*2,1.81f,rust);
    bar(x-8,2,b,x+4,1,b+23*j,2.13f,edge);
    pipe(x-2,0,b+j*8,2.8f,5,2.1f,dark,12);
    pipe(x-2,4,b+j*8,2.34f,.43f,2.34f,rust,12);
   }
  }else if(i==12){
   for(int k=-1;k<=1;k++){
    float a=x+k*18,b=z+24;
    pipe(a,0,b,7.5f,19,4.12f,edge,15);pipe(a,19,b,4.12f,12,6.12f,white,15);
    pipe(a,29,b,6.12f,1,6.24f,rust,15);pipe(a,31,b,6.24f,.12f,6.24f,dark,15);
    pipe(a,31.12f,b,4.4f,.08f,4.4f,cyan,15);
    for(int j=0;j<12;j++)pipe(a+7*cosf(j*.5236f),0,b+7*sinf(j*.5236f),.51f,13,.44f,iron,7);
   }
   for(int j=0;j<3;j++)box(x,11+j*2,z+16,45,.68f,.78f,j==1?rust:iron);
  }else if(i==13){
   float b=z+25;
   pipe(x,0,b,14,9,13,iron,22);pipe(x,8,b,13.4f,1.1f,13.4f,cyan,22);
   for(int j=0;j<10;j++){
    float a=j*.15708f,d=a+.15708f;
    pipe(x,9+13*sinf(a),b,13*cosf(a),13*(sinf(d)-sinf(a)),max(0,13*cosf(d)),j%3==0?edge:white,22);
   }
   box(x,19,b,2.91f,5,22,iron);
   pipe(x,20,b,1.35f,11,.52f,dark,8);pipe(x,31,b,.66f,.82f,.66f,red,8);
  }
  if(i>=8)return;
  if(i==6){
   // The ring above the signal archive.
   for(int j=0;j<48;j++){
    float a=j*.1308997f,b=(j+1)*.1308997f;
    float c=cosf(a),s=sinf(a),d=cosf(b),t=sinf(b);
    bar(x+c*24,32+s*24,z+18,x+d*24,32+t*24,z+18,3.6f,iron);
    bar(x+c*21,32+s*21,z+17,x+d*21,32+t*21,z+17,1.1f,dark);
    if(j%4!=0)bar(x+c*22,32+s*22,z+16,x+d*22,32+t*22,z+16,.44f,red);
    if(j%3==0){
     bar(x+c*20,32+s*20,z+15,x+c*27,32+s*27,z+17,1.46f,edge);
     bar(x+c*20,32+s*20,z+15,x+c*18,32+s*18,z+11,.55f,gold);
    }
   }
   for(int j=-1;j<=1;j+=2){
    bar(x+j*28,9,z+26,x+j*22,20,z+18,3.6f,dark);
    bar(x+j*28,16,z+26,x+j*24,31,z+18,2.4f,edge);
   }
  }
  if(i==3||i==4){
   for(int j=-1;j<=1;j+=2){
    float a=x+28*j;
    box(a,11.8f,z+26,15,.8f,30,dark);
    box(a,12.32f,z+26,15.2f,.28f,30.14f,white);
    for(int k=-1;k<=1;k++){
     bar(a,8,z+26,a+6,11.47f,z+26+12*k,.54f,edge);
     bar(a,8,z+26,a-6,11.47f,z+26+12*k,.54f,edge);
     box(a,11.26f,z+26+11*k,13,.134f,.15f,gold);
    }
   }
   box(x,13,z+26,57,3,3,iron);
   for(int k=-11;k<=11;k++)box(x+k*2.34f,13.23f,z+24.34f,2.02f,1.46f,.35f,k%4==0?gold:dark);
   box(x,14.6f,z+26,57,.34f,4,white);
  }
  if(i==7){
   for(int k=0;k<32;k++){
    float a=k*.19634954f,b=a+.166f;
    bar(x+14*sinf(a),.1f,z+14*cosf(a),x+14*sinf(b),.1f,z+14*cosf(b),.23f,k%4==0?gold:white);
   }
  }
  if(i==1||i==5){
   for(int k=-1;k<=1;k+=2){
    float a=x+28*k,d=i==1?17:24;
    box(a,22,z+26,3,2,3,iron);
    bar(a,23,z+26,a,30,z+26,1.1f,rust);
    bar(a-k*d,23,z+26,a+k*8,23,z+26,1.25f,rust);
    bar(a,30,z+26,a-k*d,23,z+26,.138f,dark);
    bar(a,30,z+26,a+k*8,23,z+26,.15f,dark);
    box(a+k*8,22,z+26,3,4,2.5f,dark);
    box(a-k*d,17,z+26,.16f,12,.15f,dark);box(a-k*d,11,z+26,.86f,1,.81f,rust);
   }
  }
  for(int j=-1;j<=1;j+=2){
   float a=x+j*28,b=z+26;
   if(i%3==0){
    for(int m=-1;m<=1;m+=2)box(a+m*2,10,b,1,20,1,iron);
    for(int m=0;m<5;m++)bar(a-2,m*4,b,a+2,m*4+4,b,.54f,edge);
    box(a,19,b,7,4,6,iron);box(a,20,b,7.1f,.84f,6.1f,0x55939f);box(a,21,b,8,.4f,7,white);
    pipe(a,21,b,.26f,8,.09f,dark,6);box(a,29,b,.31f,.41f,.3f,red);
   }else if(i%3==1){
    pipe(a,0,b,4.2f,18,3.55f,iron,12);
    for(int m=0;m<5;m++)pipe(a,2+m*3.5f,b,4.35f-.13f*m,.72f,4.32f-.13f*m,m==4?rust:edge,12);
    pipe(a,18,b,3.75f,3,2,edge,12);pipe(a,21,b,2,.4f,2,gold,12);
   }else{
    pipe(a,0,b,1.2f,13,.9f,edge,8);pipe(a,13,b,1.6f,4,11,white,18);
    pipe(a,17,b,11,.28f,11,dark,18);pipe(a,17,b,.41f,4,.23f,white,8);box(a,21,b,.54f,.34f,.54f,red);
   }
  }
 }
 void pine(float x,float z,float h){
  float y=land(x,z)-.44f,offset=sinf(x+z*13)>0?0:.5f;
  for(int k=0;k<3;k++){
   float angle=x+z+k*1.0471975f,w=h*.51f,a=cosf(angle)*w,b=sinf(angle)*w;
   int start=n;
   quad(x-a,y,z-b,2*a,0,2*b,0,h,0,white,1);
   for(int i=start;i<n;i+=8){
    data[i+6]=500+offset+(data[i+6]>.0001f?.498f:.002f);
    data[i+7]=data[i+7]>.0001f?.001f:.999f;
   }
  }
 }
}
