// Steam 가게 페이지용 그림: 게임 장면 스크린숏(1920×1080)과 캡슐 그림 초안(제목 글씨를 얹은 것)을 store/에 만든다.
// 정적 서버를 띄운 뒤: node tools/store-assets.cjs http://127.0.0.1:8796 [shots|capsules]
// three.js는 CDN 대신 tests/three.min.js를 쓴다(이 환경은 CDN이 막혀 있다).
const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,''),ONLY=process.argv[3],OUT=path.join(__dirname,'../store');
fs.mkdirSync(path.join(OUT,'screenshots'),{recursive:true});fs.mkdirSync(path.join(OUT,'capsules'),{recursive:true});
const three=path.join(__dirname,'../tests/three.min.js');
async function page(b,w,h,view){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  p.on('pageerror',e=>console.log('  오류',e.message));
  await p.route('**/three.min.js',r=>r.fulfill({path:three,contentType:'application/javascript'}));
  await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-tips',JSON.stringify({on:false,seen:[]}))}catch(e){}window.__noTips=1});
  await p.goto(URL+'/?view='+(view||'3d'));await p.waitForFunction(()=>typeof newGame==='function');return p}
const ready3d=p=>p.waitForFunction(()=>V3.ready&&V3.bmeshes&&V3.bmeshes.length,null,{timeout:20000}).catch(()=>{});
// 장면: [파일, 화면 준비 함수(페이지 안), 2D 여부]
const SCENES=[
 ['01_gangnam_day','day',()=>{G.t=60;const n=9;for(let i=0;i<n;i++){const a=i/n*6.28,d=170+((i*53)%140);spawnZ(P.x+Math.cos(a)*d,P.y-120+Math.sin(a)*d*.7,i%4?'walker':'runner')}}],
 ['02_dusk_horde','day',()=>{G.t=NIGHT-12;for(let i=0;i<22;i++){const a=-1.6+(i%11)/10*1.4,d=160+(i>10?120:40)+(i*37)%60;const z=spawnZ(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,i%5===0?'runner':'walker');z.state='chase'}}],
 ['03_night_rain','day',()=>{G.t=NIGHT+80;G.rain=1;P.lightOn=true;P.bat=100;for(let i=0;i<10;i++){const a=i*.63,d=140+(i*41)%150;spawnZ(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,'walker')}}],
 ['04_rooftop_home','home',null],
 ['05_constellation','tree',null],
 ['07_pixel_view','day2d',()=>{G.t=150;for(let i=0;i<8;i++){const a=i*.8,d=120+(i*31)%120;spawnZ(P.x+Math.cos(a)*d,P.y+Math.sin(a)*d,'walker')}}],
 ['08_map','map',null]];
