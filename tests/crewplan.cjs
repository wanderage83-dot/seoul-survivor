// 동료 운영: 잠자리 정원·밤 유지비·습격 규모·피난처로 보내기/다시 부르기·동료 탭이 화면 안
// node tests/crewplan.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';
 const all=['gangseok','jisu','doyun','yuna','malsun'];for(const id of all)G.surv[id].st='base';
 r.cap0=crewCap()===2;r.recipe=RECIPES.some(x=>x.furn==='bunk');
 G.day=4;const big=raidSize();for(const id of all)G.mood[id]=80;
 // 정원 2: 다섯 명 중 셋은 바닥 → 도움 없음, 기분 −8
 G.stash={can:10,water:10};const log=[];const fed=crewSleep(log);
 r.floor=fed.size===2&&log.filter(l=>l.includes('바닥')).length===3&&G.mood.doyun===72;r.ate=G.stash.can===5&&G.stash.water===5;
 // 이층 침대·소파로 정원 5
 G.furn=G.furn||{};G.furn.bunk=1;G.furn.sofa=1;r.cap5=crewCap()===5;G.stash={can:10,water:10};r.fed5=crewSleep([]).size===5;
 // 피난처로 보내기: 유지비·도움·습격 줄고, 구출 수는 그대로
 G.follow='gangseok';const mood0=G.mood.gangseok;crewAway('gangseok');
 r.away=G.surv.gangseok.st==='away'&&G.follow===null&&G.mood.gangseok===mood0-10&&!homeCrewIds().includes('gangseok')&&crew().length===5;
 r.raid=raidSize()===big-CREW_RAID;r.barr=barrMax()===Math.round(BARR_HP[Math.min(5,barrLv())]*(1+treeVal('barr')));
 G.stash={can:10,water:10};const f2=crewSleep([]);r.noEat=!f2.has('gangseok')&&G.stash.can===6;
 spawnAlly();r.noFollow=!ALLY;
 // 다시 부르기 → 다음 밤 뒤 거점
 crewCall('gangseok');r.backFlag=G.surv.gangseok.back===1&&G.surv.gangseok.st==='away';const l3=[];G.stash={can:10,water:10};crewSleep(l3);
 r.back=G.surv.gangseok.st==='base'&&l3.some(x=>x.includes('돌아왔다'));
 r.end=endingKind()!=='B';
 return r});
ok(Object.values(r).every(Boolean),`${w}: 정원·유지비·피난처 ${JSON.stringify(r)}`);
// 동료 탭: 요약·보내기 단추·화면 안
const ui=await p.evaluate(async()=>{const o={};G.furn={};for(const id of ['gangseok','jisu','doyun','yuna','malsun'])G.surv[id].st='base';crewAway('yuna');openBase();G.tab='ally';renderBase();await new Promise(z=>setTimeout(z,100));
 const sum=$('.crewsum');o.sum=!!sum&&sum.textContent.includes('잠자리')&&sum.textContent.includes('2명 바닥')&&sum.textContent.includes('습격');
 o.btns=[...document.querySelectorAll('button')].filter(b=>b.textContent==='보내기').length===4;o.call=[...document.querySelectorAll('button')].some(b=>b.textContent==='다시 부르기');
 const win=document.querySelector('#screen.on .win, .win');const rr=sum.getBoundingClientRect();o.fit=rr.left>=-1&&rr.right<=innerWidth+1;
 o.nowrapX=document.documentElement.scrollWidth<=innerWidth+1;
 [...document.querySelectorAll('button')].find(b=>b.textContent==='다시 부르기').click();o.clicked=G.surv.yuna.back===1;return o});
