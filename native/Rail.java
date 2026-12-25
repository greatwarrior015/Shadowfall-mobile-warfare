package lab.aistudio.frostline;
import static lab.aistudio.frostline.Mesh.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
import static java.lang.Math.*;
class Rail {
 int deck,count;
 int[] arch=new int[10],pieces=new int[10];
 void bake(Mesh m,World.GPU gpu,Run g){
  for(int i=0;i<8;i++){
   float b=i*20;
   m.box(0,-2.3f,b+10,6.72f,4.51f,19.62f,iron);
   for(int j=0;j<4;j++){
    int before=m.n;
    m.quad(-3.27f,.008f,b+j*5,6.54f,0,0,0,0,4.995f,0xb3c6df,1);
    for(int k=before;k<m.n;k+=8){m.data[k+6]=100+(m.data[k]+3.27f)/6.54f*.997f;m.data[k+7]=(m.data[k+2]-b-j*5)*.1997f;}
   }
   m.box(0,-.245f,b,4,.45f,.57f,edge);
   for(int side=-1;side<=1;side+=2){
    float x=side*3.28f;
    m.box(x,-.072f,b+10,.21f,.28f,19.72f,edge);
    m.box(side*3.37f,-.81f,b+10,.14f,.27f,19.59f,rust);
    m.box(side*3.37f,-1.24f,b+10,.14f,.09f,19.59f,cyan);
    for(int j=0;j<8;j++){
     m.box(x,.32f,b+.62f+j*2.59f,.062f,.61f,.078f,dark);
     m.box(side*3.37f,-2.23f,b+1.36f+j*2.44f,.2f,1.1f,1.89f,dark);
     m.box(side*3.37f,-3.26f,b+1.36f+j*2.44f,.23f,.083f,1.89f,edge);
    }
    for(int j=1;j<=2;j++)m.box(x,.31f*j,b+10,.064f,.047f,18.82f,iron);
    for(int j=0;j<4;j++){m.box(x,.09f,b+1.66f+j*5,.16f,.063f,.5f,cyan);m.box(side*2.71f,.052f,b+1.7f+j*5,.31f,.086f,.71f,iron);}
   }
  }
  for(Block b:g.cargo){m.building(b);m.box(b.x,1.36f,b.z,1.89f,.081f,2.56f,rust);}
  m.box(0,1.07f,159,5.35f,2.16f,1.56f,dark);m.box(0,1.65f,158.14f,3.83f,.32f,.1f,cyan);
  deck=gpu.upload(m.data,m.n);count=m.n/8;m.n=0;
  for(int i=0;i<10;i++){
   section(m,i);arch[i]=gpu.upload(m.data,m.n);pieces[i]=m.n/8;m.n=0;
  }
 }
 void section(Mesh m,int id){
  m.box(0,-5.17f,30,7.1f,1.26f,60,dark);
  for(int i=-1;i<=1;i+=2){
   float x=i*5.05f;
   m.box(x,-26,0,1.1f,68,1.58f,dark);m.box(x,3.75f,-.82f,.83f,7.5f,.16f,iron);
   m.box(x,3.3f,-.92f,.116f,3.3f,.055f,edge);
   m.box(x,-2.9f,30,.17f,.12f,60,iron);
   for(int j=0;j<8;j++){
    m.box(x,-5+j*1.81f,0,1.41f,.245f,2,iron);
    m.box(x,-4.87f+j*1.81f,0,1.42f,.044f,2,edge);
   }
   for(int j=0;j<28;j++)m.box(x+.788f*i,j*.403f-3.29f,0,.66f,.047f,.17f,edge);
   m.box(x+1.11f*i,2.18f,0,.074f,11.53f,.079f,dark);
   m.bar(x,2.16f,0,i*.63f,7.14f,0,.794f,dark);
   m.bar(x,2.16f,-.415f,i*.63f,7.14f,-.415f,.24f,iron);
   m.box(i*4.4f,7.39f,-.95f,1,1,.48f,iron);
   m.box(i*4.4f,7.39f,-1.225f,.52f,.52f,.105f,0x1fffbd5);
   for(int j=0;j<15;j++){
    float y=8.5f-5*sinf(j*.20944f),v=8.5f-5*sinf((j+1)*.20944f);
    for(int k=0;k<2;k++)m.bar(x,y+.27f*k,j*4,x,v+.27f*k,j*4+4,.111f,dark);
    m.box(x,(y-3)*.5f,j*4,.053f,y+3,.053f,iron);
   }
   if(id==4&&i==1||id==7&&i==-1){
    for(int j=0;j<4;j++){
     float v=5+10*sinf(1.32f*j);int start=m.n;
     m.pipe(i*(57+3*j),-65,10+j*12,26,65+v,4,0x536176,7);
     m.pipe(i*(57+3*j),v-1,10+j*12,4.5f,2,.57f,white,7);
     for(int l=start;l<m.n;l+=8){m.data[l+6]=300+m.data[l+2]*.048f;m.data[l+7]=m.data[l+1]*.048f;}
    }
   }
  }
  for(int i=0;i<2;i++)m.box(0,6.96f+i*1.49f,0,11.5f,.381f,1.55f,iron);
  for(int i=-5;i<6;i++)m.bar(i-.65f,i%2==0?7:8.4f,0,i+.35f,i%2==0?8.4f:7,0,.29f,dark);
  m.box(0,7.48f,0,2.67f,2.66f,2.18f,dark);
  for(int j=0;j<22;j++){
   float a=j*.2856f,d=a+.2856f;
   m.bar(1.21f*sinf(a),7.48f+1.21f*cosf(a),-1.15f,1.21f*sinf(d),7.48f+1.21f*cosf(d),-1.15f,.099f,edge);
  }
  int code=new int[]{63,6,91,79,102,109,125,7,127,111}[id];
  for(int j=0;j<7;j++)if((code&(1<<j))!=0){
   if(j==0||j==3||j==6)m.box(0,8.17f-(j==0?0:j==3?1.4f:.7f),-1.12f,.87f,.132f,.07f,0x1c4ccd1);
   else m.box(j<3?.426f:-.426f,(j==1||j==5)?7.82f:7.12f,-1.12f,.127f,.671f,.08f,0x1c4ccd1);
  }
  for(int i=-1;i<=1;i+=2)for(int j=0;j<12;j++)for(int k=0;k<26;k++){
   float a=i*(26+k*8),z=j*5;
   peak(m,a,z,id,i);peak(m,a+8*i,z,id,i);peak(m,a,z+5,id,i);
   peak(m,a+8*i,z,id,i);peak(m,a+8*i,z+5,id,i);peak(m,a,z+5,id,i);
  }
 }
 void peak(Mesh m,float x,float z,int id,int side){
  float b=60*id+z,a=abs(x),u=b*.010472f;
  float h=-151+.54f*a+min(1,a/175)*(35*sinf(u*2+side*1.91f)+19*cosf(u*4+a*.04f)+9*sinf(a*.13f+u*8)+3*sinf(a*4.3f+u*41));
  m.vertex(x,h,z,h>12?0x9eafbf:0x4c5968,.92f+.19f*sinf(u*9+a*.075f),300+x/23,b/23);
 }
 void render(World.GPU gpu,float trip,float z,float dir){
  gpu.draw(deck,count);
  int first=(int)Math.floor((trip+z-25)/60);
  for(int i=first-7;i<=first+7;i++){
   float offset=25+i*60-trip;
   if((offset+30-z)*dir< -115)continue;
   int a=(i+9+100000)%10;gpu.offset(offset);gpu.draw(arch[a],pieces[a]);
  }
  gpu.offset(0);
 }
}
