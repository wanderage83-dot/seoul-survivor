// 거점 방: 상자에서만 건설, 작업대·화로는 그곳에서 만드는 것만, 작업대 줄 정렬, 동료는 눌러도 다가가기만(대화는 단추), 습격 중 대화 없음, 넓은 문
// node tests/stations.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1;window.__noTips=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={},wait=ms=>new Promise(z=>setTimeout(z,ms));newGame('normal');SMSQ.length=0;G.state='field';
 G.stash={wood:60,scrap:60,nail:40,blank:40,fitting:40,cloth:60,paddingkit:30,binding:30,parts:40,tape:30,anti:20,water:9};const idx=id=>RECIPES.findIndex(x=>x.furn===id);
 for(const id of ['workbench','wbench','sewbench'])craft(idx(id),false);
 enterHome(true);await wait(80);const q=s=>[...document.querySelectorAll(s)];
 const open=async id=>{leaveBase();useFurn(id);await wait(60);return {st:G.station,tabs:q('#modal .tabs button').map(e=>e.textContent),title:$('#modal h2').textContent}};
 const box=await open('box');r.boxBuild=box.tabs.some(x=>x.includes('건설'))&&!box.tabs.includes('제작');
 const wb=await open('workbench');r.wbOnly=wb.title.includes('작업대')&&!wb.tabs.length&&!q('#modal .recipe-categories button').some(e=>/요리|손질/.test(e.textContent));
 const fi=await open('firepit');r.fireOnly=!fi.tabs.length&&q('#modal .recipe-categories button').every(e=>/요리|손질/.test(e.textContent));
 r.fireList=craftList(false).length>=0&&RECIPES.filter(x=>stationOk(x)).every(x=>x.c==='food'||x.c==='prep');
 const wbn=await open('wbench');r.benchOnly=!wbn.tabs.length&&q('.it.bench').length===1&&RECIPES.filter(x=>stationOk(x)).every(x=>x.bench&&x.bench[0]==='wbench');
 leaveBase();
 // 작업대: 벽에 붙지 않고(둘레 한 칸 비움) 서로 한 칸 넘게 떨어져 있다
 const B=['workbench','wbench','sewbench','gunbench','medbench'].map(id=>FURN[id].at);
 r.row=B.every(a=>a[0]>=1&&a[1]>=1&&a[0]+a[2]<=HR.w-1&&a[1]+a[3]<=HR.h-1)&&B.every((a,i)=>B.every((c,j)=>i===j||a[0]+a[2]+1<=c[0]||c[0]+c[2]+1<=a[0]||a[1]+a[3]+1<=c[1]||c[1]+c[3]+1<=a[1]));
 // 동료가 돌아다닌다: 걷다가 가구 앞에 멈춰 머물고(이모지), 가구·벽 칸에 들어가지 않는다
 for(const id of ['gangseok','malsun','jisu'])G.surv[id]&&(G.surv[id].st='base');homeCrew();{const st=HOMECREW.map(c=>[c.x,c.y]);let at=0,bad=0;
  for(let i=0;i<60*40;i++){crewIdle(1/60);for(const c of HOMECREW){if(c.emo)at=1;if(hitsSolid(c.x,c.y,8))bad++}}
  r.wander=HOMECREW.every((c,i)=>c.goal)&&HOMECREW.some((c,i)=>hyp(c.x-st[i][0],c.y-st[i][1])>T)&&at&&!bad}
 G.surv.malsun.st='lost';G.surv.jisu.st='lost';
 // 동료: 눌러도 대화가 열리지 않고, 「대화」 단추가 뜬다
 G.surv.gangseok.st='base';homeCrew();await wait(60);const c=HOMECREW[0];r.crew=!!c;
 if(c){P.x=c.x+30;P.y=c.y;const t=pickTarget({x:c.x,y:c.y-6});r.pickCrew=!!t&&!!t.crew;actDo(t);r.noTalk=G.state==='field';const et=enterTarget();r.talkBtn=!!et&&et.crew&&/대화/.test(et.name);
  enterNow();r.talked=G.state==='talk';
  const nx=()=>[...document.querySelectorAll('.dialogue .wfoot button')];for(let i=0;i<20&&G.state==='talk';i++){const bt=nx().find(b=>/닫기|다음/.test(b.textContent))||nx()[nx().length-1];bt&&bt.click();await wait(10)}
  if(G.state!=='field'){closeDialogue&&closeDialogue();G.state='field'}
  // 습격 중에는 대화가 없다
  G.day=3;raidStart();r.raidNo=!nearCrewHome()&&!enterTarget();roomCrewTalk('gangseok');r.raidNoTalk=G.state!=='talk';
  // 넓은 문: 문 칸 세 개가 막혀 있다
  const d=doorTile();r.door3=[-1,0,1].every(k=>solid[d.y*MW+d.x+k]===1)&&DOOR_HW===1;
  RAID=null}
 return r});
ok(Object.values(r).every(Boolean),`${w}: 거점 방 ${JSON.stringify(r)}`);
ok(!errs.length,`${w}: 오류 없음 ${errs.slice(0,3).join(' | ')}`);await p.close()}
await b.close();console.log(bad?'실패 '+bad:'모두 통과');process.exit(bad?1:0)})();
