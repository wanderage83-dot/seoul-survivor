// 서브 퀘스트: 상급 장비가 줍는 곳에서 빠졌는지, 찾기·건네기·쉬게 하기 흐름, 퀘스트 창·HUD·저장
// node tests/quests.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1')}catch(e){}window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;smsNext();Z=[];
 r.noHigh=Object.values(LOOT).every(l=>!l.t||l.t.every(([i])=>!SQ_HIGH.has(i)))&&BOSS_LOOT.every(i=>!SQ_HIGH.has(i));
 G.day=3;const ns=sqNpcs();r.gnpcs=ns.map(n=>n.id);
 // phone (find)
 const n=ns.find(o=>o.id==='phone');P.x=n.x;P.y=n.y+20;G.state='field';interact();r.talk=G.state==='talk'&&$('#dialogue-name').textContent;
 while(DIALOGUE&&DIALOGUE.page<DIALOGUE.lines.length-1){DIALOGUE.page++;advanceDialogue()}[...document.querySelectorAll('#modal .wfoot button')].find(b=>b.textContent.includes('들어준다')).click();
 r.open=sqSt('phone')==='open'&&G.trackSub==='task';G.state='field';openQuests('sub');const pc=[...document.querySelectorAll('#screen .qcard')].find(b=>(b.getAttribute('onclick')||'').includes("'phone'"));if(pc)pc.click();r.pickUi=G.trackSub==='phone';closeQuests();G.state='field';sqPlace();const c=conts.find(c=>c.sq==='phone');r.cont=!!c;
 for(let i=0;i<4&&sqSt('phone')!=='got';i++){Z=[];GO=null;P.x=c.x;P.y=c.y+18;G.state='field';interact();await __until(()=>!P.search,15000)}r.got=sqSt('phone')==='got';
 P.x=n.x;P.y=n.y+20;G.state='field';interact();r.finTalk=G.state==='talk';[...document.querySelectorAll('#modal .wfoot button')].pop();while(DIALOGUE&&DIALOGUE.page<DIALOGUE.lines.length-1){DIALOGUE.page++;advanceDialogue()}[...document.querySelectorAll('#modal .wfoot button')].pop().click();
 r.done=sqSt('phone')==='done'&&((P.bag.backpack||0)+(G.stash.backpack||0))>=1;
 // ring (kill)
 G.sq.ring={st:'open'};sqPlace();const z=Z.find(z=>z.sq==='ring');r.zSpawn=!!z;killZ(z);r.ringGot=sqSt('ring')==='got';
 // cat (give)
 G.sq.cat={st:'open'};P.bag.can=3;relayout();const nc=sqNpcs().find(o=>o.id==='cat');P.x=nc.x;P.y=nc.y+20;G.state='field';interact();const gb=[...document.querySelectorAll('#modal .wfoot button')].find(b=>b.textContent.includes('건네'));r.giveBtn=!!gb&&!gb.disabled;
 if(gb){gb.click();while(DIALOGUE&&DIALOGUE.page<DIALOGUE.lines.length-1){DIALOGUE.page++;advanceDialogue()}[...document.querySelectorAll('#modal .wfoot button')].pop().click()}r.catDone=sqSt('cat')==='done'&&P.bag.can===1;
 // quest window
 G.state='field';G.trackSub='ring';openQuests('sub');r.qwin=$('#screen').textContent.includes('돌려받지 못한 반지');G.qtab='main';renderQuests();r.mainOne=document.querySelectorAll('#screen .qcard').length===1;G.qtab='done';renderQuests();r.doneTab=$('#screen').textContent.includes(SQ.phone.t);closeQuests();const rn=()=>sqNpcs().find(o=>o.id==='ring');r.badgeOn=rn()&&rn().badge==='✓';G.trackSub='task';r.badgeOff=rn()&&rn().badge==='';G.trackSub='ring';G.state='field';
 hud();r.hud=$('#goal').textContent.includes('보조')&&$('#goal').querySelectorAll('.qm,.qs').length===2&&$('#goal').textContent.includes('반지');
 saveGame();const sv=JSON.parse(localStorage.getItem('seoul-survivor-save-v1'));r.saved=sv.G.sq&&sv.G.sq.phone&&sv.G.sq.phone.st==='done'&&sv.G.trackSub==='ring';
 return r});
await b.close();const bad=Object.entries(r).filter(([k,v])=>v===false||v===null);if(bad.length||errs.length){console.log('실패',JSON.stringify(r),errs);process.exit(1)}console.log('서브 퀘스트 통과');})();
