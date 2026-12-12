// 알림 겹침 정리(재난문자 띠·장 카드·퀘스트 알림이 동시에 둘 이상 안 뜸) + 지도에서 「거점으로 가기」·지도 눌러 걸어가기
// node tests/notice.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8797').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();let fail=0;
for(const [w,h,mob] of [[390,844,1],[1280,720,0]]){const errs=[];const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!mob,isMobile:!!mob});p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1;localStorage.setItem('seoul-survivor-mono','0')});
  await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
  const r=await p.evaluate(async()=>{const r={};newGame('normal');G.state='field';smsNext(true);const wait=ms=>new Promise(z=>setTimeout(z,ms));
    // 장 카드·퀘스트 알림이 쌓여 있는 시작 순간: 12초 동안 0.1초마다 동시에 몇 개 떠 있는지 센다
    let over=0,seen={sms:0,chap:0,qf:0};for(let i=0;i<120;i++){Z=[];const a=smsBig(),c=chapOn(),q=$('#qflash').classList.contains('on');if(a)seen.sms++;if(c)seen.chap++;if(q)seen.qf++;if(a+c+q>1){over++;(window.__ov=window.__ov||[]).push([i,a,c,q,SMSQ.length].join(':'))}if(i===20&&smsBig())smsNext();await wait(100)}
    r.noOverlap=over===0;if(over)r.ov=(window.__ov||[]).slice(0,6).join(' ');r.sawChap=seen.chap>0;r.sawQf=seen.qf>0;
    // 지도: 거점으로 가기
    QF.length=0;P.x=(HOME_TILE.x+.5)*T;P.y=(HOME_TILE.y-14)*T;for(let k=0;k<60&&(hitsSolid(P.x,P.y,P.r)||!(bfs((HOME_TILE.x+.5)*T,(HOME_TILE.y+.8)*T)[(P.y/T|0)*MW+(P.x/T|0)]>=0));k++){P.x+=T*((k%7)-3);P.y+=T*(k%3)}
    const d0=hyp(P.x-(HOME_TILE.x+.5)*T,P.y-(HOME_TILE.y+.8)*T);openMap();const hb=[...document.querySelectorAll('#modal .mapbtns button')].find(x=>x.textContent.includes('거점'));r.btn=!!hb;
    hb.click();r.going=G.state==='field'&&!!GO&&GO.far===1;await wait(1500);const d1=hyp(P.x-(HOME_TILE.x+.5)*T,P.y-(HOME_TILE.y+.8)*T);r.closer=d1<d0-20;
    // 지도 누르기
    GO=null;openMap();const cv=$('#mapc'),cr=cv.getBoundingClientRect();const tx=(P.x/T+6)/MW,ty=(P.y/T)/MH;cv.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:cr.left+tx*cr.width,clientY:cr.top+ty*cr.height}));r.tapGo=G.state==='field'&&!!GO;GO=null;
    // 다른 구역: 돌아가는 길
    G.fs={paid:1,key:1};travel((links.find(l=>l.to==='nonhyeon')||{to:'nonhyeon',dest:'nG'}));Z=[];G.state='field';openMap();const bb=[...document.querySelectorAll('#modal .mapbtns button')].find(x=>x.textContent.includes('거점 쪽'));r.backBtn=!!bb;if(bb){bb.click();r.backGo=!!GO}GO=null;
    // 건물 안에서는 단추 없음
    return r});
  const bad=Object.entries(r).filter(([k,v])=>!v);console.log((bad.length||errs.length?'✗ ':'✓ ')+w+' '+JSON.stringify(r)+(errs.length?' '+errs.slice(0,2).join(' | '):''));if(bad.length||errs.length)fail++;await p.close()}
await b.close();if(fail){console.log('알림·지도 이동 실패');process.exit(1)}console.log('알림·지도 이동 통과')})();
