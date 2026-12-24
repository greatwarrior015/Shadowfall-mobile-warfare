// Exercise the actual packaged HTML/js, fonts & textures in Chromium. This is
// a browser smoke test and does not run Android's Java activity or its sensors.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 let errors=[];
 try{
  const p=await b.newPage({viewport:{width:732,height:348},hasTouch:true});
  p.on('pageerror',e=>{errors.push(e.message);console.log(e)});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text().slice(0,260));console.log(m.text().slice(0,260))}});
  await p.route('https://shadowfall.invalid/**',async route=>{
   const f=new URL(route.request().url()).pathname;
   await route.fulfill({path:path.join(process.env.ASSETS||'web',f)})
  });
  await p.goto('https://shadowfall.invalid/index.html');
  await p.waitForFunction(()=>window.game?.page==='home');
  await p.evaluate(()=>{game.audio.start();game.cfg.quality=0;game.cfg.auto=false;game.cfg.fps=30;game.cfg.sizeTeam=1;game.cfg.touch=true;game.cfg.haptics=false;game.frame=()=>{}});
  await p.waitForTimeout(200);
  for(const [id,w,chapter] of [[0,0,0],[1,1,1],[2,2,3],[3,3,5],[4,4,4]]){
   const stats=await p.evaluate(async ([id,w,chapter])=>{
    game.cfg.chapter=chapter;game.cfg.primary=w;game.cfg.map=id;
    await game.start(5);
    if(!game.cine)throw Error(game.page+': '+document.body.innerText);
    game.view.fly(.44,false);game.finishCut();
    const g=game.g;g.tick(.023);game.view.draw(.024);SF.hud(game);
    const r=game.view.r,gl=r.getContext(),rgba=new Uint8Array(4*48*48);
    gl.readPixels(300,150,48,48,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    let colors=new Set();for(let i=0;i<rgba.length;i+=4)colors.add(rgba[i]*65536+rgba[i+1]*256+rgba[i+2]);
    return [g.map,game.page,g.objective,r.info.render.calls,r.info.render.triangles,colors.size,r.info.memory.textures,gl.getError()];
   },[id,w,chapter]);
   console.log('scene',stats);assert(stats[0]===id&&stats[1]==='play'&&stats[5]>12&&stats[7]===0);
   await p.screenshot({path:'build/scene-'+id+'.jpg',quality:89,timeout:80000});
  }
  await p.evaluate(()=>{game.cfg.chapter=5;game.cfg.primary=5;return game.start(5,true)});
  const res=await p.evaluate(()=>{game.action('swap');game.view.draw(.023);game.cut(true);game.view.fly(.7,true);game.g.winner=0;game.g.finished=true;game.finishCut();return [game.page,game.profile.missions,game.g.me.weapon]});
  assert.deepEqual(res,['result',32,6]);console.log('mission finale, sidearm and result passed');
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
