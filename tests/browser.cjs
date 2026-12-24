const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('path'), root=process.cwd();
const url=process.env.TARGET||'http://127.0.0.1:8121/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const p=await b.newPage({viewport:{width:888,height:412},hasTouch:true});
 let errors=[];p.on('pageerror',m=>{errors.push(m);console.log(m)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))});
 try{
  await p.goto(url);await p.waitForFunction(()=>window.game?.page==='home');await p.evaluate(()=>document.fonts.ready);
  const click=async k=>p.locator('[data-do="'+k+'"]').first().tap({timeout:90000});
  async function shot(n){await p.screenshot({path:root+'/build/'+n+'.jpg',quality:94,timeout:60000})}
  await shot('menu');await click('settings');await shot('settings');
  await p.selectOption('[data-setting=quality]','0');await click('edit');await shot('edit');
  await click('settings');await click('home');await click('zone-battle');await click('battle');await shot('battle');
  await click('home');await click('armory');await shot('armory');await click('opt-primary-1');await click('battle');await click('home');
  await p.reload();await p.waitForFunction(()=>window.game?.page==='home');
  assert.equal(await p.evaluate(()=>game.cfg.primary),1);
  await click('zone-training');await click('training');await p.waitForFunction(()=>game.active,undefined,{timeout:60000});
  console.log('launched',await p.evaluate(()=>[game.page,game.cfg.quality,game.g.me.gun.name,game.view.r.info.render.calls,Object.keys(game.audio.samples).length]));
  await shot('live');await p.evaluate(()=>{game.pause();});await shot('pause');await click('score');await shot('score');
  assert.equal(errors.length,0);console.log('Menu, settings, HUD editor, match setup, loadout, persistence, launch, pause and scoreboard OK');
 }finally{await b.close()}
})().catch(e=>{console.log(e);process.exit(1)})