async function shots(b){
  for(const [name,kind,setup] of SCENES){
    const flat=['day2d','home','raid'].includes(kind),p=await page(b,1920,1080,flat?'2d':'3d');
    await p.evaluate(()=>{newGame('normal');SMSQ.length=0;smsNext();$('#sms')&&$('#sms').classList.remove('on');G.state='field'});
    if(!flat)await ready3d(p);
    if(setup)await p.evaluate(setup);
    if(kind==='home'){await p.evaluate(()=>{G.furn=Object.assign(G.furn||{},{bed:1,box:1,firepit:1,workbench:1,sofa:1,shelf:1,stove:1,lamp:1,radio:1});for(const id of['gangseok','jisu','malsun'])G.surv[id]=Object.assign(G.surv[id]||{},{st:'base'});enterHome();G.t=110});await p.waitForTimeout(3000)}
    if(kind==='tree')await p.evaluate(()=>{G.xp=lvXp(16);G.tree=['a1','a2','ab','a3','a4','t1','t2','t2s','c1','c2','c2k','s1','s2'];G.t=NIGHT+60;openSkills('field');TSEL='a4r';openSkills('field');treeZoom(1.25)});
    if(kind==='raid'){await p.evaluate(()=>{enterHome();G.day=3;G.t=NIGHT-20;raidStart()});await p.waitForTimeout(3000);await p.evaluate(()=>{for(let i=0;i<14;i++)raidTick(.5)})}
    if(kind==='map')await p.evaluate(()=>{G.t=100;openMap()});
    if(['day','day2d'].includes(kind))await p.evaluate(()=>{ZL=1.5;resize()});
    await p.waitForTimeout(1800);
    await p.evaluate(()=>{for(const s of['#toast','#mono','#qflash','#sms','#chapcard'])document.querySelectorAll(s).forEach(e=>e.style.visibility='hidden')});
    const f=path.join(OUT,'screenshots',name+'.png');await p.screenshot({path:f});console.log('스크린숏',path.relative(OUT,f));
    if(name==='02_dusk_horde'){// 캡슐 배경: 캔버스만 남기고 글씨·HUD를 모두 숨긴다
      await p.evaluate(()=>{for(const e of document.body.querySelectorAll('*'))if(e.tagName!=='CANVAS'&&!e.querySelector('canvas'))e.style.visibility='hidden';TXT&&(TXT.length=0)});await p.waitForTimeout(400);
      await p.screenshot({path:path.join(OUT,'bg_keyart.png')});console.log('캡슐 배경 bg_keyart.png')}
    await p.close()}
}
// 캡슐: 배경(스크린숏 하나) + 어둡게 + 제목. 최종본은 손으로 그린 키 아트로 바꾸는 것이 좋다(노트 참고).
const CAPS=[['header',920,430],['small',462,174],['main',1232,706],['vertical',748,896],['library_capsule',600,900],['library_header',920,430],['library_hero',3840,1240,'hero'],['logo',1280,720,'logo']];
async function capsules(b){
  const bg=fs.readFileSync(path.join(OUT,'bg_keyart.png')).toString('base64');
  for(const [name,w,h,kind] of CAPS){const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
    const s=Math.min(w,h*2.1)/920,tiny=w<500;
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
      html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${kind==='logo'?'transparent':'#0b0a10'}}
      .bg{position:absolute;inset:0;background:url(data:image/png;base64,${bg}) center/cover;filter:saturate(1.05) contrast(1.05)}
      .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,4,10,.15) 0%,rgba(5,4,10,.25) 45%,rgba(5,4,10,.88) 100%),radial-gradient(ellipse at 50% 120%,rgba(200,40,30,.35),transparent 60%)}
      .t{position:absolute;left:0;right:0;${h>w?'top:58%':'bottom:'+Math.round(h*.1)+'px'};text-align:center;font-family:'Noto Sans KR','Noto Sans CJK KR',sans-serif;color:#fff3e2}
      h1{margin:0;font-weight:900;font-size:${Math.round((h>w?w*.15:tiny?h*.34:Math.min(h*.24,w*.11)))}px;letter-spacing:.02em;text-shadow:0 ${4*s}px 0 #3a0d0d,0 0 ${30*s}px rgba(255,60,40,.55)}
      h1 b{color:#ff4a3a}
      p{margin:${6*s}px 0 0;font-weight:700;letter-spacing:.32em;font-size:${Math.round(Math.max(11,(h>w?w*.035:h*.055)))}px;color:#e8d7c0;opacity:.9}
    </style></head><body>${kind==='logo'?'':'<div class="bg"></div><div class="sh"></div>'}${kind==='hero'?'':`<div class="t"${kind==='logo'?' style="top:30%;bottom:auto"':''}><h1>서울, <b>잔류자</b></h1>${tiny?'':'<p>SEOUL · THE REMAINING</p>'}</div>`}</body></html>`);
    await p.waitForTimeout(300);const f=path.join(OUT,'capsules',`${name}_${w}x${h}.png`);await p.screenshot({path:f,omitBackground:kind==='logo'});console.log('캡슐',path.relative(OUT,f));await p.close()}
}
(async()=>{const b=await chromium.launch();if(ONLY!=='capsules')await shots(b);if(ONLY!=='shots')await capsules(b);await b.close()})();
