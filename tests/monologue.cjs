// 주인공 혼잣말: 상태에 맞는 말풍선이 머리 위에 뜨고, 쉬는 시간·사라짐·설정 끄기, 2D·3D·1인칭에서 화면 안
// node tests/monologue.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h,view] of [[390,844,'2d'],[844,390,'tp'],[1280,720,'fp']]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
  await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async view=>{const r={};newGame('normal');SMSQ.length=0;smsNext();Z=[];setInterval(()=>{Z=[];P.hp=100;P.inf=0;QF.length=0;if(qfT){clearTimeout(qfT);qfT=null}SMSQ.length=0;$('#sms').classList.remove('on','expanded');const cc=$('#chapcard');if(cc)cc.classList.remove('on')},100);G.state='field';setViewMode(view);await __until(()=>view==='d2'||!v3on()===false,6000);
    const inView=()=>{if(!$('#mono'))return false;const e=$('#mono').getBoundingClientRect();return e.width>0&&e.left>=-1&&e.right<=innerWidth+1&&e.top>=-1&&e.bottom<=innerHeight+1};
    monoHide();MONO.last=-99;delete MONO.cd.thirst;
    P.water=10;r.thirst=await __until(()=>$('#mono.on')&&$('#mono').textContent.match(/목|물/),10000);r.inView=inView();P.water=100;
    r.gone=await __until(()=>!$('#mono.on'),5000);
    P.bleed=1;P.bleedT=60;P.hp=100;MONO.last=-99;r.bleed=await __until(()=>$('#mono.on')&&$('#mono').textContent.match(/피/),10000);P.bleed=0;P.bleedT=0;
    r.cool=!monoSay('bleed');MONO.last=-99;r.cool2=!monoSay('bleed');
    monoSet(false);P.food=5;MONO.last=-99;MONO.cd={};await new Promise(z=>setTimeout(z,1200));r.off=!$('#mono.on');monoSet(true);P.food=100;
    G.state='talk';MONO.last=-99;MONO.cd={};monoSay('hunger');await new Promise(z=>setTimeout(z,700));r.hideTalk=!$('#mono.on');G.state='field';
    return r},view==='2d'?'d2':view);
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+view+' '+JSON.stringify(r)+(errs.length?' '+errs[0]:''));if(bad.length||errs.length)fail++;
  await p.close()}
await b.close();if(fail){console.log('혼잣말 실패');process.exit(1)}console.log('혼잣말 통과')})();
