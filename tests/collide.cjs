// 시점 끌기 방향 설정, 몸끼리·거리 소품 통과 금지
// node tests/collide.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');localStorage.removeItem('seoul-survivor-dragdir');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;G.state='field';Z=[];const wait=ms=>new Promise(res=>setTimeout(res,ms));
 // 끌기 방향: 기본은 반대(+), 설정으로 예전(−)
 r.def=DRAG_REV===true&&dragDir()===1;dragSet(false);r.old=dragDir()===-1&&localStorage.getItem('seoul-survivor-dragdir')==='old';dragSet(true);r.back=dragDir()===1;
 settingsScreen('title');const row=[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('시점 끌기'));r.row=!!row;
 if(row){row.querySelector('button').click();r.rowClick=DRAG_REV===false;[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('시점 끌기')).querySelector('button').click();r.rowBack=DRAG_REV===true}
 const win=document.querySelector('#screen .win');if(win){r.setScroll=win.scrollHeight-win.clientHeight}
 $('#screen').classList.remove('on');G.state='field';
 await wait(700);
 // 거리 소품: 막힌 칸이 있고 길은 끊기지 않는다
 r.blk=DECO_BLK.list.length;const reach=()=>{const D=bfs(P.x,P.y);let n=0;for(const v of D)if(v>=0)n++;return n};
 const a=reach();for(const q of DECO_BLK.list)solid[q]=0;const b0=reach();for(const q of DECO_BLK.list)solid[q]=1;r.lost=b0-a-DECO_BLK.list.length;
 r.flat=!decoTall('pline')&&!decoTall('puddle')&&decoTall('lamp');
 r.visible=decorList().filter(d=>d.block).length===DECO_BLK.list.length;
 // 소품 칸으로 걸어 들어가지 못한다
 const q=DECO_BLK.list[0],tx=q%MW,ty=q/MW|0;r.walkBlocked=hitsSolid((tx+.5)*T,(ty+.5)*T,P.r);
 // 다시 생긴 거리(저장 불러오기 등)에도 다시 막힌다
 for(const k of DECO_BLK.list)solid[k]=0;DECO_BLK.t=0;await wait(700);r.reblock=DECO_BLK.list.length>0&&DECO_BLK.list.every(k=>solid[k]);
 // 감염자끼리·나와 감염자
 Z=[];for(let i=0;i<6;i++){const z=spawnZ(P.x+100,P.y,'walker');z.state='idle'}for(let i=0;i<30;i++)bodySep();
 let mn=99;for(let i=0;i<Z.length;i++)for(let j=i+1;j<Z.length;j++)mn=Math.min(mn,hyp(Z[i].x-Z[j].x,Z[i].y-Z[j].y));r.zz=mn>=Z[0].r*2-1;
 Z=[];const z=spawnZ(P.x+70,P.y,'walker');z.state='chase';const p0={x:P.x,y:P.y};for(let i=0;i<60;i++){z.x+=(P.x-z.x)*.2;z.y+=(P.y-z.y)*.2;bodySep()}r.pz=hyp(z.x-P.x,z.y-P.y)>=P.r+z.r-1&&hyp(P.x-p0.x,P.y-p0.y)<1;
 // NPC(떠돌이)는 꿈쩍 않고 나를 밀어낸다
 Z=[];WANDER={x:P.x+8,y:P.y,r:10,fx:0,fy:1,ph:0,zone:G.zone,n:'떠돌이',want:'water',wn:1};const wx=WANDER.x;bodySep();r.npc=hyp(WANDER.x-P.x,WANDER.y-P.y)>=19&&WANDER.x===wx;WANDER=null;
 // 동료와 감염자도 겹치지 않는다
 G.surv.gangseok.st='base';G.follow='gangseok';spawnAlly&&spawnAlly('gangseok');if(ALLY){const z2=spawnZ(ALLY.x+3,ALLY.y,'walker');z2.state='idle';bodySep();bodySep();r.ally=hyp(z2.x-ALLY.x,z2.y-ALLY.y)>=ALLY.r+z2.r-1}else r.ally='noally';
 return r});
const tag=w+'×'+h;
ok(r.def&&r.old&&r.back,tag+' 끌기 방향: 기본 반대·설정으로 예전');
ok(r.row&&r.rowClick&&r.rowBack,tag+' 설정 창 「시점 끌기 방향」 단추');
ok(r.blk>50&&r.lost===0,tag+' 거리 소품 '+r.blk+'칸이 막히고 길은 끊기지 않음 (끊긴 칸 '+r.lost+')');
ok(r.flat&&r.visible&&r.walkBlocked,tag+' 납작한 것(주차선·물웅덩이)은 지나가고 막힌 소품은 그대로 보임');
ok(r.reblock,tag+' 다시 만든 거리에도 다시 막힘');
ok(r.zz&&r.pz,tag+' 감염자끼리·나와 감염자가 겹치지 않음(나는 밀리지 않음)');
ok(r.npc,tag+' 사람(NPC)은 꿈쩍 않고 나를 밀어냄');
ok(r.ally===true,tag+' 동료와 감염자가 겹치지 않음 '+r.ally);
ok(!errs.length,tag+' 오류 없음 '+errs.join('|'));
await p.close()}
await b.close();console.log(bad?`실패 ${bad}`:'모두 통과');process.exit(bad?1:0)})();
