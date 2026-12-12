// 3D 거점 가구: 작업대 다섯·창고 상자·간이 화로는 그림판이 아니라 입체 모델(VOXF)로 그린다. 2D는 그대로 그림.
// node tests/furn3d.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
let fail=0;
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[390,844],[844,390],[1280,720]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;smsNext();Z=[];setViewMode('tp');G.state='field';
  const ids=['box','firepit','workbench','wbench','sewbench','gunbench','medbench'];
  r.models=ids.every(id=>VOX3D.has(id)&&Array.isArray(VOXF[id])&&VOXF[id].length>=10);
  // 모델이 가구 칸 안에 들어간다(바닥 위, 칸 반쯤 넘침까지)
  r.fit=ids.every(id=>{const a=FURN[id].at;return voxFit(id).every(q=>q[1]>=0&&q[0]>=-a[2]/2-.1&&q[0]+q[3]<=a[2]/2+.1&&q[2]>=-a[3]/2-.1&&q[2]+q[5]<=a[3]/2+.1&&q[1]+q[4]<1.8)});
  r.glow=VOXF.firepit.some(q=>q[7]);
  G.furn={workbench:1,wbench:1,sewbench:1,gunbench:1,medbench:1};enterHome();r.ready=await __until(()=>V3.ready&&V3.props,8000);
  await new Promise(z=>setTimeout(z,300));
  const flat=[];V3.scene.traverse(o=>{if(o.userData&&o.userData.roomProp)flat.push(o.userData.roomProp)});r.noFlat=!flat.some(id=>ids.includes(id));r.flat=flat.join();
  let inst=0;V3.props.traverse(o=>{if(o.isInstancedMesh)inst+=o.count});r.n=inst;r.inst=inst>=ids.reduce((a,id)=>a+VOXF[id].length,0);
  r.art2d=!!furnArt('box')&&!!furnArt('wbench');homeOut();return r});
const bad=Object.entries(r).filter(([k,v])=>v===false);const ok=!bad.length&&!errs.length;if(!ok)fail++;
console.log((ok?'✓ ':'✗ ')+w+' 3D 거점 가구 '+JSON.stringify(r)+(errs.length?' '+errs.join(' | '):''));await p.close()}
await b.close();console.log(fail?`실패 ${fail}`:'모두 통과');process.exit(fail?1:0)})();
