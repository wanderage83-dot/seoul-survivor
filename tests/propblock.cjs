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
const st=await p.evaluate(()=>{const o={noPass:true,push:null,chase:[]};newGame('normal');SMSQ.length=0;G.state='field';
 const bs=buildings.filter(b=>b.floors>=2&&!b.home).slice(0,60);
 const bfs0=(L)=>{const W=MW,seen=new Uint8Array(MW*MH),st=[L.entry.y*W+L.entry.x];seen[st[0]]=1;while(st.length){const q=st.pop();for(const d of [1,-1,W,-W]){const v=q+d;if(!seen[v]&&!solid[v]){seen[v]=1;st.push(v)}}}return seen};
 for(const b0 of bs){enterFloor(b0,1,false);const L=G.area.interior;
  for(const p of L.props)if(!PROP_PASS.has(p.id)&&!solid[(p.y|0)*MW+(p.x|0)])o.noPass=false;
  if(!o.push){const p=L.props.find(p=>p.block);if(p){Z.length=0;P.x=(p.x|0)*T+T/2;P.y=(p.y|0)*T+T/2;const x0=P.x,y0=P.y;unstick(P,.05);const first=hyp(P.x-x0,P.y-y0);let t=0;while(hitsSolid(P.x,P.y,P.r)&&t<3){unstick(P,.05);t+=.05}o.push={first,t,free:!hitsSolid(P.x,P.y,P.r)}}}
  if(o.chase.length<6){const seen=bfs0(L);for(const p of L.props.filter(p=>p.block)){const tx=p.x|0,ty=p.y|0;let done=0;
   for(const [dx,dy] of [[1,0],[0,1]]){const a=(ty-2*dy)*MW+tx-2*dx,b=(ty+2*dy)*MW+tx+2*dx,a1=(ty-dy)*MW+tx-dx,b1=(ty+dy)*MW+tx+dx;
    if(!seen[a]||!seen[b]||solid[a1]||solid[b1])continue;
    Z.length=0;P.x=(tx+2*dx+.5)*T;P.y=(ty+2*dy+.5)*T;P.hp=1e6;const z=spawnZ((tx-2*dx+.5)*T,(ty-2*dy+.5)*T,'walker');z.state='chase';z.sees=1;
    let emb=0,best=1e9;for(let i=0;i<500&&best>=40;i++){flowD=bfs(P.x,P.y);updateZ(z,.05,false);unstick(z,.05);if(hitsSolid(z.x,z.y,z.r))emb++;best=Math.min(best,hyp(z.x-P.x,z.y-P.y))}
    o.chase.push({best:Math.round(best),emb});done=1;break}
   if(done||o.chase.length>=6)break}}
  exitToStreet()}
 return o});
ok(st.noPass,'남은 가구는 모두 막힌다(통과되는 가구 없음)');
ok(st.push&&st.push.first<6&&st.push.free&&st.push.t<2,'가구 속에 끼면 순간이동 없이 빈 쪽으로 서서히 밀려난다 '+JSON.stringify(st.push));
ok(st.chase.length>=3&&st.chase.every(c=>c.best<60&&c.emb===0),'감염자가 가구를 돌아 다가오고 끼지 않는다 '+JSON.stringify(st.chase));
const hc=await p.evaluate(()=>{const o={};newGame('normal');SMSQ.length=0;G.state='field';for(const id of SURV_ORDER)G.surv[id].st='base';
 const res=[];for(const set of [[],Object.keys(FURN).filter(k=>FURN[k].need)]){G.furn={};for(const k of set)G.furn[k]=1;G.stash={water:5,can:6,wood:6,bandage:3};enterHome(true);
  const rs=furnList().map(furnRect),ps=roomProps().filter(p=>!p.flat&&!p.wall).map(p=>[(HR.x+p.at[0])*T,(HR.y+p.at[1])*T]);
  res.push(HOMECREW.length===5&&HOMECREW.every(c=>!rs.some(r=>c.x>r.x-12&&c.x<r.x+r.w+12&&c.y>r.y-12&&c.y<r.y+r.h+12)&&!ps.some(([a,b])=>hyp(a-c.x,b-c.y)<T)&&!hitsSolid(c.x,c.y,8))
   &&HOMECREW.every((c,i)=>HOMECREW.every((d,j)=>i===j||hyp(c.x-d.x,c.y-d.y)>=T)));homeOut&&homeOut(true)}
 return res});
ok(hc.every(Boolean),'옥탑방 동료가 가구·소품과 겹치지 않는다 '+JSON.stringify(hc));
ok(!errs.length,'오류 없음 '+errs.slice(0,3).join(' | '));
await b.close();process.exit(bad?1:0)})();
