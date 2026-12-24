(function(S,T){
'use strict';
if(location.hostname==='shadowfall.invalid'){
 const call=k=>{location.href='sfops://'+k+'/'};
 window.AndroidGame={classic:()=>call('classic'),exit:()=>call('exit'),motion:on=>call(on?'gyro':'still')};
}
const $=id=>document.getElementById(id),ui=$('ui'),{icon,guns,maps,modes,missions}=S;
const btn=(id,label,cls='',attr='')=>'<button type="button" data-do="'+id+'" class="'+cls+'" '+attr+'>'+label+'</button>';
const primary=(id,t)=>btn(id,t+icon('arrow'),'primary');
const tag=v=>'<span class="tag">'+v+'</span>';
const data=(key,val)=>'<div><small>'+key+'</small><strong>'+val+'</strong></div>';
const safe=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const defaultProfile=()=>({xp:0,kills:0,deaths:0,wins:0,heads:0,hits:0,shots:0,wx:Array(7).fill(0),missions:0,logs:[],resume:-1,bonus:0});
const cfg={sense:92,accel:20,left:false,gyro:false,haptics:true,size:100,layout:{},touch:!!navigator.maxTouchPoints,quality:navigator.maxTouchPoints?1:2,
 fov:64,auto:true,fps:60,stats:false,audio:69,music:true,operator:0,primary:0,kit:0,gear:0,skin:0,tier:1,mode:1,map:0,sizeTeam:3,duration:180,zone:'coast',chapter:0};
class Storage{
 async load(){
  let snapshot;
  try{snapshot=JSON.parse(localStorage.getItem('sf.progress'))}catch{}
  try{
   this.db=await new Promise((ok,fail)=>{
    const req=indexedDB.open('sf.operations',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('profile');
    req.onsuccess=()=>ok(req.result);req.onerror=req.onblocked=()=>fail();
   });
   const stored=await new Promise((ok,fail)=>{
    const r=this.db.transaction('profile').objectStore('profile').get('v1');
    r.onsuccess=()=>ok(r.result);r.onerror=fail;
   });
   if(stored&&(!snapshot||stored.t>snapshot.t))snapshot=stored;
  }catch{}
  return snapshot||{};
 }
 write(settings,profile){
  const obj={settings,profile,t:Date.now()};
  try{localStorage.setItem('sf.progress',JSON.stringify(obj))}catch{}
  try{this.db?.transaction('profile','readwrite').objectStore('profile').put(obj,'v1')}catch{}
 }
}
class Game{
 async boot(){
  this.store=new Storage();this.assets={};
  let old=await this.store.load();this.cfg=Object.assign(cfg,old.settings);this.profile=Object.assign(defaultProfile(),old.profile);
  if(!this.profile.vesper){this.profile.vesper={};this.cfg.zone='coast'}
  this.control=new S.Control(this);this.audio=new S.Sound(this);
  ui.addEventListener('click',e=>{
   let b=e.target.closest('[data-do]');if(!b||b.disabled)return;
   this.audio.start();this.audio.play('click',.29);this.click(b.dataset.do);
  });
  ui.addEventListener('input',e=>{
   const key=e.target.dataset.setting;if(!key)return;
   let v=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);
   if(key==='unit'){
    const k=this.picked,pos=this.cfg.layout[k]||[...S.layout[k]];
    pos[3]=v/100;this.cfg.layout[k]=pos;this.control.build(true);
   }else this.cfg[key]=v;
   const out=$(key+'Out');if(out)out.textContent=v;
   this.audio.level();this.save();
  });
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden){if(this.active)this.pause();this.audio.ctx?.suspend();this.save()}
   else this.audio.ctx?.resume().catch(()=>{});
  });
  document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&this.active&&!this.cfg.touch)this.pause()});
  window.addEventListener('resize',()=>{if(this.g)this.view?.size()});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!this.active&&!e.repeat&&!document.pointerLockElement)this.back()});
  this.ready=Promise.all(['field','sky','detail'].map(async key=>{
   const im=new Image();this.assets[key]=im;im.src=window.ART?.[key]||'assets/'+key+'.png';await im.decode();
  }).concat([document.fonts.load('16px Head'),document.fonts.load('14px Code')]));
  this.home();this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
 }
 note(t){$('snack').textContent=t;$('snack').style.display='block';clearTimeout(this.msg);this.msg=setTimeout(()=>$('snack').style.display='none',3100)}
 save(){this.store.write(this.cfg,this.profile)}
 change(key,v){this.cfg[key]=v;this.save()}
 get level(){return 1+Math.floor(this.profile.xp/600)}
 get rank(){return ['Recruit','Scout','Corporal','Sergeant','Captain','Major','Commander'][Math.min(6,Math.floor(this.level/2))]}
 get name(){return S.names[this.cfg.operator].split(' ')[1]}
 back(){
  if(this.active)return this.pause();
  if(this.cine)return this.finishCut();
  if(this.page==='home'){window.AndroidGame?.exit();return}
  if(this.page==='edit')return this.settings();
  if(this.page==='pause'||this.page==='scores')return this.resume();
  if(this.g&&!this.g.finished&&this.page!=='lost')return this.pause();
  this.home();
 }
 show(page,content,dim=true){
  this.page=page;ui.className=dim?'dim':'';ui.innerHTML=content;
  if(this.rack&&page!=='armory'){this.rack.dispose();this.rack=null}
 }
 head(back='home',title='Operations'){
  return '<header>'+btn(back,icon('back')+title,'back')+'<span class="brand"><i class="logo"></i> SHADOWFALL</span><span class="code">LV '+String(this.level).padStart(2,'0')+' &nbsp; / &nbsp; '+this.rank+'</span></header>';
 }
 home(){
  this.leave();const c=this.cfg,z=c.zone;
  const opts=[['coast','chart','Open world'],['training','ads','Training'],['battle','multi','Multiplayer'],['story','campaign','Campaign']];
  const choices=opts.map(([k,i,t])=>btn('zone-'+k,icon(i)+t,k===z?'on':'')).join('');
  this.show('home','<header><div class="brand"><i class="logo"></i> SF &nbsp; / &nbsp; 07</div><nav>'+
    btn('home','Play','on')+btn('armory','Loadout')+btn('operators','Operators')+btn('profile','Profile')+btn('settings',icon('settings')+'Settings')+
    '</nav>'+btn('profile','<span class="rank">'+String(this.level).padStart(2,'0')+'</span><div>'+this.name+'<small>'+this.rank+'</small></div>','status')+'</header>'+
    '<div class="hero">'+tag(z==='coast'?'Vesper Coast &nbsp; / &nbsp; Field operation':'Task force &nbsp; / &nbsp; 07')+'<h1>Shadowfall</h1><div class="subtitle">MOBILE WARFARE</div>'+
    '<div class="enter"><div class="modes">'+choices+'</div>'+primary(z,z==='coast'?'Explore Vesper Coast':z==='training'?'Deploy to range':z==='story'?'Select mission':'Match setup')+'</div></div>'+
    '<footer><span><i class="dot"></i>Local profile &nbsp; / &nbsp; '+this.profile.xp+' XP</span>'+
    (window.AndroidGame?btn('classic','Frostline &nbsp; / &nbsp; Legacy'):'')+btn('help','Controls')+
    (!window.AndroidGame&&document.fullscreenEnabled?btn('full',icon('expand')+' Fullscreen'):'')+'</footer>',false);
 }
 panel(id,title,body,back='home',label='Operations'){
  this.show(id,this.head(back,label)+'<section class="panel"><h2>'+title+'</h2>'+body+'</section>');
 }
 pills(key,items,values=items.map((_,i)=>i)){
  return '<div class="subnav">'+items.map((t,j)=>btn('opt-'+key+'-'+values[j],t,'pill '+(this.cfg[key]===values[j]?'on':''))).join('')+'</div>';
 }
 select(key,label,items,vals=items.map((_,i)=>i)){
  return '<label class="entry">'+label+'<select data-setting="'+key+'">'+items.map((v,i)=>'<option value="'+vals[i]+'" '+(this.cfg[key]===vals[i]?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
 }
 battle(){
  const c=this.cfg,id=c.mode;
  this.panel('battle','Multiplayer','<div class="split flow"><section class="stack">'+
    '<div class="between">'+tag('Offline  /  AI opponents')+btn('online','Network lobby '+icon('arrow'),'choice')+'</div>'+
    '<div class="tiles">'+[1,2,3,4].map(k=>btn('opt-mode-'+k,modes[k]+'<small>'+['','Eliminations','Solo score','Hold 3 zones','One life'][k]+'</small>','tile '+(id===k?'on':''))).join('')+'</div>'+
    '<p>'+['','Fight alongside your squad. First to 25 wins.','Every operator is a target. Lead the board or reach 20 kills.','Stay in a zone to capture it. Hold more zones to reach 120 points first.','Stay at A or B for 2 seconds to plant. Defenders need 3 seconds to defuse. First to 3 rounds.'][id]+'</p></section>'+
    '<section>'+this.select('map','Map',maps)+this.select('tier','AI skill',['Recruit','Regular','Veteran'])+
    this.select('sizeTeam',id===2?'Players':'Team size',id===2?['2','4','6','8','10']:['1 vs 1','2 vs 2','3 vs 3','4 vs 4','5 vs 5'],[1,2,3,4,5])+
    (id===4?'<div class="entry">Round time <span>105 s</span></div>':this.select('duration','Match length',['1 min','3 min','5 min','10 min'],[60,180,300,600]))+
    '</section></div><div class="between">'+btn('armory',icon('cycle')+' '+guns[c.primary].name,'pill')+primary('local','Start bot match')+'</div>');
 }
 story(){
  const d=this.profile;
  this.panel('story','Black Veil','<div class="grid flow">'+missions.map(([name,id,loc],j)=>btn('brief-'+j,
   '<small class="accent">0'+(j+1)+' &nbsp; / &nbsp; '+(d.missions&1<<j?'Complete':d.resume===j?'Checkpoint':maps[id])+'</small><h3>'+name+'</h3><small>'+loc+'</small>','tile')).join('')+
   '</div><div class="between">'+tag('Shadowfall &nbsp; / &nbsp; Single player')+this.pills('tier',['Recruit','Regular','Veteran'])+'</div>');
 }
 brief(i){
  this.change('chapter',i);let m=missions[i];
  this.panel('brief','0'+(i+1)+' &nbsp; '+m[0],'<div class="split flow"><div class="stack banner">'+tag(m[2])+'<h3>'+m[3]+'</h3><p>“'+m[4]+'”</p></div><div class="stack"><h3>'+maps[m[1]]+'</h3><p>Black Veil is using our own channels to push two nations toward war. You are Shadowfall’s forward operator. Follow the amber markers and cover your squad.</p>'+tag('Mission reward &nbsp; +350 XP')+'</div></div><div class="between">'+
   btn('story','All missions','pill')+'<div class="row">'+(this.profile.resume===i?btn('mission','Restart','pill')+primary('continue','Continue'):primary('mission','Deploy'))+'</div></div>','story','Campaign');
  this.audio.ready?.then(()=>{if(this.page==='brief')this.audio.line(i,0)});
 }
 operators(){
  this.panel('operators','Operators','<div class="grid flow">'+S.names.map((t,i)=>btn('opt-operator-'+i,'<span style="background:'+['#72735b','#3b5453','#64554d'][i]+';padding:.56em"><i class="logo"></i></span>'+tag(['Ranger green','Deep teal','Coyote brown'][i])+'<h3>'+t+'</h3><small>'+['Squad leader','Signals officer','Combat scout'][i]+'</small>','tile '+(this.cfg.operator===i?'on':''))).join('')+'</div><div class="between"><p>Your callsign and sleeve colour change with the operator.</p>'+primary('armory','Loadout')+'</div>');
 }
 armory(){
  const c=this.cfg,p=this.profile,w=S.load(c.primary,c.kit),arm=S.guns.slice(0,6);
  this.panel('armory','Loadout','<div class="split flow"><div class="stack"><canvas id="rack"></canvas><div class="between"><h3>'+w.name+'</h3>'+tag(p.wx[w.i]+' weapon XP')+'</div>'+
  '<small>'+w.type+' &nbsp; / &nbsp; '+w.mag+' RDS &nbsp; / &nbsp; '+Math.round(60/w.period)+' RPM &nbsp; / &nbsp; '+w.reload.toFixed(1)+' s reload</small>'+
  '<p>'+w.damage+(w.pellets>1?' × '+w.pellets:'')+' damage · '+w.zoom.toFixed(1)+'× aim · '+w.reach.toFixed(0)+' m full damage · '+(w.kick*1000).toFixed(0)+' recoil</p></div>'+
  '<section>'+tag('Primary weapon')+'<div class="grid" style="margin:.53em 0">'+arm.map((v,j)=>{
   let locked=j===5&&p.xp<300||j===3&&p.xp<180;
   return btn(locked?'locked-'+(j===5?300:180):'opt-primary-'+j,v.name+(locked?' <small>'+ (j===3?180:300)+' XP</small>':''),'pill '+(c.primary===j?'on':''));
  }).join('')+'</div>'+this.select('kit','Attachment',S.attachments)+this.select('skin','Finish',S.skins)+this.select('gear','Equipment',['Frag grenade','Medical kit'])+
  '<div class="entry">Secondary <span>Tern P9 &nbsp; / &nbsp; 13</span></div></section></div>'+
  '<div class="between"><small>Drag weapon to rotate &nbsp; / &nbsp; All guns available in training</small>'+primary(this.g?'pause':c.zone==='battle'?'battle':'home','Equip')+'</div>');
  this.displayGun(w.i);
  for(let el of ui.querySelectorAll('select'))el.addEventListener('change',()=>this.armory());
 }
 displayGun(id){
  if(this.rack)this.rack.dispose();
  let el=$('rack');if(!el)return;
  let scene=new T.Scene(),cam=new T.PerspectiveCamera(32,el.clientWidth/Math.max(1,el.clientHeight),.01,10);
  cam.position.set(0,.02,Math.max(.851,2.12/cam.aspect));
  if(!this.bench)this.bench=new T.WebGLRenderer({alpha:true,antialias:true});
  let r=this.bench;r.outputEncoding=T.sRGBEncoding;r.setSize(el.clientWidth*1.45,el.clientHeight*1.45,false);
  el.width=el.clientWidth*1.45;el.height=el.clientHeight*1.45;
  let group=new T.Group(),model=S.model('gun'+id,new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.34}),this.cfg.skin,this.cfg.operator);
  model.position.set(0,.058,.14);model.pieces[3].visible=this.cfg.kit===3;
  for(let k of [4,5])if(model.pieces[k])model.pieces[k].visible=false;
  group.add(model);scene.add(group);
  const light=new T.DirectionalLight(0xffe2c9,2.93);light.position.set(-3,3,3);
  const rim=new T.DirectionalLight(0xe1ecff,2.4);rim.position.set(2,3,-4);
  scene.add(light,rim,new T.HemisphereLight(0xe4f5ff,0xb89d86,1.47));
  const draw=()=>{r.render(scene,cam);let c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);c.drawImage(r.domElement,0,0)};
  group.rotation.set(.1,-1.24,.11);draw();
  el.onpointerdown=e=>el.setPointerCapture(e.pointerId);
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId)){group.rotation.y+=e.movementX*.018;draw()}};
  this.rack={dispose:()=>S.release(scene)};
 }
 profilePage(){
  const p=this.profile,wins=p.wins,targets=[[p.kills,10,'First watch'],[p.heads,5,'Dead centre'],[wins,3,'Vanguard'],[missions.filter((_,i)=>p.missions&1<<i).length,6,'Last light']];
  this.panel('profile',this.name+' &nbsp; / &nbsp; '+this.rank,'<div class="flow"><div class="statbar">'+data('Level',this.level)+data('Experience',p.xp)+data('Kills',p.kills)+data('Deaths',p.deaths)+data('Wins',p.wins)+data('Accuracy',Math.round(p.hits*100/Math.max(1,p.shots))+'%')+'</div>'+
   '<div class="split"><section>'+tag('Challenges &nbsp; / &nbsp; +100 XP each')+targets.map(([v,t,n])=>'<div class="entry">'+n+'<span>'+Math.min(v,t)+' / '+t+(v>=t?' ✓':'')+'</span></div>').join('')+
   '</section><section>'+tag('Match history')+(p.logs.length?p.logs.map(l=>'<div class="entry"><span>'+safe(l.name)+'</span><small>'+safe(l.result)+' &nbsp; '+l.k+'/'+l.d+'</small></div>').join(''):'<p>Complete a match to see your results.</p>')+'</section></div></div>');
 }
 slider(k,label,a,b,value=this.cfg[k]){return '<label class="entry"><span>'+label+' <output id="'+k+'Out">'+value+'</output></span><input data-setting="'+k+'" type="range" min="'+a+'" max="'+b+'" value="'+value+'"></label>'}
 check(k,label){return '<label class="entry">'+label+'<input type="checkbox" data-setting="'+k+'" '+(this.cfg[k]?'checked':'')+'></label>'}
 settings(){
  this.control.reset();this.panel('settings','Settings','<div class="split flow"><section>'+tag('Controls')+this.slider('sense','Sensitivity',20,190)+this.slider('accel','Acceleration',0,100)+this.slider('size','Button scale',72,135)+this.check('touch','Touch buttons')+this.check('left','Left-handed layout')+this.check('gyro','Gyro aim, if supported')+this.check('haptics','Haptic feedback')+'</section><section>'+tag('Graphics & sound')+this.select('quality','Graphics',['Low','Medium','High','Ultra'])+this.select('fps','Frame cap',[30,45,60,90],[30,45,60,90])+this.slider('fov','Field of view',51,83)+this.check('auto','Adaptive resolution')+this.check('stats','Show frame rate')+this.slider('audio','Master volume',0,100)+this.check('music','Match score')+'</section></div>'+
   '<div class="between">'+btn('edit','Customize HUD','choice')+btn('help','Controls','choice')+primary(this.g?'pause':'home','Done')+'</div>',this.g?'pause':'home',this.g?'Pause menu':'Operations');
 }
 pick(k){
  this.picked=k;$('picked').innerHTML=this.slider('unit',k==='joy'?'Move':k,65,138,Math.round((this.cfg.layout[k]?.[3]||1)*100));
 }
 edit(){
  this.change('touch',true);this.show('edit','<div class="editor"><span id="picked"></span>'+btn('resetHUD','Reset','pill')+btn('settings','Save','pill')+'</div>',false);
  this.control.build(true);this.pick('fire');
 }
 help(){
  this.panel('help','Controls','<div class="split flow"><section>'+tag('Touch')+
   [['joy','Left thumb moves. Drag the right side to aim.'],['fire','Hold and drag to fire and track. Tap again for semi-auto.'],['ads','Toggle sights.'],['sprint','Toggle sprint, then move forward.'],['crouch','Crouch or slide while sprinting.'],['prone','Go prone or stand up.'],['jump','Jump or mantle low cover.'],['ride','In Vesper, toggle the trail bike. Move forward to accelerate.'],['chart','Open the field map to pin a route or fast travel.'],['cycle','Cycle all primary weapons at the range.']].map(([i,t])=>'<div class="entry"><span>'+icon(i)+t+'</span></div>').join('')+'</section>'+
   '<section>'+tag('Desktop / touch')+
   [['swap','Q    Switch to the sidearm or back'],['reload','R    Reload'],['gear','G    Use grenade or kit'],['select','V    Change fire mode on automatic guns'],['inspect','I    Inspect'],['list','Tab    Scoreboard'],['pause','P    Pause']].map(([i,t])=>'<div class="entry"><span>'+icon(i)+t+'</span></div>').join('')+
   '<p>Click to capture the mouse. WASD moves, Shift sprints, Space vaults, C crouches or slides, Z goes prone, T rides the bike or cycles range weapons. M opens the map. Hold right mouse or E to aim. Left mouse or F fires.</p></section></div>',this.g?'pause':'home');
 }
 click(key){
  const [k,v,n]=key.split('-');
  if(S.command(this,k,v))return;
  if(k==='zone'){this.change('zone',v);return this.home()}
  if(k==='opt'){this.change(v,+n);return this.click(this.page)}
  if(k==='brief')return this.brief(+v);
  if(k==='locked')return this.note('Unlock at '+v+' XP. Try it now on the range.');
  switch(k){
   case 'skip':return this.finishCut();
   case 'home':return this.home();
   case 'classic':return window.AndroidGame?.classic();
   case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>this.note('Fullscreen is unavailable'));return;
   case "settings":this.save();return this.settings();
   case 'armory':return this.armory();
   case 'help':return this.help();
   case 'operators':return this.operators();
   case 'profile':return this.profilePage();
   case 'edit':return this.edit();
   case 'resetHUD':this.cfg.layout={};this.cfg.size=100;this.save();return this.edit();
   case 'coast':return this.start(6);
   case 'training':return this.start(0);
   case 'battle':return this.battle();
   case 'story':return this.story();
   case 'mission':if(this.profile.resume===this.cfg.chapter)this.profile.resume=-1;this.save();return this.start(5);
   case 'continue':return this.start(5,true);
   case 'next':return this.briefNext();
   case 'local':return this.start(this.cfg.mode);
   case 'pause':return this.pause();
   case 'score':return this.pause(true);
   case 'resume':return this.resume();
   case 'again':return this.start(this.g.mode,this.g.mode===5&&this.profile.resume===this.g.chapter);
   case 'online':return this.online();
   case 'connect':return this.connect();
   case 'disconnect':this.net?.close();this.net=null;return this.battle();
  }
 }
 briefNext(){let i=this.g.chapter+1;this.leave();this.brief(i)}
 options(mode,resume){
  const c=this.cfg;
  return {mode,chapter:c.chapter,map:mode?c.map:0,primary:c.primary,kit:c.kit,gear:c.gear,name:this.name,
   size:c.sizeTeam,tier:c.tier,seconds:c.duration,limit:mode===3?120:mode===2?20:25,resume};
 }
 leave(){
  document.body.classList.remove('roaming','scenic');
  this.cine=null;this.active=false;this.net?.close();this.net=null;this.g=null;this.control?.reset();this.audio?.stop();
  if(document.pointerLockElement)document.exitPointerLock();
  document.body.classList.remove('play');this.view?.close();this.save();
 }
 async start(mode,resume=false,remote=null){
  if(!remote)this.leave();
  this.show('loading','<div class="loading"><i class="logo"></i>'+modes[mode]+'<small>Preparing field assets…</small></div>');
  try{
   this.audio.start();
   if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission&&this.cfg.gyro)
    DeviceMotionEvent.requestPermission().catch(()=>this.note('Motion input unavailable'));
   await this.ready;
   if(mode===6)await Promise.all(['weather','craft','ground','botany','boughs'].map(async k=>{
    if(this.assets[k]?.naturalWidth)return;
    let im=this.assets[k]=new Image();im.src=window.ART?.[k]||'assets/'+k+'.png';await im.decode();
   }));
   if((mode===5?missions[this.cfg.chapter][1]:remote?.map??this.cfg.map)===3){
    await Promise.all(['alpine','firs'].map(async k=>{
     if(this.assets[k]?.naturalWidth)return;
     const im=this.assets[k]=new Image();im.src=window.ART?.[k]||'assets/'+k+'.png';await im.decode();
    }));
   }
   if(!this.view)this.view=new S.View($('screen'),this.assets);
   let g=this.g=remote||(mode===6?new S.Expedition(this.options(mode,resume),this.profile.vesper):new S.Match(this.options(mode,resume)));
   this.hit=this.reward=this.from=0;this.feed=[];this.recorded=false;this.active=false;
   this.earned=0;this.frags=Array(7).fill(0);
   this.view.load(g,this.cfg);document.body.classList.add('play');this.oldQuality=this.cfg.quality;this.view.draw(.016);
   if(this.audio.ready)await this.audio.ready;
   if(this.g!==g)return;
   // Commit the first rendered frame underneath the loading mask.
   await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
   if(this.g!==g)return;
   if(mode===5&&!resume)this.cut(false);
   else {this.resume();if(mode===5)this.audio.line(g.chapter,1)}
  }catch(e){
   console.error(e);this.leave();this.panel('fail','Unable to launch','<p>'+safe(e.message)+' · Enable WebGL and update the browser or Android System WebView.</p>'+primary('home','Return'));
  }
 }
 cut(outro){
  this.active=false;this.control.reset();
  if(document.pointerLockElement)document.exitPointerLock();
  const g=this.g,m=missions[g.chapter],idx=outro?2:0;
  this.cine={outro,start:performance.now(),length:outro?8.4:7.3};
  $('overlay').getContext('2d').clearRect(0,0,$('overlay').width,$('overlay').height);
  this.audio.ambient();this.audio.line(g.chapter,idx);
  this.show('cinema','<div class="cinema"><div>'+tag(outro?'Extraction   /   '+m[2]:m[2])+'<h2>'+(outro?'Signal restored':m[0])+'</h2></div>'+btn('skip','Skip '+icon('arrow'),'choice')+'<div class="speak"><span class="accent">'+m[3].toUpperCase()+'</span> &nbsp; '+m[outro?6:4]+'</div></div>',false);
 }
 finishCut(){
  const c=this.cine;if(!c)return;this.cine=null;
  if(c.outro){this.end();return}
  this.g.radioTime=3;this.view.draw(.016);this.resume();
 }
 pause(scores=false){
  if(!this.g)return;
  document.body.classList.remove('scenic');this.active=false;this.control.reset();this.audio.stop();if(this.cfg.gyro)window.AndroidGame?.motion(false);
  if(this.net)this.net.send({op:'idle'});
  if(document.pointerLockElement)document.exitPointerLock();
  const g=this.g;
  if(g.world)return scores?S.tactical(this):S.fieldMenu(this,btn,primary);
  if(scores)return this.panel('scores','Scoreboard','<div class="flow">'+this.table()+'</div><div class="between">'+btn('pause','Options','pill')+primary('resume','Return')+'</div>','resume','Back');
  this.panel('pause',this.net?'Field menu':'Paused','<div class="between"><h3>'+modes[g.mode]+' &nbsp; / &nbsp; '+maps[g.map]+'</h3>'+tag(this.net?'Live match continues':g.mode===0?'Practice session':g.mode===5?g.objective:S.clock(g.remaining))+'</div>'+
   '<div class="tiles flow">'+btn('score','Scoreboard','tile')+btn('settings','Settings','tile')+btn('help','Controls','tile')+(this.net?'':btn('again',g.mode===5?'Retry section':'Restart','tile'))+'</div>'+
   '<div class="between">'+btn('home','Leave operation','pill')+primary('resume','Resume')+'</div>','resume','Resume');
 }
 resume(){
  if(!this.g)return;
  if(this.oldQuality!==this.cfg.quality){this.view.load(this.g,this.cfg);this.oldQuality=this.cfg.quality}
  document.body.classList.toggle('roaming',!!this.g.world);document.body.classList.toggle('scenic',!!this.g.noHUD);
  this.show('play','',false);this.view.size();this.control.build();if(this.cfg.gyro)window.AndroidGame?.motion(true);this.audio.ambient();
  this.active=true;this.last=performance.now();this.budget=0;
 }
 table(){
  const g=this.g;
  return '<table><thead><tr><th>Operator</th><th>Team</th><th>Kills</th><th>Deaths</th><th>Points</th></tr></thead><tbody>'+
   [...g.players].sort((a,b)=>b.points-a.points).map(p=>'<tr class="'+(p===g.me?'mine':'')+'"><td>'+safe(p.name)+(p===g.me?'  •  YOU':p.bot?'  /  AI':'')+'</td><td class="'+(p.team===g.me.team?'ally':'foe')+'">'+(g.mode===2?'Solo':p.team?'Veil':'Shadow')+'</td><td>'+p.kills+'</td><td>'+p.deaths+'</td><td>'+p.points+'</td></tr>').join('')+'</tbody></table>';
 }
 end(lost=false){
  const g=this.g,p=g.me,d=this.profile;
  if(this.recorded)return;
  this.active=false;this.recorded=true;this.control.reset();this.audio.stop();
  if(document.pointerLockElement)document.exitPointerLock();
  const won=g.winner===p.team,title=lost?'Mission failed':g.mode===5?'Mission complete':g.winner===-1?'Draw':won?'Victory':'Defeat';
  if(!lost){
   d.kills+=p.kills;d.deaths+=p.deaths;d.shots+=p.shots;d.hits+=p.hits;d.heads+=p.heads;
   if(won)d.wins++;
   if(g.mode===5){d.missions|=1<<g.chapter;if(d.resume===g.chapter)d.resume=-1}
   this.earned=p.kills*35+p.heads*15+(g.mode===5?350:won?160:60);
   for(let j=0;j<7;j++)d.wx[j]+=this.frags[j]*50;
   [d.kills>=10,d.heads>=5,d.wins>=3,d.missions===63].forEach((done,i)=>{if(done&&!(d.bonus&1<<i)){d.bonus|=1<<i;this.earned+=100}});
   d.xp+=this.earned;
   d.logs.unshift({name:g.mode===5?missions[g.chapter][0]:modes[g.mode],result:title,k:p.kills,d:p.deaths});d.logs=d.logs.slice(0,12);this.save();
   if(g.mode===5&&g.chapter!==5)this.audio.line(g.chapter,2);
  }
  let result=g.mode===5&&!lost?'<p class="banner">'+missions[g.chapter][6]+'</p>':'';
  this.panel(lost?'lost':'result',title,'<div class="between">'+tag(g.mode===5?missions[g.chapter][0]:modes[g.mode]+'  /  '+maps[g.map])+
   '<h3>'+(g.mode===5||g.mode===2?'':g.score.map(Math.floor).join(' &nbsp; — &nbsp; ')+' &nbsp; ')+'<span class="accent">+'+this.earned+' XP</span></h3></div><div class="flow">'+result+this.table()+'</div>'+
   '<div class="between">'+btn('home','Operations','choice')+(this.net?'':g.mode===5&&won&&g.chapter<5?primary('next','Next mission'):primary('again',lost?'Retry section':'Play again'))+'</div>');
  this.net?.close();this.net=null;
 }
 action(k){if(this.g?.world&&k==='cycle'){this.control.ads=this.control.fire=this.control.sprint=false;for(const k of ['ads','sprint'])this.control.buttons[k]?.classList.remove('hot')}if(this.net)this.net.send({op:'action',key:k});else S.action(this.g,this.g.me,k)}
 events(){
  const g=this.g;
  for(let e of g.events){
   const p=g.players.find(q=>q.id===e.id),self=p===g.me,target=g.players.find(q=>q.id===e.target);
   if(e.type==='journal'){this.note(e.text);this.audio.play('radio',.18);continue}
   if(e.type==='save'){this.save();continue}
   if(e.type==='bonus'){
    this.profile.xp+=e.value;if(e.gun!=null){this.profile.kills++;this.profile.wx[e.gun]+=50}
    this.save();this.audio.play('ping',.45);continue
   }
   this.view.event(e);this.audio.event(e);
   if(e.type==='hit'&&target===g.me)this.from=p;
   if((e.type==='hit'||e.type==='target')&&self){
    this.hit=.19;this.lethal=!!e.dead;
    if(e.type==='target'){this.reward=.74;this.rewardText='+25   PLATE'}
   }
   if(e.type==='shot'&&self&&this.cfg.haptics&&this.cfg.touch){
    if(window.AndroidGame?.pulse)window.AndroidGame.pulse();else navigator.vibrate?.(12);
   }
   if(e.type==='kill'&&target&&p){
    this.feed.push({t1:p.name+'   /   '+guns[e.weapon].name+'   /   '+target.name,color:p.team===g.me.team?'#b4eaff':'#ffb29b',t:g.time+4.2});
    this.feed=this.feed.slice(-5);
    if(self&&p!==target){this.reward=1.25;this.rewardText=e.head?'+100   HEADSHOT':'+100   ELIMINATION';this.frags[e.weapon]++}
   }
   if(e.type==='checkpoint'){
    this.profile.resume=g.chapter;this.save();this.note('Checkpoint saved');this.audio.line(g.chapter,1);
   }
   if(e.type==='lost'){this.end(true);break}
  }
  g.events.length=0;
 }
 frame(now){
  requestAnimationFrame(this.frame);
  if(this.cine){
   const u=(now-this.cine.start)/(1000*this.cine.length);
   if(u>=1)this.finishCut();else this.view.fly(Math.max(0,u),this.cine.outro);
   return;
  }
  if(!this.active)return;
  const elapsed=(now-this.last)/1000;
  if(elapsed<1/this.cfg.fps-.0016)return;
  this.last=now;
  let t=Math.min(.115,elapsed),g=this.g,p=g.me;
  const input=this.control.sample();
  if(this.net){this.net.update(input,now);p.input=input}
  else{
   p.input=input;this.budget+=t;
   while(this.budget>=1/90){g.tick(1/90);this.budget-=1/90}
  }
  this.hit-=t;this.reward-=t;
  this.events();
  if(!this.active)return;
  if(g.world)this.audio.field(g);
  this.view.draw(t);S.hud(this);this.view.adapt(elapsed);
  if(g.finished){if(g.mode===5&&g.chapter===5)this.cut(true);else this.end()}
 }
}
S.networkUI?.(Game,btn,primary,tag,safe);
window.game=new Game();window.game.boot().catch(e=>{console.error(e);ui.textContent=e.message});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!window.AndroidGame&&!window.ART)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})(SF,THREE);
