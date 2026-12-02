// Usage: node tests/scenes.cjs http://127.0.0.1:8821 [screenshot directory]
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

const url = new URL(process.argv[2] || 'http://127.0.0.1:8821');
url.searchParams.set('view','2d');

async function checkDialogues(page, viewport) {
  const modal = page.locator('#modal');
  const portrait = modal.locator('.portrait-frame img');
  const next = modal.getByRole('button',{name:'다음',exact:true});
  for(const id of ['gangseok','jisu','doyun','yuna','malsun']){
    await page.evaluate(id=>{
      if(!G.area){
        const b=buildings.find(b=>b.floors>=2&&!b.home);
        enterFloor(b,1,false);
      }
      talkTo({id});
    },id);
    await portrait.evaluate(img=>img.decode());
    assert.match(await portrait.getAttribute('src'), new RegExp(`portrait_${id}\\.png$`));
    const fit = await modal.evaluate(m=>{
      const image=m.querySelector('img').getBoundingClientRect(),line=m.querySelector('.dialogue-text').getBoundingClientRect();
      const win=m.querySelector('.win').getBoundingClientRect(),body=m.querySelector('.wbody');
      return image.bottom<=line.top && win.bottom<=innerHeight+1 && body.scrollWidth<=body.clientWidth+1;
    });
    assert(fit,`portrait and text on ${viewport.width} for ${id}`);
    const firstLine=await modal.locator('.dialogue-text').textContent();
    await next.click();
    assert.notEqual(await modal.locator('.dialogue-text').textContent(),firstLine);
    while(await next.isVisible())await next.click();
    if(id==='yuna')await modal.getByRole('button',{name:'데려가기',exact:true}).click();
    else{
      assert(await modal.getByRole('button',{name:/주고 데려가기/}).isDisabled());
      await modal.getByRole('button',{name:'나중에',exact:true}).click();
    }
  }
  assert.equal(await page.evaluate(()=>G.surv.yuna.st),'base');
  await page.evaluate(()=>{
    exitToStreet();openBase();G.tab='ally';renderBase();
  });
  await modal.getByRole('button',{name:'대화',exact:true}).click();
  assert.match(await portrait.getAttribute('src'),/portrait_yuna/);
  await modal.getByRole('button',{name:'돌아가기',exact:true}).click();
  assert.equal(await page.evaluate(()=>G.state),'base');
  await page.evaluate(()=>{
    leaveBase();
    WANDER={n:'떠돌이',line:'잠깐 물어볼 게 있소.',want:'water',wn:1,offer:'scrap',on:1};
    P.bag.water=1;wanderTalk();
  });
  await next.click();
  await modal.getByRole('button',{name:'거래',exact:true}).click();
  assert(await page.evaluate(()=>!WANDER && P.bag.scrap===1));
  await page.evaluate(()=>haneulTalk(()=>{window.__haneulFollow=true}));
  assert.match(await portrait.getAttribute('src'),/portrait_haneul/);
  if(process.argv[3])await page.screenshot({path:path.join(process.argv[3],`dialogue-${viewport.width}.png`)});
  while(await next.isVisible())await next.click();
  await modal.getByRole('button',{name:'송신기를 본다',exact:true}).click();
  assert(await page.evaluate(()=>window.__haneulFollow&&G.state==='field'));
  await page.evaluate(()=>{
    openBase();G.pevTalk=['yuna'];sleep();
  });
  assert.match(await modal.locator('.night-dialogue img').getAttribute('src'),/portrait_yuna/);
  assert.match(await modal.locator('.night-dialogue .dialogue-text').textContent(), /사람이에요/);
  await page.evaluate(()=>{G.cnt.rob=3;winFinal()});
  assert.match(await portrait.getAttribute('src'),/portrait_pilot/);
  await page.keyboard.press('Escape');
  assert(await portrait.isVisible());
  await modal.getByRole('button',{name:'거부한다'}).click();
  assert.equal(await page.evaluate(()=>G.ending),'B');
}

