// 실내 가구 충돌: 책상·소파 등은 못 지나가고, 막아도 입구·계단·모든 상자까지 길이 이어진다
// node tests/propblock.cjs <정적서버URL>
const {chromium}=require('playwright');const URL=(process.argv[2]||'http://127.0.0.1:8796').replace(/\/$/,'');(async()=>{const b=await chromium.launch();let bad=0;
const ok=(c,m)=>{console.log((c?'✓ ':'✗ ')+m);if(!c)bad++};
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-mono','0');window.__noAnim=1});
await p.goto(URL+'/?view=2d');await p.waitForFunction(()=>typeof newGame==='function');
const r=await p.evaluate(()=>{const r={floors:0,blocked:0,pass:0,reachOk:true,walk:null};newGame('normal');SMSQ.length=0;G.state='field';
 const bs=buildings.filter(b=>b.floors>=2&&!b.home).slice(0,40);
 const bfs0=(L)=>{const W=MW,seen=new Uint8Array(MW*MH),st=[L.entry.y*W+L.entry.x];seen[st[0]]=1;while(st.length){const q=st.pop();for(const d of [1,-1,W,-W]){const v=q+d;if(!seen[v]&&!solid[v]){seen[v]=1;st.push(v)}}}return seen};
 for(const b0 of bs){for(let f=1;f<=Math.min(2,b0.floors);f++){enterFloor(b0,f,false);const L=G.area.interior;r.floors++;
   const seen=bfs0(L);
   for(const p of L.props){const q=(p.y|0)*MW+(p.x|0);if(p.block){r.blocked++;if(!solid[q])r.reachOk=false}if(PROP_PASS.has(p.id)&&solid[q])r.pass++}
   if(f<b0.floors&&!seen[L.up.y*MW+L.up.x])r.reachOk=false;
   for(const c of conts)if(!seen[c.ty*MW+c.tx])r.reachOk=false;
   if(!r.walk){const p=L.props.find(p=>p.block);if(p){const tx=p.x|0,ty=p.y|0;for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const q=(ty+dy)*MW+tx+dx;if(!solid[q]&&seen[q]){P.x=(tx+dx+.5)*T;P.y=(ty+dy+.5)*T;Z.length=0;for(let i=0;i<60;i++)move(P,-dx*4,-dy*4);r.walk=!((P.x/T|0)===tx&&(P.y/T|0)===ty)&&Math.abs(P.x-(tx+.5)*T)+Math.abs(P.y-(ty+.5)*T)>T*.6;break}}}}
 }exitToStreet&&G.area&&exitToStreet()}
 return r});
ok(r.floors>=40&&r.blocked>r.floors,`가구 막힘 ${r.blocked}개 / ${r.floors}층`);
ok(r.reachOk,'입구·위 계단·모든 상자까지 길이 이어진다');
ok(r.pass===0,'종이·젖은 바닥·벽시계 등은 통과');
ok(r.walk===true,'막힌 가구 칸으로 걸어 들어가지 못한다');
ok(!errs.length,'오류 없음 '+errs.slice(0,3).join(' | '));
await b.close();process.exit(bad?1:0)})();
