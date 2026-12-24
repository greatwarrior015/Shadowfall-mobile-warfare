(function(S){
'use strict';
const {min,max,sin,cos,PI,floor,hypot,atan2}=Math,{places,bits,clamp}=S;
function relief(m){
 if(m.atlas)return m.atlas;
 const ca=document.createElement('canvas');ca.width=ca.height=513;const c=ca.getContext('2d'),im=c.createImageData(513,513),h=m.h;
 for(let k=0;k<h.length;k++){
  let y=h[k],z=k*4,light=clamp(.91+.048*((h[k+1]||0)-(h[k-1]||0)+(h[k+513]||0)-(h[k-513]||0)),.51,1.42);
  let t=y<0?[20,66+max(-21,y),82+max(-25,y)]:y<4?[142,137,99]:y<54?[65,95,76]:y<120?[86,107,92]:y<168?[119,127,113]:[166,170,162];
  if(y>0&&(y%20)<1.1)light*=.78;
  for(let i=0;i<3;i++)im.data[z+i]=light*t[i];im.data[z+3]=255;
 }
 c.putImageData(im,0,0);c.translate(256,256);c.scale(.25,.25);
 for(let a of [...m.roads,[{x:-175,z:64},{x:175,z:64}]]){
  c.lineWidth=5;c.strokeStyle='#fce0aba0';c.beginPath();for(let p of a)c.lineTo(p.x,p.z);c.stroke();
 }
 c.fillStyle='#ebdfc9';for(let o of m.houses)c.fillRect(o.x-o.w/2,o.z-o.d/2,o.w,o.d);
 return m.atlas=ca;
}
function tactical(a,selected=a.g.pin){
 const g=a.g,p=g.me,m=g.level,o=places[selected],d=o||g.marker;
 const btn=(action,title,cl='pill')=>'<button data-do="'+action+'" class="'+cl+'">'+title+'</button>';
 const color=['#ffd388','#73e3c5','#e7e9e4'];
 a.show('scores',a.head('resume','Return to coast')+'<div class="atlas"><aside><small>REGION 01 &nbsp; / &nbsp; NORTHERN ISLES</small><h2>Vesper Coast</h2>'+
  '<div class="mapstats"><strong>'+bits(g.seen)+'</strong> / 12 places &nbsp;&nbsp; <strong>'+bits(g.link)+'</strong> / 12 relays</div>'+
  '<div class="atlaslist flow">'+places.map(s=>btn('site-'+s.id,'<b>'+String(s.id+1).padStart(2,'0')+'</b> '+s.name+'<i>'+(g.link&1<<s.id?'✓':g.seen&1<<s.id?'●':'')+'</i>',s===o?'sel':'place')).join('')+'</div></aside>'+
  '<div class="chart"><canvas id="atlas" width="1024" height="1024" aria-label="Map. Tap to place a waypoint"></canvas></div>'+
  '<aside class="fieldinfo"><small>'+(o?g.link&1<<o.id?'RELAY ONLINE':g.seen&1<<o.id?'DISCOVERED':'UNEXPLORED':'NAVIGATION')+'</small><h3>'+(o?o.name:d?'Pinned waypoint':'Choose a place')+'</h3>'+
  '<p>'+(o?o.desc:'Select a location or tap the topographic map to pin a destination.')+'</p>'+
  (d?'<div class="code">'+Math.round(S.dist(p,d))+' m away &nbsp; / &nbsp; '+Math.round(d.y)+' m ASL</div>':'')+
  '<div class="tools">'+(o?btn('mark-'+o.id,'Track relay','primary'):'')+(o&&g.seen&1<<o.id?btn('travel-'+o.id,'Fast travel'):'')+
  (g.marker?btn('unpin','Clear waypoint'):'')+'</div><div class="fieldhint">Stand by the green terminal to restore each relay and replenish your kit. Travel unlocks on discovery.</div></aside></div>');
 let can=document.getElementById('atlas'),c=can.getContext('2d');
 c.drawImage(relief(m),0,0,1024,1024);c.font='21px Code';c.fillStyle='#f5f7edd6';c.textAlign='center';
 for(let i=0;i<8;i++){
  c.strokeStyle='#dceee522';c.strokeRect(i*128,0,128,1024);c.strokeRect(0,i*128,1024,128);
  c.fillText('ABCDEFGH'[i],i*128+64,28);c.fillText(i+1,20,i*128+69);
 }
 c.save();c.translate(512,512);c.scale(.5,.5);
 if(d){c.strokeStyle='#ffca72';c.lineWidth=4;c.setLineDash([13,10]);c.beginPath();c.moveTo(p.x,p.z);c.lineTo(d.x,d.z);c.stroke();c.setLineDash([])}
 for(let s of places){
  let active=o===s;
  c.beginPath();c.arc(s.x,s.z,active?51:40,0,PI*2);c.fillStyle='#0c1b1e';c.fill();
  c.strokeStyle=color[active?0:g.link&1<<s.id?1:2];c.lineWidth=active?10:4;c.stroke();
  c.fillStyle=c.strokeStyle;c.font='bold 42px Head';c.fillText(String(s.id+1).padStart(2,'0'),s.x,s.z+14);
 }
 if(!o&&d){c.strokeStyle=color[0];c.lineWidth=8;c.beginPath();c.arc(d.x,d.z,21,0,7);c.stroke()}
 c.translate(p.x,p.z);c.rotate(p.yaw);c.beginPath();c.moveTo(0,-56);c.lineTo(-26,18);c.lineTo(0,5);c.lineTo(26,18);c.closePath();c.fillStyle='#95e6ff';c.fill();c.lineWidth=4;c.strokeStyle='#0a242a';c.stroke();c.restore();
 c.fillStyle='#edeeea';c.fillRect(44,974,125,5);c.textAlign='left';c.fillText('250 m',44,962);c.fillText('N ↑',936,62);
 can.onclick=e=>{
  let r=can.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2048-1024,z=(e.clientY-r.top)/r.height*2048-1024;
  const place=m.town(x,z);
  if(hypot(place.x-x,place.z-z)<67)return tactical(a,place.id);
  g.target(-1,{x,z,y:max(0,m.sample(x,z)),name:'Waypoint'});a.save();tactical(a,-1);
 };
}
function fieldMenu(a,btn,primary){
 const g=a.g,c=g.chart;
 a.panel('pause','Vesper Coast','<div class="between"><h3>'+g.nearest.name+'</h3><span class="code">'+bits(g.link)+' / 12 RELAYS &nbsp; · &nbsp; '+a.profile.xp+' XP</span></div>'+
  '<div class="tiles flow">'+btn('score','Field map','tile')+btn('peace',g.peace?'Patrols off':'Patrols on','tile')+btn('weather','Sky &nbsp; '+['Changing','Clear','Rain'][c.weather||0],'tile')+btn('settings','Settings','tile')+
  btn('scenic',g.noHUD?'Show HUD':'Photo view','tile')+btn('recall','Return to base','tile')+'</div>'+
  '<div class="fieldnote">Press T or tap the bike to ride. M opens your map. In photo view, move and look as usual. Pause to restore the HUD.</div>'+
  '<div class="between">'+btn('home','Save and leave','pill')+primary('resume','Resume')+'</div>','resume','Resume');
}
function command(a,k,v,button){
 const g=a.g;if(!g?.world)return false;
 switch(k){
 case 'site':tactical(a,+v);break;
 case 'mark':g.target(+v);a.save();a.resume();break;
 case 'travel':case 'recall':if(!g.go(k==='recall'?0:+v)){a.note('Unavailable during recovery');return true}
  a.save();a.view.lastY=g.me.y+1.64;a.resume();break;
 case 'peace':g.peace=!g.peace;g.save();a.save();a.pause();break;
 case 'weather':g.chart.weather=((g.chart.weather||0)+1)%3;g.setWeather();a.save();a.pause();break;
 case 'scenic':g.noHUD=!g.noHUD;a.resume();break;
 case 'unpin':g.target(-1,null);a.save();a.resume();break;
 default:return false;
 }
 return true;
}
function compass(a,C){
 const {c,w,h,x,u,ring,text,rect,line,bg,white,blue,red,amber}=C;
 const g=a.g,p=g.me,m=g.level,place=g.nearest;
 if(g.noHUD)return;
 const cx=77*u,cy=72*u,r=54*u,mark=g.marker;
 c.save();ring(cx,cy,r,bg,true);c.clip();c.translate(cx,cy);c.rotate(-p.yaw);c.scale(.78*u,.78*u);c.translate(-p.x,-p.z);
 c.drawImage(relief(m),-1024,-1024,2052,2052);
 for(let o of m.houses)if(S.dist(o,p)<90)rect(o.x-o.w/2,o.z-o.d/2,o.w,o.d,'#ddd4b9');
 for(let q of g.players)if(q.alive&&!q.offline&&q!==p&&S.dist(p,q)<60&&(q.fx||S.dist(p,q)<20))ring(q.x,q.z,3,red,true);
 if(mark)ring(mark.x,mark.z,4,amber,true);
 c.restore();ring(cx,cy,r,'#ffffffb0');
 c.beginPath();c.moveTo(cx,cy-9*u);c.lineTo(cx-6*u,cy+6*u);c.lineTo(cx,cy+3*u);c.lineTo(cx+6*u,cy+6*u);c.fillStyle=white;c.fill();
 const local=S.dist(p,place)<place.r+50;
 text(local?place.name.toUpperCase():p.swim?'NORTH CHANNEL':'VESPER COAST',cx,143*u,14);
 const yaw=((p.yaw*180/PI)%360+360)%360;
 for(let i=floor(yaw/15)-5;i<=floor(yaw/15)+5;i++){
  let s=x+(i*15-yaw)*u*2.42,n=(i+24)%24;
  line(s,15*u,s,(n%3===0?23:19)*u,'#ffffffb3',1.2);
  if(n%3===0)text(['N','NE','E','SE','S','SW','W','NW'][n/3],s,32*u,13,n===0?amber:white);
 }
 rect(x-1.6*u,8*u,3.2*u,15*u,amber);
 let msg='';if(mark){
  let delta=atan2(mark.x-p.x,p.z-mark.z)-p.yaw;
  const off=clamp(atan2(sin(delta),cos(delta))*126*u,-x*.53,x*.53);
  let range=S.dist(p,mark);
  msg=(cos(delta)<-.18?(sin(delta)>0?'↷  ':'↶  '):'')+mark.name.toUpperCase()+'     '+Math.round(range)+' M';
  const a=x+off,b=62*u,sz=max(50,msg.length*3.55)*u;
  rect(clamp(a,sz+2,w-sz-2)-sz,b-11*u,2*sz,22*u,bg);
  text(msg,clamp(a,sz+2,w-sz-2),b,13,amber);
  c.save();c.translate(a,b+13*u);c.rotate(PI/4);rect(-3*u,-3*u,6*u,6*u,amber);c.restore();
 }
 if(a.cfg.stats)text((a.view.fps||'—')+' FPS',147*u,30*u,12,white,'left','Code');
 if(g.signal>0){text('RESTORING RELAY',x,h*.623,16,white);rect(x-79*u,h*.65,158*u,4*u,bg);rect(x-79*u,h*.65,158*u*g.signal/1.65,4*u,amber)}
 else if(g.range<3.6&&p.ride)text('DISMOUNT TO CONNECT',x,h*.65,15,amber);
 else if(g.time<11&&!p.ride&&!p.swim)text((g.link&1?'EXPLORE VESPER COAST':g.range>19&&place.id===0?'RELAY BEHIND THE LOOKOUT':'REACH THE TERMINAL')+'    /    '+(a.cfg.touch?'TAP THE MAP TO PLAN A ROUTE':'M   MAP     T   RIDE'),x,h-72*u,13,white);
 if(p.ride)text(a.cfg.touch?'DRAG STICK TO RIDE   ·   TAP BIKE TO DISMOUNT':'W / S   THROTTLE     A / D   TURN     T   DISMOUNT',x,h-72*u,13,white);
 
}
Object.assign(S,{compass,relief,tactical,fieldMenu,command});
})(SF);
