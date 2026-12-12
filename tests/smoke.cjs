// 사용: node tests/smoke.cjs http://127.0.0.1:8795 [스크린샷 폴더]
const {chromium}=require('playwright');
const url=process.argv[2]||'http://127.0.0.1:8795',out=process.argv[3];
(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let fail=0;
  const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fail++};
  for(const vp of [{w:390,h:844,touch:true},{w:1280,h:720},{w:844,h:390,touch:true}]){
    const ctx=await b.newContext({viewport:{width:vp.w,height:vp.h},hasTouch:!!vp.touch,isMobile:!!vp.touch});
    const p=await ctx.newPage();const errs=[];
    if(process.env.SLOW){const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.SLOW})}
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
    await p.addInitScript(()=>{window.__noAnim=true;window.__until=(f,ms=20000)=>new Promise(res=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v||performance.now()-t0>ms)res(!!v);else setTimeout(k,40)};k()})});
    await p.addInitScript(()=>{try{if(!sessionStorage.getItem('t3d')){localStorage.setItem('seoul-survivor-view2','2d');sessionStorage.setItem('t3d','1')}}catch(e){}});
    await p.goto(url);await p.waitForTimeout(300);
    ok(await p.isVisible('#screen.on'),`${vp.w}: 시작 화면`);
    ok(await p.evaluate(()=>{const t=$('#screen').textContent;const r=$('#screen .win').getBoundingClientRect();return t.includes('남산 송신소')&&t.includes('게임 방법')&&r.bottom<=innerHeight+1}),`${vp.w}: 처음 화면에 목표·하루 흐름·게임 방법`);
    await p.click('#screen .btn.pri');await p.waitForTimeout(200);
    ok(await p.evaluate(()=>{const t=$('#screen').textContent,r=$('#screen .win').getBoundingClientRect();return t.includes('이야기')&&t.includes('생존 기록')&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1}),`${vp.w}: 새로 시작 — 이야기·생존 기록 고르기`);
    await p.click('#screen .modepick .btn.pri');await p.waitForTimeout(200);
    ok(await p.evaluate(()=>$('#screen').textContent.includes('난이도')&&$('#screen').textContent.includes('어려움')&&$('#screen .win').getBoundingClientRect().bottom<=innerHeight+1),`${vp.w}: 난이도 고르기`);
    await p.click('#screen .btn.pri');await p.waitForTimeout(200);
    // 새 게임 첫머리 배경 설명 세 장(화면 안) → 다음·시작하기
    const pro=await p.evaluate(()=>{const o={open:!!$('#screen .prolog')&&$('#screen').classList.contains('pro'),fit:true,pages:0};for(let i=0;i<5&&$('#screen.on .prolog');i++){const r=$('#screen .prolog').getBoundingClientRect();if(r.top<-1||r.bottom>innerHeight+1)o.fit=false;o.pages++;$('#screen .prolog .pri').click()}o.pages=o.pages===3;o.started=!!G&&!$('#screen').classList.contains('pro');return o});
    ok(Object.values(pro).every(Boolean),`${vp.w}: 시작 배경 설명 ${JSON.stringify(pro)}`);await p.waitForSelector('#screen.on .tutask');
    // 처음 시작이면 튜토리얼을 볼지 묻는다(세 단추·화면 안) → 「게임 방법 전체 읽기」 → 끝까지 넘기기(각 쪽이 화면 안)
    const ask=await p.evaluate(()=>{const w=$('#screen .tutask'),r=w&&w.getBoundingClientRect();return {open:!!w&&G.state==='pause',btns:w&&w.querySelectorAll('.btn').length===3,fit:!!r&&r.top>=-1&&r.bottom<=innerHeight+1}});
    ok(Object.values(ask).every(Boolean),`${vp.w}: 첫 시작 튜토리얼 묻기 ${JSON.stringify(ask)}`);
    await p.evaluate(()=>$('#screen .tutask .btn:nth-of-type(3)').click());await p.waitForTimeout(100);
    const help=await p.evaluate(()=>{const r={open:G.state==='pause'&&$('#screen').textContent.includes('게임 방법 1/'),fit:true};
      for(let i=0;i<HELP.length;i++){const w=$('#screen .win').getBoundingClientRect();if(w.top<-1||w.bottom>innerHeight+1)r.fit=false;$('#screen .btn.pri').click()}
      r.closed=G.state==='field';r.flag=localStorage.getItem('seoul-survivor-help')==='1';return r});
    ok(Object.values(help).every(Boolean),`${vp.w}: 첫 시작에 게임 방법 ${JSON.stringify(help)}`);
    ok(await p.evaluate(()=>G&&G.state==='field'&&Z.length>0),`${vp.w}: 게임 시작·좀비 생성`);
    const goal=await p.evaluate(()=>{hud();const g=$('#goal'),r=g.getBoundingClientRect(),t=g.textContent;const o={show:r.height>0&&r.right<=innerWidth+1,first:t.includes('작업대'),sub:t.includes('첫날')&&!!$('#goal .qs')};
      const f0=G.furn,s0=G.surv[SURV_ORDER[0]].st;G.furn={workbench:1};G.surv[SURV_ORDER[0]].st='base';G.seenSub=1;hud();o.non=$('#goal .cur').textContent.includes('논현');G.seenSnn=1;G.seenNon=1;G.seenSin=1;G.seenBri=1;hud();o.next=/남산|돌파/.test($('#goal .cur').textContent);G.seenSub=0;G.seenBri=0;G.seenSnn=0;G.seenNon=0;G.seenSin=0;G.furn=f0;G.surv[SURV_ORDER[0]].st=s0;
      G.t=NIGHT+5;hud();o.night=/잠자기|자자/.test($('#goal').textContent);G.t=10;
      const open=GOALOPEN,toggle=$('#goal-toggle');toggle.click();o.toggle=GOALOPEN!==open;toggle.click();hud();return o});
    ok(Object.values(goal).every(Boolean),`${vp.w}: 목표 칸 ${JSON.stringify(goal)}`);
    // 기본 화면·재난문자·비·노선도
    await p.waitForTimeout(900);
    const look=await p.evaluate(()=>{
      const r={noir:VLOOK==='pixel',sms:$('#sms').classList.contains('on')&&$('#sms').textContent.includes('행정안전부')};
      const sr=$('#sms').getBoundingClientRect();r.smsFit=sr.left>=0&&sr.right<=innerWidth+1;
      smsNext();smsNext();smsNext();smsNext();
      Z=[];spawnZ(P.x+160,P.y);const z=Z[0];z.fx=1;z.fy=0;G.rain=true;noise(P.x,P.y,200,0);r.rainQuiet=z.state==='idle';
      G.rain=false;noise(P.x,P.y,200,0);r.dryHear=z.state==='inv';Z=[];
      openMap();r.line=$('#modal .ln .st.cur')?.textContent.includes('강남역');closeMap();
      return r});
    ok(Object.values(look).every(Boolean),`${vp.w}: 무채색 기본·재난문자·비·노선도 ${JSON.stringify(look)}`);
    // 가방 무게·장비·손전등
    const inv=await p.evaluate(()=>{
      const r={};P.bag={};P.lay=[];r.cap=gridWH().join()==='6,4';P.bag.can=96;r.full=!canCarry('can')&&canCarry('scrap')&&freeCells()===0;P.bag={axe:1,pipe:2,can:9,water:3,scrap:3,cloth:4};P.lay=[];r.sort=sortInv('type')&&P.lay[0].id==='pipe'||P.lay[0].id==='axe';r.pack=sortInv('size')&&overflow().length===0;
      P.bag={backpack:1};openInv();r.win=G.state==='inv';invEquip('backpack');r.bigger=gridWH().join()==='8,5'&&!P.bag.backpack;
      P.bag={vest:1};invEquip('vest');r.vest=P.eq.body==='vest'&&gearDef()>=.25;
      Z=[];spawnZ(P.x+15,P.y,'walker');const h=P.hp;hurtPlayer(Z[0]);r.def=h-P.hp<ZT.walker.dmg;Z=[];
      P.bat=50;P.lightOn=true;r.lit=lightActive();P.bag={battery:1};invUse('battery');r.bat=P.bat===100&&!P.bag.battery;
      closeInv();r.back=G.state==='field';P.eq.body=null;P.eq.pack=null;P.bag={};P.lightOn=false;
      return r});
    ok(Object.values(inv).every(Boolean),`${vp.w}: 가방 칸·정렬·정리·장비·손전등 ${JSON.stringify(inv)}`);
    // 끌어 놓기: 옮기기·합치기·장비 칸에 놓아 장착
    const dragOk=await (async()=>{
      await p.evaluate(()=>{P.bag={pipe:1,can:5};P.lay=[];sortInv('type');P.lay.forEach(t=>{if(t.id==='can'&&t.n===1){}});openInv()});
      const box=async sel=>{const b=await p.locator(sel).first().boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}};
      const drag=async (from,toX,toY)=>{await p.mouse.move(from.x,from.y);await p.mouse.down();await p.mouse.move(from.x+10,from.y+10,{steps:3});await p.mouse.move(toX,toY,{steps:6});await p.mouse.up();await p.waitForTimeout(80)};
      const r={};
      // 통조림 묶음(1개짜리)을 오른쪽 아래 빈칸으로
      const cans=await p.evaluate(()=>P.lay.map((t,i)=>[t.id,t.n,i,t.x,t.y]));
      const small=cans.find(c=>c[0]==='can'&&c[1]===1);
      const gc=await p.locator('.bag .gc').last().boundingBox();
      await drag(await box(`.bag .gi[data-i="${small[2]}"]`),gc.x+gc.width/2,gc.y+gc.height/2);
      r.moved=await p.evaluate(()=>{const [W,H]=gridWH();return P.lay.some(t=>t.id==='can'&&t.x===W-1&&t.y===H-1)&&P.bag.can===5});
      // 그 1개를 4개 묶음 위로 → 합침(묶음 최대 4라 4+1은 못 합침 → 하나 빼서 테스트)
      await p.evaluate(()=>{P.bag.can=4;relayout();renderInv()});
      const st=await p.evaluate(()=>P.lay.map((t,i)=>[t.id,t.n,i]).filter(c=>c[0]==='can'));
      if(st.length===2){const a=st.find(c=>c[1]<4)||st[1],b=st.find(c=>c!==a);const tb=await box(`.bag .gi[data-i="${b[2]}"]`);await drag(await box(`.bag .gi[data-i="${a[2]}"]`),tb.x,tb.y)}
      r.merged=await p.evaluate(()=>P.lay.filter(t=>t.id==='can').length===1&&P.bag.can===4);
      // 쇠파이프를 무기 칸으로 → 장착
      await p.evaluate(()=>{P.weapon={id:'fist',dur:Infinity};renderInv()});
      const pi=await p.evaluate(()=>P.lay.findIndex(t=>t.id==='pipe'));
      const ws=await box('.slot[data-s="weapon"]');await drag(await box(`.bag .gi[data-i="${pi}"]`),ws.x,ws.y);
      r.equip=await p.evaluate(()=>P.weapon.id==='pipe'&&!P.bag.pipe);
      await p.evaluate(()=>closeInv());return r})();
    ok(Object.values(dragOk).every(Boolean),`${vp.w}: 끌어 놓기 옮기기·합치기·장착 ${JSON.stringify(dragOk)}`);
    // 눌러서 가기: 땅 → 걸어감, 좀비 → 쫓아가 때림, 상자 → 가서 뒤짐, 막힌 곳 → 가까운 길
    const scr=(x,y)=>p.evaluate(([x,y])=>({x:(x-cam.x)*zoom+W/2,y:(y-cam.y)*zoom+H/2}),[x,y]);
    const tapAt=async(pt)=>{if(vp.touch)await p.touchscreen.tap(pt.x,pt.y);else await p.mouse.click(pt.x,pt.y)};
    const tm={};
    const g0=await p.evaluate(()=>{Z=[];G.t=10;const sx=P.x/T|0,sy=P.y/T|0;let best=null;
      for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){const tx=sx+i,ty=sy+j;if(!walk(tx,ty)||hyp(i,j)<3||links.some(l=>Math.abs(l.x-tx)<=2&&Math.abs(l.y-ty)<=2))continue;const D=bfs((tx+.5)*T,(ty+.5)*T);const d=D[sy*MW+sx];if(d>2&&d<12&&(!best||d<best.d))best={x:(tx+.5)*T,y:(ty+.5)*T,d}}
      return best});
    // 화면 오른쪽 위(버튼·조이스틱 없는 곳)에 오도록 플레이어를 옮겨 놓고 누른다
    await tapAt(await scr(g0.x,g0.y));await p.waitForTimeout(80);
    tm.going=await p.evaluate(()=>!!GO);
    await p.waitForTimeout(3500);
    tm.arrive=await p.evaluate(([x,y])=>hyp(P.x-x,P.y-y)<16&&!GO,[g0.x,g0.y]);
    const zt=await p.evaluate(()=>{Z=[];spawnZ(P.x+T*3,P.y,'walker');const z=Z[0];let ok=!hitsSolid(z.x,z.y,z.r);if(!ok){z.x=P.x-T*3;ok=!hitsSolid(z.x,z.y,z.r)}if(!ok){z.x=P.x;z.y=P.y+T*3}z.hp=999;return {x:z.x,y:z.y-14}});
    await tapAt(await scr(zt.x,zt.y));await p.waitForTimeout(2500);
    tm.zombie=await p.evaluate(()=>Z.length===1&&Z[0].hp<999);
    await p.evaluate(()=>{Z=[];GO=null});
    const ct=await p.evaluate(()=>{for(const c of conts){if(c.empty||c.car)continue;const D=bfs(c.x,c.y);const cx=c.x/T|0,cy=c.y/T|0;
        for(let j=0;j<=6;j++)for(let i=-6;i<=6;i++){const tx=cx+i,ty=cy+j,d=D[ty*MW+tx];if(!walk(tx,ty)||d<3||d>7)continue;const px=(tx+.5)*T,py=(ty+.5)*T,sx=(c.x-px)*zoom+W/2,sy=(c.y-py+18)*zoom+H/2;
          if(sx>W*.1&&sx<W*.9&&sy>H*.22&&sy<H*.5){P.x=px;P.y=py;window.__c=c;return {x:c.x,y:c.y}}}}return null});
    await p.waitForTimeout(100);
    if(ct){await p.evaluate(()=>{Z=[]});await tapAt(await scr(ct.x,ct.y));await p.waitForFunction(()=>G.state==='loot'||(P.search&&P.search.c===window.__c)||window.__c.loot!=null,null,{timeout:9000}).catch(()=>{});tm.cont=await p.evaluate(()=>G.state==='loot'||(P.search&&P.search.c===window.__c)||window.__c.loot!=null);await p.evaluate(()=>{if(G.state==='loot')closeLoot();P.search=null})}else tm.cont=false;
    tm.cancel=await p.evaluate(()=>{const ok=goTo(W*.75,H*.3);keys.KeyD=true;update(.016);keys.KeyD=false;return ok?GO===null:true});
    await p.evaluate(()=>{GO=null;Z=[];P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T});
    ok(Object.values(tm).every(Boolean),`${vp.w}: 눌러서 가기(땅·좀비·상자·키 취소) ${JSON.stringify(tm)}`);
    // 아이템 줄이 화면 아래에 붙음 · 목표가 화면·미니맵·지도에 표시
    const mk=await p.evaluate(()=>{const r={},hb=$('#hotbar').getBoundingClientRect();r.bottom=hb.bottom>innerHeight-80&&hb.bottom<=innerHeight;
      G.seenSub=0;const g=goalTarget();r.goal=!!g&&links.some(l=>l.to==='sinnon'&&(l.x+.5)*T===g.x);
      openMap();r.map=$('#modal').textContent.includes('목표');closeMap();return r});
    ok(Object.values(mk).every(Boolean),`${vp.w}: 아이템 줄 아래·목표 표시 ${JSON.stringify(mk)}`);
    // 조이스틱 없음·두 번 누르면 달리기
    const dbl=await p.evaluate(()=>({nojoy:getComputedStyle($('#joyzone')).display==='none'}));
    {const g1=await p.evaluate(()=>{Z=[];GO=null;const sx=P.x/T|0,sy=P.y/T|0;for(let r=4;r<12;r++)for(let i=-r;i<=r;i++)for(const j of [-r,r])for(const [u,v] of [[i,j],[j,i]])if(walk(sx+u,sy+v)){const x=(sx+u+.5)*T,y=(sy+v+.5)*T,a=(x-P.x)*zoom+W/2,b=(y-P.y+18)*zoom+H/2,el=document.elementFromPoint(a,b);if(el&&el.id==='cv'&&a>20&&b>20)return {a,b}}return null});
     if(g1){if(vp.touch){await p.touchscreen.tap(g1.a,g1.b);await p.waitForTimeout(90);await p.touchscreen.tap(g1.a,g1.b)}else{await p.mouse.click(g1.a,g1.b);await p.waitForTimeout(90);await p.mouse.click(g1.a,g1.b)}
       Object.assign(dbl,await p.evaluate(async()=>({run:await __until(()=>!!(GO&&GO.run&&P.run),4000)})))}else dbl.run=false}
    await p.evaluate(()=>{GO=null;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T});
    ok(Object.values(dbl).every(Boolean),`${vp.w}: 조이스틱 없음·두 번 눌러 달리기 ${JSON.stringify(dbl)}`);
    // 소굴: 들키면 무리가 나온다 → 그날은 조용 → 잠자면 다시 → 저장
    const nest=await p.evaluate(()=>{const r={};spawnDay();const N=nests();r.count=N.length>=2;const n=N[0];
      r.guards=Z.filter(z=>hyp(z.x-n.x,z.y-n.y)<4*T).length>=2;
      Z=[];P.x=n.sp[0][0];P.y=n.sp[0][1];P.run=false;nestT=0;nestTick(.016);r.quiet=!nestFired(0);
      spawnZ(n.x+T*2,n.y,'walker');Z[0].sees=true;nestT=0;nestTick(.016);r.woke=nestFired(0)&&HORDE.length===1;
      for(let i=0;i<60;i++)nestTick(.1);r.horde=Z.filter(z=>z.horde&&z.state==='chase').length>=6;
      const c=Z.length;Z=[];spawnZ(n.x,n.y,'walker');Z[0].sees=true;nestT=0;nestTick(.016);r.once=HORDE.length===0;
      r.saved=(saveGame(),readSave().G.nest.gangnam[0]===1);Z=[];
      return r});
    ok(Object.values(nest).every(Boolean),`${vp.w}: 소굴 깨어남·무리·하루 한 번·저장 ${JSON.stringify(nest)}`);
    await p.evaluate(()=>{Z=[];HORDE=[];G.nest={};P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T});
    // 2·3단계: 바리케이드 5단계·시설·기분 반응
    const st23=await p.evaluate(()=>{const r={},ix=n=>RECIPES.findIndex(q=>q.n===n);
      G.furn={workbench:1};G.fac.barr=0;Object.assign(G.stash,{wood:20,zip:9,nail:9,cardoor:1,scrap:9,fence:9,sandbag:4});
      for(let i=0;i<5;i++)build('barr');r.barr5=G.fac.barr===5&&!G.stash.sandbag&&!G.stash.cardoor;
      Object.assign(G.stash,{cloth:3,rat:2});build('smoke');build('ratfarm');r.fac=G.fac.smoke===1&&G.fac.ratfarm===1;
      G.surv.yuna.st='base';G.surv.malsun.st='base';G.mood={};Object.assign(G.stash,{dogmeat:4,jang:2,water:4,veg:1,knife:1,butane:2});
      craft(ix('보신탕'));r.dogMood=moodOf('yuna')===50&&moodOf('malsun')===75&&G.stash.bosin===2;
      Object.assign(G.stash,{spam:1,ramen:1,kimchi:1});craft(ix('부대찌개'));r.budae=moodOf('yuna')===60;
      G.mood.yuna=15;delete G.stash.dogmeat;G.stash.fish=1;G.stash.ratmeat=1;G.stash.jerky=0;const lg=[];
      G.stash.can=5;G.stash.water=5;sleep();r.smoked=(G.stash.jerky||0)>=2&&!G.stash.fish;r.farm=G.stash.rat>=1;r.sulk=$('#modal').textContent.includes('기분이 상해');
      G.surv.yuna.st='lost';G.surv.malsun.st='lost';G.rain=false;
      r.soju=(P.bag.soju=1,useItem('soju',P.bag),P.bag.bottle===1);delete P.bag.bottle;
      return r});
    ok(Object.values(st23).every(Boolean),`${vp.w}: 바리케이드 5단계·훈연기·사육장·동료 기분 ${JSON.stringify(st23)}`);
    await p.evaluate(()=>{$('#modal').classList.remove('on');G.state='field';Z=[];P.search=null;GO=null;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T});
    // 길에서 만들기·작은 짐승 잡기
    const fld=await p.evaluate(()=>{const r={},ix=n=>RECIPES.findIndex(q=>q.n===n);Z=[];GO=null;
      const keep=P.bag;P.bag={knife:1,burner:1,butane:1,rat:2};G.gas=0;noises=[];
      openInv();INVCRAFT=true;renderInv();r.list=$('#modal').textContent.includes('쥐 손질');
      craft(ix('쥐 손질'),1);craft(ix('쥐 손질'),1);craft(ix('쥐꼬치구이'),1);r.made=P.bag.skewer===1&&noises.length>0;
      r.base=craftWhy(RECIPES[ix('부대찌개')],true)==='거점에서만';INVCRAFT=false;closeInv();
      CR=[{k:'rat',x:P.x+30,y:P.y,r:6,ph:0,wt:9,vx:0,vy:0,run:0,fly:0,tired:9}];P.fx=1;P.fy=0;P.atkCd=0;attack();r.rat=P.bag.rat===1&&CR.length===0;
      G.t=20;
      const pigeon={k:'pigeon',x:P.x+32,y:P.y,r:6,ph:0,wt:9,vx:0,vy:0,run:0,fly:0};
      CR=[pigeon];ctx.save();try{drawCritter(pigeon)}finally{ctx.restore()}
      P.run=true;critterTick(.05);r.fly=pigeon.fly>0;P.run=false;
      spawnCritters();r.spawn=CR.length>5;P.bag=keep;CR=[];return r});
    ok(Object.values(fld).every(Boolean),`${vp.w}: 길에서 만들기·쥐·비둘기 ${JSON.stringify(fld)}`);
    // 각목창·화염병·부탄가스 폭탄
    const wpn=await p.evaluate(()=>{const r={},ix=n=>RECIPES.findIndex(q=>q.n===n);Z=[];GO=null;const keep=P.bag,kw=P.weapon;
      G.furn={workbench:1};Object.assign(G.stash,{wood:3,knife:1,tape:3});G.seen=[...(G.seen||[]),'knife','soju','butane'];craft(ix('각목창'));r.spear=G.stash.spear===1&&WEAP.spear.reach>WEAP.pipe.reach;
      P.bag={soju:1,cloth:1,butane:2,tape:1,nail:2};craft(ix('화염병'),1);craft(ix('부탄가스 폭탄'),1);r.made=P.bag.molotov===1&&P.bag.bomb===1;
      P.throwSel='molotov';P.fx=1;P.fy=0;const x0=P.x;for(let i=0;i<4;i++)spawnZ(P.x+140+i*6,P.y,'walker');Z.forEach(z=>z.hp=30);
      throwFire();r.thr=thrown.some(f=>f.kind==='molotov');const f=thrown.find(f=>f.kind==='molotov');f.st='burn';f.t=0;f.life=4.5;f.k=0;f.x=P.x+140;f.y=P.y;
      for(let i=0;i<20;i++)update(.1);r.burn=Z.length<4;
      Z=[];thrown=[];P.throwSel='bomb';for(let i=0;i<3;i++)spawnZ(P.x+200+i*8,P.y,'walker');P.bleed=0;const hp0=P.hp;throwFire();const b=thrown[0];b.st='fuse';b.t=0;b.life=1.5;b.x=P.x+200;b.y=P.y;
      for(let i=0;i<20;i++)update(.1);r.boom=Z.length===0&&!thrown.length&&P.hp>=hp0-1;
      P.bag=keep;P.weapon=kw;Z=[];thrown=[];return r});
    ok(Object.values(wpn).every(Boolean),`${vp.w}: 각목창·화염병·부탄가스 폭탄 ${JSON.stringify(wpn)}`);
    // 설치물·들개·낚시·문짝
    const trp=await p.evaluate(()=>{const r={};Z=[];GO=null;const keep=P.bag;
      P.bag={plankbar:1,tripwire:1,glass:1,rattrap:1};
      const sx=P.x/T|0,sy=P.y/T|0;let ok=null;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])if(walk(sx+i,sy+j)&&walk(sx+2*i,sy+2*j)){ok=[i,j];break}
      P.fx=ok[0];P.fy=ok[1];placeTrap('plankbar');const t=TRAPS.find(t=>t.k==='plankbar');r.plank=!!t&&solid[t.i]===1;
      trapTick(30);r.expire=solid[t.i]===0&&!TRAPS.some(t=>t.k==='plankbar');
      placeTrap('tripwire');const tw=TRAPS.find(t=>t.k==='tripwire');spawnZ(tw.x+5,tw.y,'walker');trapTick(.1);r.trip=tw.ping>0;Z=[];
      placeTrap('glass');const gl=TRAPS.find(t=>t.k==='glass');spawnZ(gl.x,gl.y,'walker');trapTick(.1);r.glass=Z[0].slowT>0;Z=[];
      placeTrap('rattrap');const rt=TRAPS.find(t=>t.k==='rattrap');trapTick(61);r.trapCatch=rt.catch>=1;interact();r.trapRat=P.bag.rat>=1;
      TRAPS=[];
      spawnZ(P.x+20,P.y,'dog');const dg=Z[0];P.inf=0;for(let i=0;i<30;i++)hurtPlayer(dg);r.dogNoInf=P.inf===0;P.hp=100;
      dg.hp=0;killZ(dg);r.dogDrop=P.bag.dog===1;Z=[];
      const d0=G.day;G.day=3;spawnDogs();G.day=d0;r.packs=Z.filter(z=>z.type==='dog').length>=3;Z=[];
      let car=null;for(const c of conts){if(!c.car||c.car.bus||c.car.train||c.car.mil||c.car.doorless)continue;let ok=0;for(const [ox,oy] of [[0,30],[0,-30],[30,0],[-30,0],[0,36],[36,0]]){if(hitsSolid(c.x+ox,c.y+oy,P.r))continue;P.x=c.x+ox;P.y=c.y+oy;if(nearCont()===c){ok=1;break}}if(ok){car=c;break}}car.empty=true;P.bag={};
      const was=P.search;interact();r.doorStart=!!(P.search&&P.search.door);if(P.search){P.search.t=9;update(.016)}r.door=P.bag.cardoor===1&&car.car.doorless===1;
      P.bag=keep;return r});
    ok(Object.values(trp).every(Boolean),`${vp.w}: 판자 막이·경보줄·깨진 병·쥐덫·들개·문짝 ${JSON.stringify(trp)}`);
    await p.evaluate(()=>{Z=[];P.search=null;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T});
    // 3D 보기(시험): three.js를 로컬 사본으로 받아 켜고, 그리기·누르기·건물 안이 오류 없이 도는지
    const three=require('path').join(__dirname,'three.min.js');
    if(require('fs').existsSync(three)){
      await p.route('**/three.min.js',r=>r.fulfill({path:three,contentType:'application/javascript'}));
      await p.evaluate(()=>set3D(true));await p.waitForFunction(()=>V3.ready&&ART.room_bed2&&ART.room_sofa&&V3.bmeshes?.length,null,{timeout:15000}).catch(()=>{});
      const v3=await p.evaluate(()=>{const r={ready:V3.ready&&v3on(),meshes:V3.bmeshes&&V3.bmeshes.length>20};const a=toScreen(P.x,P.y),w=toWorld(a.x,a.y);r.proj=hyp(w.x-P.x,w.y-P.y)<8;return r});
      Object.assign(v3,await p.evaluate(async()=>{const r={};const n=conts.filter(c=>!c.car).length;await new Promise(res=>setTimeout(res,200));const cnt=()=>V3.props?V3.props.children.reduce((a,m)=>a+(m.isInstancedMesh?m.count:0),0):0;r.conts=n>0&&cnt()>=n*2;
        const fx=P.x,fy=P.y;G.furn={workbench:1,sofa:1,bed2:1};enterHome(true);
        const propertyIds=()=>V3.props.children.filter(m=>m.userData.roomProp).map(m=>m.userData.roomProp);
        const boardDeadline=performance.now()+5000;
        while(!propertyIds().includes('bed2')&&performance.now()<boardDeadline)await new Promise(requestAnimationFrame);
        const boards=propertyIds();r.furn=boards.includes('bed2')&&boards.includes('sofa')&&furnList().every(id=>boards.includes(id)||VOXF[id]);
        homeOut(true);P.x=fx;P.y=fy;G.furn={};
        const K=goKey(),n0=TRAPS.length;TRAPS.push({k:'tripwire',key:K,x:P.x+40,y:P.y},{k:'glass',key:K,x:P.x-40,y:P.y},{k:'rattrap',key:K,x:P.x,y:P.y+40,catch:1});await __until(()=>{let det=0;V3.stat&&V3.stat.traverse(o=>{if(o.isMesh&&o.material&&o.material.vertexColors&&!o.material.userData.nb)det++});const tc=V3.traps?V3.traps.children.reduce((a,m)=>a+m.count,0):0;return det>buildings.length*.6&&tc>=VOXT.tripwire.length+VOXT.glass.length+VOXT.rattrap.length+RAT3.length},6000);
        const tc=V3.traps?V3.traps.children.reduce((a,m)=>a+m.count,0):0;{let det=0,neo=0;V3.stat.traverse(o=>{if(o.isMesh&&o.material&&o.material.vertexColors){if(o.material.userData.nb)neo++;else det++}});r.bdetail=det>buildings.length*.6&&neo>5}r.lots=LOTS.length>=6&&['park','parking','lot'].every(k=>LOTS.some(l=>l.k===k))&&LOTS.every(l=>!buildings.some(b=>b.x===l.x&&b.y===l.y));{const t0=G.t;G.t=NIGHT+60;await new Promise(res=>setTimeout(res,300));const LL=V3.lampList||[],nl=decorList().filter(d=>d.id==='lamp').length,px=P.x,py=P.y;if(LL[0]){P.x=LL[0].x*T;P.y=LL[0].z*T}let lp=false;for(let k=0;k<10&&!lp;k++){await new Promise(res=>setTimeout(res,120));lp=V3.pls.some(l=>l.intensity>0)}r.lamps=LL.length>0&&LL.length<nl*.4&&!!V3.poolMesh&&lp;P.x=px;P.y=py;G.t=t0}const dl=decorList();await new Promise(res=>setTimeout(res,200));r.decor=dl.length>40&&dl.some(d=>d.id==='lamp')&&V3.decor&&V3.decor.children.reduce((a,m)=>a+m.count,0)>dl.length;r.traps=tc>=VOXT.tripwire.length+VOXT.glass.length+VOXT.rattrap.length+RAT3.length;TRAPS.length=n0;return r}));
      await p.evaluate(()=>{Z=[];spawnZ(P.x+60,P.y,'walker');});
      v3.chars=await p.waitForFunction(()=>V3.sprites.some(s=>s.sp.visible&&s.im===ART.player)&&V3.sprites.some(s=>s.sp.visible&&s.im===ART.z_walker),null,{timeout:5000}).then(()=>true,()=>false);
      v3.mood=await p.evaluate(async()=>{const r={};const wait=ms=>new Promise(res=>setTimeout(res,ms));const t0=G.t,rn=G.rain;
        G.t=10;await wait(200);const m=V3.sun.position.y,c0=V3.sun.color.r-V3.sun.color.b;G.t=75;await wait(200);r.sun=V3.sun.position.y>m+5&&c0>V3.sun.color.r-V3.sun.color.b;
        r.layer=$('#v3mood').style.display!=='none'&&/gradient/.test($('#v3grade').style.background)&&V3.r.toneMapping===V3.T.ACESFilmicToneMapping;
        r.props=V3.polCars.length>0&&V3.burnCars.length>0&&!!V3.flames;const c=V3.polCars[0],px=P.x,py=P.y;P.x=c.x*T;P.y=c.z*T;await wait(200);r.pol=V3.pol.intensity>0;P.x=px;P.y=py;
        G.rain=true;G.t=100;V3.ltT=0;let lf=0;for(let i=0;i<20&&!lf;i++){await wait(30);lf=V3.mood.lf}r.lightning=lf>0;V3.ltT=99;await wait(150);r.wet=V3.ground.material===V3.groundWet&&V3.refl.count>0;G.t=200;P.lightOn=true;P.bat=100;r.beam=await __until(()=>V3.fbeam.visible&&V3.lbeam.count>0,4000);G.rain=false;await wait(150);r.dry=V3.ground.material===V3.groundDry&&V3.refl.count===0;G.rain=rn;G.t=t0;return r});
      v3.views=await p.evaluate(async()=>{const r={},fx=P.x,fy=P.y;const b=buildings.find(b=>b.kind==='villa'&&b.floors>=2&&!b.home)||buildings.find(b=>b.floors>=2&&!b.home);
        for(const v of ['first','shoulder','orbit']){applyCameraView(v,1.2);Z=[];P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();await __until(()=>G.area&&G.state==='field');const a=V3.view===v;
          let up=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up=i;if(up!=null){P.x=(up%MW+.5)*T;P.y=((up/MW|0)+.5)*T;Z=[];interact();await __until(()=>G.area&&G.area.f===2&&G.state==='field')}const c=V3.view===v;
          let ex=null;for(let i=0;i<MW*MH;i++)if(tile[i]===(G.area.f>1?9:10))ex=i;if(G.area.f>1){P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();await __until(()=>G.area&&G.area.f===1)}
          for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();await __until(()=>!G.area&&G.state==='field');
          r[v]=a&&c&&V3.view===v&&!hitsSolid(P.x,P.y,P.r)}
        applyCameraView('orbit',0);P.x=fx;P.y=fy;return Object.values(r).every(Boolean)?true:JSON.stringify(r)});
      v3.views=v3.views===true;
      v3.indoor=await p.evaluate(async()=>{const b=buildings.find(b=>b.floors>=1&&!b.home),fx=P.x,fy=P.y;Z=[];P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();await __until(()=>G.area&&G.state==='field');const h=v3CharacterHeight(4,P),zh=(spawnZ(P.x+40,P.y,'walker'),v3CharacterHeight(3,Z[Z.length-1]));Z=[];
        let ex=null;for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();await __until(()=>!G.area);P.x=fx;P.y=fy;return h<1.6&&zh<1.6&&h>.9});
      v3.closeHit=await p.evaluate(()=>{applyCameraView('first',0);let ok=0;for(const a of [0,1.4,2])for(const d of [16,26]){Z=[];P.atkCd=0;P.search=null;P.sta=100;alignCameraFacing();const fa=Math.atan2(P.fy,P.fx);spawnZ(P.x+Math.cos(fa+a)*d,P.y+Math.sin(fa+a)*d,'walker');const z=Z[0];z.hp=999;attack();if(z.hp<999)ok++}Z=[];applyCameraView('orbit',0);return ok===6});
      await p.evaluate(()=>{Z=[];set3D(false)});await p.waitForTimeout(200);v3.off=await p.evaluate(()=>!v3on()&&$('#cv3').style.display==='none');v3.moodOff=await p.evaluate(()=>$('#v3mood').style.display==='none');
      ok(Object.values(v3).every(Boolean),`${vp.w}: 3D 보기 켜고 끄기 ${JSON.stringify(v3)}`);
    }
    // 건물에서 나오면 막힌 곳에 서지 않는다
    ok(await p.evaluate(()=>{Z=[];let bad=0;for(const b of buildings.filter(b=>b.floors).slice(0,25)){P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();if(!G.area)continue;let ex=-1;for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();if(G.area||hitsSolid(P.x,P.y,P.r))bad++}P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;return bad===0}),`${vp.w}: 건물에서 나오면 빈자리에 선다`);
    // 화면 확대 단추: 1배 → 1.5배 → 2배 → 1배
    ok(await p.evaluate(()=>{const z0=zoom,r=[];for(let i=0;i<3;i++){$('#zoombtn').click();r.push([ZL,Math.round(zoom/z0*10)/10])}const ok=r[0][0]===1.5&&r[0][1]===1.5&&r[1][0]===2&&r[1][1]===2&&r[2][0]===1&&r[2][1]===1&&$('#zoombtn').textContent==='1×';return ok}),`${vp.w}: 화면 확대 단추`);
    // 건물에 들어가는 연출: 문 쪽으로 걸어가 흐려짐 → 어두워짐 → 안 → 밝아짐, 나올 때는 걸어 나옴
    {const st=await p.evaluate(()=>{ANIM_ON=true;Z=[];const b=buildings.find(b=>b.floors&&!b.home);P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();window.__tb=b;window.__fadeSeen=0;(function w(){if(P.fadeA!=null&&P.fadeA<1)window.__fadeSeen=1;if(G.state==='trans')requestAnimationFrame(w)})();return {trans:G.state==='trans',walk:TR&&TR.ph==='walk'}});
     const end=await p.evaluate(async()=>{const ok=await __until(()=>G.area&&G.state==='field'&&+$('#fade').style.opacity===0&&P.fadeA==null);return {fade:!!window.__fadeSeen,inside:!!G.area,field:G.state==='field',clear:ok,spot:!hitsSolid(P.x,P.y,P.r)&&inTile()!==10}});
     const out=await p.evaluate(async()=>{let ex=-1;for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();await __until(()=>!G.area&&G.state==='field'&&+$('#fade').style.opacity===0);const b=window.__tb;const r={out:!G.area,field:G.state==='field',door:hyp(P.x-(b.door.x+.5)*T,P.y-(b.door.y+.5)*T)<90&&!hitsSolid(P.x,P.y,P.r)};ANIM_ON=false;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;return r});
     const all=Object.assign({},st,end,{out:out.out,field2:out.field,door:out.door});ok(Object.values(all).every(Boolean),`${vp.w}: 건물 들어가고 나오는 연출 ${JSON.stringify(all)}`)}
    // 거점 방: 걸어 들어가 가구 쓰기, 작업대가 있어야 도구 제작, 가구 만들기, 침대에서 자기, 저장·이어하기
    {const hm=await p.evaluate(()=>{const r={};Z=[];if(G.area)exitToStreet();G.furn={};P.bag={can:1};
      P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.6)*T;enterNow();r.room=inHome()&&G.state==='field'&&P.bag.can===1;openBase();emptyBag();r.room=r.room&&!P.bag.can&&G.stash.can>=1;leaveBase();
      r.walk=!hitsSolid(P.x,P.y,P.r)&&furnList().length===3;
      const ix=n=>RECIPES.findIndex(q=>q.n===n);r.locked=craftWhy(RECIPES[ix('손질 목재')],false)==='작업대 필요';
      Object.assign(G.stash,{wood:10,scrap:10,cloth:10,nail:5});craft(ix('🛠 작업대'));r.bench=hasF('workbench')&&furnList().includes('workbench')&&craftWhy(RECIPES[ix('쇠파이프')],false)!=='작업대 필요';
      craft(ix('🛌 매트리스 침대'));r.bed2=hasF('bed2')&&!furnList().includes('bed');
      $('#modal').classList.remove('on');G.state='field';
      const rb=furnRect('workbench');P.x=rb.x+rb.w/2;P.y=rb.y+rb.h+16;freeSpot(P);interact();r.useBench=G.state==='base'&&G.tab==='craft';leaveBase();r.back=inHome()&&G.state==='field';
      const d0=G.day,hp0=(P.hp=50);homeSleep();G.rain=false;r.slept=G.day===d0+1&&inHome()&&P.hp>=75;$('#modal').classList.remove('on');G.state='field';
      saveGame();r.saveArea=readSave().area&&readSave().area.f===0;
      let ex=-1;for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();r.out=!inHome()&&!G.area&&!hitsSolid(P.x,P.y,P.r);
      return r});
     ok(Object.values(hm).every(Boolean),`${vp.w}: 거점 방·작업대·가구·침대 ${JSON.stringify(hm)}`)}
    ok(await p.evaluate(()=>{const all=Object.keys(FART).every(id=>{const c=furnArt(id);return c&&c.width>4&&c.height>4});G.stash.water=0;const a=roomProps().some(p=>p.id==='jugs');G.stash.water=5;const b=roomProps().some(p=>p.id==='jugs');return all&&!a&&b}),`${vp.w}: 가구·소품 도트 그림, 창고에 따라 보이는 소품`);
    {const nw=await p.evaluate(async()=>{const r={};
      // 소리: 꺼진 상태에서도 오류 없이, 켜고 끄기 기억
      try{for(const n of['step','hit','kill','groan','boom','bang','door','level','done','sms','heart','splash'])sfx(n,{x:P.x,y:P.y});sndTick(.1);r.sfx=true}catch(e){r.sfx=false}
      setSound(true);r.on=localStorage.getItem('seoul-survivor-sound')!=='0';setSound(false);r.off=localStorage.getItem('seoul-survivor-sound')==='0';
      // 숙련
      const x0=G.xp,p0=G.skp;G.xp=0;G.skp={};skGain('melee',55);r.lv=plLv()===3&&skPts()===2;G.tree=[];r.take=treeTake('t1')&&!treeTake('t3')&&treeTake('t2')&&!treeTake('t3');r.spend=skLv('search')===1&&skPts()===0;const st0=searchTime({kind:'shelf'});G.tree=[];G.skp={};const st1=searchTime({kind:'shelf'});r.fast=st0<st1;r.rows=skRows().includes('Lv.3');
      G.skp={tough:5};const h0=P.hp;hurtPlayer({type:'walker',x:P.x,y:P.y});const dA=h0-P.hp;G.skp={};P.hp=h0;hurtPlayer({type:'walker',x:P.x,y:P.y});r.tough=dA<h0-P.hp;P.hp=100;P.bleed=0;
      G.xp=20;openSkills('field');r.win=$('#modal').textContent.includes('별자리')&&document.querySelectorAll('#modal .tview .nd').length>80&&!!$('#modal .tinfo button.pri');talkEnd();G.xp=x0;G.skp=p0;G.tree=[];
      // 할 일
      const tk=G.task,cnt=G.cnt;G.task=0;G.cnt={search:1};const w0=(P.bag.wood||0)+(G.stash.wood||0);taskTick();r.task=G.task===1&&(P.bag.wood||0)+(G.stash.wood||0)>=w0+2;goalHud();r.hud=$('#goal').innerHTML.includes('첫날 할 일');G.task=tk;G.cnt=cnt;
      // 습격 방어전
      const d0=G.day;G.day=3;G.raidWon=0;enterHome(true);const fd=G.fac.barr;G.fac.barr=1;Object.assign(G.stash,{wood:5});
      sleepAsk();r.ask=$('#modal').innerHTML.includes('습격 막기');raidStart();r.start=!!RAID&&G.state==='field'&&RAID.max===160;
      for(let i=0;i<30;i++)raidTick(.25);{const dd=doorTile();for(const z of Z.filter(z=>z.raid)){z.x=(dd.x+.5)*T;z.y=(dd.y+1.4)*T}}for(let i=0;i<10;i++)raidTick(.25);r.bang=RAID&&RAID.hp<RAID.max;const h=RAID.hp;const dd=doorTile();P.x=(dd.x+.5)*T;P.y=(dd.y-.5)*T;r.near=nearDoor();P.search={repair:1,t:0,dur:1};finishSearch();r.fix=RAID.hp>h||RAID.hp===RAID.max;
      RAID.hp=1e9;RAID.max=1e9;for(let i=0;i<480&&RAID;i++)raidTick(.25);if(RAID){RAID.arr=RAID.n;Z=Z.filter(z=>!z.raid);raidTick(.05)}r.won=!RAID&&G.raidWon===3;
      const P0={food:P.food,water:P.water};P.food=P.water=100;const s0=JSON.stringify(G.stash);G.state='base';homeSleep();r.noLoss=G.day===4;G.fac.barr=fd;G.day=d0;$('#modal').classList.remove('on');G.state='field';if(inHome())homeOut(true);G.rain=false;Z=[];P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;
      return r});
     ok(Object.values(nw).every(Boolean),`${vp.w}: 효과음·숙련·첫날 할 일·습격 방어전 ${JSON.stringify(nw)}`)}
    {const ev=await p.evaluate(async()=>{const r={};Z=[];
      // 기력·살금살금
      P.sta=5;staTick(1,true,false);r.tired=P.tired&&P.sta===0;for(let i=0;i<3;i++)staTick(1,false,false);r.rest=!P.tired&&P.sta>=30;P.sta=100;
      toggleSneak();r.sneakOn=P.sneak&&$('#bSneak').classList.contains('on');spawnZ(P.x+60,P.y);const z=Z[0];z.state='idle';P.fx=1;P.fy=0;P.atkCd=0;const h=z.hp;attack();r.backstab=h-z.hp>WEAP[P.weapon.id].dmg*1.9||!Z.includes(z);toggleSneak();Z=[];
      // 출혈
      P.hp=100;P.bleed=1;P.bleedT=60;bleedTick(2);r.bleed=P.hp<100;P.bag.bandage=(P.bag.bandage||0)+1;useItem('bandage',P.bag);r.stop=!P.bleed;
      // 의뢰
      G.req=null;G.surv.jisu.st='base';newReq();r.req=!!G.req;const q=reqOf();G.stash[q.item]=q.n;const gm=reqCheck();r.reqDone=gm&&!G.req&&(G.cnt.req||0)>=1;goalHud();
      // 보급
      G.drop=null;const d0=G.day;G.day=Math.max(2,G.day);const sp=dropSpot();G.drop={zone:'gangnam',x:sp.x,y:sp.y,name:sp.name,at:DROP_AT,st:'wait',day:G.day};const t0=G.t;G.t=DROP_AT+.1;const n0=Z.length;dropTick(.1);
      const dc=conts.find(c=>c.drop);r.drop=G.drop.st==='landed'&&!!dc&&Z.length>n0;dc.empty=true;dropTick(.1);r.dropDone=G.drop.st==='done';G.drop=null;conts.splice(conts.indexOf(dc),1);G.t=t0;Z=[];
      // 떠도는 생존자
      let tries=0;do{spawnWander()}while(!WANDER&&tries++<40);r.wander=!!WANDER;P.x=WANDER.x;P.y=WANDER.y+30;r.near=!!nearWander();P.bag[WANDER.want]=5;interact();while(DIALOGUE&&DIALOGUE.page<DIALOGUE.lines.length-1)$('#modal .pri').click();r.talk=G.state==='talk'&&[...$('#modal').querySelectorAll('button')].some(b=>b.textContent==='거래');const off=WANDER.offer,b0=(P.bag[off]||0)+(G.stash[off]||0);wanderAct('trade');r.trade=!WANDER&&(P.bag[off]||0)+(G.stash[off]||0)>b0&&G.state==='field';
      {Z=[];G.floors['t,1,1']={conts:[],Z:[1]};
       P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;
       const doors=buildings.filter(b=>{if(!b.door||b.home)return false;const d=hyp((b.door.x+.5)*T-P.x,(b.door.y+.5)*T-P.y);return d>7*T&&d<30*T});
       const openDoor=doors.findIndex(b=>walk(b.door.x,b.door.y+1)),random=R;
       try{if(openDoor>=0)R=()=>(openDoor+.5)/doors.length;duskOut()}finally{R=random}
       r.dusk=Z.length>3&&G.floors['t,1,1'].Z===null;delete G.floors['t,1,1'];Z=[]}
      G.day=d0;
      // 기록·업적
      localStorage.removeItem('seoul-survivor-ach');localStorage.removeItem('seoul-survivor-best');r.ach=achCheck().length>=0;const html=endStats('hp');r.stats=html.includes('버틴 날')&&html.includes('난이도')&&!!bestGet();
      P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;P.bleed=0;P.hp=100;
      return r});
     ok(Object.values(ev).every(Boolean),`${vp.w}: 기력·살금살금·출혈·의뢰·보급·떠돌이·기록 ${JSON.stringify(ev)}`)}
    {const en=await p.evaluate(async()=>{const r={};Z=[];const b=buildings.filter(b=>b.floors)[0];P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T+28;hud();
      r.btn=$('#enterBtn').classList.contains('on')&&$('#enterBtn').textContent.includes(b.name);const br=$('#enterBtn').getBoundingClientRect();r.fit=br.left>=0&&br.right<=innerWidth&&br.bottom<=innerHeight;
      interact(true);r.handNo=!G.area;const tg=pickTarget({x:P.x,y:P.y-28});r.tapNo=!tg||tg.kind!=='act'||tg.lab!=='들어가기';
      enterNow();await new Promise(res=>setTimeout(res,300));r.enter=!!G.area&&G.area.b===b;hud();r.hide=!$('#enterBtn').classList.contains('on');
      exitToStreet();P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;hud();r.home=$('#enterBtn').textContent.includes('거점');{const sx=P.x,sy=P.y;for(let ty=2;ty<MH-2;ty++){let done=0;for(let tx=2;tx<MW-2;tx++){const x=(tx+.5)*T,y=(ty+.5)*T;if(walk(tx,ty)&&doorList().every(d=>hyp(d.x-x,d.y-y)>80)){P.x=x;P.y=y;done=1;break}}if(done)break}hud();r.away=!$('#enterBtn').classList.contains('on');P.x=sx;P.y=sy}
      return r});
     ok(Object.values(en).every(Boolean),`${vp.w}: 건물 들어가기 단추·입구 강조 ${JSON.stringify(en)}`)}
    {const st=await p.evaluate(()=>{const r={};r.ch=!!(G.chap&&G.chap.gangnam);const n0=(G.notes||[]).length,R0=R;R=()=>0;noteTry();R=R0;r.note=(G.notes||[]).length===n0+1;SMSQ.length=0;smsNext();
      r.pevData=Object.keys(PEV).length===5&&SURV_ORDER.every(id=>PEV[id]);r.notes=NOTE_IDS.length>=24;
      const k0=crew();r.endB=endingKind()==='B'||k0.length>=3;
      G.surv.malsun.st=G.surv.malsun.st==='lost'?'base':G.surv.malsun.st;const speech=nightTalk();r.talk=!!speech&&nightDialogue(speech).includes('portrait_'+speech.id);
      G.state='field';openBase();G.tab='log';renderBase();const w=$('#modal .win').getBoundingClientRect();r.log=$('#modal').textContent.includes('쪽지')&&w.bottom<=innerHeight+1;$('#modal').classList.remove('on');G.state='field';G.tab='stat';
      r.ends=['A','B','C'].every(k=>ENDINGS[k]&&ENDINGS[k][1].length>40);return r});
     ok(Object.values(st).every(Boolean),`${vp.w}: 이야기(장 카드·쪽지·사연·밤 대화·기록·엔딩) ${JSON.stringify(st)}`)}
    // 지도 연결성: 거점에서 모든 뒤질 것까지 갈 수 있다
    ok(await p.evaluate(()=>{const D=bfs((HOME_TILE.x+.5)*T,(HOME_TILE.y+.5)*T);return conts.every(c=>{const tx=c.x/T|0,ty=c.y/T|0;if(c.car){for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1],[2,0],[0,2],[-1,1],[1,-1]])if(D[(c.car.y+j)*MW+c.car.x+i]>=0)return true;return false}return D[ty*MW+tx]>=0})}),`${vp.w}: 모든 뒤질 것에 갈 수 있다`);
    // 걷기
    await p.evaluate(()=>{Z=[];P.hp=100;P.bleed=0;if(G.state!=='field'){$('#modal').classList.remove('on');G.state='field'}keys.KeyS=true});await p.waitForTimeout(600);await p.evaluate(()=>{keys.KeyS=false});
    ok(await p.evaluate(()=>P.y>(HOME_TILE.y+1)*T),`${vp.w}: 이동`);
    // 뒤지기
    const got=await p.evaluate(async()=>{let c=null,win=false;for(const m of conts.filter(c=>c.type==='mart'&&!c.empty&&c.loot==null&&![...sqNpcs(),...fsNpcs()].some(n=>hyp(n.x-c.x,n.y-c.y)<90)&&!(WANDER&&hyp(WANDER.x-c.x,WANDER.y-c.y)<90)).slice(0,4)){c=m;P.x=c.x;P.y=c.y+20;Z=[];interact();await __until(()=>G.state==='loot'||!P.search);win=G.state==='loot'&&$('#modal').textContent.includes('전부 줍기');if(win)break}if(!c)return {s:false,c:false};const n0=Object.keys(P.bag).length;if(win)lootAll();closeLoot();return {s:!!P.search,c:(c.empty||c.loot!==null)&&win&&G.state==='field'&&Object.keys(P.bag).length>=n0}});
    ok(!got.s&&got.c,`${vp.w}: 편의점 선반 뒤지기 → 전리품 창 → 전부 줍기`);
    // 소리 → 좀비 조사
    ok(await p.evaluate(()=>{spawnZ(P.x+150,P.y);const z=Z[Z.length-1];z.fx=1;z.fy=0;noise(P.x,P.y,200,1);return z.state==='inv'}),`${vp.w}: 소리를 듣고 조사`);
    // 공격
    ok(await p.evaluate(()=>{Z=[];spawnZ(P.x+30,P.y);P.fx=1;P.fy=0;P.atkCd=0;const z=Z[0],h=z.hp;attack();return z.hp<h||!Z.includes(z)}),`${vp.w}: 근접 공격 명중`);
    // 비명꾼
    ok(await p.evaluate(()=>{Z=[];spawnZ(P.x+120,P.y,'screamer');spawnZ(P.x+380,P.y,'walker');const s=Z[0],w=Z[1];s.fx=-1;s.fy=0;s.senseT=0;w.fy=1;w.fx=0;updateZ(s,.016,false);return s.state==='chase'&&w.state==='inv'}),`${vp.w}: 비명꾼이 다른 좀비를 부른다`);
    // 폭죽
    ok(await p.evaluate(async()=>{Z=[];P.bag.fire=1;throwFire();await __until(()=>thrown.length===1&&thrown[0].st==='burn',15000);return thrown.length===1&&thrown[0].st==='burn'}),`${vp.w}: 폭죽 터짐`);
    // 건물 안: 들어가기 → 층 이동 → 뒤지기 → 나오기
    const inside=await p.evaluate(async()=>{
      Z=[];const b=buildings.find(b=>b.kind==='villa'&&b.floors>=3&&!b.home);
      P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();
      const r={in:!!G.area&&G.area.f===1,notOnExit:!inTile()};
      const D=bfs(P.x,P.y);r.reach=conts.every(c=>D[(c.y/T|0)*MW+(c.x/T|0)]>=0);
      let up=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up=i;r.upReach=up!==null&&D[up]>=0;
      P.x=(up%MW+.5)*T;P.y=((up/MW|0)+.5)*T;Z=[];interact();r.f2=G.area&&G.area.f===2;
      let c=conts[0];if(c){Z=[];P.x=c.x;P.y=c.y+14;c=nearCont()||c;const ci=conts.indexOf(c);interact();await __until(()=>G.state==='loot'||!P.search);r.searched=c.empty||c.loot!==null;r.ci=ci>=0;if(G.state==='loot')closeLoot()}else r.searched=true;
      let dn=null;for(let i=0;i<MW*MH;i++)if(tile[i]===9)dn=i;P.x=(dn%MW+.5)*T;P.y=((dn/MW|0)+.5)*T;Z=[];interact();r.back1=G.area&&G.area.f===1;
      const fl2=G.floors[`${b.x},${b.y},2`];r.kept=!c||fl2.conts.includes(c);const was=c&&{e:c.empty,l:c.loot&&c.loot.slice()};
      {let up2=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up2=i;P.x=(up2%MW+.5)*T;P.y=((up2/MW|0)+.5)*T;Z=[];interact();r.f2again=G.area&&G.area.f===2&&!hitsSolid(P.x,P.y,P.r);
        if(c){const c2=conts.find(q=>q.x===c.x&&q.y===c.y);r.lootKept=!!c2&&c2.empty===was.e&&JSON.stringify(c2.loot)===JSON.stringify(was.l)}
        let dn2=null;for(let i=0;i<MW*MH;i++)if(tile[i]===9)dn2=i;P.x=(dn2%MW+.5)*T;P.y=((dn2/MW|0)+.5)*T;Z=[];interact();r.f1again=G.area&&G.area.f===1&&!hitsSolid(P.x,P.y,P.r)}
      let ex=null;for(let i=0;i<MW*MH;i++)if(tile[i]===10)ex=i;P.x=(ex%MW+.5)*T;P.y=((ex/MW|0)+.5)*T;interact();
      r.out=!G.area&&hyp(P.x-(b.door.x+.5)*T,P.y-(b.door.y+.8)*T)<80&&!hitsSolid(P.x,P.y,P.r)&&buildings.length>50&&!!solid[b.y*MW+b.x];
      return r});
    ok(Object.values(inside).every(Boolean),`${vp.w}: 건물 안 층 이동·뒤지기·나오기 ${JSON.stringify(inside)}`);
    // 저장·불러오기: 상태를 바꾸고 저장 → 새로고침 → 이어하기
    const before=await p.evaluate(()=>{
      G.day=3;G.t=77;G.stash.wood=7;G.fac.rain=1;G.kills=9;P.hp=63;P.bleed=0;P.bleedT=0;P.food=P.water=80;P.bag={can:2};P.weapon={id:'axe',dur:31};
      const c=conts.find(c=>c.type==='mart');c.empty=true;c.loot=[];
      const b=buildings.find(b=>b.kind==='villa'&&b.floors>=3&&!b.home);P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;Z=[];enterNow();
      conts.forEach(c=>{c.empty=true;c.loot=[]});const px=P.x,py=P.y;saveGame();
      return {mart:conts.length,ci:0,px,py,bx:b.x,by:b.y,martIdx:null}});
    await p.reload();await p.waitForTimeout(300);
    ok(await p.isVisible('text=이어하기'),`${vp.w}: 처음 화면에 이어하기`);
    await p.click('text=이어하기');await p.waitForTimeout(300);
    const after=await p.evaluate(()=>({day:G.day,t:Math.round(G.t),wood:G.stash.wood,rain:G.fac.rain,kills:G.kills,hp:P.hp,can:P.bag.can,w:P.weapon.id+P.weapon.dur,area:G.area&&G.area.f,px:P.x,py:P.y,floorEmpty:conts.every(c=>c.empty),streetMart:STREET.conts.find(c=>c.type==='mart').empty}));
    ok(after.day===3&&after.t===77&&after.wood===7&&after.rain===1&&after.kills===9&&after.hp===63&&after.can===2&&after.w==='axe31'&&after.area===1&&after.px===before.px&&after.floorEmpty&&after.streetMart,`${vp.w}: 저장한 상태 그대로 이어짐 ${JSON.stringify(after)}`);
    await p.evaluate(()=>{exitToStreet();P.hp=0});await p.waitForTimeout(200);
    ok(await p.evaluate(()=>G.state==='over'&&!readSave()),`${vp.w}: 죽으면 저장이 지워진다`);
    await p.evaluate(()=>newGame());
    // 동료: 위치 신호 → 그 층에서 만나기 → 물건 주고 데려오기 → 거점 도움 → 데리고 나가 싸우기
    const ally=await p.evaluate(async()=>{
      const r={};const sv=G.surv.gangseok;const b=buildings.find(b=>b.x===sv.bx&&b.y===sv.by);
      r.hint=hinted('gangseok')&&!hinted('malsun');
      P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;Z=[];enterNow();
      while(G.area.f<sv.f){let up=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up=i;P.x=(up%MW+.5)*T;P.y=((up/MW|0)+.5)*T;Z=[];interact()}
      r.npc=NPCS.length===1&&NPCS[0].id==='gangseok';
      const D=bfs((G.area?P.x:0),P.y);r.npcReach=D[(NPCS[0].y/T|0)*MW+(NPCS[0].x/T|0)]>=0;
      P.bag={};P.x=NPCS[0].x+30;P.y=NPCS[0].y;interact();while(DIALOGUE.page<DIALOGUE.lines.length-1)$('#modal .pri').click();r.talk=G.state==='talk'&&$('#modal .pri').disabled;talkEnd();
      P.bag={can:1};interact();while(DIALOGUE.page<DIALOGUE.lines.length-1)$('#modal .pri').click();$('#modal .pri').click();r.recruit=G.surv.gangseok.st==='base'&&!P.bag.can&&NPCS.length===0;
      exitToStreet();P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.6)*T;Z=[];enterNow();openBase();
      G.tab='ally';renderBase();r.tab=$('#modal').textContent.includes('최강석');
      G.follow='gangseok';leaveBase();homeOut();r.follow=!!ALLY&&ALLY.id==='gangseok';
      Z=[];{let zx=P.x+60,zy=P.y+40;for(let k=0;k<40&&hitsSolid(zx,zy,10);k++){const an=k*.7,rr=40+k*3;zx=P.x+Math.cos(an)*rr;zy=P.y+Math.sin(an)*rr}spawnZ(zx,zy,'walker')}Z[0].state='chase';const z0=Z[0];
      for(let i=0;i<900&&Z.includes(z0);i++){P.hp=100;update(1/60)}
      r.fight=!Z.includes(z0);
      G.surv.doyun.st='base';G.stash={can:5,water:5};const m0=['scrap','cloth','wood','tape','parts'].reduce((a,k)=>a+(G.stash[k]||0),0);
      P.bag={};interact();homeSleep();G.rain=false;const m1=['scrap','cloth','wood','tape','parts'].reduce((a,k)=>a+(G.stash[k]||0),0);
      r.morning=m1===m0+2&&G.stash.can===3&&G.stash.water===3;
      saveGame();r.saved=readSave().G.surv.gangseok.st==='base';
      return r});
    ok(Object.values(ally).every(Boolean),`${vp.w}: 동료 찾기·데려오기·싸움·아침 도움·저장 ${JSON.stringify(ally)}`);
    if(out)await p.screenshot({path:`${out}/field-${vp.w}.png`});
    // 밤
    await p.evaluate(()=>{G.t=NIGHT+40});await p.waitForTimeout(300);
    if(out)await p.screenshot({path:`${out}/night-${vp.w}.png`});
    // 거점
    await p.evaluate(()=>{Z=[];thrown=[];P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.6)*T;G.stash.wood=20;G.stash.scrap=20;G.stash.cloth=20;G.stash.tape=5;G.stash.parts=3;G.furn={workbench:1};enterNow();openBase()});
    ok(await p.evaluate(()=>G.state==='base'&&$('#modal').classList.contains('on')),`${vp.w}: 거점 열림`);
    for(const t of ['stat','craft','fac','pack']){
      await p.evaluate(t=>{G.tab=t;renderBase()},t);
      const fit=await p.evaluate(t=>{const w=$('#modal .win').getBoundingClientRect(),bd=$('#modal .wbody');return w.top>=0&&w.bottom<=innerHeight+1&&bd.scrollWidth<=bd.clientWidth+2&&(t==='craft'||t==='fac'||bd.scrollHeight<=bd.clientHeight+2)},t);
      ok(fit||vp.h<500,`${vp.w}: 거점 탭 ${t} 화면 안${fit?'':'(가로는 스크롤 허용)'}`);
      if(out&&t==='fac')await p.screenshot({path:`${out}/base-${vp.w}.png`});
    }
    ok(await p.evaluate(()=>{Object.assign(G.stash,{zip:2,wood:9,scrap:9,cloth:9});build('barr');build('rain');craft(RECIPES.findIndex(r=>r.n==='붕대'));return G.fac.barr===1&&G.fac.rain===1&&G.stash.bandage>=1}),`${vp.w}: 시설·제작`);
    // 음식 제작: 손질(식칼) → 요리(화덕 연료) → 상함 → 길에서 버너 요리 → 쥐·비둘기 잡기
    const food=await p.evaluate(()=>{const r={},ix=n=>RECIPES.findIndex(q=>q.n===n);
      G.seen=[];r.hidden=craftList(false).includes('??? 제작법');
      Object.assign(G.stash,{rat:2,knife:1,butane:1,spam:1,ramen:1,kimchi:1,water:3,rice:1});delete G.stash.wood;G.gas=0;
      craft(ix('쥐 손질'));craft(ix('쥐 손질'));r.butcher=G.stash.ratmeat===2&&!G.stash.rat&&G.stash.knife===1;
      craft(ix('쥐꼬치구이'));r.cook=G.stash.skewer===1&&G.gas===2&&!G.stash.butane;
      craft(ix('부대찌개'));craft(ix('주먹밥 ×2'));r.dishes=G.stash.budae===1&&G.stash.jumeok===2&&G.gas===0;
      r.nofuel=craftWhy(RECIPES[ix('비둘기 백숙')],false)!=='';
      G.tab='craft';G.ccat='food';renderBase();r.tab=$('#modal').textContent.includes('부대찌개');
      const w=$('#modal .win').getBoundingClientRect(),bd=$('#modal .wbody');r.fit=w.bottom<=innerHeight+1&&bd.scrollWidth<=bd.clientWidth+2;
      r.best=bestFood({can:1,budae:1,ratmeat:3})==='budae';
      G.stash.ratmeat=2;delete G.age;const lg=[];spoilTick(lg);r.stamp=G.age.ratmeat===G.day;G.day++;spoilTick(lg);r.rot=!G.stash.ratmeat&&G.stash.rotten>=2&&lg.some(x=>x.includes('쥐고기'));G.day--;
      return r});
    ok(Object.values(food).every(Boolean),`${vp.w}: 음식 제작·연료·상함 ${JSON.stringify(food)}`);

    await p.evaluate(()=>{$('#modal').classList.remove('on');if(inHome())homeOut();G.state='field'});
    // 며칠 지나도 끝나지 않는다(승리는 남산 송신)
    ok(await p.evaluate(()=>{const d0=G.day;for(let i=0;i<7;i++){P.food=P.water=100;P.hp=100;P.inf=0;G.fac.barr=3;sleep()}return G.state!=='over'&&G.day===d0+7}),`${vp.w}: 7일이 지나도 계속된다`);
    // 구역: 강남 → 지하 → 논현 → 신사 → 한남대교 → 남산 → 송신 → 구조
    const zone=await p.evaluate(async()=>{
      const r={};$('#modal').classList.remove('on');G.state='field';Z=[];
      const reach=()=>{const a=links[0];const D=bfs((a.x+.5)*T,(a.y+.5)*T);return links.every(l=>D[l.y*MW+l.x]>=0)&&conts.every(c=>{if(c.car){const k=c.car;for(let j=k.y-1;j<=k.y+k.h;j++)for(let i=k.x-1;i<=k.x+k.w;i++)if(D[j*MW+i]>=0)return true;return false}return D[(c.y/T|0)*MW+(c.x/T|0)]>=0})};
      const go=(id)=>{const l=links.find(l=>l.to===id);P.x=(l.x+.5)*T;P.y=(l.y+.5)*T;interact();Z=[]};
      r.gReach=reach();
      go('subway');r.sub=G.zone==='subway'&&links.length===9;r.sReach=reach();
      const back=links.find(l=>l.id==='s11');P.x=(back.x+.5)*T;P.y=(back.y+.5)*T;interact();const g11=links.find(l=>l.id==='g11');r.back=G.zone==='gangnam'&&hyp(P.x-(g11.x+.5)*T,P.y-(g11.y+.5)*T)<2;
      go('subway');Z=[];go('sinnon');r.snn=G.zone==='sinnon'&&buildings.some(b=>b.big&&b.name==='교부타워')&&links.length===3;r.qReach=reach();G.sn={};go('nonhyeon');r.snGate=G.zone==='sinnon'&&goalTarget().lab.includes('사거리');G.sn={won:1};go('nonhyeon');r.non=G.zone==='nonhyeon'&&buildings.length>40&&buildings.some(b=>b.loot==='furn')&&buildings.some(b=>b.name==='영동시장');r.nReach0=reach();
      G.fs={};go('sinsa');r.gate=G.zone==='nonhyeon'&&G.state==='talk'&&$('#dialogue-name').textContent==='곽태수';closeDialogue();G.state='field';G.fs={paid:1,key:1};
      go('sinsa');r.sin=G.zone==='sinsa'&&trees.filter(t=>t.gk).length>20&&buildings.some(b=>b.loot==='clinic');r.siReach=reach();
      {const gs=goalSteps();r.steps=gs.length===11&&gs[0].d&&gs[1].d&&gs[2].d&&gs[3].d}
      go('bridge');r.bridge=G.zone==='bridge';r.bReach=reach();
      go('namsan');r.nam=G.zone==='namsan';r.nReach=reach();
      saveGame();r.savedZone=readSave().G.zone==='namsan';
      const tx=links.find(l=>l.to==='final');P.x=(tx.x+.5)*T;P.y=(tx.y+.5)*T;P.bag={};G.metHa=0;interact();r.meet=G.state==='talk'&&$('#modal').textContent.includes('서하늘');talkEnd();r.met=G.metHa===1&&!!haneul();interact();r.need=G.state==='talk'&&$('#modal .pri').disabled;talkEnd();
      P.bag=Object.assign({},finalNeed());interact();$('#modal .pri').click();r.start=!!G.final&&!P.bag.parts;
      G.final.p=.995;for(let i=0;i<90&&G.state!=='over';i++){P.hp=100;update(1/30)}
      r.win=G.state==='over'&&$('#screen').textContent.includes('구조 신호')&&!readSave();
      return r});
    ok(Object.values(zone).every(Boolean),`${vp.w}: 구역 이동·연결·송신 승리 ${JSON.stringify(zone)}`);
    ok(await p.evaluate(()=>{newGame();Z=[];const b=buildings.filter(b=>b.mind);if(b.length!==1||b[0].loot!=='clinic'||b[0].floors<2||hyp(b[0].door.x-40,b[0].door.y-79)>20)return false;P.x=(b[0].door.x+.5)*T;P.y=(b[0].door.y+.5)*T;P.bag={};enterNow();const ok=G.area&&G.area.b.name==='당신의 정신건강의학과'&&P.bag.anti===1&&G.cnt.mind===1;return !!ok}),`${vp.w}: 강남역 당신의 정신건강의학과`);
    ok(await p.evaluate(async()=>{newGame();P.hp=100;P.bleed=0;await new Promise(r=>setTimeout(r,400));const e=$('#bHp'),c=getComputedStyle(e).backgroundColor;return e.style.width==='100%'&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'}),`${vp.w}: 체력 막대가 차 보인다`);
    const road=await p.evaluate(()=>{const r={};newGame();Z=[];const gt=goalTarget();const l=links.find(k=>k.id==='gN');r.link=!!l;r.arrow=!!gt&&gt.lab==='신논현 쪽';
      const D=bfs((l.x+.5)*T,(l.y+.5)*T);r.reach=D[(P.y/T|0)*MW+(P.x/T|0)]>=0;P.x=(l.x+.5)*T;P.y=(l.y+.5)*T;const et=enterTarget();r.btn=!!(et&&et.link);enterNow();
      for(let i=0;i<120&&G.zone!=='sinnon';i++)update(1/30);r.snn=G.zone==='sinnon'&&!!links.find(k=>k.id==='qG')&&goalSteps()[0].d;
      const b=links.find(k=>k.id==='qG');P.x=(b.x+.5)*T;P.y=(b.y+.5)*T;interact(true);for(let i=0;i<120&&G.zone!=='gangnam';i++)update(1/30);r.back=G.zone==='gangnam';return r});
    ok(Object.values(road).every(Boolean),`${vp.w}: 강남대로로 신논현 오가기 ${JSON.stringify(road)}`);
    ok(await p.evaluate(async()=>{newGame();Z=[];const r={};G.t=30;G.xp=0;hud();r.mq=$('#goal').textContent.includes('메인 퀘스트 1/')&&$('#goal').textContent.includes('작업대');
      P.bleed=1;hud();r.bleed=$('#goal .now.u')&&$('#goal .now').textContent.includes('출혈');P.bleed=0;P.hp=100;P.food=P.water=100;P.inf=0;RAID=null;G.t=NIGHT-10;hud();r.dusk=$('#goal .now').textContent.includes('해가 진다');G.t=30;hud();r.calm=!$('#goal .now');
      let mqSeen=false;const o0=toast;toast=(m,...a)=>{if(String(m).includes('메인 퀘스트 완료'))mqSeen=true;return o0(m,...a)};taskTick();G.furn={workbench:1};taskTick();r.toast=await __until(()=>mqSeen,1500);toast=o0;hud();r.next=$('#goal').textContent.includes('메인 퀘스트 2/');return Object.values(r).every(Boolean)}),`${vp.w}: 지금 할 일·메인 퀘스트`);
    const spec=await p.evaluate(async()=>{const r={};newGame();Z=[];r.big=buildings.filter(b=>b.big).length===2&&buildings.some(b=>b.big&&b.name==='강남 리더스타워')&&buildings.every(b=>!b.big||b.floors===5);
      const b=buildings.find(b=>b.big);P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;enterNow();r.wide=G.area.interior.iw>=27;
      for(let f=1;f<5;f++){let up=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up=i;P.x=(up%MW+.5)*T;P.y=((up/MW|0)+.5)*T;Z=Z.filter(z=>z.type==='brute');interact()}
      r.top=G.area.f===5;const z=bossHere();r.boss=!!z&&z.max>=400;hud();r.bar=$('#bossbar').style.display==='block';
      z.hp=1;P.x=z.x-30;P.y=z.y;P.fx=1;P.fy=0;P.atkCd=0;attack();r.down=!bossHere()&&!!G.bossDone[floorKey(b,5)];
      let dn=null;for(let i=0;i<MW*MH;i++)if(tile[i]===9)dn=i;P.x=(dn%MW+.5)*T;P.y=((dn/MW|0)+.5)*T;interact();G.floors[floorKey(b,5)].Z=null;let up=null;for(let i=0;i<MW*MH;i++)if(tile[i]===8)up=i;P.x=(up%MW+.5)*T;P.y=((up/MW|0)+.5)*T;interact();r.noRespawn=!bossHere();
      exitToStreet();Z=[];spawnZ(P.x+150,P.y,'spitter');const sp=Z[0];sp.state='chase';sp.spCd=0;let hit=0;for(let i=0;i<240;i++){const h=P.hp;update(1/30);if(P.hp<h)hit++;P.hp=100}r.spit=hit>=1&&hyp(sp.x-P.x,sp.y-P.y)>90;
      Z=[];spawnZ(P.x+30,P.y,'bomber');const bz=Z[0];bz.state='chase';P.hp=100;for(let i=0;i<60;i++)update(1/30);r.boom=!Z.includes(bz)&&P.hp<70&&P.hp>15;r.boomHp=Math.round(P.hp);
      Z=[];spawnZ(P.x+20,P.y,'bomber');const b2=Z[0];b2.hp=1;P.hp=100;P.fx=1;P.fy=0;P.atkCd=0;attack();await new Promise(z=>setTimeout(z,30));r.meleeBoom=!Z.includes(b2)&&P.hp<100;P.hp=100;Z=[];return r});
    ok(Object.values(spec).every(Boolean),`${vp.w}: 대형 건물·거대 감염자·침뱉이·자폭자 ${JSON.stringify(spec)}`);
    // 임시 거점: 지하 안 됨 · 논현에 잡기(단서) · 짐·방벽 · 습격 막고 잠 · 저장
    const camp=await p.evaluate(()=>{const r={};newGame();Z=[];
      const go=(id)=>{const l=links.find(l=>l.to===id);P.x=(l.x+.5)*T;P.y=(l.y+.5)*T;interact();Z=[]};
      go('subway');P.stillT=3;r.noSub=!campOK()&&!(enterTarget()||{}).claim;go('sinnon');G.sn={won:1};go('nonhyeon');
      let spot=null;for(let k=0;k<4000&&!spot;k++){const tx=2+(Math.random()*(MW-4)|0),ty=2+(Math.random()*(MH-4)|0);if(!walk(tx,ty))continue;P.x=(tx+.5)*T;P.y=(ty+.5)*T;if(!nearCont()&&!nearLink()&&!doorBuilding()&&!nearWander())spot=1}
      P.stillT=3;const et=enterTarget();r.offer=!!(et&&et.claim);
      P.bag={wood:4};enterNow();r.clues=G.state==='talk'&&document.querySelectorAll('#modal .list .it').length>=2&&!$('#modal .pri').disabled;$('#modal .pri').click();
      const c=G.camps.nonhyeon;r.claim=!!c&&P.bag.wood===2&&G.state==='field';
      P.x=c.x;P.y=c.y;r.open=enterTarget().camp===1;enterNow();r.menu=$('#modal').textContent.includes('잠자기');
      P.bag={can:2,wood:3,scrap:2};campPut('can');campFort();r.stash=c.stash.can===1&&P.bag.can===1&&c.barr===1;
      campCook();r.cook=CAMPFIRE&&$('#modal').textContent.includes('모닥불');talkEnd();r.fireOff=!CAMPFIRE;
      c.risk=1;G.t=NIGHT+10;campOpen();{const R0=R;R=()=>0;campSleepAsk();R=R0}r.raidOn=!!ORAID;
      for(let i=0;i<2400&&ORAID;i++){P.hp=100;update(1/30);Z=Z.filter(z=>!z.oraid)}
      r.raid=!ORAID&&c.won===G.day&&c.raids===1;
      const d0=G.day;campOpen();campSleepAsk();$('#modal .wfoot button').click();
      r.slept=G.day===d0+1&&G.zone==='nonhyeon'&&G.state==='field'&&c.nights===1&&c.heat===1;
      saveGame();loadGame();const c2=G.camps&&G.camps.nonhyeon;r.saved=!!c2&&c2.stash.can===1&&c2.heat===1&&c2.barr===1&&G.zone==='nonhyeon';
      r.arrow=goalToday().includes('⛺')||G.t<NIGHT-30;
      return r});
    ok(Object.values(camp).every(Boolean),`${vp.w}: 임시 거점 ${JSON.stringify(camp)}`);
    // 사망
    await p.evaluate(()=>{newGame();P.hp=0});await p.waitForTimeout(200);
    ok(await p.evaluate(()=>G.state==='over'),`${vp.w}: 체력 0이면 끝`);
    ok(!errs.length,`${vp.w}: 콘솔 오류 없음 ${errs.join(' | ')}`);
    await ctx.close();
  }
  await b.close();console.log(fail?`실패 ${fail}`:'모두 통과');process.exit(fail?1:0);
})();
