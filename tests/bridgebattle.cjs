// 한남대교 돌파전: 준비(레벨·무기·방어구·붕대) 확인 → 동료 모두와 3단계 전투 → 승리 클라이맥스·저장, 후퇴하면 다시
// node tests/bridgebattle.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h] of [[390,844],[844,390],[1280,720]]){const tag=`${w}×${h}`;
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';G.chap={gangnam:1,bridge:1};G.haRadio={bridge:1};
 travel({to:'bridge',dest:'bs'});G.state='field';$('#modal').classList.remove('on');SMSQ.length=0;
 const gate=()=>{P.x=50.5*T;P.y=53.2*T;GO=null};
 const step=(n=1,dt=.05)=>{for(let i=0;i<n;i++){P.hp=100;P.inf=0;P.food=P.water=100;if(G.state==='field')update(dt)}};
 // 1) 준비 안 됨 → 되돌려 보냄 + 목록
 r.stepTxt=/돌파 준비 [0-9]+\/8/.test(bbStepText());
 gate();step();r.push=P.y>=53.5*T&&G.state==='talk'&&$('#modal .bbreq')&&$('#modal').querySelectorAll('.bbreq .it.no').length>=3&&!BB;
 const rc=$('#modal .win').getBoundingClientRect();r.fitAsk=rc.left>=0&&rc.right<=innerWidth+1&&rc.bottom<=innerHeight+1;
 talkEnd();
 // 2) 준비 완료 → 시작 대화(동료 다섯)
 G.xp=lvXp(17);P.weapon={id:'axe',dur:50};P.eq.body='vest';P.bag.bandage=5;relayout();G.fac.barr=4;G.furn={...(G.furn||{}),wbench:1,sewbench:1};G.bench={...(G.bench||{}),wbench:3,sewbench:3};G.up={...(G.up||{}),blade:4,armor:4};(G.cnt=G.cnt||{}).raid=5;for(const id of SURV_ORDER)G.surv[id].st='base';G.surv.malsun.st='away';
 r.ready=bbReady();G._bbAsk=0;gate();step();
 r.intro=G.state==='talk'&&!!BB&&HOMECREW.length===5&&DIALOGUE.lines.length===6;r.names=[];
 for(let i=0;i<DIALOGUE.lines.length;i++){r.names.push($('#dialogue-name').textContent);if(i<DIALOGUE.lines.length-1){DIALOGUE.page++;advanceDialogue()}}
 r.nameSwap=r.names[0].includes('서하늘')&&r.names[1]===SURV[SURV_ORDER[0]].n;
 DIALOGUE.actions[0].run();r.ph1=G.state==='field'&&BB.ph===1&&!!HOMECREW.find(c=>c.id==='gangseok').post;
 // 3) 동료가 실제로 싸운다(나는 가만히)
 const gs=HOMECREW[0];for(let i=0;i<3;i++){const z=spawnZ(gs.x+40+i*10,gs.y-30,'walker');z.bb=1;z.state='chase'}const k0=G.kills;step(240);r.crewKill=G.kills-k0;r.alive=HOMECREW.length;hud();r.hud=$('#bbhud').classList.contains('on');
 const hr=$('#bbhud').getBoundingClientRect();r.fitHud=hr.left>=0&&hr.right<=innerWidth+1&&hr.top>=0;
 // 4) 2단계: 지수 치료
 P.x=50.5*T;P.y=43*T;P.hp=40;const hp0=40;G.state='field';update(.05);r.ph2=BB.ph===2&&P.hp>hp0;
 // 5) 3단계: 거대 감염자, 도윤 지름길
 P.x=41.5*T;P.y=29*T;step();r.ph3=BB.ph===3&&BB.boss&&BB.boss.type==='brute'&&P.bbFast>0;
 // 6) 보스 쓰러뜨림 → 승리 대화
 BB.boss.hp=0;killZ(BB.boss);Z=Z.filter(z=>z!==BB.boss);update(.05);
 r.win=!BB&&G.bb&&G.bb.won&&G.state==='talk'&&DIALOGUE.lines.length===HOMECREW.length+6&&bbDone();
 DIALOGUE.actions[0].run();saveGame();r.saved=!!(readSave().G.bb&&readSave().G.bb.won);
 // 7) 이긴 뒤엔 다시 막지 않음
 gate();G.state='field';step();r.noGate=!BB&&P.y<53.5*T;
 // 8) 후퇴: 새로 시작해 중간에 남쪽으로 빠지면 끝나고 다시 할 수 있다
 G.bb=null;G._bbAsk=0;gate();step();if(G.state==='talk')DIALOGUE.actions.at(-1).run();r.start2=!!BB;P.y=85*T;step();r.abort=!BB&&HOMECREW.length===0&&!bbDone();
 return r});
ok(r.stepTxt,tag+' 메인 퀘스트에 돌파 준비 줄');
ok(r.push&&r.fitAsk,tag+' 준비가 안 되면 점검로 입구에서 되돌리고 목록을 보여 준다');
ok(r.ready&&r.intro&&r.nameSwap,tag+' 준비되면 동료 다섯과 시작 대화(말하는 사람마다 이름) '+JSON.stringify(r.names));
ok(r.ph1,tag+' 1단계: 강석이 점검로 입구를 지킨다');
ok(r.crewKill>0&&r.hud&&r.fitHud,tag+` 동료들이 실제로 감염자를 쓰러뜨림(${r.crewKill}) · 돌파전 안내판`);
ok(r.ph2&&r.ph3,tag+' 2단계 지수 치료 · 3단계 거대 감염자·도윤 지름길');
ok(r.win&&r.saved,tag+' 승리: 동료마다 클라이맥스 대사·저장');
ok(r.noGate&&r.start2&&r.abort,tag+' 이긴 뒤엔 다시 막지 않고, 후퇴하면 끝나 다시 도전할 수 있다');
ok(!errs.length,tag+' 오류 없음 '+errs.slice(0,3).join(' | '));await p.close()}
await b.close();process.exit(bad?1:0)})();
