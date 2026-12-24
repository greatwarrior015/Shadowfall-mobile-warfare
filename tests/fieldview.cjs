const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 let b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files']});
 const p=await b.newPage({viewport:{width:+process.env.W||960,height:+process.env.H||448},hasTouch:true});
 const errors=[];p.on('pageerror',e=>{console.log('Page error',e);errors.push(e.message)});
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&!m.text().includes('stall')){console.log(m.text().slice(0,1100));if(m.type()==='error')errors.push(m.text().slice(0,250))}});
 try{
  if(!process.env.TARGET)process.env.PACKED=process.env.PACKED||"web";
  if(process.env.PACKED){
   await p.route('https://shadowfall.invalid/**',async r=>r.fulfill({path:path.join(process.env.PACKED,new URL(r.request().url()).pathname)}));
  }
  await p.goto(process.env.PACKED?'https://shadowfall.invalid/index.html':process.env.TARGET||'file://'+path.resolve('web/index.html'),{timeout:100000});
  await p.waitForFunction(()=>window.game?.page==='home',null,{timeout:60000});
  await p.evaluate(async q=>{game.frame=()=>{};await document.fonts.ready;game.cfg.quality=q;game.cfg.auto=false;game.cfg.haptics=false;game.cfg.touch=true;},Number(process.env.Q||0));
  const shot=async n=>{await p.screenshot({path:'build/'+n+'.jpg',quality:93,timeout:100000});console.log('Captured',n)};
  await shot('main');
  await p.locator('[data-do=coast]').tap();
  await p.waitForFunction(()=>window.game?.active||game.page==='fail',null,{timeout:150000});
  let state=await p.evaluate(()=>[game.page,game.g?.world,document.querySelector('main').innerText.slice(0,365)]);console.log(state);assert(state[1]);
  for(let pose of JSON.parse(process.env.VIEWS||'[["coast",-157,492,0.12,-0.085],["outlook",-145,466,0.38,-0.08],["viaduct",-161,64,1.57,0.11]]')){
   const stats=await p.evaluate(([n,x,z,yaw,pitch,h,storm])=>{
    const a=game,g=a.g,m=g.level,v=a.view,p=g.me;
    Object.assign(p,{x,y:h??m.sample(x,z),z,yaw,pitch});
    if(n==='bike'){p.ride=true;p.motor=10}
    if(n==='rain'){p.ride=false;p.motor=0}
    if(n==='combat'){let target=g.players[1];Object.assign(target,{x:x+1.8,y:p.y,z:z-6,yaw:3.14,pitch:0,speed:2,walk:2,offline:false})}
    g.chart.weather=storm?2:1;g.time+=2;
    g.tick(1/90);if(n==='combat')g.players[1].offline=false;a.events();v.lastY=p.y+1.64;v.draw(.016);SF.hud(a);
    let r=v.r;return [r.getContext().getError(),r.info.render.calls,r.info.render.triangles,r.info.memory.textures,p.y];
   },pose);
   console.log(stats);assert(stats[0]===0);await shot(pose[0]);
  }
  if(process.env.MAP){await p.evaluate(()=>game.pause(true));await shot('chart');await p.evaluate(()=>game.resume())}
  assert(!errors.length);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
