// Run with a local static server, for example node tests/audio.cjs http://localhost:8827.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:8827';

async function waitForTrack(page, name) {
  await page.waitForFunction(id => SCORE.current === id && SCORE.voices.get(id)?.source.loop, name);
}

async function checkAudio(browser, touch) {
  const context = await browser.newContext({
    viewport: touch ? { width:390, height:844 } : { width:1280, height:720 },
    isMobile:touch, hasTouch:touch, reducedMotion:'reduce'
  });
  try {
    const page = await context.newPage(), requests = [], errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {
      const url = new URL(request.url());
      if (url.pathname.includes('/audio/')) requests.push(url.pathname);
    });
    await page.addInitScript(() => {localStorage.setItem('seoul-survivor-help','1');window.__noTips=1});
    await page.goto(new URL('?view=2d', base).href);
    const settings = page.getByRole('button', {name:'⚙ 설정'});
    await settings.waitFor();
    assert.deepEqual(requests, [], 'waits for user input before loading music');
    if (touch) await settings.tap(); else await settings.click();
    await waitForTrack(page, 'radio-humming');
    assert.equal(await page.evaluate(() => SND.ac.state), 'running');
    await page.evaluate(() => {
      window.musicMeter=SND.ac.createAnalyser();
      SND.music.connect(musicMeter);
    });
    await page.waitForFunction(() => {
      const samples=new Float32Array(musicMeter.fftSize);
      musicMeter.getFloatTimeDomainData(samples);
      return samples.some(sample=>Math.abs(sample)>.002);
    });
    await page.evaluate(() => SND.music.disconnect(musicMeter));

    const effects = page.getByRole('slider', {name:'효과음 볼륨'});
    await effects.evaluate(input => {input.value = 25; input.dispatchEvent(new Event('input', {bubbles:true}));});
    assert.equal(await page.evaluate(() => SND.levels.effects), .25);
    assert.equal(await page.evaluate(() => SND.levels.music), .60);

    await page.evaluate(() => {
      newGame('normal'); G.day = 2; G.t = 100; G.warned = G.warn0 = 1; Z = [];
    });
    await waitForTrack(page, 'gangnam-dusk');
    assert(await page.evaluate(() => SCORE.voices.get('radio-humming')?.level === 0), 'fades the old track while the new one plays');
    await page.evaluate(() => { G.t = NIGHT + 1; });
    await waitForTrack(page, 'last-train');
    await page.evaluate(() => {
      const b = buildings.find(b => !b.home && b.floors > 1);
      enterFloor(b,1,false); Z = []; G.spT = 10;
    });
    await waitForTrack(page, 'empty-hall');
    await page.evaluate(() => { exitToStreet(); enterHome(true); G.t = 110; Z = []; });
    await waitForTrack(page, 'rooftop-dawn');
    await page.evaluate(() => {
      G.state = 'pause';
      alarms = [{x:P.x,y:P.y,t:10,k:10}];
    });
    await page.waitForFunction(() => SCORE.voices.get('rooftop-dawn')?.level < .2);
    await page.evaluate(() => { G.t = NIGHT + 1; alarms = []; });
    await waitForTrack(page, 'radio-humming');

    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {configurable:true, value:true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => SND.ac.state === 'suspended');
    await page.evaluate(() => {
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => SND.ac.state === 'running');

    await page.evaluate(() => {
      homeOut(true); G.day=3; G.t=100; G.state='field'; Z=[];
    });
    await waitForTrack(page, 'wet-sidewalk');
    await page.evaluate(() => { G.t=NIGHT+1; });
    await waitForTrack(page, 'river-after-dark');
    await page.evaluate(() => { enterFloor(buildings.find(b=>!b.home&&b.floors>1),1,false); Z=[]; });
    await waitForTrack(page, 'closed-platform');
    await page.evaluate(() => {
      for(let i=1;i<=5;i++)loadAudioBuffer('groan-'+i,SND.ac);
    });
    await page.waitForFunction(()=>[1,2,3,4,5].every(i=>SCORE.tracks.get('groan-'+i)?.buffer));
    assert.deepEqual(await page.evaluate(()=>{
      SND.groanIndex=0;
      return Array.from({length:6},()=>{sfx('groan',{vol:.35});return SND.groanIndex});
    }),[1,2,3,4,0,1]);
    assert.equal(await page.evaluate(()=>{
      const old=sfx, events=[];
      try{
        sfx=(name)=>events.push(name);Z=[{x:P.x,y:P.y,type:'walker',hp:12,moving:true,stepDistance:35}];
        SND.amb=10;SND.footTimer=0;
        sndTick(.1);sndTick(.1);
        return events.join(',');
      }finally{sfx=old;Z=[]}
    }),'zombieStep');

    await page.evaluate(() => { setVolume('music',0); setSound(false); titleScreen(); });
    await page.waitForFunction(() => SCORE.current === null && SND.mg.gain.value < .01);
    await page.reload();
    await page.getByRole('button', {name:'⚙ 설정'}).click();
    assert.deepEqual(await page.evaluate(() => [SND.on,SND.ac,SND.levels.music,SND.levels.effects]), [false,null,0,.25]);
    assert.equal(new Set(requests).size,13);
    assert.equal(requests.length,13,'loads each cue and groan once');
    assert.deepEqual(errors,[]);
    console.log(`${touch?'Mobile touch':'Desktop'}: scene cues, crossfade, alert volume, settings and visibility passed`);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    await checkAudio(browser, false);
    await checkAudio(browser, true);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
