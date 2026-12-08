// Usage: node tests/hud.cjs http://127.0.0.1:8821 [screenshot directory]
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

const url = new URL(process.argv[2] || 'http://127.0.0.1:8821');
url.searchParams.set('view', '2d');

async function start(page) {
  await page.addInitScript(() => {
    window.__noAnim = true;
    localStorage.setItem('seoul-survivor-help', '1');
    localStorage.setItem('seoul-survivor-sound', '0');
  });
  await page.goto(url.href);
  assert.equal(await page.locator('#play-dock').isVisible(), false);
  await page.evaluate(() => {
    newGame('normal');
    G.day = 2;
    Z = [];
    P.hp = 65;
    P.bag.bandage = 2;
    P.bag.fire = 2;
    hud();
  });
}

async function checkTouchSpace(page, viewport) {
  await page.setViewportSize(viewport);
  const points = await page.evaluate(() => {
    if(window.hudWorldTouches===undefined)$('#cv').addEventListener('pointerdown',()=>{window.hudWorldTouches++});
    window.hudWorldTouches=0;
    const center = el => {
      const r = el.getBoundingClientRect();
      return {x:Math.round((r.left+r.right)/2),y:Math.round((r.top+r.bottom)/2)};
    };
    return [center($('#bars span')), center($('#clock')), {x:Math.round(innerWidth/2),y:Math.round(innerHeight/2)}];
  });
  const origin = await page.evaluate(() => ({x:P.x,y:P.y}));
  for (const {x,y} of points) {
    assert.equal(await page.evaluate(({x,y})=>document.elementFromPoint(x,y).id,{x,y}),'cv');
    await page.touchscreen.tap(x,y);
  }
  assert.equal(await page.evaluate(()=>window.hudWorldTouches),points.length);
  assert.equal(await page.locator('#mini').isVisible(),true);
  await page.locator('#mapbtn').tap();
  assert.equal(await page.evaluate(()=>G.state),'map');
  await page.evaluate(()=>{closeMap();GO=null});
  await page.locator('#goal-toggle').tap();
  assert.equal(await page.locator('#goal-toggle').getAttribute('aria-expanded'),'true');
  await page.locator('#goal-toggle').tap();
  await page.evaluate(()=>{
    SMSQ.length=0;smsNext();
    sms('safe','테스트 문자','첫 번째 안내 본문');
    sms('safe','다음 문자','두 번째 안내 본문');
  });
  await page.locator('#sms .sms-read').waitFor({state:'visible'});
  assert.equal(await page.locator('#sms .sb').isVisible(),false);
  const size=await page.locator('#sms').boundingBox();
  assert(size.height<40 && size.width<180);
  await page.locator('#sms .sms-read').tap();
  assert.match(await page.locator('#sms .sb').textContent(),/첫 번째 안내 본문/);
  await page.locator('#sms .sms-next').tap();
  assert(await page.locator('#sms .sb').isVisible());
  assert.match(await page.locator('#sms .sb').textContent(),/두 번째 안내 본문/);
  await page.locator('#sms .sms-close').tap();
  assert.equal(await page.locator('#sms .sb').isVisible(),false);
  await page.evaluate(({x,y})=>{SMSQ.length=0;smsNext();GO=null;P.x=x;P.y=y},origin);
}

async function swipeCamera(page) {
  const client=await page.context().newCDPSession(page);
  const {width:w,height:h}=page.viewportSize();
  const point={x:Math.round(w*.52),y:Math.round(h*.48)};
  const before=await page.evaluate(()=>V3.yaw);
  await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,x:point.x+64}]});
  await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await page.waitForFunction(before=>Math.abs(V3.yaw-before)>.2,before);
  await client.detach();
}

