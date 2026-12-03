// 동료 걸음: 실제로 움직인 만큼 다리가 움직이고, 섰다 걸었다·방향 뒤집힘이 잦지 않아야 한다
const {chromium}=require('playwright');const URL=process.argv[2]||'http://127.0.0.1:8796';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.route('**/three.min.js',r=>r.fulfill({path:__dirname+'/three.min.js'}));
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0')});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{newGame('easy');SMSQ.length=0;smsNext();G.state='field';P.sta=100;Z.length=0;
  G.surv.gangseok.st='base';G.follow='gangseok';spawnAlly();
  const S={n:0,togg:0,rowc:0,slide:0,mov:0,lastM:null,lastR:null};
  const keysSeq=[['KeyD',1400],['KeyS',900],['KeyA',1400],['KeyW',900],[null,700],['KeyD',500],[null,400],['KeyD',500],[null,400],['KeyA',1200]];
  let stop=false;
  (function tick(){if(stop)return;if(G.state!=='field')G.state='field';const a=ALLY;if(a){const m=!!a.moving,row=walkFrame(a,m)/3|0;
    if(S.lastM!==null&&m!==S.lastM)S.togg++;if(m&&S.lastR!==null&&row!==S.lastR)S.rowc++;
    const mv=a._px==null?0:Math.hypot(a.x-a._px,a.y-a._py);if(m)S.mov++;if(a._pp!=null&&a.ph-a._pp>.02&&mv<.2)S.slide++;
    a._px=a.x;a._py=a.y;a._pp=a.ph;S.lastM=m;S.lastR=row;S.n++}requestAnimationFrame(tick)})();
  for(const [k,ms] of keysSeq){for(const q of ['KeyW','KeyA','KeyS','KeyD'])keys[q]=false;if(k)keys[k]=true;await new Promise(r=>setTimeout(r,ms))}
  for(const q of ['KeyW','KeyA','KeyS','KeyD'])keys[q]=false;await new Promise(r=>setTimeout(r,1500));stop=true;
  return {frames:S.n,toggles:S.togg,rowChanges:S.rowc,slideFrames:S.slide,movingFrames:S.mov,endMoving:!!ALLY.moving}});
console.log(JSON.stringify(r),errs);
const ok=r.toggles<=16&&r.rowChanges<=14&&r.slideFrames/Math.max(1,r.movingFrames)<.08&&!r.endMoving&&!errs.length;
console.log(ok?'동료 걸음 통과':'동료 걸음 실패');await b.close();process.exit(ok?0:1)})();
