// 공개용 체험판 빌드: 원본(index.html, 개발판)은 그대로 두고 dist/에 체험판을 만든다.
// node tools/build-demo.mjs [출력 폴더=dist] [--full] [--local3d]
//   --full: 체험판 제한 없이(데스크톱 정식판용)  --local3d: three.js를 CDN 대신 lib/three.min.js로(오프라인 데스크톱용)
// - index.html의 `const DEMO=false` → true (이야기는 강남까지, 생존 기록은 3일까지)
// - 배포에 필요 없는 것(notes·tests·tools·md·art/raw·.git·dist)은 복사하지 않는다
import fs from 'node:fs';import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),args=process.argv.slice(2),FULL=args.includes('--full'),LOCAL3D=args.includes('--local3d'),out=path.resolve(root,args.find(a=>!a.startsWith('--'))||'dist');
const SKIP=new Set(['notes','tests','tools','.git','dist','node_modules','__pycache__','.vercel','store','desktop']);
const skip=(rel,name)=>SKIP.has(name)||rel==='art/raw'||/\.md$/i.test(name)||name.startsWith('.');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
let n=0,bytes=0;
function copy(dir,rel=''){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const r=rel?rel+'/'+e.name:e.name;if(skip(r,e.name))continue;const src=path.join(dir,e.name),dst=path.join(out,r);
  if(e.isDirectory()){fs.mkdirSync(dst,{recursive:true});copy(src,r)}else if(r!=='index.html'){fs.copyFileSync(src,dst);n++;bytes+=fs.statSync(src).size}}}
copy(root);
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');const flag='const DEMO=false||';
if(html.split(flag).length!==2){console.error('DEMO 표시를 찾지 못했다: '+flag);process.exit(1)}
if(!FULL)html=html.replace(flag,'const DEMO=true||').replace('<title>','<title>[체험판] ');
if(LOCAL3D){const cdn='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';if(html.split(cdn).length!==2){console.error('three.js 주소를 찾지 못했다');process.exit(1)}
  html=html.replace(cdn,'lib/three.min.js');fs.mkdirSync(path.join(out,'lib'),{recursive:true});fs.copyFileSync(path.join(root,'tests/three.min.js'),path.join(out,'lib/three.min.js'))}
fs.writeFileSync(path.join(out,'index.html'),html);
console.log(`${FULL?'정식판':'체험판'} 빌드 → ${path.relative(root,out)}/ (index.html + 파일 ${n}개, ${(bytes/1048576).toFixed(1)}MB)`);