async function checkLayout(page, viewport, touch, first = false) {
  await page.setViewportSize(viewport);
  const geometry = await page.evaluate(() => {
    const dock = $('#play-dock');
    const visible = el => el.getClientRects().length > 0;
    const controls = [...dock.querySelectorAll('button, #joyzone, #prompt')].filter(visible);
    const rect = el => {
      const {left,top,right,bottom} = el.getBoundingClientRect();
      return {left,top,right,bottom};
    };
    const overlap = (a,b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const collisions = [];
    controls.forEach((control,i) => {
      const item = rect(control);
      for (const other of controls.slice(i+1)) {
        if (overlap(item,rect(other))) collisions.push([control.id||control.dataset.k,other.id||other.dataset.k]);
      }
    });
    return {
      collisions,
      outside:controls.filter(el => {
        const r = rect(el);
        return r.left < 0 || r.top < 0 || r.right > innerWidth+1 || r.bottom > innerHeight+1;
      }).map(el => el.id||el.dataset.k),
      hudOverlap:overlap(rect($('#lcol')),rect($('#info'))),
      quick:rect($('#hotbar')),
      action:visible($('#btns')) ? rect($('#btns')) : null,
      joy:visible($('#joyzone')),
      enter:visible($('#enterBtn')),
      quickCount:[...$('#hotbar').children].filter(visible).length,
    };
  });
  assert.deepEqual(geometry.collisions, []);
  assert.deepEqual(geometry.outside, []);
  assert.equal(geometry.hudOverlap, false);
  assert.equal(geometry.joy, touch && first);
  assert.equal(geometry.enter, true);
  assert.equal(geometry.quickCount, touch ? 7 : 8);
  if (!touch) assert.equal(geometry.action, null);
  else if (viewport.width >= 680) assert(geometry.quick.right < geometry.action.left);
  else assert(geometry.action.bottom < geometry.quick.top);
  assert(geometry.quick.bottom >= viewport.height - 28);
  if (process.argv[3] && (viewport.width===390 || viewport.width===844)) {
    await page.screenshot({path:path.join(process.argv[3],`hud-${viewport.width}-${first?'first':'third'}.png`)});
  }
}

(async () => {
  const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    const errors=[];
    const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const page=await mobile.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/three.min.js',route=>route.fulfill({path:path.join(__dirname,'three.min.js'),contentType:'text/javascript'}));
    await start(page);
    for (const viewport of [
      {width:320,height:568},{width:390,height:844},{width:568,height:320},
      {width:679,height:390},{width:680,height:390},{width:844,height:390},
    ]) await checkLayout(page,viewport,true);

    await checkTouchSpace(page,{width:390,height:844});
    await checkTouchSpace(page,{width:844,height:390});

    await page.locator('#hotbar [data-k="2"]').tap();
    assert(await page.evaluate(()=>P.hp>65 && P.bag.bandage===1));
    await page.locator('#bThrow').tap();
    assert(await page.evaluate(()=>P.bag.fire===1 && thrown.length>0));
    await page.locator('#bRun').tap();
    await page.waitForFunction(()=>$('#bRun').getAttribute('aria-pressed')==='true');
    await page.locator('#zoombtn').tap();
    assert.equal(await page.locator('#zoombtn').textContent(),'1.5×');

    await page.evaluate(()=>set3D(true));
    await page.waitForFunction(()=>v3on());
    await page.evaluate(()=>setViewMode('fp'));
    await page.waitForFunction(()=>eyeView()&&document.body.classList.contains('fps-control'));
    for (const viewport of [{width:390,height:844},{width:568,height:320},{width:844,height:390}]) {
      await checkLayout(page,viewport,true,true);
    }
    await swipeCamera(page);
    await page.locator('#enterBtn').tap();
    await page.waitForFunction(()=>inHome());
    assert(await page.evaluate(()=>eyeView()));
    await mobile.close();

    const desktop=await browser.newContext({viewport:{width:1280,height:720}});
    const mouse=await desktop.newPage();
    mouse.on('pageerror',e=>errors.push(e.message));
    await start(mouse);
    await checkLayout(mouse,{width:1280,height:720},false);
    await mouse.locator('#goal-toggle').focus();
    await mouse.keyboard.press('Enter');
    assert.equal(await mouse.locator('#goal-toggle').getAttribute('aria-expanded'),'true');
    await mouse.keyboard.press('5');
    assert(await mouse.evaluate(()=>P.bag.fire===1));
    await mouse.locator('#hotbar [data-k="b"]').click();
    assert(await mouse.evaluate(()=>G.state==='inv'));
    assert.deepEqual(errors,[]);
    console.log('HUD layout and controls passed on mobile, first person and desktop');
    await desktop.close();
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
