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
 spot(30)||spot(20)||spot(8)||(P.x=L.x,P.y=L.y);lurkTick(.016);const rz=Z.filter(z=>z.rose).at(-1);o.rise=!bodiesHere().includes(L)&&!!rz&&rz.state==='chase'&&rz.atkCd>1;P.sneak=0;o.jolt=!!rz&&rz.surge>0&&document.body.classList.contains('jolt')&&HORROR_RATE<.34;
 // 끄면 아무것도 없다
 horrorSet(false);HORROR.t=-99;const n0=Z.length;const L2=bodiesHere().find(x=>x.lurk);if(L2){P.x=L2.x;P.y=L2.y}lurkTick(.016);o.off=Z.length===n0&&(!L2||bodiesHere().includes(L2));
 horrorSet(true);sfx=sfx0;return o});
ok(Object.values(r).every(Boolean),`${w}: 호러 ${JSON.stringify(r)}`);
// 실내 사건: 창문·정전·두드리는 문
const ev=await p.evaluate(()=>{const o={};const calls=[];const sfx0=sfx;sfx=(n,a)=>{calls.push(n);return sfx0(n,a)};HORROR.on=true;G.day=2;G.t=60;
 const reset=k=>{window.__scare=k;HEV.done=0;HEV.fk='';HEV.bo=null;HORROR.t=-99};
 // 창문: 창문 있는 층을 찾아서
 let ok=false;for(const bd of buildings.filter(b=>!b.home&&b.door&&b.floors>=1).slice(0,40)){enterFloor(bd,1,false);G.state='field';Z.length=0;reset('window');horrorTick(.016);if(Z.some(z=>z.win)){ok=true;break}}
 const wz=Z.find(z=>z.win);o.window=ok&&wz.state==='chase'&&calls.includes('shatter')&&!hitsSolid(wz.x,wz.y,8)&&$('#scare').classList.contains('on');
 // 정전
 Z.length=0;reset('blackout');const sc0=G.cnt.scare||0;let mx=0;horrorTick(.016);o.boOn=!!HEV.bo;for(let i=0;i<80;i++){horrorTick(.05);mx=Math.max(mx,+$('#blackout').style.opacity||0)}
 const dz=Z.find(z=>z.dark);o.blackout=mx>.9&&!HEV.bo&&(+$('#blackout').style.opacity||0)===0&&(!dz||dz.state==='chase'&&(G.cnt.scare||0)>sc0)&&calls.includes('flick');o.boZ=!!dz;
 // 두드리는 문 → 열면 감염자
 Z.length=0;reset('knock');horrorTick(.016);const kc=conts.find(c=>c.knock);o.knockSet=!!kc;
 if(kc){P.x=kc.x;P.y=kc.y+40;calls.length=0;HEV.kt=0;horrorTick(.016);o.knockSnd=calls.includes('knock')&&fx.some(f=>f.txt==='쿵');
  P.search={c:kc,t:0};finishSearch();o.knockZ=Z.some(z=>z.burst)&&!kc.knock;}
 // 빈 칸이면 숨겨 둔 물건
 const c2=conts.find(c=>c.tx!==undefined&&!c.empty&&!c.loot&&!c.knock);if(c2){c2.knock=1;window.__scare='knock-empty';const n0=Z.length;P.search={c:c2,t:0};finishSearch();o.knockLoot=Z.length===n0&&c2.loot&&c2.loot.length>0;if(G.state==='loot')closeLoot()}else o.knockLoot=true;
 // 끄면 없음, 거점 방에서도 없음
 horrorSet(false);reset('window');const n1=Z.length;horrorTick(.016);o.off=Z.length===n1&&!HEV.bo;horrorSet(true);
 exitToStreet();G.state='field';reset('blackout');horrorTick(.016);o.street=!HEV.bo;window.__scare=0;sfx=sfx0;return o});
ok(Object.values(ev).every(Boolean),`${w}: 창문·정전·두드리는 문 ${JSON.stringify(ev)}`);
// 설정 줄
const st=await p.evaluate(()=>{settingsScreen('title');const row=[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('놀래키기'));if(!row)return false;row.querySelector('button').click();const off=HORROR.on===false&&localStorage.getItem('seoul-survivor-horror')==='0';[...document.querySelectorAll('.setrow')].find(e=>e.textContent.includes('놀래키기')).querySelector('button').click();return off&&HORROR.on});
ok(st,`${w}: 설정 「놀래키기」 켜고 끄기`);
ok(!errs.length,`${w}: 콘솔 오류 없음 ${errs.slice(0,2).join(' | ')}`);await p.close()}
await b.close();if(bad)process.exit(1)})();
