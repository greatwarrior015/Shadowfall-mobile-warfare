(function(S){
'use strict';
const paths={
 ride:'M3 17a3.4 3.4 0 1 0 0-.1M16 17a3.4 3.4 0 1 0 0-.1M6 17l4-8h5l4 8M6 17h6l4-6-2-6h-2M6 9h5M4 7h4',
 chart:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17',
 fire:'M12 2c2 3-2 6 2 8l3-4c1 4 5 6 3 11-2 7-15 7-16-1-1-4 2-6 4-9l1 4z M12 13l-2 4a2 2 0 004 0z',
 ads:'M12 1v6m0 10v6M1 12h6m10 0h6 M21 12a9 9 0 11-18 0 9 9 0 1118 0 M11 12h2',
 reload:'M5 8a8 8 0 111 10 M5 3v6h6 M11 9h3v7h-3z',
 jump:'M4 13l8-9 8 9M12 4v16M4 20h4m8 0h4',
 crouch:'M15 4a2 2 0 11.1 0 M8 15l5-8 4 5h5M8 15l9 1-2 5M8 15l-3 5H2',
 prone:'M18 12a2 2 0 11.1 0 M2 16l5-3 6 2 4-1 2 2h3 M3 20h18',
 sprint:'M4 12l8-8 8 8 M4 20l8-8 8 8',swap:'M3 8h17l-4-4 M21 16H4l4 4',
 gear:'M9 6h6v2l3 3v6l-4 4H8l-3-4v-6l4-3z M10 6V3h8l3 5 M6 13h11m-6-4v10',
 pause:'M7 5v14h3V5zm7 0v14h3V5z',list:'M4 4h16v16H4zM7 9h10m-10 4h10m-10 4h6',
 inspect:'M2 12q10-14 20 0-10 14-20 0 M16 12a4 4 0 11-8 0 4 4 0 118 0',
 select:'M4 19V9l2-5 2 5v10zm8 0V9l2-5 2 5v10z',cycle:'M3 14h5V7h10v3h4v2h-7l-2 7h-3l1-6H8',
 campaign:'M12 2l8 4v8l-8 8-8-8V6zM8 10l4 4 4-4',multi:'M3 20v-3a6 6 0 0112 0v3 M13 7a4 4 0 11-8 0 4 4 0 118 0 M16 4a4 4 0 010 7m1 2q5 1 4 7',
 arrow:'M4 5l7 7-7 7 M13 5l7 7-7 7',back:'M20 12H4l7-7m-7 7 7 7',
 settings:'M3 6h8m4 0h6M3 12h2m4 0h12M3 18h12m4 0h2M11 4v4h4V4zM5 10v4h4v-4zm10 6v4h4v-4z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',audio:'M3 9h4l6-5v16l-6-5H3zM17 8q4 4 0 8m2-12q7 8 0 16',
 med:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[k]||paths.ads)+'"/></svg>'}
const layout={joy:[14,72,24],sprint:[14,46,10],gear:[7,36,10],ads:[80,59,12],fire:[90,57,17],
 jump:[94,77,11],crouch:[86,83,11],prone:[78,87,9],reload:[71,77,11],swap:[68.7,91,9],
 select:[26,89,8],inspect:[27,76,8],pause:[96,8,8],list:[90,8,8],cycle:[6,52,9]};
const keys={Space:'jump',KeyC:'crouch',KeyZ:'prone',KeyR:'reload',KeyQ:'swap',Digit1:'swap',Digit2:'swap',KeyV:'select',KeyG:'gear',KeyI:'inspect',KeyM:'list',KeyT:'cycle',Escape:'pause',Tab:'list',KeyP:'pause'};
class Control{
 constructor(app){
  this.a=app;this.node=document.querySelector('#touch');this.reset();
  for(let t of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture'])window.addEventListener(t,e=>this.pointer(e),{passive:false});
  window.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
   if(!app.active||e.repeat)return;this.keys[e.code]=true;
   if(keys[e.code]){e.preventDefault();this.do(keys[e.code])}
  });
  window.addEventListener('keyup',e=>{delete this.keys[e.code]});
  window.addEventListener('blur',()=>{if(app.active)app.pause()});
  window.addEventListener('resize',()=>{if(app.active||this.editing)this.build(this.editing)});
  window.addEventListener('devicemotion',e=>{
   if(window.AndroidGame||!app.active||!app.cfg.gyro||!e.rotationRate)return;
   let s=screen.orientation?.angle===270?-1:1,dt=Math.min(.034,(e.interval||17)*.001);
   this.look((e.rotationRate.alpha||0)*dt*3,(e.rotationRate.gamma||0)*dt*3*s);
  });
 }
 reset(){
  this.keys={};this.ids=new Map();this.x=this.z=0;this.ads=this.fire=this.sprint=this.tap=false;
  this.buttons={};this.motion='';this.editing=false;this.node.className='';this.node.innerHTML='';
 }
 build(edit=false){
  this.reset();this.editing=edit;const {cfg,g}=this.a;
  this.node.className=edit?'editing':'';
  if(!edit&&!cfg.touch)return;
  const w=innerWidth,h=innerHeight,u=Math.min(w/1.85,h)/100;
  for(let [k,base] of Object.entries(layout)){
   if(k==='cycle'&&!edit&&g?.mode!==0&&!g?.world)continue;
   const pos=cfg.layout[k]||base,d=base[2]*u*(cfg.size/100)*(pos[3]||1);
   const a=document.createElement('div');a.className='key '+k;a.dataset.action=k;
   a.setAttribute('aria-label',g?.world&&k==='cycle'?'Mount or dismount bike':g?.world&&k==='list'?'Field map':k);a.innerHTML=k==='joy'?'<div class="knob"></div>':icon(g?.world&&k==='list'?'chart':g?.world&&k==='cycle'?'ride':k==='gear'&&cfg.gear?'med':k);
   const x=S.clamp((cfg.left?100-pos[0]:pos[0])*.01*w,d*.54+8,w-d*.54-8),y=S.clamp(pos[1]*.01*h,d*.54+4,h-d*.54-4);
   a.style.cssText='left:'+x+'px;top:'+y+'px;--d:'+d+'px';
   this.node.appendChild(a);this.buttons[k]=a;
   if(g?.world&&g.noHUD&&!edit&&k!=='pause')a.style.display='none';
  }
 }
 look(x,y){
  let a=this.a,p=a.g.me;if(!p.alive)return;
  let speed=a.cfg.sense*.000031*(1+a.cfg.accel*.0025*Math.min(2,Math.hypot(x,y)*.035))/(1+p.aim*(p.gun.zoom-.63));
  if(a.net){a.net.yaw+=x*speed;a.net.pitch=S.clamp(a.net.pitch-y*speed,-1.36,1.3)}
  else{p.yaw+=x*speed;p.pitch=S.clamp(p.pitch-y*speed,-1.36,1.3)}
  a.view.sway=S.clamp(a.view.sway-x*.00041,-.036,.036);
 }
 pointer(e){
  const a=this.a;
  if(!a.active&&!this.editing)return;
  let id=e.pointerId,r=this.ids.get(id),x=e.clientX,y=e.clientY;
  if(e.type==='pointerdown'){
   const target=e.target.closest('[data-action]');if(this.editing&&!target)return;
   let k=target?.dataset.action;
   if(!k&&a.g?.world&&!this.editing&&!a.g.noHUD&&!document.pointerLockElement){
    const u=Math.min(innerHeight,innerWidth/1.84)/500;
    if(Math.hypot(x-77*u,y-72*u)<56*u){e.preventDefault();a.pause(true);return}
   }
   if(!k){
    if(e.pointerType==='mouse'){
     if(!document.pointerLockElement){document.querySelector('#screen').requestPointerLock?.()?.catch?.(()=>{});if(!e.button)return}
     k=e.button===2?'aim':'fire';
    }else k=((a.cfg.left?innerWidth-x:x)<innerWidth*.37&&!Array.from(this.ids.values()).some(v=>v.k==='joy'))?'joy':'look';
   }
   e.preventDefault();
   r={k,x,y,ox:x,oy:y};
   if(k==='joy'&&target){let b=target.getBoundingClientRect();r.ox=b.x+b.width/2;r.oy=b.y+b.height/2}
   this.ids.set(id,r);
   if(e.pointerType!=='mouse')try{e.target.setPointerCapture(id)}catch{}
   if(this.editing){a.pick(k);return}
   if(k==='fire')this.tap=this.fire=true;
   else if(k==='aim')this.ads=true;
   else if(k==='joy')this.stick(r,x,y);
   else if(k!=='look')this.do(k);
  }else if(e.type==='pointermove'){
   if(!this.editing&&document.pointerLockElement&&e.pointerType==='mouse'){this.look(e.movementX,e.movementY);return}
   if(!r)return;
   if(this.editing){
    const el=this.buttons[r.k],half=el.offsetWidth/2+3;
    x=S.clamp(x,half,innerWidth-half);y=S.clamp(y,half,innerHeight-half);
    el.style.left=x+'px';el.style.top=y+'px';
    a.cfg.layout[r.k]=[100*(a.cfg.left?1-x/innerWidth:x/innerWidth),100*y/innerHeight,layout[r.k][2],a.cfg.layout[r.k]?.[3]||1];return;
   }
   if(r.k==='joy')this.stick(r,x,y);
   if(['look','fire','ads'].includes(r.k))this.look((x-r.x)*480/innerHeight,(y-r.y)*480/innerHeight);
   r.x=x;r.y=y;
  }else if(r){
   this.ids.delete(id);
   if(this.editing)return;
   if(r.k==='joy'){this.x=this.z=0;const knob=this.node.querySelector('.knob');if(knob)knob.style.transform=''}
   if(r.k==='aim')this.ads=false;
   if(r.k==='fire')this.fire=Array.from(this.ids.values()).some(t=>t.k==='fire');
  }
 }
 stick(r,x,y){
  let ax=x-r.ox,az=y-r.oy,b=this.buttons.joy,rad=(b?.offsetWidth||innerHeight*.24)*.38;
  let d=Math.max(rad,Math.hypot(ax,az));this.x=ax/d;this.z=-az/d;
  if(b)b.firstChild.style.transform='translate('+this.x*rad+'px,'+(-this.z*rad)+'px)';
 }
 do(k){
  const a=this.a;
  if(k==='pause')a.pause();else if(k==='list')a.pause(true);
  else if(k==='ads'||k==='sprint'){this[k]=!this[k];this.buttons[k]?.classList.toggle('hot',this[k])}
  else a.action(k);
 }
 sample(){
  const k=this.keys;let i={x:S.clamp(this.x+(+!!k.KeyD)-(+!!k.KeyA),-1,1),z:S.clamp(this.z+(+!!k.KeyW)-(+!!k.KeyS),-1,1),
   fire:this.fire||this.tap||!!k.KeyF,ads:this.ads||!!k.KeyE,sprint:this.sprint||!!k.ShiftLeft};
  this.tap=false;return i;
 }
}
function clock(v){v=Math.max(0,Math.ceil(v));return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')}
function hud(app){
 const {g,view,cfg}=app,p=g.me,el=document.getElementById('overlay'),D=Math.min(2,devicePixelRatio);
 const w=innerWidth,h=innerHeight,u=Math.min(h,w/1.84)/500;
 if(el.width!==Math.floor(w*D)||el.height!==Math.floor(h*D)){el.width=w*D;el.height=h*D}
 const c=el.getContext('2d');c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,w,h);
 const x=w/2,y=h/2,blue='#86dffc',red='#ff8163',amber='#ffad53',bg='#06121bba',white='#fffef5';
 function text(t,a,b,size=16,color=white,align='center',font='Head'){
  c.fillStyle=color;c.textAlign=align;c.font=(size*u)+'px '+font+',sans-serif';c.textBaseline='middle';
  c.shadowBlur=3;c.shadowColor='#000';c.fillText(t,a,b);c.shadowBlur=0;
 }
 function rect(a,b,W,H,C){c.fillStyle=C;c.fillRect(a,b,W,H)}
 function line(a,b,d,e,color=white,width=1.8){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=color;c.lineWidth=width*u;c.stroke()}
 function ring(a,b,r,color,fill=false){c.beginPath();c.arc(a,b,r,0,7);if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.lineWidth=1.4*u;c.stroke()}}
 if(g.noHUD)return;
 if(g.world&&cfg.touch){
  const state=p.ride?'ride':p.swim?'swim':'foot';
  if(app.control.motion!==state){
   app.control.motion=state;
   for(let [key,element] of Object.entries(app.control.buttons)){
    const keep=['pause','list','joy'].includes(key)||(p.ride&&key==='cycle')||(p.swim&&['sprint','jump'].includes(key));
    element.style.display=state==='foot'||keep?'':'none';
   }
  }
 }
 const scope=p.aim>.9&&[3,4].includes(p.weapon);
 if(scope){
  c.fillStyle='#030609f5';c.beginPath();c.rect(0,0,w,h);c.arc(x,y,h*.445,0,Math.PI*2,true);c.fill('evenodd');
  ring(x,y,h*.442,'#403f3a');line(x-h*.44,y,x+h*.44,y,'#131710',1.1);line(x,y-h*.44,x,y+h*.44,'#131710',1.1);
  for(let j=-7;j<=7;j++){line(x+j*u*18,y-4*u,x+j*u*18,y+4*u,'#171a18',1);line(x-4*u,y+j*18*u,x+4*u,y+j*18*u,'#171a18',1)}
 }
 if(p.hurt||p.health<35){
  const fade=c.createRadialGradient(x,y,h*.25,x,y,w*.62);fade.addColorStop(0,'transparent');fade.addColorStop(1,'rgba(150,12,1,'+Math.min(.88,p.hurt*2.1+.21)+')');rect(0,0,w,h,fade);
  if(p.hurt&&app.from){let a=Math.atan2(app.from.x-p.x,p.z-app.from.z)-p.yaw-Math.PI/2;c.beginPath();c.arc(x,y,85*u,a-.42,a+.42);c.lineWidth=5*u;c.strokeStyle='#fd5031';c.stroke()}
 }
 if(g.world)S.compass(app,{c,w,h,x,u,ring,text,rect,line,bg,white,blue,red,amber});else{
 // Rotating radar, with walls and audible/visible contacts.
 const cx=76*u,cy=69*u,r=54*u;
 c.save();ring(cx,cy,r,bg,true);c.clip();c.translate(cx,cy);c.rotate(p.yaw);c.scale(1.71*u,1.71*u);
 c.translate(-p.x,-p.z);
 for(const b of g.level.walls)if(!b.gone&&b.y<2)rect(b.l,b.f,b.w,b.d,'#c6d4d153');
 for(const q of g.players)if(q!==p&&q.alive&&(q.team===p.team||q.fx||S.dist(p,q)<13||g.mode===0))
  ring(q.x,q.z,1.43,q.team===p.team?blue:red,true);
 if(g.marker)ring(g.marker.x,g.marker.z,1.84,amber,true);
 if(g.mode===3||g.mode===4)g.flags.forEach((f,i)=>{if(g.mode===3||i!==1)ring(f.x,f.z,2.35,amber,true)});
 c.restore();ring(cx,cy,r,'#ffffff8a');
 c.beginPath();c.moveTo(cx,cy-8*u);c.lineTo(cx-5*u,cy+5*u);c.lineTo(cx+5*u,cy+5*u);c.fillStyle=white;c.fill();
 text(S.maps[g.map].toUpperCase(),cx,137*u,13);
 let middle=g.mode===0?'RANGE   /   '+p.points:g.mode===5?'0'+(g.chapter+1)+'   /   '+S.missions[g.chapter][0].toUpperCase():clock(g.bomb?g.fuse:g.remaining);
 rect(x-117*u,12*u,234*u,34*u,bg);text(middle,x,29*u,18);
 if(g.mode!==0&&g.mode!==5){
  const scores=g.mode===2?[p.kills,Math.max(...g.players.filter(q=>q!==p).map(q=>q.kills))]:g.score;
  text(Math.floor(scores[0]),x-80*u,29*u,25,blue);text(Math.floor(scores[1]),x+80*u,29*u,25,red);
  rect(x-117*u,12*u,4*u,34*u,blue);rect(x+113*u,12*u,4*u,34*u,red);
 }
 let mission=g.mode===0?'Hit the plates  /  Test weapons':g.mode===4?(g.bomb?'Device live':'Round '+g.round)+'   •   '+((p.team===g.attacker)===!!g.bomb?'Defend':'Hold site to '+(g.bomb?'defuse':'plant')):g.mode===5?g.objective:S.modes[g.mode]+'   /   First to '+g.limit;
 text(mission?.toUpperCase(),x,60*u,14);
 if(g.mode===4&&g.hold>0)rect(x-53*u,75*u,106*u*g.hold/(g.bomb?3:2),4*u,amber);
 if(g.radioTime>0){rect(x-w*.315,h*.735,w*.63,30*u,bg);text(g.radio,x,h*.735+15*u,Math.min(15,w*.86/(g.radio.length*u)),white)}
 if(cfg.stats)text((view.fps||'—')+' FPS   /   '+view.r.domElement.height+'P',146*u,28*u,11,white,'left','Code');
 }
 const marker=(o,label,color,force=true)=>{
  if(!o)return;
  let v=new THREE.Vector3(o.x,(o.y||0)+(o.h||1.78)+.4,o.z).project(view.cam);
  let px=(1+v.x)*x,py=(1-v.y)*y;
  if(v.z>1||v.z<0){if(!force)return;px=px>x?55*u:w-55*u;py=y}
  if(force){px=S.clamp(px,u*52,w-u*52);py=S.clamp(py,u*89,h-u*92)}
  else if(px<0||px>w||py<0||py>h)return;
  text(label,px,py,14,color);
 };
 if(g.mode===5)marker(g.marker,'◆   '+Math.floor(S.dist(p,g.marker))+' m',amber);
 if([3,4].includes(g.mode))g.flags.forEach((f,i)=>{
  if(g.mode===4&&i===1)return;
  marker(f,(g.mode===4?i?'B':'A':'ABC'[i])+'  '+Math.floor(S.dist(p,f))+' m',f.team<0?amber:f.team===0?blue:red);
  if(g.mode===3){const a=x+(i-1)*65*u;text('ABC'[i],a,82*u,14,f.team<0?white:f.team===0?blue:red);rect(a-18*u,94*u,36*u,3*u,bg);rect(a-18*u,94*u,36*u*Math.abs(f.value),3*u,f.value>0?blue:red)}
 });
 for(const q of g.players)if(q!==p&&q.alive&&!q.offline&&(!g.world||S.dist(p,q)<35)&&S.visible(g.level,p,q)){
  if(q.team===p.team)marker(q,'˅  '+q.name,blue,false);
  else if(S.dist(p,q)<23)marker(q,'▼',red,false);
 }
 if(p.alive){
  const gap=(6+p.kick*136+p.speed*.71)*u;
  if(!p.ride&&!p.swim&&p.aim<.68)for(const s of [-1,1]){
   for(const [d,k] of [[3.1,'#07110fa1'],[1.52,white]]){
    line(x+s*gap,y,x+s*(gap+8*u),y,k,d);line(x,y+s*gap,x,y+s*(gap+8*u),k,d)
   }
  }
  if(!p.ride&&!p.swim){if(p.aim>.65)ring(x,y,3.3*u,'#421d1a',true);ring(x,y,(p.aim>.65?2.45:1.61)*u,p.aim>.65?'#ff492f':white,true)}
  if(app.hit>0)for(let a of [-1,1])for(let b of [-1,1])line(x+6*u*a,y+6*u*b,x+13*u*a,y+13*u*b,app.lethal?red:white,2.2);
  if(app.reward>0)text(app.rewardText,x+53*u,y-28*u,17,amber,'left');
  if(p.reload){text('RELOADING',x,y+54*u,14);rect(x-44*u,y+67*u,88*u,3*u,bg);rect(x-44*u,y+67*u,88*u*(1-p.reload/p.gun.reload),3*u,amber)}
  else if(!g.world&&p.shield>.25&&g.mode!==0)text('SPAWN PROTECTION',x,y+55*u,12,blue);
 }else{
  rect(0,y-41*u,w,82*u,bg);text('OPERATOR DOWN',x,y-12*u,26,red);
  text(g.mode===4?'Waiting for next round':g.mode===5?'Checkpoint lost':'Redeploy in '+Math.ceil(p.life),x,y+16*u,16);
 }
 // Bottom centre telemetry leaves both thumb zones open.
 if(p.ride||p.swim){
   rect(x-99*u,h-51*u,198*u,37*u,bg);
   text(p.ride?Math.round(p.speed*3.6)+'  KM/H':'SWIMMING',x-43*u,h-32*u,18,white);
   text(Math.ceil(p.health)+' HP',x+52*u,h-32*u,16,p.health<40?red:blue);
   return;
  }
 const a=x-154*u,b=h-53*u;
 rect(a,b,303*u,42*u,bg);
 text(Math.ceil(p.health),a+11*u,b+17*u,22,white,'left');
 rect(a+49*u,b+14*u,72*u,5*u,'#8888');rect(a+49*u,b+14*u,72*u*p.health*.01,5*u,p.health<40?red:white);
 rect(a+49*u,b+23*u,72*u*p.armor/20,3*u,blue);
 text((p.stance===2?'Prone':p.stance?'Low':p.run?'Sprint':'Ready').toUpperCase()+'   /   '+p.frags+' '+(p.gear?'MED':'FRAG'),a+11*u,b+33*u,10,white,'left','Code');
 text(p.gun.name.toUpperCase(),a+135*u,b+13*u,16,white,'left');
 text(p.gun.auto&&!p.mode?'AUTO':'SEMI',a+135*u,b+30*u,11,amber,'left','Code');
 text(p.rounds[p.weapon],a+251*u,b+21*u,29,p.rounds[p.weapon]<5?amber:white,'right');
 text('/ '+(g.mode===0?'∞':p.reserve[p.weapon]),a+258*u,b+23*u,14,white,'left');
 app.feed.filter(l=>l.t>g.time).slice(-3).forEach((l,j)=>text(l.t1,w-19*u,(76+19*j)*u,13,l.color,'right'));
 if(g.notice){rect(x-143*u,y-24*u,286*u,48*u,bg);text(g.notice,x,y,22,amber)}
 if(!g.world&&!cfg.touch&&g.time<8)text('WASD   MOVE    /    CLICK   CAPTURE    /    RMB   AIM    /    R   RELOAD    /    Q   SWAP    /    ESC   PAUSE',x,h-76*u,11,white,'center','Code');
}
Object.assign(S,{Control,layout,hud,icon,clock});
})(SF);
