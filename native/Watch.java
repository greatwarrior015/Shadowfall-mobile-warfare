package lab.aistudio.frostline;
import static lab.aistudio.frostline.Run.*;
import static lab.aistudio.frostline.Run.clamp;
import static java.lang.Math.*;
/** Optional post-evacuation contracts. Only cleared sites survive a restart. */
final class Watch {
 final Run g;
 static final String[] titles={"Last light","Buried voices","Black mirrors","Cut the line","Winter signal","Ashfall","Afterimage","The night watch"};
 static final String[] goals={"Defeat both squads at the landing zone.","Hunt the three marksmen in the mine.","Hold the transmitter for 16 seconds.","Break the three blockade waves.","Hold the relay for 22 seconds.","Eliminate the armored reserve.","Break the Marshal's echo and its escort.","Survive four waves at the rescue pad."};
 int medals,site=-1,wave;
 float control,timer;
 Watch(Run r){g=r;}
 int total(){return site==7?4:site==3?3:site==0||site==5?2:1;}
 boolean defend(){return site==2||site==4;}
 int duration(){return site==2?16:22;}
 boolean complete(int i){return (medals&(1<<i))!=0;}
 void clear(){
  for(int i=g.units.size()-1;i>=0;i--)if(!g.units.get(i).add)g.units.remove(i);
  site=-1;wave=0;timer=control=0;
 }
 void start(int id){
  clear();site=id;g.track=id;g.reinforce=0;
  g.health=100;g.med=4;g.fleet.cool=0;
  g.note(titles[id]+"   /   Get to "+place[id],3);
 }
 void squad(){
  ++wave;int n=site==1||defend()?3:site==6?5:3+wave;
  for(int i=0;i<n;i++){
   float ang=i*6.283185f/n+wave*1.16f;
   float d=site==1?46:site==6&&i==0?18:32;
   int type=site==1?2:site==5?1:site==6&&i==0||site==7&&wave==4&&i==0?3:(i+site+wave)%3;
   g.spawn(X[site]+sinf(ang)*d,Z[site]+cosf(ang)*d,type,false);
   Unit u=g.units.get(g.units.size()-1);
   u.hp=u.max*=1.23f;u.alert=20;
   g.effect(u.x,u.y+1.2f,u.z,0x83dfff);
  }
  g.noise(5);g.note(wave==1?goals[site]:"Incoming   /   Wave 0"+wave,2.6f);
 }
 void tick(float dt){
  if(site<0)return;
  float d=len(X[site]-g.x,Z[site]-g.z);
  if(wave==0){if(d<46)squad();return;}
  timer-=dt;
  if(defend()){
   if(d<=12)control+=dt;
   if(control<duration()){
    if(timer<=0&&g.left()<3){squad();timer=7;}
    return;
   }
  }else{
   if(g.left()!=0)return;
   if(wave<total()){squad();return;}
  }
  int k=site;
  medals|=1<<k;g.dirty=true;g.track=-1;g.health=100;g.med=4;
  clear();g.noise(19);
  g.note(titles[k]+" complete     /     "+Integer.bitCount(medals)+" of 8 secured",4);
 }
}
