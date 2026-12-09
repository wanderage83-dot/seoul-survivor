// 동료 케미스트리: 친밀도·상황에 따라 바뀌는 말·둘이 주고받는 대화·개인 이벤트(♥)·저장
// node tests/crewbond.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';
 for(const id of ['gangseok','jisu'])G.surv[id].st='base';
 // 같은 사람에게 계속 말 걸어도 최근 줄이 되풀이되지 않는다
 const seen=[];for(let i=0;i<8;i++)seen.push(chemLine('gangseok'));r.noRepeat=new Set(seen).size===8;
 // 상황 줄: 다쳤을 때 먼저 그 말
 P.hp=30;r.ctx=chemLine('jisu').includes('꿰매');P.hp=100;
 // 친밀도: 하루 첫 대화 +4, 같은 날 두 번째는 그대로
 const b0=bondOf('jisu');chemTalkGain('jisu');chemTalkGain('jisu');r.talk=bondOf('jisu')===b0+4;
 // 둘이 대화: 하루 한 번
 const pr=chemPair();r.pair=!!pr&&pr.a==='gangseok'&&pr.b==='jisu'&&chemPair()===null;
 // 밤: 먹으면 +3, 같이 나간 사람 +5, 이벤트 생기면 알림
 G.chem.bond.gangseok=14;G.follow='gangseok';const log=[];chemNight(new Set(['gangseok']),log);r.night=bondOf('gangseok')===22&&log.some(l=>l.includes('할 말이'));
 r.due=chemDue('gangseok')&&!chemDue('jisu');
 return r});
ok(Object.values(r).every(Boolean),`${w}: 친밀도·바뀌는 말 ${JSON.stringify(r)}`);
// 옥탑방: ♥ 표시 → 말 걸면 개인 이벤트 → 고르면 친밀·기분·창고, 같은 날은 다음 이벤트 안 나옴
const ev=await p.evaluate(async()=>{const o={};G.follow=null;enterHome(true);homeCrew();await new Promise(z=>setTimeout(z,150));
 o.badge=chemDue('gangseok');roomCrewTalk('gangseok');o.evOpen=G.state==='talk'&&$('#dialogue-role').textContent.includes('새벽 교대');
 const nx=()=>[...document.querySelectorAll('.dialogue .wfoot button')];while(nx().some(b=>b.textContent==='다음'))nx().find(b=>b.textContent==='다음').click();
 const b0=bondOf('gangseok'),m0=moodOf('gangseok');nx().find(b=>b.textContent.includes('같이 앉아'))?.click();
 o.after=$('.dialogue-text').textContent.includes('둘이 보면')&&bondOf('gangseok')===b0+8&&moodOf('gangseok')===Math.min(100,m0+6)&&G.chem.bev.gangseok===1;
 const d=$('.dialogue').getBoundingClientRect();o.fit=d.top>=-1&&d.bottom<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1;
 nx().find(b=>b.textContent==='닫기').click();
 G.chem.bond.gangseok=60;o.oneADay=!chemDue('gangseok');G.day++;o.next=chemDue('gangseok');
 // 다음 이벤트는 창고에 물건을 준다
 roomCrewTalk('gangseok');while(nx().some(b=>b.textContent==='다음'))nx().find(b=>b.textContent==='다음').click();const tp=G.stash.tape||0;nx().find(b=>b.textContent.includes('다 같이 건너'))?.click();o.reward=(G.stash.tape||0)===tp+2;nx().find(b=>b.textContent==='닫기').click();
 // 둘이 대화: 말 건 사람 → 상대 → … 이름·초상이 바뀌고 꼬리표는 상대 차례에 숨음
 G.day++;G.chem.pairDay=0;G.chem.pair=[];roomCrewTalk('jisu');const pages=[];for(let i=0;i<8;i++){pages.push([$('#dialogue-name').textContent,$('.pf-tags')?!$('.pf-tags').hidden:false]);const nb=nx().find(b=>b.textContent==='다음');if(!nb)break;nb.click()}
 o.pairUi=pages[0][0]==='한지수'&&pages[0][1]&&pages.some(([n,v])=>n==='최강석'&&!v);closeDialogue();talkEnd();
 saveGame();const c=JSON.stringify(G.chem);loadGame();o.save=JSON.stringify(G.chem)===c;
 return o});
ok(Object.values(ev).every(Boolean),`${w}: 개인 이벤트·둘이 대화 ${JSON.stringify(ev)}`);
// 밤 대화(아침 창)에 둘이 대화가 두 초상으로
const nt=await p.evaluate(()=>{G.chem.pair=[];G.chem.pairDay=0;G.day=4;const s=nightTalk();const html=nightDialogue(s);return !!s.pair&&(html.match(/portrait-frame/g)||[]).length===2});
ok(nt,`${w}: 밤 둘이 대화`);
ok(!errs.length,`${w}: 오류 없음 ${errs.slice(0,3).join(' | ')}`);await p.close()}
await b.close();process.exit(bad?1:0)})();
