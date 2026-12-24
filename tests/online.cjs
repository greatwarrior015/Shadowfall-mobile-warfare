const {spawn}=require('node:child_process'),assert=require('node:assert/strict');
const port=11209,server=spawn(process.execPath,['tools/start.cjs'],{env:{...process.env,SF_DB:':memory:',PORT:port},stdio:['ignore','pipe','inherit']});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let clients=[];
async function connect(name,pass='sample12345'){
 let c={ws:new WebSocket('ws://127.0.0.1:'+port+'/match'),send(m){this.ws.send(JSON.stringify(m))},shots:0};
 clients.push(c);
 c.ws.onopen=()=>c.send({op:'login',create:true,name,password:pass,code:'RANGE',map:3,primary:3});
 c.ws.onmessage=e=>{let r=JSON.parse(e.data);c[r.op]=r;if(r.op==='state')c.shots+=r.events.filter(e=>e.type==='shot').length};
 return c;
}
async function wait(forIt){
 for(let j=0;j<120;j++){if(forIt())return;await sleep(32)}
 throw Error('Timed out waiting for '+forIt);
}
server.stdout.once('data',async()=>{
 try{
  let a=await connect('raven');await wait(()=>a.lobby);let b=await connect('eagle');
  await wait(()=>a.state&&b.state);assert.equal(a.start.players.length,2);assert.equal(a.start.id,0);assert.equal(b.start.id,1);
  let seq=0;
  function send(c,fire,z=0,pitch=0){
   c.send({op:'input',seq:++seq,x:0,z,yaw:0,pitch,fire,ads:true,health:9999,kills:99});
  }
  for(let i=0;i<9;i++){send(a,false,1);await sleep(55)}
  assert(a.state.players[0].z<27&&a.state.players[0].z>23);
  assert.equal(a.state.players[0].health,100);assert.equal(a.state.players[0].kills,0);
  await sleep(1290);
  for(let i=0;i<6;i++){send(a,false);await sleep(60)}
  send(a,true,0,-.00075);await wait(()=>b.shots>0);send(a,false);
  await wait(()=>b.state.score[0]===1);assert.equal(a.state.score[0],1);
  assert(!b.state.players[1].alive);await wait(()=>b.state.players[1].alive);
  assert.equal(a.state.players[0].kills,1);console.log('Server head hit at range, score broadcast and respawn passed');
  assert(a.shots>0&&a.shots<=6);assert(a.state.remaining<180);
  b.ws.close();await wait(()=>a.waiting);
  let denied=await connect('eagle','wrong12345');await wait(()=>denied.error);denied.ws.close();
  b=await connect('eagle');await wait(()=>b.state);assert.equal(b.start.id,1);
  assert.equal(b.state.players[0].rounds[3],a.state.players[0].rounds[3]);
  console.log('Two network clients, password rejection, authority, ammo, shot replication, disconnect and authenticated reconnect passed');
 }catch(e){console.error(e);process.exitCode=1}
 finally{for(const c of clients)c.ws.close();server.kill()}
});
