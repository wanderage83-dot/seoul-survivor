// 아래 시점 버튼: 한 번 눌러 3D 3인칭·1인칭·2D, 화면 안·다른 단추와 안 겹침, 켜진 표시
// node tests/viewseg.cjs <정적서버URL>
const {chromium}=require('playwright');const fs=require('fs');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h] of [[390,844],[844,390],[1280,720]]){const errs=[];const mob=w<1000;const p=await b.newPage({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});
  p.on('pageerror',e=>errs.push(e.message));
  await p.route('**/three.min.js',r=>r.fulfill({body:fs.readFileSync(__dirname+'/three.min.js'),contentType:'application/javascript'}));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1});
  await p.goto(URL+'/');await p.waitForFunction(()=>typeof newGame==='function');
  await p.evaluate(()=>{newGame('normal');SMSQ.length=0;smsNext();Z=[];G.state='field'});await p.waitForTimeout(800);
  const r={};const tap=async v=>{const cur='#viewseg button.on',s=`#viewseg button[data-v="${v}"]`;
    const shut=await p.evaluate(()=>[...document.querySelectorAll('#viewseg button')].filter(b=>getComputedStyle(b).display!=='none').length===1&&!$('#viewseg').classList.contains('open'));
    if(mob)await p.tap(cur);else await p.click(cur);await p.waitForTimeout(250);
    const open=await p.evaluate(()=>$('#viewseg').classList.contains('open')&&[...document.querySelectorAll('#viewseg button')].every(b=>getComputedStyle(b).display!=='none'));
    if(mob)await p.tap(s);else await p.click(s);await p.waitForTimeout(500);
    return shut&&open&&await p.evaluate(v=>viewMode()===v&&$('#viewseg .on').dataset.v===v&&!$('#viewseg').classList.contains('open')&&G.state==='field',v)};
  r.fp=await tap('fp');r.d2=await tap('d2');r.tp=await tap('tp');
  if(mob)await p.tap('#viewseg button.on');else await p.click('#viewseg button.on');await p.waitForTimeout(200);
  if(mob)await p.touchscreen.tap(Math.round(w/2),Math.round(h/2));else await p.mouse.click(Math.round(w/2),Math.round(h/2));await p.waitForTimeout(200);
  r.outside=await p.evaluate(()=>!$('#viewseg').classList.contains('open')&&viewMode()==='tp');
  Object.assign(r,await p.evaluate(()=>{const R=e=>e&&e.getBoundingClientRect(),v=R($('#viewseg')),o={};o.inView=v.left>=0&&v.right<=innerWidth+1&&v.bottom<=innerHeight+1&&v.top>=0;
    o.topRight=v.right>=innerWidth-24&&v.top<innerHeight*.6;o.big=[...document.querySelectorAll('#viewseg button')].filter(x=>getComputedStyle(x).display!=='none').every(x=>{const r=x.getBoundingClientRect();return r.height>=36&&r.width>=60});
    const hit=(a,b)=>a&&b&&a.width&&b.width&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
    o.noOverlap=!['#hotbar','#btns','#bars','#goal','#info','#lcol'].some(s=>hit(v,R($(s))));const m=R($('#mini'));o.mini=!!m&&m.width>=50&&m.right>=innerWidth-24&&m.top<innerHeight*.5&&!hit(m,v)&&!['#lcol','#hotbar','#btns'].some(s=>hit(m,R($(s))));return o}));
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs[0]:''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('시점 버튼 실패');process.exit(1)}console.log('시점 버튼 통과')})();
