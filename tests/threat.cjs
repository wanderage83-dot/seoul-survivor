// 길게 버티는 구조: 위협 단계(7일차 뒤 계속), 습격 파 수·강화 합금 보상, 강화 비용의 합금, 한남대교 조건 8가지
// node tests/threat.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';
 const at=d=>{G.day=d;return {t:threatLv(),df:DF()}};
 const d7=at(7),d8=at(8),d20=at(20),d60=at(60);
 r.t=[d7.t,d8.t,d20.t,d60.t];
 r.grow=d7.t===0&&d8.t===1&&d20.df.zn>d8.df.zn&&d20.df.zd>d8.df.zd&&d60.t===THREAT_MAX;
 // 특수 감염자 비율: 위협 단계가 오르면 걷는 감염자가 줄어든다
 const share=d=>{G.day=d;let w=0;const R0=R;let i=0;R=()=>((i++*0.6180339)%1);for(let k=0;k<2000;k++)if(pickType()==='walker')w++;R=R0;return w/2000};
 r.walk=[share(7),share(35)];
 // 알림
 G.day=8;G.threatSeen=0;G.stageSeen=5;QF.length=0;stageNote();r.flash=G.threatSeen===1;
 // 습격
 G.day=6;const w6=raidWaves();G.day=15;const w15=raidWaves();G.day=27;const w27=raidWaves();r.waves=[w6,w15,w27];
 G.cnt={raid:6};const rw=raidReward({broken:false});r.reward=rw;
 G.day=9;G.stash={};const st0=Object.keys(G.stash).length;RAID={first:false,s:3,broken:false,hp:100};homeLayout&&homeLayout();try{raidEnd('막았다')}catch(e){r.err=e.message}r.stashAlloy=G.stash.alloy||0;
 // 비용: 날 세우기 4단계까지는 합금 없음, 5단계부터 필요 / 작업대 Lv3부터
 G.up={blade:3};const c3=upCost('blade');G.up={blade:4};const c4=upCost('blade');G.up={blade:9};const c9=upCost('blade');
 G.furn={...(G.furn||{}),wbench:1};G.bench={wbench:1};const b1=benchCost('wbench');G.bench={wbench:2};const b2=benchCost('wbench');
 r.cost=[c3.alloy||0,c4.alloy||0,c9.alloy||0,b1.alloy||0,b2.alloy||0];
 r.boss=BOSS_LOOT.includes('alloy');
 // 한남대교 조건
 G.day=10;G.up={};G.bench={};G.cnt={};r.rows=bbReqs().length;r.notReady=!bbReady();
 bbAsk();const m=$('#modal .win'),rc=m.getBoundingClientRect();r.fit=rc.top>=0&&rc.bottom<=innerHeight+1&&rc.right<=innerWidth+1&&rc.left>=-1;
 const body=m.querySelector('.wbody');r.scroll=body?body.scrollHeight-body.clientHeight:0;
 r.step=bbStepText();
 return r});
const tag=w+'×'+h;
ok(r.grow,tag+' 위협 단계: 7일차 0 → 8일차 1 → 계속 오름, 상한 '+JSON.stringify(r.t));
ok(r.walk[1]<r.walk[0]-.03,tag+' 위협이 오르면 특수 감염자가 늘어난다 '+JSON.stringify(r.walk));
ok(r.flash,tag+' 위협 단계 알림');
ok(r.waves[0]===3&&r.waves[1]===4&&r.waves[2]===5,tag+' 습격 파 수가 15·27일차에 늘어난다 '+JSON.stringify(r.waves));
ok(r.reward.alloy>=3&&Object.keys(r.reward).length>=2,tag+' 습격 보상: 강화 합금+재료 '+JSON.stringify(r.reward));
ok(!r.err&&r.stashAlloy>=1,tag+' 습격을 막으면 창고에 합금 '+(r.err||r.stashAlloy));
ok(r.cost[0]===0&&r.cost[1]>=1&&r.cost[2]>r.cost[1]&&r.cost[3]===0&&r.cost[4]>=1,tag+' 강화 5단계·작업대 Lv3부터 합금 필요 '+JSON.stringify(r.cost));
ok(r.boss,tag+' 거대 감염자도 합금을 남긴다');
ok(r.rows===8&&r.notReady,tag+' 한남대교 조건 8가지');
ok(r.fit,tag+' 조건 창이 화면 안 (넘침 '+r.scroll+')');
ok(/\/8/.test(r.step)&&r.step.includes('남은 것'),tag+' 메인 퀘스트 줄에 남은 조건 '+r.step);
ok(!errs.length,tag+' 오류 없음 '+errs.join('|'));
await p.close()}
await b.close();console.log(bad?`실패 ${bad}`:'모두 통과');process.exit(bad?1:0)})();
