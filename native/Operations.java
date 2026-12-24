package lab.aistudio.frostline;

import android.app.Activity;
import android.content.Intent;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Bundle;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebSettings;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;

/** Packaged same-origin content. No JavascriptInterface or remote document access. */
public final class Operations extends Activity implements SensorEventListener {
 private static final String ORIGIN="https://shadowfall.invalid/";
 private WebView browser;
 private SensorManager sensors;
 private Sensor gyro;
 private long last;
 private boolean motion;
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().addFlags(128);
  setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
  sensors=(SensorManager)getSystemService(SENSOR_SERVICE);
  if(sensors!=null)gyro=sensors.getDefaultSensor(Sensor.TYPE_GYROSCOPE);
  browser=new WebView(this);
  browser.setBackgroundColor(0xff091011);
  WebSettings s=browser.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setAllowUniversalAccessFromFileURLs(false);s.setAllowFileAccessFromFileURLs(false);
  s.setCacheMode(WebSettings.LOAD_NO_CACHE);
  s.setUseWideViewPort(true);
  browser.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){
    if(url.equals("sfops://classic/"))startActivity(new Intent(Operations.this,Flight.class));
    if(url.equals("sfops://exit/"))finish();
    if(url.equals("sfops://gyro/"))setMotion(true);
    if(url.equals("sfops://still/"))setMotion(false);
    return !url.equals(ORIGIN+"index.html");
   }
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,String url){
    if(url.startsWith(ORIGIN)){
     String path=url.substring(ORIGIN.length());
     if(path.matches("[A-Za-z0-9_./-]+")&&!path.contains("..")){
      String mime=path.endsWith(".js")?"text/javascript":path.endsWith(".png")?"image/png":
       path.endsWith(".ttf")?"font/ttf":path.endsWith(".css")?"text/css":
       path.endsWith(".ogg")?"audio/ogg":path.endsWith(".webmanifest")?"application/manifest+json":"text/html";
      try{return new WebResourceResponse(mime,mime.startsWith("text/")?"UTF-8":null,getAssets().open("web/"+path));}
      catch(IOException ignored){}
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
  });
  setContentView(browser);browser.loadUrl(ORIGIN+"index.html");
 }
 private void setMotion(boolean enabled){
  motion=enabled&&gyro!=null;
  if(sensors!=null)sensors.unregisterListener(this);
  if(motion){last=0;sensors.registerListener(this,gyro,SensorManager.SENSOR_DELAY_GAME);}
 }
 public void onAccuracyChanged(Sensor s,int accuracy){}
 public void onSensorChanged(SensorEvent e){
  if(!motion||browser==null||e.timestamp-last<23000000)return;
  if(last!=0){
   float dt=Math.min(.05f,(e.timestamp-last)*1e-9f)*145;
   int k=getWindowManager().getDefaultDisplay().getRotation()==3?-1:1;
   browser.loadUrl("javascript:void(window.game&&game.active&&game.cfg.gyro&&game.control.look("+(-e.values[0]*k*dt)+","+(-e.values[1]*k*dt)+"))");
  }
  last=e.timestamp;
 }
 @Override public void onBackPressed(){browser.loadUrl("javascript:void(window.game&&game.back())");}
 @Override public void onWindowFocusChanged(boolean focused){
  super.onWindowFocusChanged(focused);if(focused)getWindow().getDecorView().setSystemUiVisibility(5894);
 }
 @Override protected void onPause(){
  if(browser!=null){browser.loadUrl("javascript:void(window.game&&game.active&&game.pause())");browser.onPause();}
  if(sensors!=null)sensors.unregisterListener(this);
  super.onPause();
 }
 @Override protected void onResume(){super.onResume();if(browser!=null)browser.onResume();if(motion)setMotion(true);}
 @Override protected void onDestroy(){if(browser!=null){browser.destroy();browser=null;}super.onDestroy();}
}
