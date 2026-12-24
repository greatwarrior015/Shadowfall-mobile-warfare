const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const errors=[];
 try{
  const p=await b.newPage({viewport:{width:1040,height:480},hasTouch:true});p.on('pageerror',e=>{errors.push(e.message);console.log(e)});p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,250));errors.push(m.text().slice(0,250))}});
  await p.goto(process.env.TARGET||require('node:url').pathToFileURL(path.resolve('build/play.html')).href);
  await p.waitForFunction(()=>window.game?.page==='home');
  await p.evaluate(()=>{game.frame=()=>{};game.cfg.quality=1;game.cfg.auto=false;game.cfg.sizeTeam=2;game.audio.start()});
  await p.waitForTimeout(150);
  let res=await p.evaluate(async()=>{
   await game.start(1);
   const {view:v,g}=game;
   if(!v?.g)throw Error(game.page+': '+document.body.innerText);
   Object.assign(g.players[1],{x:1,z:19,yaw:3.2,walk:1.23,speed:3.41});
   Object.assign(g.players[2],{x:2,z:3,yaw:1.23,walk:4,speed:2.5});
   Object.assign(g.players[3],{x:-1,z:15,yaw:2.99,walk:3.4,speed:2});
   const m=v.soldiers.get(1);v.draw(.022);SF.hud(game);
   let near=m.mesh.geometry.index.count/3,far=v.soldiers.get(2).mesh.geometry.index.count/3;
   let values=[near,far,v.r.info.render.calls,v.r.info.render.triangles,v.r.getContext().getError()];
   return values;
  });
  console.log('LOD and stats',res);assert(res[0]===11364&&res[1]===1716&&res[4]===0);
  await p.screenshot({path:'build/detail.jpg',quality:96,timeout:120000});
  await p.evaluate(()=>{let {g,view:v}=game;g.me.input={fire:true,ads:true};g.tick(.02);game.events();v.draw(.02);SF.hud(game)});
  await p.screenshot({path:'build/fire.jpg',quality:95,timeout:120000});
  assert.deepEqual(errors,[]);console.log('Animated player rigs and firing display passed');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
