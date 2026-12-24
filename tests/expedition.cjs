const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:854,height:393},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(120000);
  p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,400));errors.push(m.text().slice(0,190))}});p.on('pageerror',e=>{console.log(e);errors.push(e.message)});
  if(!process.env.TARGET)await p.route('https://shadowfall.invalid/**',r=>r.fulfill({path:path.join(process.env.PACKED||'web',new URL(r.request().url()).pathname)}));
  await p.goto(process.env.TARGET||'https://shadowfall.invalid/index.html');
  const tap=key=>p.locator('[data-do="'+key+'"]').first().tap();
  const page=s=>p.waitForFunction(s=>game.page===s,s);
  await page('home');
  await p.evaluate(()=>{game.cfg.quality=0;game.cfg.fps=30;game.cfg.haptics=false;game.cfg.auto=false;});
  await tap('coast');await p.waitForFunction(()=>game.active&&game.g.time>0);
  const ready=await p.evaluate(()=>{game.frame=()=>{};return [game.g.world,Object.keys(game.audio.samples).length,game.g.me.x,game.control.node.childElementCount]});
  assert(ready[0]&&ready[1]===44&&ready[3]>10);console.log('Live frame, field, audio and buttons',ready);
  const tick=async n=>p.evaluate(n=>{const a=game,g=a.g;for(let i=0;i<n;i++){g.me.input=a.control.sample();g.tick(1/90)}a.events();a.audio.field(g);a.view.draw(.028);SF.hud(a);return a.view.r.getContext().getError()},n);
  await p.locator('.key.cycle').tap();assert(await p.evaluate(()=>game.g.me.ride));
  assert.equal(await tick(5),0);
  await p.locator('.key.cycle').tap();assert(!(await p.evaluate(()=>game.g.me.ride)));
  await tick(6);await p.locator('.key.fire').tap();await tick(11);
  assert(await p.evaluate(()=>game.g.me.shots>0));await p.locator('.key.reload').tap();
  assert(await p.evaluate(()=>game.g.me.reload>0));
  await p.locator('.key.list').tap();await page('scores');
  await tap('site-2');await tap('mark-2');await page('play');
  assert.equal(await p.evaluate(()=>game.g.pin),2);
  await p.locator('.key.pause').tap();await page('pause');await tap('peace');await tap('weather');
  assert(await p.evaluate(()=>game.g.peace&&game.g.chart.weather===1));
  await tap('score');await page('scores');await tap('site-0');await tap('travel-0');await page('play');
  await p.keyboard.down('w');await tick(128);await p.keyboard.up('w');await tick(175);
  let done=await p.evaluate(()=>[game.g.link,game.profile.xp,game.g.me.health,game.g.pin]);console.log('Bike mount/dismount, shoot, reload, chart, pin, patrol and weather choices, travel and relay restore',done);
  assert(done[0]===1&&done[1]>=125&&done[2]===100);
  await p.locator('.key.pause').tap();await tap('scenic');await tick(2);
  assert(await p.evaluate(()=>game.g.noHUD&&!game.view.current.visible));
  await p.locator('.key.pause').tap();await tap('home');await page('home');
  await p.reload();await page('home');
  assert(await p.evaluate(()=>game.profile.vesper.link===1&&game.profile.vesper.peace&&game.profile.xp>=125));
  console.log('Photo view, return, reload and progression passed');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
