// 첫 10분(가까운 첫 동료·첫 감염자·첫 밤 맛보기 습격)과 생존 기록 모드(시작 화면·해금·이야기 끄기·강남만·죽으면 기억·이어하기·이야기 저장과 따로)
// node tests/runmode.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1')}catch(e){}window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};try{
 const fits=()=>{const el=document.querySelector('#screen .win');if(!el)return false;const q=el.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<=innerHeight+1&&[...el.querySelectorAll('button')].every(b=>{const z=b.getBoundingClientRect();return z.right<=q.right+1&&z.left>=q.left-1})};
 const scrollOk=()=>{const el=document.querySelector('#screen .win');return el.scrollHeight<=el.clientHeight+2};
 // 첫 10분
 newGame('normal');SMSQ.length=0;smsNext();
 const sv=G.surv[SURV_ORDER[0]],sb=buildings.find(b=>b.x===sv.bx&&b.y===sv.by);r.nearAlly=!!sb&&hyp(sb.x+sb.w/2-HOME_TILE.x,sb.y+sb.h/2-HOME_TILE.y)<30&&sv.f===2&&hinted(SURV_ORDER[0]);
 r.firstFoes=Z.filter(z=>z.first).length===2&&Z.filter(z=>z.first).every(z=>hyp(z.x/T-HOME_TILE.x,z.y/T-HOME_TILE.y)<11);
 r.raid1=raidNight();enterHome(true);sleepAsk();r.ask1=$('#modal').innerHTML.includes('맛보기');raidStart();r.small=RAID&&RAID.n===4&&RAID.dur===30;RAID.hp=RAID.max=1e9;for(let i=0;i<200&&RAID;i++)raidTick(.25);r.won1=!RAID&&G.raidWon===1;
 G.state='base';homeSleep();r.day2=G.day===2;G.day=2;r.noRaid2=!raidNight();$('#modal').classList.remove('on');G.state='field';
 // 이야기 저장을 하나 만들어 둔다
 saveGame();const story=localStorage.getItem('seoul-survivor-save-v1');r.storySaved=!!story;
 // 처음 화면 → 새로 시작 → 생존 기록
 localStorage.removeItem('seoul-survivor-meta');titleScreen();r.title=!!document.querySelector('#screen .tmenu');
 modePick();r.pick=document.querySelector('#screen').textContent.includes('생존 기록')&&fits();
 runSetup();r.setup=document.querySelector('#screen').textContent.includes('맨몸')&&fits()&&scrollOk();r.locked=[...document.querySelectorAll('#screen .ru.lock')].every(b=>b.disabled);
 // 해금
 runMetaSet({mem:100,unl:[],runs:0});runSetup();[...document.querySelectorAll('#screen .ru.lock')].find(b=>b.textContent.includes('간호사')).click();
 let m=runMeta();r.buy=m.unl.includes('nurse')&&m.mem===75&&m.job==='nurse';runBuy('stock');m=runMeta();r.buy2=m.unl.includes('stock')&&m.mem===55;r.setup2=fits()&&scrollOk();
 // 시작
 [...document.querySelectorAll('#screen button')].find(b=>b.textContent.includes('▶ 시작')).click();
 r.run=isRun()&&G.zone==='gangnam'&&SAVE_KEY==='seoul-survivor-run-v1';r.job=(P.bag.anti||0)>=2&&(P.bag.bandage||0)>=4;r.perk=(G.stash.wood||0)>=4;
 r.storyKept=localStorage.getItem('seoul-survivor-save-v1')===story;
 r.noStory=sqNpcs().length===0&&!goalTarget()&&goalSteps()[0].t.includes('생존 기록');
 const n0=Math.round((22+G.day*8)*DF().zn*.55*GZ());r.harder=runK()>1;
 // 강남 밖으로 못 나간다
 const l=links.find(l=>l.to!=='gangnam'&&l.to!=='final');if(l){travel(l);r.stay=G.zone==='gangnam'}else r.stay=true;
 // 저장·이어하기
 G.day=3;G.kills=20;saveGame();r.runSaved=!!runSave()&&runSave().G.mode==='run';
 titleScreen();r.storyFirst=SAVE_KEY==='seoul-survivor-save-v1'&&readSave()&&readSave().G.mode!=='run';
 modePick();r.contBtn=document.querySelector('#screen').textContent.includes('생존 기록 이어하기');runContinue();r.cont=isRun()&&G.day===3&&G.kills===20;
 // 죽음 → 기억
 const sc=runScore();P.cause='walker';gameOver('hp');m=runMeta();r.over=document.querySelector('#screen').textContent.includes('기억')&&m.runs===1&&m.mem===55+runMemOf(sc)&&m.best&&m.best.score===sc&&!runSave();r.overFit=fits();
 r.storyAfter=localStorage.getItem('seoul-survivor-save-v1')===story;
 // 다시 도전
 [...document.querySelectorAll('#screen button')].find(b=>b.textContent.includes('다시 도전')).click();r.again=document.querySelector('#screen').textContent.includes('기억 '+m.mem)||document.querySelector('#screen .runsetup b').textContent==String(m.mem);
 // 이야기 이어하기는 그대로
 titleScreen();loadGame();r.storyLoad=!isRun()&&G.day===2;
 }catch(e){r.err=e.message+' @'+(e.stack||'').split('\n')[1]}return r});
const bad=Object.entries(r).filter(([k,v])=>!v||k==='err');console.log((bad.length||errs.length?'✗ ':'✓ ')+w+'x'+h+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,3).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('생존 기록 실패');process.exit(1)}console.log('생존 기록 통과')})();
