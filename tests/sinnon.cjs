// 서울 지도 순서(강남→신논현→논현→신사→한남대교→남산)와 신논현 사거리 돌파(주요 사건을 뚫어야 논현으로)
// node tests/sinnon.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
let fail=0;const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)fail++};
(async()=>{const b=await chromium.launch();
for(const vp of [{width:390,height:844},{width:844,height:390},{width:1280,height:720}]){
const p=await b.newPage({viewport:vp});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0')});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(async()=>{const r={};
  const reach=()=>{const a=links[0];const D=bfs((a.x+.5)*T,(a.y+.5)*T);return links.every(l=>D[l.y*MW+l.x]>=0)&&conts.every(c=>{if(c.car){const k=c.car;for(let j=k.y-1;j<=k.y+k.h;j++)for(let i=k.x-1;i<=k.x+k.w;i++)if(D[j*MW+i]>=0)return true;return false}return D[(c.y/T|0)*MW+(c.x/T|0)]>=0})};
  const go=id=>{const l=links.find(l=>l.to===id);if(!l)return false;P.x=(l.x+.5)*T;P.y=(l.y+.5)*T;interact(true);Z=[];G.state='field';return true};
  // 순서: 지도 줄·장·위험 단계
  r.order=ZORD.join()==='gangnam,subway,sinnon,nonhyeon,sinsa,bridge,namsan'&&CHAPTERS.sinnon[0]==='제3장'&&CHAPTERS.namsan[0]==='제7장'&&NOTES.sinnon.length>=6;
  r.tier=ZTIER.sinnon===1&&ZTIER.nonhyeon===2;
  // 여러 지도에서 강남은 신논현으로만(바로 논현 없음), 신논현 세 출입구·뒤질 것 모두 닿는다
  let seeds=0;for(const seed of [11,22,33,44]){newGame('normal');SMSQ.length=0;smsNext();G.state='field';G.seed=seed;useMap('gangnam');gen(seed);Z=[];
    const g=!links.some(l=>l.to==='nonhyeon')&&links.some(l=>l.id==='gN'&&l.to==='sinnon')&&goalTarget().lab==='신논현 쪽';
    go('sinnon');const s=G.zone==='sinnon'&&links.map(l=>l.id).sort().join()==='qG,qN,qS'&&reach()&&buildings.some(b=>b.name==='교부타워'&&b.big);
    if(g&&s)seeds++}
  r.seeds=seeds===4;
  // 지하로 돌아가도 논현으로 바로 못 간다
  go('subway');r.subNoBypass=G.zone==='subway'&&!links.some(l=>l.to==='nonhyeon')&&links.find(l=>l.id==='sn').to==='sinnon';go('sinnon');r.subToSn=G.zone==='sinnon';
  // 막힘: 북쪽으로 가려 해도 못 간다
  G.sn={};go('nonhyeon');r.gate=G.zone==='sinnon'&&goalTarget().lab==='⚔ 사거리'&&goalSteps()[1].d===false;
  // 사거리 한가운데로 가면 무리·우두머리
  P.x=(SN_C.x+.5)*T;P.y=(SN_C.y+.5)*T;P.hp=100;for(let i=0;i<6;i++)update(1/30);
  r.start=!!SN&&!!SN.boss&&SN.boss.type==='brute'&&SN.boss.hp<ZT.brute.hp;hud();const hd=$('#bbhud');r.hud=!!hd&&hd.classList.contains('on')&&hd.textContent.includes('신논현');
  const rc=hd.getBoundingClientRect();r.hudIn=rc.left>=0&&rc.right<=innerWidth+1&&rc.top>=0&&rc.bottom<=innerHeight;
  r.tgtBoss=goalTarget().lab==='⚔ 우두머리';
  // 멀리 물러나면 처음부터
  P.x=(SN_C.x+.5)*T;P.y=(SN_C.y+.5+30)*T;update(1/30);r.reset=!SN;Z=[];
  // 다시 가서 우두머리·무리 정리 → 돌파
  P.x=(SN_C.x+.5)*T;P.y=(SN_C.y+.5)*T;update(1/30);const bag0=P.bag.bandage||0,st0=G.stash.bandage||0;
  for(let i=0;i<1200&&SN;i++){P.hp=100;P.inf=0;P.bleed=0;for(const z of Z)if(z.sn&&!z.dead){z.hp=0;killZ(z)}update(1/30)}
  r.won=!!G.sn.won&&!SN&&(P.bag.bandage||0)+(G.stash.bandage||0)>=bag0+st0+2&&goalSteps()[1].d;hud();r.hudOff=!$('#bbhud').classList.contains('on');
  go('nonhyeon');r.non=G.zone==='nonhyeon'&&links.find(l=>l.id==='nG').to==='sinnon';
  // 저장·불러오기 유지, 옛 저장(논현까지 간 사람)은 막히지 않는다
  saveGame();loadGame();r.saved=!!G.sn.won&&G.seenSnn===1;
  {const d=readSave();d.G.sn={};d.G.seenSnn=0;d.G.seenNon=1;localStorage.setItem(SAVE_KEY,JSON.stringify(d));loadGame();r.oldSave=snPass()&&G.seenSnn===1}
  // 새 게임이면 사건 상태가 없다
  newGame('normal');r.fresh=!SN&&!snPass();
  return r});
ok(Object.values(r).every(Boolean),`${vp.width}: 신논현 구역·사거리 돌파 ${JSON.stringify(r)}`);
ok(!errs.length,`${vp.width}: 오류 없음 ${errs.join(' | ')}`);
await p.close()}
await b.close();console.log(fail?`실패 ${fail}`:'모두 통과');process.exit(fail?1:0)})();
