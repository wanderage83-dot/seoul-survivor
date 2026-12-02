// 붕대(천 1장·길에서 제작), 거점 표시(바닥 고리·빛기둥·팻말 그리기 오류 없음), 옥탑방 3D 창 색이 시간에 따라 바뀜
// node tests/homemark.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h,view] of [[390,844,'d2'],[844,390,'tp']]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;window.__until=(f,ms=8000)=>new Promise(r=>{const t0=performance.now();const k=()=>{let v=false;try{v=f()}catch(e){}if(v)return r(true);if(performance.now()-t0>ms)return r(false);setTimeout(k,30)};k()})});
  await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async view=>{const r={};newGame('normal');SMSQ.length=0;smsNext();Z=[];setViewMode(view);G.state='field';
    const i=RECIPES.findIndex(q=>q.out&&q.out.bandage===1&&q.need.cloth);r.recipe=i>=0&&RECIPES[i].need.cloth===1&&RECIPES[i].hand===1;
    P.bag={cloth:1};relayout();r.why=craftWhy(RECIPES[i],true)==='';craft(i,true);r.field=(P.bag.bandage||0)>=1&&!P.bag.cloth;
    r.pos=!!homeMarkPos();P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y+6)*T;await new Promise(z=>setTimeout(z,1500));
    if(view!=='d2'){enterHome();await __until(()=>V3.mats&&V3.mats.get('room-window'),8000);const m=V3.mats.get('room-window');G.t=60;roomWindowTick();const day=m.color.getHex();G.t=NIGHT+60;roomWindowTick();const night=m.color.getHex();r.win=day!==night&&m.color.b>m.color.r;G.t=30;homeOut()}
    return r},view);
  await p.screenshot({path:'/tmp/homemark_'+w+'.png'});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+view+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('거점·붕대 실패');process.exit(1)}console.log('거점·붕대 통과')})();
