// 메인 이야기: 논현 철거반(악역)·신사 은행나무 장터(중립) — 길 막기, 통행세/구출 갈래, 사냥개·열쇠·철창, 중립 구역(무기·감염자), 장터 결말, 저장, 엔딩 문장
// node tests/factions.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const route of ['free','paid']){
const errs=[];const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1')}catch(e){}window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async(route)=>{const r={};try{newGame('normal');SMSQ.length=0;smsNext();Z=[];
 const pages=()=>{while(DIALOGUE&&DIALOGUE.page<DIALOGUE.lines.length-1){DIALOGUE.page++;advanceDialogue()}};
 const btn=t=>[...document.querySelectorAll('#modal .wfoot button')].find(b=>b.textContent.includes(t));
 const talk=id=>{const o=fsNpcs().find(o=>o.id===id);P.x=o.x;P.y=o.y+20;G.state='field';interact();pages();return G.state==='talk'&&$('#dialogue-name').textContent};
 travel((links.find(l=>l.to==='nonhyeon')||{to:'nonhyeon',dest:'nG'}));Z=[];r.non=G.zone==='nonhyeon';
 const ns=fsNpcs();r.npcs=['tae','gang','misuk'].every(id=>ns.some(o=>o.id===id))&&ns.every(o=>walk(o.x/T|0,o.y/T|0));
 r.step=goalSteps().some(s=>s.t.includes('철거반')&&!s.d);
 // 길이 막혀 있다
 travel(links.find(l=>l.to==='sinsa'));r.blocked=G.zone==='nonhyeon';closeDialogue&&DIALOGUE&&closeDialogue();G.state='field';
 r.taeTalk=talk('tae')==='곽태수';const pb=btn('통행세');r.payOff=!!pb&&pb.disabled;btn('돌아선다').click();r.met=!!G.fs.met;
 if(route==='paid'){P.bag.can=3;P.bag.water=2;relayout();talk('tae');btn('통행세를 낸다').click();r.paid=!!G.fs.paid&&!P.bag.can;}
 else{r.misuk=talk('misuk')==='오미숙';btn('구하겠다').click();r.heard=!!G.fs.heard;fsPlace();const k=conts.find(c=>c.fs==='key'),cg=conts.find(c=>c.fs==='cage');r.place=!!k&&!!cg;r.dogs=Z.filter(z=>z.fs).length===3;
   r.target=fsTarget()&&fsTarget().lab.includes('열쇠');
   // 열쇠 없이 철창은 안 열린다
   fsFound(cg);r.locked=!G.fs.freed;
   for(const z of Z.filter(z=>z.fs))killZ(z);r.dogKill=G.fs.dogs===3;
   const srch=async c=>{for(let i=0;i<4&&!(c.empty);i++){Z=[];P.x=c.x;P.y=c.y+18;GO=null;G.state='field';interact();await __until(()=>!P.search,15000);if(G.state==='talk')break}};await srch(k);r.key=!!G.fs.keyGot;
   await srch(cg);r.freed=!!G.fs.freed&&G.state==='talk';pages();btn('함께').click();
   r.taeGone=!fsNpcs().some(o=>o.id==='tae')&&fsNpcs().some(o=>o.id==='minjae');}
 r.pass=fsPass();travel(links.find(l=>l.to==='sinsa'));Z=[];r.sinsa=G.zone==='sinsa';
 // 신사: 다리 길은 잠겨 있다, 장터 중립 구역
 travel(links.find(l=>l.to==='bridge'));r.bridgeLock=G.zone==='sinsa';G.state='field';
 const m=fsMarket();r.mkt=!!m&&walk(m.x/T|0,m.y/T|0);r.taeMkt=fsNpcs().some(o=>o.id==='tae');
 P.x=m.x+T;P.y=m.y;spawnZ(m.x+2*T,m.y,'walker');const z=Z[Z.length-1];fsTick(.016);r.push=hyp(z.x-m.x,z.y-m.y)>=FS_MKT_R;
 P.atkCd=0;const hp0=z.hp;z.x=P.x+20;z.y=P.y;attack();r.noWeapon=z.hp===hp0;Z=[];
 r.eunbi=talk('eunbi')==='노은비';btn('고쳐 주겠다').click();r.mktMet=!!G.fs.mkt;
 P.bag.battery=2;P.bag.scrap=3;if(route==='paid')P.bag.can=4;relayout();talk('eunbi');btn('건넨다').click();await __until(()=>G.state==='talk'&&$('#dialogue-name').textContent==='곽태수',3000);pages();
 r.scene=$('#dialogue-name').textContent==='곽태수';
 if(route==='paid'){btn('민재를 산다').click();r.end=G.fs.end==='buy'&&!!G.fs.freed}else{btn('밝힌다').click();r.end=G.fs.end==='expose'}
 pages();btn('열쇠를 받는다').click();r.key2=!!G.fs.key;
 r.trade=(()=>{P.bag.can=2;relayout();fsTrade();const t=[...document.querySelectorAll('#modal .wfoot button')].find(b=>b.textContent.includes('건전지')&&!b.disabled);if(!t)return false;const b0=P.bag.battery||0;t.click();return (P.bag.battery||0)===b0+1})();closeDialogue();G.state='field';
 travel(links.find(l=>l.to==='bridge'));r.bridge=G.zone==='bridge';
 SMSQ.length=0;smsNext();G.state='field';r.taeLast=await __until(()=>G.state==='talk'&&$('#dialogue-name').textContent==='곽태수',9000);pages();const mb=[...document.querySelectorAll('#modal .wfoot button')].find(b=>b.classList.contains('pri')||/건넨다|곁에/.test(b.textContent));const bm=P.bag.bomb||0;(route==='paid'?btn('두고'):(btn('건넨다')||btn('곁에'))).click();if(route!=='paid'){pages();btn('일어선다').click();r.mercy=G.fs.taeEnd==='mercy'&&(P.bag.bomb||0)===bm+2}else r.leave=G.fs.taeEnd==='leave';G.state='field';r.noTae=(travel(links.find(l=>l.to==='sinsa')),travel(links.find(l=>l.to==='nonhyeon')),!fsNpcs().some(o=>o.id==='tae'));
 saveGame();const sv=JSON.parse(localStorage.getItem('seoul-survivor-save-v1'));r.saved=!!sv.G.fs&&!!sv.G.fs.key&&sv.G.fs.end===G.fs.end;
 r.epi=fsEpilogue().length>10;r.goal=goalSteps().filter(s=>/철거반|장터/.test(s.t)).every(s=>s.d);
 }catch(e){r.err=e.message+' @'+(e.stack||'').split('\n')[1]}return r},route);
const bad=Object.entries(r).filter(([k,v])=>!v||k==='err');console.log((bad.length||errs.length?'✗ ':'✓ ')+route+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,3).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('철거반·장터 실패');process.exit(1)}console.log('철거반·장터 통과')})();
