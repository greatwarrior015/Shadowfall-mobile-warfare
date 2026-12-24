(function(S){
'use strict';
class Sound{
 constructor(a){this.a=a;this.samples={};this.loops=[]}
 start(){
  if(this.ctx){this.ctx.resume().catch(()=>{});return}
  try{
   const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
   this.master=c.createGain();const limiter=c.createDynamicsCompressor();this.master.connect(limiter);limiter.connect(c.destination);
   this.level();
   const names=['turf','timber','wade','rainfall','breakers','ignition','warbler','thunder','step','gravel','bolt','mag','click','ping','radio','slide','wind','music',...Array.from({length:8},(_,i)=>'shot'+i)];
   for(let i=0;i<6;i++)for(let j=0;j<3;j++)names.push('line'+i+j);
   this.ready=Promise.all(names.map(async k=>{
    const url='assets/audio/'+k+'.ogg',raw=window.CLIPS?.[k]?
     Uint8Array.from(atob(window.CLIPS[k]),x=>x.charCodeAt(0)).buffer:await (await fetch(url)).arrayBuffer();
    this.samples[k]=await c.decodeAudioData(raw);
   })).catch(()=>this.a.note('Audio unavailable on this device'));
  }catch{this.a.note('Could not open audio output')}
 }
 level(){if(this.ctx)this.master.gain.value=this.a.cfg.audio/100}
 play(k,vol=1,rate=1,pos,loop=false,delay=0){
  if(!this.samples[k]||!this.ctx)return;
  const c=this.ctx,p=this.a.g?.me,s=c.createBufferSource(),amp=c.createGain();
  s.buffer=this.samples[k];s.playbackRate.value=rate;s.loop=loop;
  s.connect(amp);
  if(pos&&p&&pos!==p){
   let d=S.dist(pos,p),dx=pos.x-p.x,dz=pos.z-p.z,pan=c.createStereoPanner();
   pan.pan.value=S.clamp((dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))/(d+.01),-.95,.95);
   amp.connect(pan);pan.connect(this.master);vol*=Math.min(1,5/(d+1));
  }else amp.connect(this.master);
  s.volumeNode=amp.gain;amp.gain.value=vol;s.start(c.currentTime+delay);
  if(loop)this.loops.push(s);return s;
 }
 line(i,j){this.voice?.stop();this.play('radio',.24);this.voice=this.play('line'+i+j,1.24,1,null,false,.18)}
 ambient(){
  this.stop();this.play('wind',.15,1,null,true);
  if(this.a.cfg.music)this.play('music',this.a.g?.mode===5?.24:.12,1,null,true);
  this.next=7;
  if(this.a.g?.world){
   this.bed=['breakers','rainfall','ignition'].map(k=>this.play(k,.001,1,null,true));
   this.nextBird=this.a.g.time+1.2;this.nextStorm=this.a.g.time+4;
  }
 }
 field(g){
  if(!this.bed||!this.ctx)return;
  const p=g.me,t=g.time,wet=g.overcast,mute=g.indoor?.19:1;
  const nearSea=S.clamp(1-(p.y-1)/33,0,1);
  let volumes=[.27*nearSea*mute,.285*wet*(g.indoor?.41:1),p.ride?.13+.004*p.speed:0];
  const now=this.ctx.currentTime;
  this.bed.forEach((k,i)=>{
   if(!k)return;
   k.volumeNode.setTargetAtTime(volumes[i],now,.24);
   if(i===2)k.playbackRate.setTargetAtTime(.78+.083*p.speed,now,.105);
  });
  if(this.nextBird<t&&wet<.56){
   this.play('warbler',.092*mute,.77+Math.random()*.42,{x:p.x+5*Math.sin(t),z:p.z+7*Math.cos(t)});
   this.nextBird=t+7+Math.random()*13;
  }
  if(this.nextStorm<t&&wet>.72){
   this.play('thunder',.29*mute,.71+Math.random()*.36);this.nextStorm=t+22+Math.random()*12;
  }
 }
 stop(){this.bed=null;for(const s of this.loops)s.stop();this.loops=[];this.voice?.stop();this.voice=null}
 event(e){
  const g=this.a.g,p=g.players.find(u=>u.id===e.id),me=p===g.me;
  if(g.world&&e.type==='step')this.play(({wood:'timber',water:'wade',grass:'turf',stone:'gravel'})[p.surface]||'step',me?.28:.17,.88+Math.random()*.24,p);
  else if(e.type==='step')this.play(g.map===0&&Math.abs(p.x)>4||g.map===3?'gravel':'step',.24,.9+Math.random()*.21,p);
  if(e.type==='shot'){
   this.play('shot'+e.weapon,e.quiet?.21:me?.73:.54,(e.quiet?.84:.987)+Math.random()*.05,p);
   if(g.world&&!g.indoor&&me&&!e.quiet)this.play('shot'+e.weapon,.127,.79,p,false,.204);
   if(me&&g.level.art.some(b=>Math.abs(b.x-p.x)<b.w/2&&Math.abs(b.z-p.z)<b.d/2))this.play('shot'+e.weapon,.16,.91,p,false,.081);
  }
  if(e.type==='blast')this.play('shot7',1.21,.94,e);
  if(me){
   if(e.type==='reload')this.play('mag',.56,1.84/e.duration);
   if(['swap','bolt'].includes(e.type))this.play('bolt',.43);
   if(['hit','target'].includes(e.type))this.play('ping',.31,e.head?1.33:1);
   if(e.type==='slide')this.play('slide',.31);
  }
  if(e.type==='armed')this.play('radio',.6);
  if(!g.world&&g.time>this.next){this.next=g.time+9+Math.random()*10;this.play('shot7',.067,.71)}
 }
}
S.Sound=Sound;
})(SF);
