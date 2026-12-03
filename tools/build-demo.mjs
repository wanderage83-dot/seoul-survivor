// 공개용 체험판 빌드: 원본(index.html, 개발판)은 그대로 두고 dist/에 체험판을 만든다.
// node tools/build-demo.mjs [출력 폴더=dist]
// - index.html의 `const DEMO=false` → true (이야기는 강남까지, 생존 기록은 3일까지)
// - 배포에 필요 없는 것(notes·tests·tools·md·art/raw·.git·dist)은 복사하지 않는다
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),out=path.resolve(root,process.argv[2]||'dist');
const SKIP=new Set(['notes','tests','tools','.git','dist','node_modules','__pycache__','.vercel']);
const skip=(rel,name)=>SKIP.has(name)||rel==='art/raw'||/\.md$/i.test(name)||name.startsWith('.');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
let n=0,bytes=0;
function copy(dir,rel=''){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const r=rel?rel+'/'+e.name:e.name;if(skip(r,e.name))continue;const src=path.join(dir,e.name),dst=path.join(out,r);
  if(e.isDirectory()){fs.mkdirSync(dst,{recursive:true});copy(src,r)}else if(r!=='index.html'){fs.copyFileSync(src,dst);n++;bytes+=fs.statSync(src).size}}}
copy(root);
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');const flag='const DEMO=false||';
if(html.split(flag).length!==2){console.error('DEMO 표시를 찾지 못했다: '+flag);process.exit(1)}
html=html.replace(flag,'const DEMO=true||').replace('<title>','<title>[체험판] ');
fs.writeFileSync(path.join(out,'index.html'),html);
console.log(`체험판 빌드 → ${path.relative(root,out)}/ (index.html + 파일 ${n}개, ${(bytes/1048576).toFixed(1)}MB)`);
