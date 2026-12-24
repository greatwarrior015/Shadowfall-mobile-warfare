const {chromium}=require('playwright'),{spawn}=require('node:child_process'),assert=require('node:assert/strict'),path=require('node:path');
const port=8128,server=spawn(process.execPath,['tools/start.cjs'],{env:{...process.env,PORT:port,SF_DB:':memory:'},stdio:['ignore','pipe','inherit']});
server.stdout.once('data',async()=>{
 let b;
 try{
  b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
  const ctx=await b.newContext({viewport:{width:900,height:420},hasTouch:true}),p=await ctx.newPage();
  p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,100))});
  await p.goto('http://127.0.0.1:'+port+'/');
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:45000});
  await ctx.setOffline(true);await p.reload();await p.waitForFunction(()=>window.game?.page==='home');
  let loaded=await p.evaluate(async()=>{await game.ready;game.audio.start();await game.audio.ready;return [Object.keys(game.audio.samples).length,game.assets.field.naturalWidth,(await (await caches.open((await caches.keys())[0])).keys()).length]});
  assert.equal(loaded[0],44);assert(loaded[1]>1000&&loaded[2]>=62);console.log('PWA installed, offline reload and cached range textures/audio OK',loaded);
 }catch(e){console.error(e);process.exitCode=1}finally{if(b)await b.close();server.kill()}
});
