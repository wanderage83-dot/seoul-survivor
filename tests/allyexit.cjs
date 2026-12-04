// 동료 끼임 방지: 건물에서 거리로 나오면 동료가 막히지 않은 빈자리에 서고(나까지 곧게 걸어올 수 있음), 끼면 스스로 빠져나와 따라온다.
// node tests/allyexit.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0')});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{newGame('easy');SMSQ.length=0;smsNext();G.state='field';Z.length=0;
  G.surv.gangseok.st='base';G.follow='gangseok';spawnAlly();const r={n:0,bad:[],follow:0};
  const bs=buildings.filter(b=>b.floors>=1&&!b.home&&b.door);
  for(const b of bs.slice(0,60)){P.x=(b.door.x+.5)*T;P.y=(b.door.y+.5)*T;Z=[];enterNow();if(!G.area)continue;Z=[];exitToStreet();Z=[];r.n++;
    const a=ALLY,ok=!hitsSolid(a.x,a.y,a.r)&&allyClear(P.x,P.y,a.x,a.y,a.r);if(!ok){r.bad.push(b.name);continue}
    // 걸어 나가면 따라온다
    const sx=P.x,sy=P.y;let go=null;for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){let k=0;while(k<12&&!hitsSolid(sx+dx*T*(k+1),sy+dy*T*(k+1),P.r))k++;if(k>=4){go=[sx+dx*T*k,sy+dy*T*k];break}}
    if(!go)continue;P.x=go[0];P.y=go[1];for(let i=0;i<180;i++){Z=[];allyUpdate(1/30)}if(hyp(ALLY.x-P.x,ALLY.y-P.y)<80)r.follow++;else r.bad.push('follow:'+b.name)}
  // 끼임: 동료를 막힌 주머니에 두면 스스로 빠져나온다
  const st=STREET?null:1;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+3.5)*T;freeSpot(P);
  let pocket=null;for(let y=4;y<MH-4&&!pocket;y++)for(let x=4;x<MW-4;x++){if(solid[y*MW+x])continue;const cx=(x+.5)*T,cy=(y+.5)*T,d=hyp(cx-P.x,cy-P.y);if(d>150&&d<380&&!hitsSolid(cx,cy,10)&&!allyClear(P.x,P.y,cx,cy,10)&&!allyClear(P.x,P.y,cx,cy-T*2,10)){pocket=[cx,cy];break}}
  r.pocket=!!pocket;if(pocket){ALLY.x=pocket[0];ALLY.y=pocket[1];flowD=null;ALLY.fol=1;ALLY.stuckT=0;for(let i=0;i<150;i++){Z=[];allyUpdate(1/30)}r.unstuck=hyp(ALLY.x-P.x,ALLY.y-P.y)<120}else r.unstuck=true;
  return r});
const ok=r.n>=20&&!r.bad.length&&r.follow>=r.n*.8&&r.unstuck&&!errs.length;
console.log((ok?'✓ ':'✗ ')+JSON.stringify(r)+(errs.length?' '+errs.join(' | '):''));await b.close();if(!ok){console.log('동료 끼임 실패');process.exit(1)}console.log('동료 끼임 통과')})();
