// ChatGPT 기획 인수인계서용 게임 데이터 뽑기: 정적 서버(8796)를 띄운 뒤 node tools/chatgpt-handoff-dump.cjs <출력.json>
// 이름이 없어진 값은 null로 두어(오래된 이름 때문에 멈추지 않게) chatgpt-handoff.py가 건너뛴다.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.addInitScript(()=>{localStorage.setItem('seoul-survivor-view2','2d');localStorage.setItem('seoul-survivor-help','1');window.__noAnim=1});await p.goto(process.argv[3]||'http://127.0.0.1:8796');await p.waitForFunction(()=>typeof newGame==='function');
const d=await p.evaluate(()=>{newGame('normal');const fn=o=>JSON.parse(JSON.stringify(o,(k,v)=>typeof v==='function'?String(v).slice(0,200):v instanceof Set?[...v]:v));
 const g=n=>{try{return eval(n)}catch(e){return null}};
 const pick=(n,f)=>{const v=g(n);return v==null?null:(f?f(v):v)};
 return fn({ITEMS:g('ITEMS'),WEAP:g('WEAP'),LOOT:g('LOOT'),ZT:g('ZT'),RECIPES:g('RECIPES'),FACS:g('FACS'),GEAR:g('GEAR'),SURV:g('SURV'),ZONES:g('ZONES'),DIFFS:g('DIFFS'),SKILLS:g('SKILLS'),
  TASKS:pick('TASKS',a=>a.map(t=>({t:t.t,r:t.r}))),REQS:g('REQS'),ACH:pick('ACH',a=>a.map(x=>({id:x.id,n:x.n,d:x.d}))),NOTES:g('NOTES'),PEV:g('PEV'),ENDINGS:g('ENDINGS'),CHAPTERS:g('CHAPTERS'),STORY_SMS:g('STORY_SMS'),NIGHT_TALK:g('NIGHT_TALK'),HANEUL_MEET:g('HANEUL_MEET'),WANDERERS:g('WANDERERS'),WANT:g('WANT'),OFFER:g('OFFER'),LOOK:g('LOOK'),FURN:g('FURN'),
  ROOM_PROPS:pick('ROOM_PROPS',a=>a.map(x=>x.id)),
  MAPS:pick('MAPS',M=>Object.fromEntries(Object.entries(M).map(([k,m])=>[k,{stations:m.stations,landmarks:m.landmarks.map(l=>l.name+'('+l.loot+')'),chain:m.chain,alley:m.alley,roads:m.roads.filter(r=>r.n).map(r=>r.n)}]))),
  SQ:pick('SQ',o=>Object.fromEntries(Object.entries(o).map(([k,q])=>[k,{t:q.t,zone:q.zone,day:q.day,npc:q.npc&&q.npc.n,role:q.npc&&q.npc.role,kind:q.kind,item:q.item,need:q.need,z:q.z,r:q.r}]))),
  TREE:pick('TREE_SPEC',a=>a.map(x=>({id:x[0],br:x[1],kind:x[5],v:x[6],n:x[7],d:x[8]}))),TBR:g('TBR'),
  RUN_UNL:pick('RUN_UNL',a=>a.map(x=>({id:x.id,n:x.n,k:x.k,c:x.c,d:x.d}))),FS_TRADE:g('FS_TRADE'),
  C:{T:g('T'),MW:g('MW'),MH:g('MH'),DAY:g('DAY'),NIGHT:g('NIGHT'),FLOOR_LOOT:g('FLOOR_LOOT'),REFILL:g('REFILL'),RARE:pick('RARE',s=>[...s]),DROP_AT:g('DROP_AT'),finalNeed:pick('finalNeed',f=>f()),SZ:g('SZ'),STK:g('STK'),WT:g('WT'),
   BARR_HP:g('BARR_HP'),BARR_FX:g('BARR_FX'),CREW_RAID:g('CREW_RAID'),ZT_HP:g('ZT_HP'),ZT_DMG:g('ZT_DMG'),ZT_SPD:g('ZT_SPD'),CAMP_ZONES:g('CAMP_ZONES'),CAMP_COST:g('CAMP_COST'),CAMP_FORT:g('CAMP_FORT'),SQ_HIGH:pick('SQ_HIGH',s=>[...s]),DEMO_DAYS:g('DEMO_DAYS')},RCAT:g('RCAT')})});
require('fs').writeFileSync(process.argv[2],JSON.stringify(d,null,1));console.log(Object.keys(d).filter(k=>d[k]==null).join(',')||'모두 있음',JSON.stringify(d).length);await b.close()})()
