// 이야기 진행에 따른 감염자 강화: 강남→논현→신사→한남대교→남산으로 갈수록 체력·공격·속도·특수 감염자가 늘고, 앞서 간 뒤 강남으로 돌아와도 조금 세다.
// node tests/ztier.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0')});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{newGame('normal');SMSQ.length=0;smsNext();G.state='field';const r={};
  const probe=()=>{const z=spawnZ(P.x+300,P.y,'walker');const hp=z.max,ti=z.tier;Z=Z.filter(q=>q!==z);
    Z.push(z);z.x=P.x+10;z.y=P.y;const h=P.hp=100;P.eq={};hurtPlayer(z);const dmg=100-P.hp;Z=Z.filter(q=>q!==z);
    let sp=0;for(let i=0;i<4000;i++){if(pickType()!=='walker')sp++}return {ti,hp,dmg,sp:sp/4000}};
  G.chap={gangnam:1};G.zone='gangnam';r.g=probe();
  G.chap={gangnam:1,subway:1,nonhyeon:1};G.zone='nonhyeon';r.n=probe();
  G.chap={gangnam:1,subway:1,nonhyeon:1,sinsa:1,bridge:1,namsan:1};G.zone='namsan';r.s=probe();
  G.zone='gangnam';r.back=probe();
  G.zone='nonhyeon';hud();r.hud=/⚠★/.test($('#bagn').textContent);G.zone='gangnam';G.chap={gangnam:1};hud();r.hudG=!/⚠/.test($('#bagn').textContent);
  return r});
const ok=r.g.ti===0&&r.n.ti===2&&r.s.ti===5&&r.back.ti===4&&r.n.hp>r.g.hp*1.3&&r.s.hp>r.n.hp&&r.n.dmg>r.g.dmg&&r.s.dmg>r.n.dmg&&r.n.sp>r.g.sp&&r.s.sp>r.n.sp&&r.hud&&r.hudG&&!errs.length;
console.log((ok?'✓ ':'✗ ')+JSON.stringify(r)+(errs.length?' '+errs.join(' | '):''));await b.close();if(!ok){console.log('감염자 강화 실패');process.exit(1)}console.log('감염자 강화 통과')})();
