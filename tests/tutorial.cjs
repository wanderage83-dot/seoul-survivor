// 튜토리얼: 첫 새 게임에 묻기, 처음 하는 일마다 안내(쪽 넘김·넘기기·그만 보기), 일시정지, 화면 안, 기록·설정
// node tests/tutorial.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fail++};
for(const vp of [{w:390,h:844},{w:844,h:390},{w:1280,h:720}]){
  const errs=[];const p=await b.newPage({viewport:{width:vp.w,height:vp.h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(()=>{window.__noAnim=1;window.__tips=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
  await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
  await p.click('#screen .btn.pri');await p.waitForTimeout(150);await p.click('#screen .modepick .btn.pri');await p.waitForTimeout(150);await p.click('#screen .btn.pri');await p.waitForTimeout(150);await p.evaluate(()=>prologue.skip());await p.waitForSelector('#screen.on .tutask');
  const ask=await p.evaluate(()=>{const w=$('#screen .tutask');return {open:!!w&&G.state==='pause',fit:!!w&&w.getBoundingClientRect().bottom<=innerHeight+1}});
  ok(ask.open&&ask.fit,`${vp.w}: 첫 새 게임에 튜토리얼 묻기 ${JSON.stringify(ask)}`);
  await p.evaluate(()=>$('#screen .tutask .btn.pri').click());
  const s1=await p.evaluate(async()=>{const r={};r.shown=await __until(()=>$('#tipw.on'),16000);r.state=G.state==='tip';r.title=$('#tipw b').textContent.includes('움직이기');
    const c=$('#tipw .tipc').getBoundingClientRect();r.fit=c.top>=0&&c.bottom<=innerHeight+1&&c.left>=0&&c.right<=innerWidth+1;
    const t0=G.t;await new Promise(z=>setTimeout(z,300));r.paused=G.t===t0;
    r.page=$('#tipw small').textContent.includes('1/2');$('#tipw .btn.pri').click();r.page2=$('#tipw small').textContent.includes('2/2')&&$('#tipw .btn.pri').textContent.includes('알겠어요');
    $('#tipw .btn.pri').click();r.closed=!$('#tipw.on')&&G.state==='field';r.seen=JSON.parse(localStorage.getItem('seoul-survivor-tips')).seen.start===1;return r});
  ok(Object.values(s1).every(Boolean),`${vp.w}: 첫 안내(움직이기) 쪽 넘김·일시정지·화면 안 ${JSON.stringify(s1)}`);
  const s2=await p.evaluate(async()=>{const r={};Z=[];spawnZ(P.x+120,P.y);r.shown=await __until(()=>$('#tipw.on')&&$('#tipw b').textContent.includes('감염자'),10000);
    // 키보드: Escape = 넘기기, 다른 키는 게임에 안 간다
    const k=new KeyboardEvent('keydown',{code:'KeyM',bubbles:true});dispatchEvent(k);r.noMap=G.state==='tip';
    dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));r.skip=!$('#tipw.on')&&G.state==='field';Z=[];
    // 다른 창 위에도 뜬다(가방)
    openInv();r.inv=await __until(()=>$('#tipw.on')&&$('#tipw b').textContent.includes('가방'),10000)&&G.state==='inv';
    [...$('#tipw').querySelectorAll('.btn')].find(x=>x.textContent.includes('넘기기')).click();r.invStay=G.state==='inv'&&!$('#tipw.on');closeInv&&closeInv();G.state='field';
    // 같은 일은 두 번 안 뜬다
    openInv();await new Promise(z=>setTimeout(z,500));r.once=!$('#tipw.on');closeInv&&closeInv();G.state='field';
    // 그만 보기
    P.bleed=1;await __until(()=>$('#tipw.on'),3000);$('#tipw .tipoff').click();r.off=!TIPS.on&&!$('#tipw.on')&&G.state==='field';P.bleed=0;
    P.food=10;await new Promise(z=>setTimeout(z,600));r.quiet=!$('#tipw.on');P.food=80;
    // 설정에서 다시 켜면 처음부터
    settingsScreen('game');const row=[...document.querySelectorAll('#screen .setrow')].find(x=>x.textContent.includes('튜토리얼'));r.row=!!row&&row.textContent.includes('꺼짐');row.querySelector('button').click();
    r.reon=TIPS.on&&!Object.keys(TIPS.seen).length;r.setFit=$('#screen .win').getBoundingClientRect().bottom<=innerHeight+1||getComputedStyle($('#screen .win')).overflowY==='auto';closeScreen();G.state='field';return r});
  ok(Object.values(s2).every(Boolean),`${vp.w}: 감염자·가방 안내, 넘기기·한 번만·그만 보기·설정 ${JSON.stringify(s2)}`);
  ok(!errs.length,`${vp.w}: 콘솔 오류 없음 ${errs.slice(0,3).join(' | ')}`);
  await p.close();
}
await b.close();if(fail){console.log(`튜토리얼 실패 ${fail}`);process.exit(1)}console.log('튜토리얼 통과')})();
