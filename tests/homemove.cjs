// 재료 주머니 + 거처 옮기기(논현 두 번째 입구)
const {chromium}=require('playwright');const URL=process.argv[2]||'http://localhost:8796/';
(async()=>{const b=await chromium.launch();let fail=0;const ok=(c,m)=>{console.log((c?'✔ ':'✘ ')+m);if(!c)fail++};
for(const vp of [{width:390,height:844},{width:844,height:390},{width:1280,height:720}]){
const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;window.__noTips=1;localStorage.setItem('seoul-survivor-view2','2d');localStorage.setItem('seoul-survivor-help','1')});
await p.goto(URL);await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const o={};newGame('normal');
 // 1. 재료 주머니: 가방을 꽉 채워도 재료는 들어간다
 for(let i=0;i<200;i++){if(!canCarry('can'))break;addTo(P.bag,'can')}
 o.fullBlocks=!canCarry('can');o.matOk=canCarry('wood')&&canCarry('scrap',9);
 G.stash.wood=6;G.stash.scrap=5;openBase();G.tab='pack';renderBase();pack('wood',5);pack('scrap',4);o.wood=P.bag.wood;o.scrap=P.bag.scrap;
 o.notInGrid=!relayout().some(t=>t.id==='wood');$('#modal').classList.remove('on');G.state='field';
 openInv();o.pouch=!!document.querySelector('#modal .pouch .pm[data-id="wood"]');
 const w=document.querySelector('#modal .win');o.fit=w.scrollWidth<=w.clientWidth+1;document.querySelector('#modal .pouch .pm[data-id="wood"]').click();o.det=/재료 주머니/.test($('#modal').textContent);closeInv();
 // 2. 거처 옮기기
 P.bag={water:1};relayout();
 o.s0=mvStep();G.furn.workbench=1;o.s1=mvStep();G.fac.barr=2;G.surv.yuna.st='base';o.s2=mvStep();
 o.choice=subChoices().includes('move');G.trackSub='move';o.info=subInfo('move').t;
 const l=(links.find(l=>l.to==='nonhyeon')||{to:'nonhyeon',dest:'nG'});travel(l);o.zone=G.zone;const nb=nhomeB();o.nb=!!nb&&nb.floors>=2;o.tgt=!!sqTarget();
 enterFloor(nb,nb.floors,false);Z.length=0;taskTick();o.clear=mvStep();
 exitToStreet&&exitToStreet();o.out=!G.area;
 P.x=(nb.door.x+.5)*T;P.y=(nb.door.y+.8)*T;o.noKit=enterTarget()&&!enterTarget().move;
 Object.assign(P.bag,{wood:4,cloth:3,scrap:2});o.kit=enterTarget()&&enterTarget().move;
 G.stash.can=7;const furn=JSON.stringify(G.furn);
 mvFinish();await new Promise(r=>setTimeout(r,50));o.homeNon=G.homeNon;o.inHome=inHome();o.bagUsed=!P.bag.wood&&!P.bag.cloth;
 o.sameStash=!G.stash.can&&G.stash.wood===4&&G.stash.cloth===3&&G.stashAt==='nonhyeon';G.stash.anti=2;o.sameFurn=JSON.stringify(G.furn)===furn;
 homeOut();o.backZone=G.zone;o.atDoor=Math.abs(P.x/T-nb.door.x)<2&&Math.abs(P.y/T-nb.door.y)<3;
 o.nearHome=nearHome();o.et=enterTarget()&&enterTarget().home;o.doorNotFloor=!doorBuilding();
 // 저장·불러오기: 논현 거점 방 안에서
 enterHome();saveGame();loadGame();o.loadZone=G.zone;o.loadHome=inHome();homeOut();o.loadOut=G.zone==='nonhyeon'&&nearHome();
 // 강남 문도 그대로
 travel(links.find(l=>l.to==='gangnam')||{to:'gangnam',dest:'gN'});o.gz=G.zone;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;o.gHome=nearHome();enterHome();o.gStash=G.stash.can===7&&!G.stash.anti&&G.stashAt==='gangnam';openBase();G.tab='pack';renderBase();o.who=/강남 창고/.test($('#modal').textContent)&&/논현 창고/.test($('#modal').textContent);$('#modal').classList.remove('on');G.state='field';homeOut();travel(links.find(l=>l.to==='nonhyeon')||{to:'nonhyeon',dest:'nG'});{const b=nhomeB();P.x=(b.door.x+.5)*T;P.y=(b.door.y+.8)*T}enterHome();o.nStash=G.stash.anti===2&&!G.stash.can;homeOut();
 o.done=!subChoices().includes('move');
 return o});
console.log(vp.width,JSON.stringify(r));
ok(r.fullBlocks&&r.matOk,'가방이 가득해도 재료는 들어간다');ok(r.wood===5&&r.scrap===4&&r.notInGrid,'창고 재료를 가방으로(칸 차지 안 함)');ok(r.pouch&&r.det&&r.fit,'가방 창 재료 주머니');
ok(r.s0===-1&&r.s1===0&&r.s2===1&&r.choice,'준비 단계');ok(r.zone==='nonhyeon'&&r.nb&&r.tgt,'논현 은신처 후보·목표');ok(r.clear===2&&r.out,'꼭대기층 정리');
ok(r.noKit&&r.kit,'짐 있을 때만 짐 풀기');ok(r.homeNon&&r.inHome&&r.bagUsed&&r.sameStash&&r.sameFurn,'같은 방·가구, 논현 창고는 따로(짐이 들어 있음)');ok(r.gStash&&r.nStash&&r.who,'창고는 입구마다 따로');
ok(r.backZone==='nonhyeon'&&r.atDoor&&r.nearHome&&r.et&&r.doorNotFloor,'논현으로 나온다');ok(r.loadZone==='nonhyeon'&&r.loadHome&&r.loadOut,'저장·불러오기');ok(r.gz==='gangnam'&&r.gHome&&r.done,'강남 문도 그대로');
ok(!errs.length,'오류 없음 '+errs.join('|'));await p.close()}
await b.close();console.log(fail?`실패 ${fail}`:'모두 통과');process.exit(fail?1:0)})();
