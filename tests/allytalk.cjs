// 동료 한마디: 데리고 나간 동료가 구역·상황·사연에 맞춰 말풍선을 띄우는지, 화면 안에 들어오는지, 비명꾼 맷집
// node tests/allytalk.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','1');window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;smsNext();setInterval(()=>{QF.length=0;if(qfT){clearTimeout(qfT);qfT=null}SMSQ.length=0;$('#sms').classList.remove('on','expanded');const cc=$('#chapcard');if(cc)cc.classList.remove('on');P.hp=100;P.inf=0;P.bleed=0;P.water=P.food=100},100);G.state='field';Z=[];G.t=40;
 r.scream=ZT.screamer.hp>=60;
 const ids=['gangseok','jisu','doyun','yuna'];r.lines=ids.every(id=>ALLY_LINES[id]&&ALLY_LINES[id].zone.bridge.length&&ALLY_LINES[id].idle.length>=4);
 r.story=ALLY_LINES.gangseok.zone.bridge.some(l=>l.includes('검문소'))&&ALLY_LINES.jisu.zone.sinsa.some(l=>l.includes('병원')||l.includes('회복실'))&&ALLY_LINES.doyun.zone.nonhyeon.some(l=>l.includes('엄마'))&&ALLY_LINES.yuna.zone.namsan.some(l=>l.includes('서하늘'));
 G.surv.gangseok.st='base';G.follow='gangseok';spawnAlly();AT.last=-99;AT.cd={};AT.zoneAt=null;MONO.until=0;
 const wait=ms=>new Promise(z=>setTimeout(z,ms));await __until(()=>AT.until>0,4000);
 r.zone=!!$('#allymono')&&$('#allymono').classList.contains('on')&&$('#allymono').textContent.includes('최강석');
 const rc=($('#allymono')||document.body).getBoundingClientRect();r.inView=r.zone&&rc.left>=0&&rc.right<=innerWidth+1&&rc.top>=0&&rc.bottom<=innerHeight;
 // 위험: 쫓아오는 감염자 셋
 AT.last=-99;AT.cd={};for(let i=0;i<3;i++){spawnZ(P.x+150+i*10,P.y,'walker');Z[Z.length-1].state='chase'}
 await __until(()=>ALLY_LINES.gangseok.danger.some(l=>$('#allymono').textContent.includes(l)),4000);r.danger=ALLY_LINES.gangseok.danger.some(l=>$('#allymono').textContent.includes(l));
 Z=[];// 혼잣말 끄면 말하지 않음
 monoSet(false);AT.last=-99;AT.cd={};await wait(300);r.off=!$('#allymono').classList.contains('on');monoSet(true);
 // 동료 없으면 말하지 않음
 G.follow=null;ALLY=null;AT.last=-99;AT.cd={};AT.zoneAt=null;await wait(900);r.noAlly=!$('#allymono').classList.contains('on');
 return r});
const ok=Object.values(r).every(Boolean)&&!errs.length;if(!ok)bad++;console.log(ok?'✓':'✗',w,JSON.stringify(r),errs.join(' | '))}
await b.close();console.log(bad?`실패 ${bad}`:'동료 한마디 통과');process.exit(bad?1:0)})()
