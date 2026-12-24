const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 let errs=[];
 try{
  const p=await b.newPage({viewport:{width:900,height:420},hasTouch:true});
  p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,360))});p.on('pageerror',m=>errs.push(m.message));
  await p.goto(process.env.TARGET||'http://127.0.0.1:8121/');
  await p.waitForFunction(()=>window.game?.page==='home');
  await p.evaluate(()=>{game.cfg.quality=0;game.cfg.auto=false;game.cfg.fps=30;});
  await p.locator('[data-do=zone-training]').tap();
  await p.locator('[data-do=training]').tap();await p.waitForFunction(()=>game.active,null,{timeout:80000});
  await p.waitForFunction(()=>game.g.time>.25,null,{timeout:90000});
  const client=await p.context().newCDPSession(p);
  const loc=async k=>{let a=await p.locator('.key.'+k).boundingBox();return {x:a.x+a.width/2,y:a.y+a.height/2}};
  const joy=await loc('joy'),fire=await loc('fire'),jump=await loc('jump');
  const touches=[{...joy,id:0},{...fire,id:1},{x:615,y:175,id:2}];
  const dispatch=async type=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:touches});
  await dispatch('touchStart');
  touches[0].y-=40;touches[2].x+=34;await dispatch('touchMove');touches.push({...jump,id:3});await dispatch('touchStart');
  const state=await p.evaluate(()=>[game.control.ids.size,game.control.z,game.control.fire,game.g.me.yaw,game.g.me.y,game.g.me.vy]);console.log('4 fingers',state);assert(state[0]===4&&state[1]>.72&&state[2]&&state[3]>0);
  await p.waitForFunction(()=>game.g.me.shots>=2,null,{timeout:60000});
  await dispatch('touchEnd');
  await p.locator('.key.reload').tap({timeout:40000});
  let res=await p.evaluate(()=>[game.g.me.z,game.g.me.shots,game.g.me.reload,game.control.ids.size,game.control.fire]);console.log('Release and reload',res);
  assert(res[0]<27&&res[1]>=2&&res[2]>0&&res[3]===0&&!res[4]);
  await p.screenshot({path:'build/multitouch.jpg',quality:90,timeout:80000});
  await p.evaluate(()=>game.pause());await p.evaluate(()=>{game.home();game.cfg.mode=1;game.cfg.sizeTeam=2;game.cfg.map=4;return game.start(1)});
  await p.waitForFunction(()=>game.active&&game.g.time>.12,null,{timeout:75000});
  await p.screenshot({path:'build/night.jpg',quality:93,timeout:80000});
  const done=await p.evaluate(()=>{game.g.remaining=.001;game.g.score[0]=7;return game.profile.xp});
  await p.waitForFunction(()=>game.page==='result',null,{timeout:60000});
  assert((await p.evaluate(()=>game.profile.xp))>done);
  await p.screenshot({path:'build/win.jpg',quality:92});await p.reload();
  await p.waitForFunction(()=>window.game?.page==='home');assert((await p.evaluate(()=>game.profile.xp))>done);
  assert.deepEqual(errs,[]);console.log('Touch, match end, and XP persistence passed');
 }finally{console.log(errs.slice(0,3));await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
