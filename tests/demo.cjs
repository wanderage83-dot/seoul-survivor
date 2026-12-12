// 체험판: 빌드 결과(DEMO 켜짐·빼는 파일), 이야기는 강남까지(나가면 끝 화면·계속 버티기), 생존 기록 3일까지, 개발판은 그대로, 3화면
// node tests/demo.cjs <정적서버URL>
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs'),path=require('path'),os=require('os');
const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{let fail=0;
// 빌드
const out=fs.mkdtempSync(path.join(os.tmpdir(),'demo-'));execFileSync('node',[path.join(__dirname,'../tools/build-demo.mjs'),out]);
const html=fs.readFileSync(path.join(out,'index.html'),'utf8');const b0={flag:html.includes('const DEMO=true||'),noNotes:!fs.existsSync(path.join(out,'notes'))&&!fs.existsSync(path.join(out,'tests'))&&!fs.existsSync(path.join(out,'tools'))&&!fs.existsSync(path.join(out,'art/raw'))&&!fs.existsSync(path.join(out,'README.md')),art:fs.existsSync(path.join(out,'art'))&&fs.existsSync(path.join(out,'audio')),orig:fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').includes('const DEMO=false||')};
fs.rmSync(out,{recursive:true,force:true});
console.log((Object.values(b0).every(Boolean)?'✓ ':'✗ ')+'빌드 '+JSON.stringify(b0));if(!Object.values(b0).every(Boolean))fail++;
const b=await chromium.launch();
for(const [w,h] of [[390,844],[844,390],[1280,720]]){
const errs=[];const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.addInitScript(()=>{try{localStorage.setItem('seoul-survivor-help','1')}catch(e){}window.__noAnim=1});
await p.goto(URL+'/?view=2d&demo=1');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={};try{
 const fits=()=>{const el=document.querySelector('#screen .win');if(!el)return false;const q=el.getBoundingClientRect();return q.left>=0&&q.right<=innerWidth+1&&q.top>=0&&q.bottom<=innerHeight+1&&el.scrollHeight<=el.clientHeight+2};
 r.demo=DEMO===true;titleScreen();r.tag=!!document.querySelector('#screen .demotag');
 newGame('normal');SMSQ.length=0;smsNext();G.state='field';
 const l=links.find(l=>l.to==='nonhyeon')||links.find(l=>l.to!=='gangnam'&&l.to!=='final');travel(l);
 r.blocked=G.zone==='gangnam'&&G.state==='over'&&document.querySelector('#screen').textContent.includes('체험판');r.endFit=fits();
 demoStay();r.stay=G.state==='field'&&!document.querySelector('#screen').classList.contains('on')&&G.zone==='gangnam';
 // 생존 기록: 3일까지
 runMetaSet({mem:0,unl:[],runs:0});runStart();r.run=isRun();G.day=3;morningSms();r.day3=G.state!=='over';SMSQ.length=0;smsNext();
 G.day=4;morningSms();r.day4=G.state==='over'&&document.querySelector('#screen').textContent.includes('체험판')&&runMeta().runs===1;r.runFit=fits();
 }catch(e){r.err=e.message+' @'+(e.stack||'').split('\n')[1]}return r});
// 개발판(?demo 없음)은 제한 없음
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
r.dev=await p.evaluate(()=>{newGame('normal');SMSQ.length=0;smsNext();G.state='field';const l=(links.find(l=>l.to==='nonhyeon')||{to:'nonhyeon',dest:'nG'});travel(l);return DEMO===false&&G.state!=='over'});
const bad=Object.entries(r).filter(([k,v])=>!v||k==='err');console.log((bad.length||errs.length?'✗ ':'✓ ')+w+'x'+h+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,3).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('체험판 실패');process.exit(1)}console.log('체험판 통과')})();