async function checkSpecialSprites(page){
  const types=['spitter','bomber','brute'];
  await page.waitForFunction(types=>types.every(type=>ART['z_'+type]),types);
  const drawn=await page.evaluate(types=>{
    newGame();G.state='pause';Z=[];
    const original=drawSheet,sin=Math.sin,calls=[];
    ctx=mctx;
    ctx.setTransform(1,0,0,1,0,0);
    drawSheet=(name)=>{calls.push({name,filter:ctx.filter,scale:Math.round(ctx.getTransform().a*100)/100});return true};
    Math.sin=()=>1;
    try{
      for(const [i,type] of types.entries()){
        spawnZ(P.x+(i-1)*55,P.y-110,type);
        const z=Z.at(-1);
        if(type==='bomber')z.fuse=.35;
        drawZombie(z);
      }
    }finally{drawSheet=original;Math.sin=sin}
    return calls;
  },types);
  assert.deepEqual(drawn,[
    {name:'z_spitter',filter:'none',scale:1.05},
    {name:'z_bomber',filter:'brightness(1.8)',scale:1.22},
    {name:'z_brute',filter:'none',scale:1.8},
  ]);
  await page.evaluate(()=>set3D(true));
  await page.waitForFunction(()=>v3on());
  for(const view of ['orbit','first']){
    const drawn3D=await page.evaluate(({types,view})=>{
      applyCameraView(view,0);
      for(const z of Z)z.fuse=0;
      render();
      return types.map(type=>{
        const sprite=V3.sprites.find(s=>s.sp.visible&&s.im===ART['z_'+type]);
        return [sprite?.zs,sprite?.sp.material.color.getHex()];
      });
    },{types,view});
    assert.deepEqual(drawn3D,[[1.05,0xffffff],[1.22,0xffffff],[1.8,0xffffff]]);
  }
  await page.evaluate(()=>set3D(false));
}

async function checkFalls(page){
  await page.evaluate(()=>{
    newGame();
    G.day=2;P.x=41.5*T;P.y=45.5*T;Z=[];CR=[];solid.fill(0);sightB.fill(0);G.state='pause';
    for(const [i,id] of ['walker','runner','screamer'].entries()){
      spawnZ(P.x+80,P.y-12-i*36,id);
      const z=Z.at(-1);z.fx=1;z.fy=0;z.hp=0;
      killZ(z);
    }
    Z=Z.filter(z=>z.hp>0);
    fallClock+=.18;
    render();
  });
  const motion=await page.evaluate(()=>bodiesHere().map(body=>{
    const p=fallPose(body);return {type:body.type,x:p.x-FALLS.get(body).x,y:p.y-FALLS.get(body).y,crouch:p.crouch,pitch:p.pitch};
  }));
  assert.equal(motion.length,3);
  assert(motion[0].x<0);
  assert(motion[1].x>8 && motion[1].pitch>motion[0].pitch);
  assert(Math.abs(motion[2].x)<.001 && motion[2].crouch>.3 && motion[2].pitch<.1);

  await page.evaluate(()=>set3D(true));
  await page.waitForFunction(()=>v3on());
  for(const view of ['orbit','first']){
    await page.evaluate(view=>{applyCameraView(view,0);render()},view);
    assert(await page.evaluate(()=>V3.fallGroup.children.filter(mesh=>mesh.visible).length===3 && V3.bodyGroup.children.every(mesh=>!mesh.visible)));
  }
  await page.evaluate(()=>{fallClock+=1;render()});
  assert(await page.evaluate(()=>V3.fallGroup.children.every(mesh=>!mesh.visible)&&V3.bodyGroup.children.every(mesh=>mesh.visible)));

  const restored=await page.evaluate(()=>{
    saveGame();loadGame();
    const persisted=bodiesHere().length===3&&bodiesHere().every(body=>!fallPose(body));
    openBase();sleep();
    return persisted&&bodiesHere().length===0;
  });
  assert(restored);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert(await page.evaluate(()=>{
    spawnZ(P.x+40,P.y,'walker');const z=Z.at(-1);z.hp=0;killZ(z);Z=Z.filter(z=>z.hp>0);
    return bodiesHere().length===1 && !fallPose(bodiesHere()[0]);
  }));
}

(async()=>{
  const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    for(const viewport of [{width:390,height:844},{width:844,height:390},{width:1280,height:720}]){
      const page=await browser.newPage({viewport,hasTouch:viewport.width!==1280,isMobile:viewport.width!==1280});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
      await page.route('**/three.min.js',route=>route.fulfill({path:path.join(__dirname,'three.min.js'),contentType:'text/javascript'}));
      await page.addInitScript(()=>{window.__noAnim=true;localStorage.setItem('seoul-survivor-help','1');localStorage.setItem('seoul-survivor-sound','0')});
      await page.goto(url.href);
      await page.evaluate(()=>{newGame();G.day=2;Z=[];P.bag={}});
      await checkDialogues(page,viewport);
      if(viewport.width===1280){await checkSpecialSprites(page);await checkFalls(page)}
      assert.deepEqual(errors,[]);
      console.log(`Portrait dialogue and scene checks passed at ${viewport.width}×${viewport.height}`);
      await page.close();
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
