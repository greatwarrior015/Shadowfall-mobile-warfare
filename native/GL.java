package lab.aistudio.frostline;
import android.opengl.*;
import android.graphics.*;
import javax.microedition.khronos.opengles.GL10;
import javax.microedition.khronos.egl.EGLConfig;
import java.nio.*;
import java.util.*;
import static android.opengl.GLES20.*;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
import static java.lang.Math.*;
final class GL implements GLSurfaceView.Renderer, World.GPU, Shine.Output {
 final Flight app;final Run g;World w=new World();
 int surface,light;
 int[] models=new int[13],sizes=new int[13];
 int shift,atlas,scene,sky,stars,detail,quad,width=1,height=1,dyn;
 long last;
 FloatBuffer buf;
 GL(Flight a){app=a;g=a.g;}
 int program(String v,String f){
  int id=glCreateProgram();int[] ok=new int[1];
  for(int i=0;i<2;i++){int s=glCreateShader(i==0?GL_VERTEX_SHADER:GL_FRAGMENT_SHADER);glShaderSource(s,i==0?v:f);glCompileShader(s);glGetShaderiv(s,GL_COMPILE_STATUS,ok,0);if(ok[0]==0)throw new RuntimeException(glGetShaderInfoLog(s));glAttachShader(id,s);glDeleteShader(s);}
  glBindAttribLocation(id,0,"p");glBindAttribLocation(id,1,"c");glBindAttribLocation(id,2,"uv");glLinkProgram(id);glGetProgramiv(id,GL_LINK_STATUS,ok,0);if(ok[0]==0)throw new RuntimeException(glGetProgramInfoLog(id));return id;
 }
 int tex(boolean sky,String file){
  int[] a=new int[1];glGenTextures(1,a,0);glBindTexture(GL_TEXTURE_2D,a[0]);
  glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_WRAP_S,sky?GL_CLAMP_TO_EDGE:GL_REPEAT);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_WRAP_T,sky?GL_CLAMP_TO_EDGE:GL_REPEAT);
  glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MIN_FILTER,GL_LINEAR_MIPMAP_LINEAR);glTexParameteri(GL_TEXTURE_2D,GL_TEXTURE_MAG_FILTER,GL_LINEAR);
  if(sky){Bitmap b=app.image(file);GLUtils.texImage2D(GL_TEXTURE_2D,0,b,0);b.recycle();}
  else{
   Random r=new Random(22);ByteBuffer b=ByteBuffer.allocateDirect(65536);
   for(int y=0;y<256;y++)for(int x=0;x<256;x++)b.put((byte)clamp((float)(128+34*r.nextGaussian()+21*sinf(x*.07363f+2*cosf(y*.07363f))+13*sinf((y+x)*.17f)),0,255));
   b.flip();glTexImage2D(GL_TEXTURE_2D,0,GL_LUMINANCE,256,256,0,GL_LUMINANCE,GL_UNSIGNED_BYTE,b);
  }
  glGenerateMipmap(GL_TEXTURE_2D);return a[0];
 }
 public void onSurfaceCreated(GL10 gl,EGLConfig config){
  scene=program(World.VS,World.FS);sky=program(World.SKYV,World.SKYF);stars=tex(true,"sky.png");detail=tex(false,null);atlas=tex(true,"material.png");
  shift=glGetUniformLocation(scene,"shift");

  glActiveTexture(GL_TEXTURE1);glBindTexture(GL_TEXTURE_2D,atlas);glActiveTexture(GL_TEXTURE0);
  glUseProgram(scene);glUniform1i(glGetUniformLocation(scene,"atlas"),1);
  String[] files={"plates.png","firs.png","land.png"};
  String[] samplers={"plates","firs","land"};
  for(int i=0;i<3;i++){glActiveTexture(GL_TEXTURE2+i);tex(true,files[i]);glUniform1i(glGetUniformLocation(scene,samplers[i]),2+i);}
  glActiveTexture(GL_TEXTURE0);
  surface=program(Programs.surfacev,Programs.surfacef);light=program(Programs.lightv,Programs.lightf);
  glUseProgram(surface);glUniform1i(glGetUniformLocation(surface,"plates"),2);
  glGenBuffers(13,models,0);
  try{
   byte[] chunk=new byte[65536];
   ByteBuffer store=ByteBuffer.allocateDirect(3600000).order(ByteOrder.nativeOrder());
   for(int i=0;i<models.length;i++){
    java.io.InputStream f=app.getAssets().open(Shine.meshes[i]+".mesh");int n;
    store.clear();while((n=f.read(chunk))>0)store.put(chunk,0,n);f.close();store.flip();
    glBindBuffer(GL_ARRAY_BUFFER,models[i]);sizes[i]=store.limit()/40;glBufferData(GL_ARRAY_BUFFER,store.limit(),store,GL_STATIC_DRAW);
   }
  }catch(java.io.IOException e){throw new IllegalStateException(e);}
  quad=upload(new float[]{-1,-1,1,-1,-1,1,1,1},8);
  int[] a=new int[1];glGenBuffers(1,a,0);dyn=a[0];
  w.build(g,this);last=System.nanoTime();app.ready=true;
 }
 public void onSurfaceChanged(GL10 gl,int x,int y){width=x;height=y;glViewport(0,0,x,y);}
 FloatBuffer data(float[] a,int n){
  if(buf==null||buf.capacity()<n)buf=ByteBuffer.allocateDirect(n*4).order(ByteOrder.nativeOrder()).asFloatBuffer();
  buf.clear();buf.put(a,0,n);buf.flip();return buf;
 }
 public int upload(float[] a,int n){int[] ids=new int[1];glGenBuffers(1,ids,0);glBindBuffer(GL_ARRAY_BUFFER,ids[0]);glBufferData(GL_ARRAY_BUFFER,n*4,data(a,n),GL_STATIC_DRAW);return ids[0];}
 public void offset(float z){glUniform1f(shift,z);}
 public void draw(int id,int n){
  glBindBuffer(GL_ARRAY_BUFFER,id);glVertexAttribPointer(0,3,GL_FLOAT,false,32,0);glVertexAttribPointer(1,3,GL_FLOAT,false,32,12);glVertexAttribPointer(2,2,GL_FLOAT,false,32,24);glDrawArrays(GL_TRIANGLES,0,n);
 }
 public void dynamic(float[] a,int n){glBindBuffer(GL_ARRAY_BUFFER,dyn);glBufferData(GL_ARRAY_BUFFER,n*4,data(a,n),GL_STREAM_DRAW);draw(dyn,n/8);}
 void set(int p,int tex,float yaw,float pitch,float lens){
  glUseProgram(p);glUniform1f(glGetUniformLocation(p,"trip"),g.mode==HOME||g.mode==RESET||g.mode==SET&&g.returnTo==HOME?g.time*15:g.rail?g.trip:-1);glBindTexture(GL_TEXTURE_2D,tex);glUniform4f(glGetUniformLocation(p,"sun"),g.lightR(),g.lightG(),g.lightB(),1);glUniform4f(glGetUniformLocation(p,"rot"),sinf(yaw),cosf(yaw),sinf(pitch),cosf(pitch));glUniform2f(glGetUniformLocation(p,"lens"),lens*height/width,lens);
 }
 float yaw,pitch,lens;
 public void model(int index,float x,float y,float z,float turn,float rise,float bank,float scale,float flash,boolean hand){
  if(hand)glClear(GL_DEPTH_BUFFER_BIT);
  set(surface,detail,yaw,pitch,hand?1.73f:lens);
  glUniform3f(glGetUniformLocation(surface,"eye"),g.x,g.y,g.z);
  glUniform3f(glGetUniformLocation(surface,"origin"),x,y,z);
  glUniform4f(glGetUniformLocation(surface,"pose"),turn,rise,bank,index>=8&&index<12?-1:g.mode==ARMORY?2:hand?1:0);
  glUniform1f(glGetUniformLocation(surface,"scale"),scale);
  glUniform1f(glGetUniformLocation(surface,"beat"),g.time);
  glUniform1f(glGetUniformLocation(surface,"pulse"),flash);
  int color=index>=8&&index<12?0xff5310:Fleet.color[g.mode==ARMORY?g.fleet.selected:g.fleet.weapon];
  glUniform3f(glGetUniformLocation(surface,"lightColor"),(color>>16)/255f,((color>>8)&255)/255f,(color&255)/255f);
  glBindBuffer(GL_ARRAY_BUFFER,models[index]);
  glVertexAttribPointer(0,3,GL_FLOAT,false,40,0);glVertexAttribPointer(1,3,GL_FLOAT,false,40,12);glVertexAttribPointer(2,4,GL_FLOAT,false,40,24);
  // Exporter appends 1,332 triangles of the first-person sleeve and hand.
  int hidden=(index<4||index==12)&&(!hand||g.mode==ARMORY)?3996:0;
  glDrawArrays(GL_TRIANGLES,0,sizes[index]-hidden);
 }
 public void light(float[] a,int n){
  set(light,detail,yaw,pitch,lens);glUniform3f(glGetUniformLocation(light,"eye"),g.x,g.y,g.z);
  glUniform1f(glGetUniformLocation(light,"beat"),g.time);
  glEnable(GL_BLEND);glDepthMask(false);glBlendFunc(GL_ONE,GL_ONE_MINUS_SRC_ALPHA);dynamic(a,n);glDepthMask(true);glDisable(GL_BLEND);
 }
 public void onDrawFrame(GL10 gl){
  long now=System.nanoTime();float dt=clamp((now-last)*1e-9f,.001f,.08f);last=now;
  if(g.mode!=PLAY)try{Thread.sleep(g.mode==FILM?12:24);}catch(InterruptedException ignored){}
  synchronized(g){
   int steps=1+(int)(dt*60);for(int j=0;j<steps;j++)g.tick(dt/steps);
   if(g.dirty)app.save();
   boolean home=g.mode==HOME||g.mode==RESET||g.mode==SET&&g.returnTo==HOME;
   float tremor=g.fleet.shake*.008f;
   yaw=g.yaw+tremor*sinf(g.time*47);pitch=g.pitch+tremor*cosf(g.time*64);
   float x=g.x,y=g.y,z=g.z;lens=1.59f+g.aim*1.74f;
   if(g.mode==ARMORY){
    glClearColor(.036f,.083f,.124f,1);glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);
    glEnable(GL_DEPTH_TEST);glEnableVertexAttribArray(0);glEnableVertexAttribArray(1);glEnableVertexAttribArray(2);
    int i=g.fleet.selected;
    model(i==4?12:i,i==3?2.68f:1.96f,0,0,-1.46f+.16f*sinf(g.time*.71f)+g.inspect,.07f,.16f,i==3?.185f:.208f,0,true);
    glDisableVertexAttribArray(1);glDisableVertexAttribArray(2);app.hud.postInvalidateOnAnimation();return;
   }
   if(home||g.mode==FILM||g.mode==LORE||g.mode==MAP||g.mode==DECIDE||g.mode==WON||g.mode==ARMORY){
    glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);app.hud.postInvalidateOnAnimation();return;
   }
   glClear(GL_COLOR_BUFFER_BIT|GL_DEPTH_BUFFER_BIT);glDisable(GL_DEPTH_TEST);
   set(sky,stars,yaw,pitch,lens);glBindBuffer(GL_ARRAY_BUFFER,quad);glEnableVertexAttribArray(0);glVertexAttribPointer(0,2,GL_FLOAT,false,8,0);glDrawArrays(GL_TRIANGLE_STRIP,0,4);
   glEnable(GL_DEPTH_TEST);glEnableVertexAttribArray(1);glEnableVertexAttribArray(2);
   set(scene,detail,yaw,pitch,lens);glUniform3f(glGetUniformLocation(scene,"eye"),x,y,z);
   glUniform1f(glGetUniformLocation(scene,"flash"),max(0,g.screenFlash*11));
   float near=115;Fleet.Craft shadow=null;
   if(!g.rail)for(Fleet.Craft u:g.fleet.ships){float d=len(x-u.x,z-u.z);if(d<near){near=d;shadow=u;}}
   if(shadow!=null)glUniform4f(glGetUniformLocation(scene,"ship"),shadow.x,shadow.z,1,0);
   else glUniform4f(glGetUniformLocation(scene,"ship"),0,0,0,0);
   glUniform4f(glGetUniformLocation(scene,"burn"),0,0,0,0);
   for(int i=g.fx.size()-1;i>=0;i--){Fx f=g.fx.get(i);if(f.c==0xff540b||f.c==0xff820c||f.c==0xff4001){glUniform4f(glGetUniformLocation(scene,"burn"),f.x,f.y,f.z,min(1,f.t*2));break;}}
   int pulseLoc=glGetUniformLocation(scene,"wave");
   glUniform4f(pulseLoc,0,0,0,0);
   if(!g.pulses.isEmpty()){
    Pulse shot=g.pulses.get(g.pulses.size()-1);
    float t=shot.burst?1:min(1,shot.t/shot.life);int col=Fleet.color[shot.weapon];
    glUniform3f(glGetUniformLocation(scene,"powerColor"),(col>>16)/255f,((col>>8)&255)/255f,(col&255)/255f);
    glUniform4f(pulseLoc,shot.x+(shot.a-shot.x)*t,shot.y+(shot.b-shot.y)*t,shot.z+(shot.c-shot.z)*t,shot.burst?max(0,2.25f-6*shot.t):1.3f);
   }
   w.render(g,x,z,yaw,width/(height*lens)+abs(pitch)*1.6f);glDisableVertexAttribArray(1);glDisableVertexAttribArray(2);
  }
  app.hud.postInvalidateOnAnimation();
 }
}
