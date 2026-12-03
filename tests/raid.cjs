// 습격 방어전: 계단참에 감염자가 보이고, 문 앞에서 문틈으로 찌르고, 가방 나무판으로도 덧대고, 버티면 끝나 방이 원래대로. 뚫리면 들어온다. 안내판이 화면 안.
// node tests/raid.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[1280,720]]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;localStorage.setItem('seoul-survivor-mono','0')});
  await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;smsNext();G.state='field';const wait=ms=>new Promise(z=>setTimeout(z,ms));
    P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;enterHome();G.day=3;G.stash={};P.bag={wood:2};relayout();P.weapon={id:'nailbat',dur:999};
    raidStart();const d=doorTile();
    r.landing=tile[(d.y+2)*MW+d.x]===5&&!solid[(d.y+2)*MW+d.x]&&solid[d.y*MW+d.x]===1;
    r.atDoor=nearDoor();await wait(300);const hud=$('#raidhud');r.hud=hud&&hud.classList.contains('on')&&/문 앞/.test(hud.textContent);
    const q=hud.getBoundingClientRect();r.hudFit=q.left>=0&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<innerHeight*.6;
    RAID.t=RAID.lead;// 바로 올라오게
    const t0=performance.now();while(!(RAID&&RAID.at)&&performance.now()-t0<15000)await wait(100);
    r.banging=!!(RAID&&RAID.at);const z=Z.find(z=>z.raid&&z.y>d.y*T);r.seen=!!z&&sightB[(z.y/T|0)*MW+(z.x/T|0)]===0;
    // 문틈 찌르기
    if(z){z.hp=999;z.max=999;P.fx=0;P.fy=1;P.atkCd=0;P.sta=100;attack();r.stab=z.hp<999}
    // 문틈으로도 감염자가 나를 못 친다(거리)
    r.safe=Z.filter(z=>z.raid).every(z=>hyp(z.x-P.x,z.y-P.y)>z.r+P.r+9);
    // 가방 나무판으로 덧대기
    RAID.hp=10;raidRepair();const t1=performance.now();while(P.search&&performance.now()-t1<3000)await wait(50);r.repair=RAID.hp>=35&&P.bag.wood===1;
    // 버티면 끝(남은 무리 물러감), 방 원래대로
    RAID.t=RAID.dur;await wait(300);r.held=!RAID&&G.raidWon===G.day&&tile[(d.y+2)*MW+d.x]===7&&!Z.some(z=>z.raid)&&!$('#raidhud').classList.contains('on');
    // 다시: 뚫리면 들어온다 → 다 잡으면 끝
    G.raidWon=0;raidStart();RAID.t=RAID.lead;RAID.hp=.01;const t2=performance.now();while(RAID&&!RAID.broken&&performance.now()-t2<15000)await wait(100);
    r.broken=!!(RAID&&RAID.broken)&&!solid[d.y*MW+d.x];
    if(RAID){RAID.arr=RAID.n;for(const z of Z.filter(z=>z.raid)){z.hp=0}Z=Z.filter(z=>z.hp>0);await wait(300)}
    r.cleared=!RAID&&G.raidWon===G.day&&P.y<d.y*T;
    return r});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('습격 실패');process.exit(1)}console.log('습격 통과')})();
