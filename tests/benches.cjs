// 전문 작업대: 작업대 → 무기·재봉(Lv1) / 총기·의무(Lv2) 짓기·레벨업·강화 단계·효과·전용 제작법·화면 안·저장
// node tests/benches.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';
 const rich={wood:60,scrap:60,nail:40,blank:40,fitting:40,cloth:60,paddingkit:30,binding:30,parts:40,tape:30,bandage:30,anti:20,water:30,butane:5,fire:5,soju:5};
 G.stash=Object.assign({},rich);P.bag={};const idx=id=>RECIPES.findIndex(x=>x.furn===id);
 r.noWb=craftWhy(RECIPES[idx('wbench')],false).includes('작업대');
 craft(idx('workbench'),false);r.wb=benchLv('workbench')===1;
 r.gunLock=craftWhy(RECIPES[idx('gunbench')],false).includes('Lv2');
 craft(idx('wbench'),false);r.wbench=benchLv('wbench')===1;
 r.gunLock2=craftWhy(RECIPES[idx('gunbench')],false).includes('Lv2');
 benchUp('workbench');r.wbLv2=benchLv('workbench')===2;craft(idx('gunbench'),false);craft(idx('medbench'),false);craft(idx('sewbench'),false);
 r.all=['wbench','gunbench','medbench','sewbench'].every(id=>benchLv(id)===1);
 // 강화 상한 = 작업대 레벨×2
 for(let i=0;i<5;i++)upgDo('blade');r.cap=upLv('blade')===2;benchUp('wbench');upgDo('blade');r.cap2=upLv('blade')===3&&upCap('blade')===4;
 // 비용이 오른다
 r.cost=upCost('blade').scrap>UPG.blade.cost.scrap;
 // 전용 제작법: Lv에 따라
 const ri=n=>RECIPES.findIndex(x=>x.bench&&x.n===n);r.bat=!craftWhy(RECIPES[ri('야구방망이')],false);r.axeLock=craftWhy(RECIPES[ri('소방도끼')],false).includes('Lv3');
 // 탄약 압착기: 화살 ×8 → ×10 (단계 1: +15% 올림)
 upgDo('ammo');const a0=G.stash.arrow||0;craft(ri('화살 ×8'),false);r.ammo=(G.stash.arrow||0)-a0===Math.ceil(8*1.15);
 // 효과: 방어구 덧대기 → 받는 피해 감소, 동료 보호대 → 동료 최대 체력
 const hit=()=>{P.hp=100;const z={type:'walker',x:P.x+10,y:P.y,tier:0};const R0=Math.random;Math.random=()=>.99;hurtPlayer(z);Math.random=R0;return 100-P.hp};
 const d0=hit();upgDo('armor');upgDo('armor');const d1=hit();r.armor=Math.abs(d1-d0*(1-.05))<.01;
 const m0=allyMax('gangseok');upgDo('crewarmor');r.crewHp=allyMax('gangseok')===Math.round(SURV.gangseok.hp*1.1)&&m0===SURV.gangseok.hp;
 // 응급 처치 키트: 붕대 회복량
 P.hp=10;upgDo('medic');useItem('bandage',G.stash);r.medic=Math.abs(P.hp-(10+30*(1+.15*skLv('medic')+.1)))<.01;
 r.saveUp=JSON.stringify(G.up);r.saveB=JSON.stringify(G.bench);
 return r});
const {saveUp,saveB,...rr}=r;
ok(Object.values(rr).every(Boolean),`${w}: 작업대 짓기·레벨·강화·효과 ${JSON.stringify(rr)}`);
// 근접 공격 강화가 실제 피해에 반영
const atk=await p.evaluate(()=>{P.weapon={id:'pipe',dur:40};P.atkCd=0;P.sta=100;Z.length=0;const z=spawnZ?null:null;
 const R0=R;R=()=>.5;const mk=()=>({type:'walker',x:P.x+P.fx*30,y:P.y+P.fy*30,hp:999,max:999,r:10,state:'chase',spd:0,tier:0});
 const z1=mk();Z.push(z1);attack();const d1=999-z1.hp;Z.length=0;const lv=upLv('blade');G.up.blade=0;P.atkCd=0;const z2=mk();Z.push(z2);attack();const d0=999-z2.hp;Z.length=0;G.up.blade=lv;R=R0;
 return d0>0&&Math.abs(d1/d0-(1+.08*lv))<.02});
ok(atk,`${w}: 날 세우기가 근접 피해에 반영`);
// 화면: 건설 탭 「작업대·강화」 — 가로로 넘치지 않고 단추가 보임, 방에서 작업대 누르면 그 화면
const ui=await p.evaluate(async()=>{const o={};enterHome(true);await new Promise(z=>setTimeout(z,100));o.furn=['wbench','gunbench','medbench','sewbench'].every(id=>furnList().includes(id));
 const rs=['wbench','gunbench','medbench','sewbench','workbench','box','bed','firepit'].map(furnRect);o.noOverlap=rs.every((a,i)=>rs.every((c,j)=>i===j||a.x+a.w<=c.x||c.x+c.w<=a.x||a.y+a.h<=c.y||c.y+c.h<=a.y));
 useFurn('gunbench');await new Promise(z=>setTimeout(z,100));o.tab=G.station==='gunbench'&&G.tab==='craft'&&!!document.querySelector('.it.bench');
 o.rows=document.querySelectorAll('.it.bench').length===1&&document.querySelectorAll('.it.upg').length===Object.values(UPG).filter(u=>u.b==='gunbench').length&&!/건설/.test(document.querySelector('#modal').innerText.split('\n').slice(0,6).join(' '));
 o.noX=[...document.querySelectorAll('.it.bench,.it.upg')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1})&&document.documentElement.scrollWidth<=innerWidth+1;
 leaveBase();useFurn('box');G.tab='fac';G.bcat='upg';renderBase();o.box=document.querySelectorAll('.it.bench').length===5&&document.querySelectorAll('.it.upg').length===8;o.next=[...document.querySelectorAll('.it.bench small')].every(e=>(e.textContent.match(/Lv\d/g)||[]).length<=1);
 const btn=[...document.querySelectorAll('.it.upg button')].find(b=>!b.disabled&&b.textContent==='강화');const before=JSON.stringify(G.up);btn&&btn.click();o.click=!!btn&&JSON.stringify(G.up)!==before;
 return o});
ok(Object.values(ui).every(Boolean),`${w}: 작업대·강화 화면 ${JSON.stringify(ui)}`);
const sv=await p.evaluate(()=>{const u=JSON.stringify(G.up),bb=JSON.stringify(G.bench);saveGame();G.up={};G.bench={};loadGame();return JSON.stringify(G.up)===u&&JSON.stringify(G.bench)===bb});
ok(sv,`${w}: 저장·불러오기`);
ok(!errs.length,`${w}: 오류 없음 ${errs.slice(0,3).join(' | ')}`);await p.close()}
await b.close();process.exit(bad?1:0)})();
