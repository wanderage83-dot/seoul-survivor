// 호러: 뒤지던 상자에서 튀어나오는 좀비, 죽은 척하는 시체, 심장 소리, 설정으로 끄기
// node tests/horror.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
for(const [w,h,t] of [[390,844,1],[844,390,1],[1280,720,0]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!t,isMobile:!!t});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const o={};newGame('normal');SMSQ.length=0;G.state='field';const calls=[];const sfx0=sfx;sfx=(n,a)=>{calls.push(n);return sfx0(n,a)};
 // 1일차 첫 몇 분은 조용하다
 window.__scare='lurk';G.t=10;lurkTick(.016);o.calm=!bodiesHere().some(x=>x.lurk);
 // 장롱 습격
 window.__scare='closet';G.day=2;G.t=60;const bd=buildings.find(b=>!b.home&&b.door&&b.floors>=1);enterFloor(bd,1,false);Z.length=0;
 const c=conts.find(c=>c.tx!==undefined&&!c.loot);P.x=c.x+30;P.y=c.y;if(hitsSolid(P.x,P.y,P.r))P.x=c.x-30;if(hitsSolid(P.x,P.y,P.r)){P.x=c.x;P.y=c.y+30}
 P.search={c,t:0};finishSearch();const z=Z.find(z=>z.burst);
 o.burst=!!z&&z.state==='chase'&&!c.loot&&c.ambushed===1&&$('#scare').classList.contains('on')&&calls.includes('sting')&&G.cnt.scare===1&&G.state==='field';
 o.inside=!!z&&!hitsSolid(z.x,z.y,8);
 HORROR.t=-99;P.search={c,t:0};finishSearch();o.again=Z.filter(z=>z.burst).length===1&&(G.state==='loot'||c.empty);if(G.state==='loot')closeLoot();
 // 시체가 일어난다(거리, 밤)
 exitToStreet();G.state='field';Z.length=0;window.__scare='lurk';G.t=NIGHT+20;lurkTick(.016);const lb=bodiesHere().filter(x=>x.lurk);o.lurks=lb.length>=3;
 const L=lb[0];const spot=d=>{for(const a of [0,1.57,3.14,4.71,.8,2.4,3.9,5.5]){const x=L.x+Math.cos(a)*d,y=L.y+Math.sin(a)*d;if(!hitsSolid(x,y,P.r)&&los(x,y,L.x,L.y)){P.x=x;P.y=y;return true}}return false};
 // 심장 소리: 가까이(170 안) 다가가면
 calls.length=0;HORROR.hb=0;o.spot1=spot(130);lurkTick(.016);o.heart=calls.includes('heart')&&bodiesHere().includes(L);
 // 살금살금이면 50에서 안 일어난다
 P.sneak=1;P.run=0;spot(50);lurkTick(.016);o.sneak=bodiesHere().includes(L);
 spot(30)||spot(20)||spot(8)||(P.x=L.x,P.y=L.y);lurkTick(.016);const rz=Z.filter(z=>z.rose).at(-1);o.rise=!bodiesHere().includes(L)&&!!rz&&rz.state==='chase'&&rz.atkCd>1;P.sneak=0;
 // 끄면 아무것도 없다
 horrorSet(false);HORROR.t=-99;const n0=Z.length;const L2=bodiesHere().find(x=>x.lurk);if(L2){P.x=L2.x;P.y=L2.y}lurkTick(.016);o.off=Z.length===n0&&(!L2||bodiesHere().includes(L2));
 horrorSet(true);sfx=sfx0;return o});
ok(Object.values(r).every(Boolean),`${w}: 호러 ${JSON.stringify(r)}`);
// 설정 줄
const st=await p.evaluate(()=>{settingsScreen('title');const row=[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('놀래키기'));if(!row)return false;row.querySelector('button').click();const off=HORROR.on===false&&localStorage.getItem('seoul-survivor-horror')==='0';[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('놀래키기')).querySelector('button').click();return off&&HORROR.on});
ok(st,`${w}: 설정 「놀래키기」 켜고 끄기`);
ok(!errs.length,`${w}: 콘솔 오류 없음 ${errs.slice(0,2).join(' | ')}`);await p.close()}
await b.close();if(bad)process.exit(1)})();