ok(Object.values(ui).every(Boolean),`${w}: 동료 탭 ${JSON.stringify(ui)}`);
// 대화창: 초상 양옆 꼬리표(영입·옥탑방·피난처), 초상과 안 겹치고 잘리지 않음
const tg=await p.evaluate(()=>{const o={};$('#screen').classList.remove('on');G.state='field';const chk=()=>{const img=$('.portrait-frame img').getBoundingClientRect(),fr=$('.portrait-frame').getBoundingClientRect(),t=[...document.querySelectorAll('.pf-tag')];return t.length>=4&&t.every(e=>{const r=e.getBoundingClientRect();return !(r.right>img.left+2&&r.left<img.right-2)&&r.left>=fr.left-1&&r.right<=fr.right+1&&e.scrollWidth<=e.clientWidth+1})};
 G.surv.yuna.st='lost';const d=SURV.yuna;openDialogue({id:'yuna',name:d.n,role:'',lines:d.lines,tags:crewTags('yuna',true),actions:[]});o.join=chk()&&$('.pf-tags.l').textContent.includes('1')&&!!$('.pf-tag.warn');closeDialogue();talkEnd();
 G.surv.jisu.st='base';roomCrewTalk('jisu');o.room=chk()&&$('.pf-tags.r').textContent.includes('기분');talkEnd();
 G.surv.doyun.st='away';G.surv.doyun.back=0;roomCrewTalk('doyun');o.away=chk()&&$('.pf-tags.l').textContent.includes('피난처');talkEnd();return o});
ok(Object.values(tg).every(Boolean),`${w}: 대화 꼬리표 ${JSON.stringify(tg)}`);
const hs=await p.evaluate(()=>{const o={};newGame('normal');SMSQ.length=0;G.state='field';
 o.stage1=stage()===1&&DF().zn<DIFFS.normal.zn*.75&&DF().zd<DIFFS.normal.zd*.8;G.day=3;o.stage3=stage()===3;G.day=7;o.stage5=stage()===5&&DF().zn===DIFFS.normal.zn;G.day=2;
 G.surv.gangseok.st='base';G.mood.gangseok=70;G.follow='gangseok';spawnAlly();allyDown();const s=G.surv.gangseok;o.down=s.st==='hurt'&&s.hurt===2&&moodOf('gangseok')===55&&!ALLY&&G.follow==null;
 G.follow='gangseok';spawnAlly();o.noFollow=!ALLY;o.noBarr=barrMax()===Math.round(BARR_HP[Math.min(5,barrLv())]*(1+treeVal('barr')));
 const lg=[];G.stash.bandage=0;crewSleep(lg);o.noHelp=lg.join('|').includes('누워');crewMorning(new Set(),lg);o.night1=s.st==='hurt';crewMorning(new Set(),lg);o.night2=s.st==='base';
 crewInjure('gangseok','x');G.stash.bandage=1;crewMorning(new Set(),[]);o.bandage=s.st==='base'&&!G.stash.bandage;
 crewInjure('gangseok','x');homeCrew();o.noRaid=HOMECREW.find(c=>c.id==='gangseok').down===1;return o});
ok(Object.values(hs).every(Boolean),`${w}: 동료 부상·위험 단계 ${JSON.stringify(hs)}`);
const lv=await p.evaluate(async()=>{const o={};newGame('normal');SMSQ.length=0;G.state='field';$('#screen').classList.remove('on');
 for(const id of ['gangseok','jisu'])G.surv[id].st='base';G.mood.gangseok=8;G.mood.jisu=50;G.stash={water:5,can:4,bandage:3,battery:2,anti:1,wood:6};
 const tot=()=>Object.values(G.stash).reduce((a,b)=>a+b,0),t0=tot();sleep();const s=G.surv.gangseok;
 o.left=s.st==='left'&&!crew().includes('gangseok')&&crew().includes('jisu');o.stolen=s.stolen&&s.stolen.length>=1&&tot()<t0-2;
 o.warn=(()=>{G.mood.jisu=11;const l=[];for(const id of homeCrewIds()){G.mood[id]=Math.min(100,moodOf(id)+8);if(moodOf(id)<MOOD_WARN)l.push(id)}return l.includes('jisu')})();
 G.state='field';$('#screen').classList.remove('on');openBase();G.tab='ally';renderBase();await new Promise(z=>setTimeout(z,100));o.tab=$('#modal').textContent.includes('떠났다');$('#screen').classList.remove('on');G.state='field';
 G.follow='gangseok';spawnAlly();o.noFollow=!ALLY;return o});
ok(Object.values(lv).every(Boolean),`${w}: 기분 바닥 이탈·도둑 ${JSON.stringify(lv)}`);
ok(!errs.length,`${w}: 콘솔 오류 없음 ${errs.slice(0,2).join(' | ')}`);await p.close()}
await b.close();if(bad)process.exit(1)})();
