// 편의: 자동 공격(쫓아오는 좀비가 닿으면 저절로, 가만히 있는 좀비·총·설정 끔은 안 함), 창고 한 번에 옮기기(재료만 창고로·외출 준비), 거점 창 단추가 화면 안
// node tests/convenience.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[901,1000],[1280,720]]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;window.__auto=1;localStorage.setItem('seoul-survivor-mono','0')});
  await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async()=>{const r={};newGame('normal');SMSQ.length=0;smsNext();G.state='field';const wait=ms=>new Promise(z=>setTimeout(z,ms));
    const put=(st,dx)=>{Z=[];spawnZ(P.x+dx,P.y);const z=Z[0];z.state=st;z.hp=999;z.max=999;z.spd=0;P.atkCd=0;P.sta=100;return z};
    P.weapon={id:'nailbat',dur:99};const reach=WEAP.nailbat.reach;
    let z=put('chase',Math.min(reach,40));await wait(600);r.auto=z.hp<999;
    G.state='pause';z=put('idle',Math.max(48,Math.min(reach-4,60)));const touch=hyp(z.x-P.x,z.y-P.y)<=z.r+P.r+18;G.state='field';autoAtk();r.idle=touch||z.hp===999;z.state='chase';P.atkCd=0;autoAtk();r.chaseNow=z.hp<999;
    autoSet(false);z=put('chase',30);await wait(600);r.off=z.hp===999;autoSet(true);
    const gun=Object.keys(WEAP).find(k=>WEAP[k].ammo);if(gun){P.weapon={id:gun,dur:99};P.bag[WEAP[gun].ammo]=5;z=put('chase',30);await wait(600);r.gun=z.hp===999&&P.bag[WEAP[gun].ammo]===5}else r.gun=true;
    P.weapon={id:'nailbat',dur:99};Z=[];
    // 창고 옮기기
    P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+.8)*T;enterHome();openBase();G.tab='pack';G.packMode='all';
    P.bag={wood:2,cloth:1,water:1};G.stash={water:5,can:3,bandage:3,anti:2};relayout();renderBase();
    const bt=t=>[...document.querySelectorAll('#modal .pbulk button')].find(x=>x.textContent.includes(t));
    r.btns=['가방 전부','재료만','외출 준비','가방·장비'].every(t=>bt(t));
    r.fit=[...document.querySelectorAll('#modal .pbulk button')].every(x=>{const q=x.getBoundingClientRect();return q.width>40&&q.right<=innerWidth+1&&q.bottom<=innerHeight+1})&&$('#modal .win').getBoundingClientRect().bottom<=innerHeight+1;
    bt('재료만').click();r.mats=!P.bag.wood&&!P.bag.cloth&&P.bag.water===1&&G.stash.wood===2&&G.stash.cloth===1;
    bt('외출 준비').click();r.outing=P.bag.water===2&&P.bag.can===2&&P.bag.bandage===2&&P.bag.anti===1&&G.stash.water===4&&G.stash.can===1;
    bt('외출 준비').click();r.again=P.bag.water===2&&P.bag.can===2;
    // 창고로 보내도 줄 순서가 그대로(다른 물건으로 바뀌지 않음), 가방 보기에서도 방금 비운 줄이 남음
    {P.bag={water:1,can:1,wood:1};relayout();G.stash={water:2,can:2,wood:2,bandage:1};G.packMode='all';renderBase();
     const names=()=>[...document.querySelectorAll('#modal .prow .pn b')].map(x=>x.textContent).join(',');const o0=names();
     const row=[...document.querySelectorAll('#modal .prow')].find(x=>x.textContent.includes('통조림'));row.querySelector('.pb button').click();
     r.keepOrder=names()===o0&&!P.bag.can;
     G.packMode='bag';renderBase();const b0=names();[...document.querySelectorAll('#modal .prow')].find(x=>x.textContent.includes('생수')).querySelector('.pb button').click();
     r.keepBag=names()===b0&&!P.bag.water;P.bag={water:2,can:1};relayout();G.packMode='all';renderBase()}
    // 창고 줄은 한 줄로 낮게(휴대폰에서도), 가방 창에서 거점이면 창고로 넣기
    r.rowH=[...document.querySelectorAll('#modal .prow')].every(x=>x.getBoundingClientRect().height<=(innerWidth<=520?48:60));
    $('#modal').classList.remove('on');G.state='field';const sw=G.stash.water||0,bw=P.bag.water||0;openInv();INVSEL={id:'water'};renderInv();
    const sb=[...document.querySelectorAll('#modal button')].find(x=>x.textContent.includes('창고로 1개'));r.invStash=!!sb;if(sb)sb.click();r.invStash=r.invStash&&G.stash.water===sw+1&&(P.bag.water||0)===bw-1;
    $('#modal').classList.remove('on');G.state='field';
    // 스킬 창이 창 안에 들어간다(두 열이 잘리지 않음)
    $('#modal').classList.remove('on');G.state='field';G.skp={stamina:1,search:1,medic:1};openSkills('field');{const win=$('#modal .win').getBoundingClientRect(),bd=$('#modal .wbody');r.skillFit=bd.scrollWidth<=bd.clientWidth+1&&[...document.querySelectorAll('#modal .tview,#modal .tinfo')].every(e=>{const q=e.getBoundingClientRect();return q.right<=win.right+1&&q.left>=win.left-1})&&win.right<=innerWidth+1}$('#modal').dataset.sk='';talkEnd();
    settingsScreen('game');r.setting=[...document.querySelectorAll('#screen .setrow')].some(x=>x.textContent.includes('자동 공격'));closeScreen();
    return r});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('편의 실패');process.exit(1)}console.log('편의 통과')})();
