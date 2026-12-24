const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:860,height:400},hasTouch:true});
  p.on('console',m=>console.log(m.type(),m.text().slice(0,200)));p.on('pageerror',m=>console.log(m));
  await p.goto(process.env.TARGET||'http://127.0.0.1:8121/');
  await p.waitForFunction(()=>window.game?.page==='home');
  await p.evaluate(()=>{game.cfg.quality=0;game.cfg.auto=false;game.cfg.stats=true;game.cfg.fps=30});
  await p.locator('[data-do=zone-training]').tap();
  await p.locator('[data-do=training]').tap();await p.waitForFunction(()=>game.active,null,{timeout:70000});
  await p.waitForFunction(()=>game.g.time>.26,null,{timeout:80000});
  console.log('render',await p.evaluate(()=>[game.g.time,game.view.r.info.render,game.view.r.getContext().isContextLost(),document.querySelector('#screen').getBoundingClientRect()]));
  await p.screenshot({path:'build/testrange.jpg',quality:93,timeout:60000});
  await p.evaluate(()=>{game.control.do('ads')});
  await p.waitForFunction(()=>game.g.me.aim>.92,null,{timeout:90000});
  await p.screenshot({path:'build/testaim.jpg',quality:94,timeout:60000});
  console.log('ADS rendered');
 }finally{await b.close()}
})()
