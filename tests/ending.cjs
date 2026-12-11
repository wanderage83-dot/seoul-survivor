// 엔딩까지의 길: 구역마다 쪽지 6장, 한남대교·남산 첫 도착 서하늘 무전, 송신 진행 대사, 엔딩 뒤 동료 이야기·본 엔딩 기록
// node tests/ending.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');localStorage.removeItem('seoul-survivor-endings');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';
 r.notes=Object.values(NOTES).every(a=>a.length>=6);
 // 무전: 한남대교 첫 도착(장 카드 뒤) 한 번만
 G.chap={gangnam:1,bridge:1};const z0=G.zone;G.zone="bridge";$("#chapcard")&&$("#chapcard").classList.remove("on");$("#sms").classList.remove("on");const n0=SMSQ.length;haRadioTick();r.radio=!!(G.haRadio&&G.haRadio.bridge)&&(SMSQ.some(q=>q.from.includes("서하늘"))||$("#sms").textContent.includes("서하늘"));
 const n1=SMSQ.length;haRadioTick();r.once=SMSQ.length===n1;
 // 송신 진행 대사
 G.zone='namsan';G.final={p:.24,sp:99,x:P.x,y:P.y};finalTick(1);r.said=G.final.said===1;finalTick(30);r.said2=G.final.said===2;
 G.final.x=P.x+2000;const p0=G.final.p;finalTick(1);r.stop=G.final.p===p0;G.final=null;G.zone=z0;SMSQ.length=0;
 // 엔딩: 동료 셋(한 명은 가족), 한 명 떠남
 for(const id of SURV_ORDER)G.surv[id].st='lost';['gangseok','jisu','doyun'].forEach(id=>G.surv[id].st='base');G.surv.yuna.st='left';
 CH().bond.jisu=90;G.mood.gangseok=50;G.cnt.rob=0;winFinal();
 const sc=$('#screen');r.end=G.ending;r.epi=sc.querySelectorAll('.note.epi').length===1&&sc.querySelector('.note.epi').innerHTML.split('<br>').length===4;
 r.jisuHi=sc.innerHTML.includes('이제 진짜로요');r.left=sc.innerHTML.includes('유나의 소식');
 r.rec=!!sc.querySelector('.endrec')&&JSON.parse(localStorage.getItem('seoul-survivor-endings')).includes(G.ending)&&sc.querySelectorAll('.endrec span.on').length===1&&sc.querySelector('.endrec').textContent.includes('엔딩 C');
 const win=sc.querySelector('.win');const rc=win.getBoundingClientRect();r.fit=rc.left>=0&&rc.right<=innerWidth+1;return r});
const tag=`${w}×${h}`;
ok(r.notes,tag+' 구역마다 쪽지 6장 이상');
ok(r.radio&&r.once,tag+' 한남대교 첫 도착에 서하늘 무전 한 번');
ok(r.said&&r.said2&&r.stop,tag+' 송신 진행 대사·원 밖이면 멈춤');
ok(r.end==='A'&&r.epi&&r.jisuHi&&r.left,tag+' 엔딩 동료 이야기(친밀도·떠난 동료) '+JSON.stringify(r));
ok(r.rec&&r.fit,tag+' 본 엔딩 기록·다음 엔딩 힌트·화면 안');
ok(!errs.length,tag+' 오류 없음 '+errs.slice(0,3).join(' | '));await p.close()}
await b.close();process.exit(bad?1:0)})();
