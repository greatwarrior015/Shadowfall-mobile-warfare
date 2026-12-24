// Exercise the same browser origin with the two game versions. If a 6.0 web
// folder is absent, use a representative old localStorage record instead.
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER||path.resolve('../chromium'),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const ctx=await b.newContext({viewport:{width:920,height:427},hasTouch:true,serviceWorkers:'block'});
  let dir=process.env.PREVIOUS_WEB,origin='https://shadowfall.invalid/',errors=[];
  const serve=async()=>{
   const p=await ctx.newPage();
   p.on('pageerror',e=>errors.push(e.message));
   await p.route(origin+'**',r=>r.fulfill({path:path.join(dir||'web',new URL(r.request().url()).pathname)}));
   await p.goto(origin+'index.html',{timeout:80000});
   await p.waitForFunction(()=>window.game?.page==='home',null,{timeout:60000});
   return p;
  };
  const profile={xp:745,kills:12,resume:2,missions:3,wx:[100,125,0,0,0,0,50]};
  const settings={primary:1,sense:112,left:true,quality:0,zone:'battle'};
  let p=await serve();
  if(dir){
   await p.evaluate(({settings,profile})=>{
    if(game.profile.vesper)throw Error('Expected a pre-7.0 profile');
    Object.assign(game.profile,profile);Object.assign(game.cfg,settings);game.save();
    return new Promise((resolve,reject)=>{
     const tx=game.store.db.transaction('profile');
     tx.objectStore('profile').get('v1');tx.oncomplete=()=>resolve();tx.onerror=()=>reject();
    });
   },{settings,profile});
  }else{
   await p.evaluate(({settings,profile})=>localStorage.setItem('sf.progress',JSON.stringify({settings,profile,t:Date.now()+10000})),{settings,profile});
  }
  await p.close();
  dir=process.env.PACKED||'web';p=await serve();
  const sample=()=>p.evaluate(()=>[game.profile.xp,game.profile.kills,game.profile.resume,game.profile.missions,game.profile.wx,game.cfg.primary,game.cfg.left,game.cfg.sense,game.cfg.zone,!!game.profile.vesper]);
  const expected=[745,12,2,3,profile.wx,1,true,112,'coast',true];
  assert.deepEqual(await sample(),expected);
  await p.evaluate(()=>{game.profile.vesper.link=5;game.save()});
  await p.reload();await p.waitForFunction(()=>window.game?.page==='home');
  assert.deepEqual(await sample(),expected);
  assert.equal(await p.evaluate(()=>game.profile.vesper.link),5);
  assert.deepEqual(errors,[]);
  console.log(process.env.PREVIOUS_WEB?'Same-origin 6.0 to 7.0':'Synthetic 6.0 record to 7.0','preserved XP, kills, mission progress, weapon XP, loadout, handedness and sensitivity. Coast save survived reload.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
