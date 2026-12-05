// 보조 퀘스트로 풀리는 고급 제작법: 두꺼운 패딩·활·권총·방검 조끼·산탄총은 해당 보조 퀘스트를 끝내야 만든다. 잠긴 동안 목록에 이유가 보이고, 끝내면 알림.
// node tests/sqrecipe.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__noAnim=1;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0')});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{newGame('normal');SMSQ.length=0;smsNext();G.state='field';const r={};
  const gated=RECIPES.filter(x=>x.sq);r.n=gated.length;r.names=gated.map(x=>x.n+'←'+SQ[x.sq].t);
  G.seenBri=1;G.zone='bridge';G.furn.workbench=1;if(typeof hasF==='function'&&!hasF('workbench'))G.furn=Object.assign(G.furn||{},{workbench:1});
  Object.assign(G.stash,{fitting:9,parts:9,binding:9,blank:9,paddingkit:9,scrap:9});
  const pi=RECIPES.findIndex(x=>x.n==='권총');r.why=craftWhy(RECIPES[pi],0);r.locked=/보조 퀘스트/.test(r.why||'');
  const n0=G.stash.pistol||0;craft(pi,0);r.noCraft=(G.stash.pistol||0)===n0;
  G.sq=G.sq||{};G.sq.song={st:'got'};sqFinish('song');r.detail=/제작법 권총/.test(document.body.innerText);for(let i=0;i<12;i++){const bt=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/받는다/.test(x.textContent));if(bt){bt.click();break}const nx=[...document.querySelectorAll('button')].find(x=>x.offsetParent&&/다음|›|▶/.test(x.textContent));if(nx)nx.click()}r.unlockMsg=[...QF,QFCUR||{}].some(q=>q&&/새 제작법/.test(q.tag||'')&&/권총/.test(q.title||''));
  r.why2=craftWhy(RECIPES[pi],0);craft(pi,0);r.made=(G.stash.pistol||0)+(P.bag.pistol||0)>n0;
  return r});
const ok=r.n>=5&&r.locked&&r.noCraft&&r.why2!==r.why&&!/보조/.test(r.why2||'')&&r.made&&r.unlockMsg&&!errs.length;
console.log((ok?'✓ ':'✗ ')+JSON.stringify(r)+(errs.length?' '+errs.join(' | '):''));await b.close();if(!ok){console.log('퀘스트 제작법 실패');process.exit(1)}console.log('퀘스트 제작법 통과')})();
