// 어둠 적응: 손전등이 꺼지면 쿼터뷰는 내 둘레만, 1인칭은 눈이 익어 흑백으로 보인다
// node tests/nightvision.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[1280,720]]){const errs=[];const mob=w<1000;const p=await b.newPage({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});
  p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1});
  await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async()=>{const wait=ms=>new Promise(z=>setTimeout(z,ms));const r={};
    newGame('normal');SMSQ.length=0;smsNext();Z=[];G.state='field';setViewMode('tp');await wait(600);
    // 낮 거리: 가림막 없음
    G.t=60;await wait(200);r.day=nvLevel()===0&&+$('#nightveil').style.opacity===0;
    // 밤 거리 + 손전등 건전지 끝 → 1인칭으로 고정(원래 시점·저장된 설정은 기억)
    G.t=NIGHT+40;P.bat=0;P.lightOn=false;await wait(600);
    const v=$('#nightveil');r.lock=NV.lock===1&&viewMode()==='fp'&&NV.prev==='tp'&&localStorage.getItem('seoul-survivor-cam')!=='first';r.hint=NV.hint===1;
    // 잠긴 동안 다른 시점은 거절
    setViewMode('tp');await wait(200);r.refuse=viewMode()==='fp'&&NV.prev==='tp';
    // 1인칭: 눈이 어둠에 익는다
    r.fpStart=NV.a<.8;
    const t0=performance.now();while(NV.a<1&&performance.now()-t0<10000)await wait(100);await wait(200);
    r.adapt=NV.a===1&&!/circle/.test(v.style.background)&&/grayscale/.test(V3.cv.style.filter)&&V3.hemi.intensity>=.43;
    // 완전히 어두운 곳(밤 건물 안): 1인칭이면 눈 빛·밝기를 더 올려 흐릿하게라도 보인다
    {const bd=buildings.find(b=>!b.home&&b.door&&b.floors>=1);enterFloor(bd,1,false);G.state='field';Z=[];NV.a=1;NV.t=performance.now();await wait(1500);
     r.deep=nvLevel()>.9&&viewMode()==='fp'&&V3.eye&&V3.eye.intensity>2&&V3.hemi.intensity>=.6&&/brightness\(1\.[23]/.test(V3.cv.style.filter);exitToStreet();G.state='field';await wait(600);G.t=NIGHT+40;NV.a=1;await wait(600)}
    // 손전등을 켜면 원래 시점(쿼터뷰)으로 돌아오고 가림막·필터 없음
    P.bat=50;P.lightOn=true;P.lightManual=true;await wait(700);r.lit=nvLevel()===0&&!NV.lock&&viewMode()==='tp'&&+v.style.opacity===0&&!V3.cv.style.filter;
    // 3D를 못 쓰는 경우(잠갔지만 2D): 쿼터뷰 가림막으로 발밑만
    P.bat=0;P.lightOn=false;P.lightManual=false;NV.lock=1;NV.prev=null;set3D(false);await wait(600);r.veil2d=viewMode()==='d2'&&+v.style.opacity>.7&&/circle/.test(v.style.background);
    set3D(true);await wait(300);
    // 거점 방 안은 해당 없음
    P.bat=0;P.lightOn=false;enterHome(true);await wait(300);r.home=nvLevel()===0;
    return r});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs[0]:''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('어둠 적응 실패');process.exit(1)}console.log('어둠 적응 통과')})();
