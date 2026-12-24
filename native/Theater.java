package lab.aistudio.frostline;
import android.view.*;
import android.graphics.*;
import android.media.*;
import android.content.res.AssetFileDescriptor;
import android.os.SystemClock;
import static lab.aistudio.frostline.Run.*;
/** UI-thread video player. The game clock and enemy actions are stopped during each cut. */
final class Theater extends TextureView implements TextureView.SurfaceTextureListener {
 final Flight activity;final Run game;
 MediaPlayer player;
 Surface target;
 boolean prepared,on,started;
 long deadline;int clip=-1;
 Theater(Flight a){
  super(a);activity=a;game=a.g;
  setOpaque(false);setSurfaceTextureListener(this);setAlpha(0f);
 }
 public void onSurfaceTextureAvailable(SurfaceTexture s,int w,int h){target=new Surface(s);layoutVideo(w,h);tick();}
 public void onSurfaceTextureSizeChanged(SurfaceTexture s,int w,int h){layoutVideo(w,h);}
 public void onSurfaceTextureUpdated(SurfaceTexture s){
  if(prepared&&!started&&player!=null){started=true;setAlpha(1);activity.hud.invalidate();}
 }
 public boolean onSurfaceTextureDestroyed(SurfaceTexture s){release();if(target!=null){target.release();target=null;}return true;}
 void layoutVideo(int w,int h){
  if(w<=0||h<=0)return;
  float ratio=(float)w/h/(1024f/480f);
  Matrix m=new Matrix();m.setScale(Math.min(1,1/ratio),Math.min(ratio,1),w*.5f,h*.5f);setTransform(m);
 }
 void release(){
  if(player!=null){MediaPlayer p=player;player=null;p.setOnCompletionListener(null);p.setOnPreparedListener(null);p.setOnErrorListener(null);p.release();}
  clip=-1;deadline=0;prepared=started=false;setAlpha(0f);
 }
 void done(){
  release();synchronized(game){game.endClip();}
  activity.soundtrack(on);activity.hud.invalidate();
 }
 void foreground(boolean active){
  on=active;
  if(!active)release();
  else if(game.mode==FILM)tick();
 }
 void tick(){
  if(!on)return;
  if(game.mode!=FILM){if(player!=null)release();return;}
  long now=SystemClock.elapsedRealtime();
  if(deadline!=0&&now>deadline){done();return;}
  if(player!=null)return;
  if(deadline==0){deadline=now+4500;activity.soundtrack(false);setAlpha(.01f);}
  if(target==null||!target.isValid())return;
  clip=game.clipIndex;
  try{
   final MediaPlayer movie=new MediaPlayer();player=movie;
   AssetFileDescriptor file=activity.getAssets().openFd("c"+clip+".mp4");
   try{movie.setDataSource(file.getFileDescriptor(),file.getStartOffset(),file.getLength());}finally{file.close();}
   movie.setSurface(target);movie.setLooping(false);
   movie.setOnErrorListener(new MediaPlayer.OnErrorListener(){public boolean onError(MediaPlayer m,int what,int extra){if(m==player)done();return true;}});
   movie.setOnCompletionListener(new MediaPlayer.OnCompletionListener(){public void onCompletion(MediaPlayer m){if(m==player)done();}});
   movie.setOnPreparedListener(new MediaPlayer.OnPreparedListener(){public void onPrepared(MediaPlayer m){
    if(player!=m||!on)return;
    try{float volume=game.sound?.86f:0;m.setVolume(volume,volume);deadline=SystemClock.elapsedRealtime()+m.getDuration()+1800;prepared=true;m.start();}
    catch(RuntimeException e){done();}
   }});
   movie.prepareAsync();
  }catch(Exception e){done();}
 }
}
