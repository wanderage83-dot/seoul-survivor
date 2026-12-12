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
    r.banging=!!(RAID&&RAID.at);const z=Z.filter(z=>z.raid&&z.y>d.y*T).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];r.seen=!!z&&sightB[(z.y/T|0)*MW+(z.x/T|0)]===0;
    // 문틈 찌르기
    if(z){z.hp=999;z.max=999;{const k=Math.hypot(z.x-P.x,z.y-P.y)||1;P.fx=(z.x-P.x)/k;P.fy=(z.y-P.y)/k}P.atkCd=0;P.sta=100;attack();r.stab=z.hp<999}
    // 문틈으로도 감염자가 나를 못 친다(거리)
    r.safe=Z.filter(z=>z.raid).every(z=>hyp(z.x-P.x,z.y-P.y)>z.r+P.r+9);
    // 가방 나무판으로 덧대기
    RAID.hp=10;raidRepair();const t1=performance.now();while(P.search&&performance.now()-t1<3000)await wait(50);r.repair=RAID.hp>=35&&P.bag.wood===1;
    // 버티면 끝(남은 무리 물러감), 방 원래대로
    RAID.t=RAID.dur+5;await wait(300);r.noTimer=!!RAID;RAID.arr=RAID.n;Z=Z.filter(z=>!z.raid);await wait(300);r.held=!RAID&&G.raidWon===G.day&&tile[(d.y+2)*MW+d.x]===7&&!Z.some(z=>z.raid)&&!$('#raidhud').classList.contains('on');
    // 다시: 뚫리면 들어온다 → 다 잡으면 끝
    G.raidWon=0;raidStart();RAID.t=RAID.lead;RAID.hp=.01;const t2=performance.now();while(RAID&&!RAID.broken&&performance.now()-t2<15000)await wait(100);
    r.broken=!!(RAID&&RAID.broken)&&!solid[d.y*MW+d.x];
    if(RAID){RAID.arr=RAID.n;for(const z of Z.filter(z=>z.raid)){z.hp=0}Z=Z.filter(z=>z.hp>0);await wait(300)}
    r.cleared=!RAID&&G.raidWon===G.day&&P.y<d.y*T;
    // 습격 밤은 피할 수 없다: 침낭에 그냥 자기 없음, 해 지면 저절로 시작
    G.raidWon=0;G.day=6;G.t=30;sleepAsk();const m=$('#modal').innerHTML;r.forced=m.includes('습격 막기')&&!m.includes('그냥 잔다')&&m.includes('오늘 밤 습격');talkEnd&&talkEnd();$('#modal').classList.remove('on');G.state='field';
    G.t=NIGHT+25;raidTick(.05);r.auto=!!RAID&&RAID.W===3&&RAID.n===22;
    // 경고 문자
    r.warn=G.raidWarn===6;
    // 파도 알림
    RAID.t=RAID.lead;raidTick(.05);r.wave=RAID.wave===1&&$('#raidwave').classList.contains('on')&&/1파/.test($('#raidwave').textContent);
    RAID.t=RAID.lead+RAID.gap+.01;raidTick(.05);r.wave2=RAID.wave===2;
    raidHud();r.hudWave=/2\/3파/.test($('#raidhud').textContent);
    // 단계 효과: 못 반격·철판
    const dd=doorTile(),put=z=>{z.x=(dd.x+.5)*T;z.y=(dd.y+1.3)*T};
    const bash=lv=>{G.fac.barr=lv;Z=Z.filter(z=>!z.raid);RAID.broken=false;RAID.hp=RAID.max=1e6;const z=spawnZ((dd.x+.5)*T,(dd.y+1.3)*T,'walker');z.raid=1;z.hp=z.max=1e6;RAID.arr=0;RAID.wl=99;RAID.t=RAID.lead+.1;const h0=RAID.hp;for(let i=0;i<20;i++){put(z);raidTick(.05)}return [h0-RAID.hp,1e6-z.hp]};
    const [b1,n1]=bash(1),[b3,n3]=bash(3);r.plate=b3<b1*.8&&b3>0;r.nails=n1===0&&n3>0;
    G.fac.barr=4;raidHud();r.fxChips=$('#raidhud .rh-fx')&&$('#raidhud .rh-fx').children.length===3;
    // 자폭자: 모래주머니면 작게
    const blast=lv=>{G.fac.barr=lv;Z=Z.filter(z=>!z.raid);RAID.broken=false;RAID.max=1000;RAID.hp=1000;const z=spawnZ((dd.x+.5)*T,(dd.y+1.3)*T,'bomber');z.raid=1;z.hp=z.max=1e6;RAID.wl=99;for(let i=0;i<30&&!z.blown;i++){put(z);raidTick(.05)}return 1000-RAID.hp};
    const x1=blast(1),x5=blast(5);r.bomber=x1>250&&x5<100;
    r.vig=+$('#raidvig').style.opacity>=0;
    RAID.hp=1e9;RAID.max=1e9;RAID.arr=RAID.n;Z=Z.filter(z=>!z.raid);raidTick(.05);r.end=!RAID;
    // 뚫리기 전: 거점 동료가 문 옆에 서서 문 앞 감염자를 같이 찌른다
    G.surv.gangseok.st='base';G.surv.jisu.st='base';G.day=4;G.fac.barr=1;raidStart();homeCrew();RAID.t=RAID.lead;RAID.wl=99;RAID.arr=RAID.n;RAID.hp=RAID.max=1e9;Z=Z.filter(z=>!z.raid);
    {const g=doorTile(),gz=spawnZ((g.x+.5)*T,(g.y+1.2)*T,'walker');gz.raid=1;gz.hp=gz.max=1e6;gz.spd=0;const c0=HOMECREW[0],cd0=hyp(c0.x-(g.x+.5)*T,c0.y-(g.y+.5)*T);for(let i=0;i<200;i++){gz.x=(g.x+.5)*T;gz.y=(g.y+1.2)*T;raidTick(.05)}
    r.guard=gz.hp<1e6&&!RAID.broken&&hyp(c0.x-(g.x+.5)*T,c0.y-(g.y+.5)*T)<Math.max(T*3,cd0-T);r.gdbg=[1e6-gz.hp|0,cd0|0,hyp(c0.x-(g.x+.5)*T,c0.y-(g.y+.5)*T)|0];raidEnd('');}
    // 뚫리면 거점 동료가 다 같이 달려가 싸운다(감염자도 동료를 문다)
    G.surv.gangseok.st='base';G.surv.jisu.st='base';G.day=4;G.fac.barr=1;raidStart();homeCrew();RAID.t=RAID.lead;RAID.wl=99;RAID.arr=RAID.n;RAID.broken=true;Z=Z.filter(z=>!z.raid);
    const hc=HOMECREW.slice(),cs=HOMECREW[0],zx=cs.x+4*T,zy=cs.y,zz=spawnZ(zx,zy,'walker'),dd2=doorTile(),dum=spawnZ((dd2.x+.5)*T,(dd2.y+6)*T,'walker');dum.raid=1;dum.hp=dum.max=1e9;zz.raid=1;zz.hp=zz.max=60;zz.speed=0;zz.spd=0;
    const d0=hyp(cs.x-zz.x,cs.y-zz.y);let minD=d0;for(let i=0;i<120&&zz.hp>0;i++){zz.x=zx;zz.y=zy;dum.x=(dd2.x+.5)*T;dum.y=(dd2.y+6)*T;raidTick(.05);minD=Math.min(minD,hyp(cs.x-zz.x,cs.y-zz.y))}
    r.dbg=[hc.length,d0|0,minD|0,zz.hp|0,cs.x|0,cs.y|0,solid[(zy/T|0)*MW+(zx/T|0)]];r.crewRun=hc.length===2&&minD<d0-T*2;r.crewKill=zz.hp<=0||!Z.includes(zz);r.crewCall=!!RAID&&RAID.crewCall===1;
    const big=spawnZ(cs.x+8,cs.y,'walker');big.raid=1;big.hp=big.max=1e9;const h0=cs.hp;for(let i=0;i<400&&!cs.down;i++){big.x=cs.x+8;big.y=cs.y;dum.x=(dd2.x+.5)*T;dum.y=(dd2.y+6)*T;raidTick(.05)}
    r.crewBit=cs.hp<h0&&cs.down===1&&G.surv[cs.id].st==='hurt'&&!HOMECREW.includes(cs);
    Z=Z.filter(z=>!z.raid);RAID.arr=RAID.n;raidTick(.05);
    // 거점 창 준비 요약
    G.raidWon=0;G.day=9;G.fac.barr=2;r.prep=/오늘 밤 습격/.test(raidPrep())&&/3파/.test(raidPrep())&&/못 반격/.test(raidPrep());
    return r});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('습격 실패');process.exit(1)}console.log('습격 통과')})();
