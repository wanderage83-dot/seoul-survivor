// 타격감: 근접 명중 → 피해 숫자·불꽃·충격 고리·휘두름 궤적·히트스톱(그동안 게임 시간 멈춤)·흔들림, 치명타(큰 숫자·더 큰 넉백), 처치 고리, 원거리 명중, 2D·3D 그리기 오류 없음
// node tests/hitfeel.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h,view] of [[390,844,'d2'],[1280,720,'tp']]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noTips=1;localStorage.setItem('seoul-survivor-mono','0')});
  await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async view=>{const r={};newGame('normal');SMSQ.length=0;smsNext();setViewMode(view);G.state='field';await new Promise(z=>setTimeout(z,1500));
    const put=(dx)=>{Z=[];spawnZ(P.x+dx,P.y);const z=Z[0];z.state='chase';z.hp=999;z.max=999;P.fx=1;P.fy=0;P.atkCd=0;P.sta=100;fx=[];HITSTOP=0;return z};
    let z=put(30);const R0=R;R=()=>.5;const x0=z.x;attack();R=R0;
    const ks=new Set(fx.map(f=>f.k));r.fx=['dmg','spark','ring','arc','blood'].every(k=>ks.has(k));r.stop=HITSTOP>0;r.shake=shake>=3;
    const kb=z.x-x0;const t0=G.t;await new Promise(z=>setTimeout(z,25));r.frozen=G.t===t0;r.resume=await new Promise(res=>{const s0=performance.now();const k=()=>{if(G.t>t0)return res(true);if(performance.now()-s0>8000)return res(false);setTimeout(k,50)};k()});
    z=put(30);const x1=z.x;R=()=>.01;attack();R=R0;const d=fx.find(f=>f.k==='dmg');r.crit=!!d&&d.big&&d.txt.includes('치명');r.critKb=z.x-x1>kb;
    z=put(30);z.hp=1;attack();r.kill=fx.some(f=>f.k==='ring'&&f.kill)&&!Z.includes(z);
    Z=[];P.atkCd=0;fx=[];attack();r.miss=fx.some(f=>f.k==='arc'&&!f.hit)&&!fx.some(f=>f.k==='dmg');
    await new Promise(z=>setTimeout(z,600));
    return r},view);
  await p.screenshot({path:'/tmp/hitfeel_'+w+'.png'});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+view+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('타격감 실패');process.exit(1)}console.log('타격감 통과')})();
