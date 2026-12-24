package lab.aistudio.frostline;
import android.app.Activity;
import android.content.*;
import android.content.res.AssetFileDescriptor;
import android.media.*;
import android.graphics.*;
import android.opengl.GLSurfaceView;
import android.view.*;
import java.io.*;
import static lab.aistudio.frostline.Run.*;
public class Flight extends Activity implements Run.Audio {
 final Run g=new Run();
 GLSurfaceView surface;Hud hud;Theater theater;SharedPreferences prefs;
 volatile boolean ready;SoundPool pool;MediaPlayer music;int[] sounds=new int[26];
 Typeface font(String file){return Typeface.createFromAsset(getAssets(),file);}
 Bitmap image(String name){
  try{InputStream s=getAssets().open(name);Bitmap b=BitmapFactory.decodeStream(s);s.close();return b;}catch(IOException ex){throw new IllegalStateException(ex);}
 }
 public void onCreate(android.os.Bundle b){
  super.onCreate(b);getWindow().addFlags(128);setVolumeControlStream(AudioManager.STREAM_MUSIC);
  prefs=getSharedPreferences("expedition",0);g.audio=this;g.watch.medals=prefs.getInt("watch",0);g.fleet.taken=prefs.getInt("arsenal",0);g.fleet.destroyed=prefs.getInt("destroyed",0);g.fleet.weapon=prefs.getInt("weapon",0);g.ending=prefs.getInt("ending",0);g.boarding=prefs.getBoolean("train",false);g.discovered=prefs.getInt("routes",0);g.stage=prefs.getInt("stage",0);g.level=prefs.getInt("difficulty",1);g.sound=prefs.getBoolean("sound",true);g.last=prefs.getInt("last",0);g.perks=prefs.getInt("gear",0);g.clears=prefs.getInt("wins",0);g.started=prefs.getBoolean("resume",false);g.best=prefs.getInt("best",0);g.sensitivity=prefs.getFloat("aim",1);g.quality=prefs.getInt("quality",1);
  try{
   pool=new SoundPool(12,AudioManager.STREAM_MUSIC,0);
   for(int i=0;i<26;i++){if(i==8)continue;AssetFileDescriptor f=getAssets().openFd("s"+i+".ogg");sounds[i]=pool.load(f,1);f.close();}
   AssetFileDescriptor f=getAssets().openFd("s8.ogg");music=new MediaPlayer();music.setDataSource(f.getFileDescriptor(),f.getStartOffset(),f.getLength());f.close();music.setLooping(true);music.setVolume(.37f,.37f);music.prepare();
  }catch(Exception e){if(music!=null)music.release();music=null;}
  surface=new GLSurfaceView(this);surface.setEGLContextClientVersion(3);surface.setEGLConfigChooser(8,8,8,0,16,0);surface.setPreserveEGLContextOnPause(true);
  g.movies=true;g.beginClip(9,HOME);
  theater=new Theater(this);hud=new Hud(this);
  surface.setRenderer(new GL(this));setContentView(surface);addContentView(theater,new ViewGroup.LayoutParams(-1,-1));addContentView(hud,new ViewGroup.LayoutParams(-1,-1));
 }
 void resize(int w,int h){
  if(w<1||h<1)return;
  int height=Math.min(h,g.quality==0?540:g.quality==1?810:1080);
  surface.getHolder().setFixedSize(Math.round((float)w*height/h),height);
 }
 public void play(int i){if(pool!=null){float v=i==12?.42f:i==18?.55f:i==9?.37f:i==2?.26f:i==0?.64f:.85f;pool.play(sounds[i],v,v,1,0,1);}}
 void soundtrack(boolean on){if(music!=null){if(g.sound&&on)music.start();else if(music.isPlaying())music.pause();}}
 void save(){
  prefs.edit().putInt("watch",g.watch.medals).putInt("arsenal",g.fleet.taken).putInt("destroyed",g.fleet.destroyed).putInt("weapon",g.fleet.weapon).putInt("ending",g.ending).putBoolean("train",g.boarding).putInt("routes",g.discovered).putInt("stage",g.stage).putInt("difficulty",g.level).putBoolean("sound",g.sound).putInt("last",g.last).putInt("gear",g.perks).putInt("wins",g.clears).putInt("best",g.best).putBoolean("resume",g.started).putFloat("aim",g.sensitivity).putInt("quality",g.quality).apply();g.dirty=false;
 }
 public void onWindowFocusChanged(boolean focused){
  super.onWindowFocusChanged(focused);if(focused)getWindow().getDecorView().setSystemUiVisibility(5894);
  else if(hud!=null)synchronized(g){if(g.mode==PLAY)hud.go(PAUSE);}
 }
 public void onBackPressed(){synchronized(g){if(g.mode==HOME)finish();else hud.back();}}
 void showClip(){theater.tick();}
 void skipClip(){theater.done();}
 boolean videoReady(){return theater.started;}
 protected void onPause(){theater.foreground(false);synchronized(g){if(g.mode==PLAY)hud.go(PAUSE);save();}surface.onPause();soundtrack(false);super.onPause();}
 protected void onResume(){super.onResume();surface.onResume();theater.foreground(true);soundtrack(g.mode!=FILM);}
 protected void onDestroy(){theater.foreground(false);if(pool!=null)pool.release();if(music!=null)music.release();super.onDestroy();}
}
