// 별자리(스킬 나무): 이어진 별만 찍힘·포인트·스킬 단계·효과(치명타·뒤지기·감염·배고픔·바리케이드·사격)·제작 해금·저장/옛 저장 환불·3화면 끌기/확대/누르기
// node tests/skilltree.cjs <정적서버URL> [스크린숏 폴더]
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,''),SHOT=process.argv[3];
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1')}catch(e){}window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};try{
 newGame('normal');SMSQ.length=0;smsNext();G.state='field';
 const N=treeBuild();r.big=Object.keys(N).length>=80;
 // 모든 별이 가운데에서 이어진다
 const seen=new Set(['root']),q=['root'];while(q.length){const id=q.shift();for(const l of N[id].links)if(!seen.has(l)){seen.add(l);q.push(l)}}r.connected=seen.size===Object.keys(N).length;
 r.recipes=TREE_SPEC.filter(x=>x[5]==='r').every(x=>RECIPES.some(rc=>rc.tree===x[0]));
 G.xp=0;G.tree=[];G.skp={};r.noPts=skPts()===0&&!treeTake('a1');
 G.xp=lvXp(30);const P0=skPts();r.pts=P0===29;
 r.notAdj=!treeTake('a3')&&!treeHas('a3');
 const crit0=treeVal('crit');r.chain=treeTake('a1')&&treeTake('a2')&&treeVal('crit')>crit0&&skLv('melee')===1&&skPts()===P0-2;
 // 제작 해금
 r.lockRec=craftWhy(RECIPES.find(x=>x.tree==='ab'),false)==='별자리 필요';G.ccat='arms';r.hidden=!craftList(false).includes('야구방망이');
 treeTake('ab');r.unlockRec=craftWhy(RECIPES.find(x=>x.tree==='ab'),false)!=='별자리 필요'&&craftList(false).includes('야구방망이');
 G.stash.blank=4;G.stash.tape=2;G.fac.workbench=1;G.furn.workbench=1;const bi=RECIPES.findIndex(x=>x.tree==='ab');const b0=(G.stash.bat||0)+(P.bag.bat||0);craft(bi,false);r.crafted=(G.stash.bat||0)+(P.bag.bat||0)>b0;
 // 효과
 for(const id of['t1','t2','s1','s2','s3','s4'])treeTake(id);r.loot=treeVal('loot')>0;r.bite=treeVal('bite')===.15;r.hunger=treeVal('hunger')===.1;r.tough=skLv('tough')===2;
 const f0=P.food;P.food=80;const t=treeVal('hunger');r.hungerEff=t>0;
 // 스킬 단계는 5에서 멈춘다
 G.skp={melee:4};r.cap=skLv('melee')===5;G.skp={};
 // 옛 skUp은 가까운 별 쪽으로 한 걸음
 const n0=G.tree.length;skUp('stamina');r.skUp=G.tree.length===n0+1&&skLv('stamina')===1;
 // 저장·불러오기
 saveGame();const tr=[...G.tree];loadGame();r.saved=JSON.stringify(G.tree)===JSON.stringify(tr)&&skLv('melee')===1;
 // 옛 저장(별자리 없음) → 올린 포인트 환불
 const sv=JSON.parse(localStorage.getItem(SAVE_KEY));delete sv.G.tree;sv.G.skp={melee:3};localStorage.setItem(SAVE_KEY,JSON.stringify(sv));loadGame();r.refund=G.tree.length===0&&skLv('melee')===0&&skPts()===plLv()-1;
 G.tree=[];G.state='field';openSkills('field');r.win=document.querySelectorAll('#modal .nd').length>=80&&!!document.querySelector('#modal .nd.op');
 }catch(e){r.err=e.message+' @'+(e.stack||'').split('\n')[1]}return r});
// 화면: 창이 화면 안, 별을 눌러 고르고 찍기, 끌기·확대
await p.waitForTimeout(200);
const box=await p.evaluate(()=>{const q=document.querySelector('#modal .win').getBoundingClientRect(),v=document.querySelector('#modal .tview').getBoundingClientRect();return {ok:q.left>=0&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<=innerHeight+1,vw:v.width,vh:v.height,vx:v.left,vy:v.top}});
r.fit=box.ok&&box.vw>=200&&box.vh>=140;
const g=await p.evaluate(()=>{const e=document.querySelector('#modal .nd[data-id="c1"]').getBoundingClientRect();return {x:e.left+e.width/2,y:e.top+e.height/2}});
await p.mouse.click(g.x,g.y);r.select=await p.evaluate(()=>TSEL==='c1'&&document.querySelector('#modal .tinfo').textContent.includes('손재주'));
await p.click('#modal .tinfo button.pri');r.taken=await p.evaluate(()=>treeHas('c1')&&!!document.querySelector('#modal .nd.on[data-id="c1"]'));
const tv0=await p.evaluate(()=>({...TV}));await p.mouse.move(box.vx+box.vw/2,box.vy+box.vh/2);await p.mouse.down();await p.mouse.move(box.vx+box.vw/2+60,box.vy+box.vh/2+30,{steps:5});await p.mouse.up();
const tv1=await p.evaluate(()=>({...TV}));r.drag=Math.abs(tv1.x-tv0.x-60)<4&&Math.abs(tv1.y-tv0.y-30)<4&&await p.evaluate(()=>TSEL==="c1");if(!r.drag)console.log(JSON.stringify([tv0,tv1,await p.evaluate(()=>TSEL)]));
await p.click('#modal .tzoom button');r.zoom=await p.evaluate(s0=>TV.s>s0,tv1.s);
if(SHOT)await p.screenshot({path:`${SHOT}/tree-${w}x${h}.png`});
await p.evaluate(()=>{$('#modal').dataset.sk='';talkEnd()});r.closed=await p.evaluate(()=>G.state==='field');
const bad=Object.entries(r).filter(([k,v])=>!v||k==='err');console.log((bad.length||errs.length?'✗ ':'✓ ')+w+'x'+h+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,3).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('별자리 실패');process.exit(1)}console.log('별자리 통과')})();
