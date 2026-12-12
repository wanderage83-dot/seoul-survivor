// Usage: node tests/crafting.cjs http://127.0.0.1:8821
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

async function checkCrafting(page) {
  await page.evaluate(() => {
    newGame('normal');
    G.sq = G.sq || {}; for (const id of SQ_ORDER) G.sq[id] = {st:'done'}; // 퀘스트 제작법 잠금은 tests/sqrecipe.cjs에서
    Z = [];
    openBase();
    G.tab = 'craft';
    G.ccat = 'arms';
    renderBase();
  });
  assert.equal(await page.locator('.forge-progress [aria-current]').textContent(), '강남');
  assert.equal(await page.getByRole('button', {name: '구역 미도달', exact: true}).count(), 10);
  assert.match(await page.locator('#modal').textContent(), /나무판 2개 · 고철 1개/);

  await page.locator('.recipe-card').filter({has:page.getByRole('heading',{name:'못방망이',exact:true})})
    .getByRole('button',{name:/손질 목재 가공법/}).click();
  assert.equal(await page.locator('.recipe-card:focus h4').textContent(), '손질 목재 ×2');
  await page.getByRole('button',{name:'제작 가능만'}).click();
  assert.equal(await page.locator('.recipe-card').count(), 0);
  await page.getByRole('button',{name:'제작 가능만'}).click();
  assert.equal(await page.locator('.recipe-card').count(), 4);
  assert.equal(await page.evaluate(() => {
    const panel = document.querySelector('#modal .wbody');
    return panel.scrollWidth <= panel.clientWidth + 1;
  }),true);
  const result = await page.evaluate(() => {
    const index = (id, stage) => RECIPES.findIndex(r => r.out?.[id] && (stage === undefined || r.stage === stage));
    const result = {};
    const craftItem = (id, mode = 0, stage) => craft(index(id, stage), mode);
    const recipe = id => RECIPES[index(id)];
    const prepare = (bag, stash) => {
      P.bag = bag;
      P.lay = [];
      G.stash = stash;
    };

    prepare({}, {wood:11, scrap:12, parts:10, tape:4, cloth:2});
    craftItem('nailbat');
    result.noBench = !G.stash.nailbat;
    craft(RECIPES.findIndex(r => r.furn === 'workbench'));
    result.benchCost = hasF('workbench') && G.stash.wood === 9 && G.stash.scrap === 11;
    craft(index('fitting'),0,3);
    craft(index('fitting'),0,3);
    craft(index('blank'),0,3);
    result.parts = G.stash.fitting === 5 && G.stash.scrap === 1 && G.stash.parts === 5;
    result.lumber = G.stash.blank === 6 && G.stash.wood === 3;
    craftItem('nailbat');
    result.nailbat = G.stash.nailbat === 1 && G.stash.blank === 4 && !G.stash.scrap;
    craft(index('binding'),0,3);
    result.batch = G.stash.binding === 4 && !G.stash.cloth && G.stash.tape === 2;
    craftItem('bow');
    result.locked = !G.stash.bow && G.stash.blank === 4;

    leaveBase();
    G.fs = {paid: 1, key: 1};
    travel(links.find(l => l.to === 'nonhyeon')||{to:'nonhyeon',dest:'nG'});
    result.shortcut = craftStage() === 2 && !G.seenSub;
    Z = [];
    prepare({wood:5, scrap:3, tape:2, fitting:1, cloth:5}, G.stash);
    craftItem('binding', 1);
    craftItem('paddingkit', 1);
    result.fieldPrep = P.bag.binding === 2 && P.bag.paddingkit === 2 && P.bag.cloth === 1;
    craftItem('bandage', 1, 1);
    result.fieldBandage = P.bag.bandage === 2 && P.bag.paddingkit === 1;

    craftItem('binding', 1);
    craftItem('toolroll', 1);
    result.kit = P.bag.toolroll === 1;
    G.campScan = {x:P.x, y:P.y, risk:.2, clues:[]};
    campClaim();
    P.bag.wood = 4;
    campWork();
    craft(index('blank'),2,3);
    result.campProcess = P.bag.blank === 4 && !P.bag.wood;
    result.camp = $('#modal').textContent.includes('임시 거점 작업대') && !craftWhy(recipe('bow'), 2);
    craftItem('bow', 2);
    result.bow = P.bag.bow === 1 && !P.bag.fitting && P.bag.blank === 1 && !P.bag.wood;
    talkEnd();

    prepare({blank:1, scrap:2, can:96}, G.stash);
    result.full = craftWhy(recipe('arrow'), 1) === '가방 공간 부족';
    craftItem('arrow', 1);
    result.atomic = P.bag.blank === 1 && P.bag.scrap === 2 && !P.bag.arrow;
    P.bag.can = 4;
    craftItem('arrow', 1);
    result.arrows = P.bag.arrow === 5 && !P.bag.blank && P.bag.scrap === 1;
    travel(links.find(l => l.to === 'sinsa'));
    result.sinsa = craftStage() === 3 && craftWhy(recipe('shotgun'), false) === '구역 미도달';
    G.stash.scrap = 3;
    G.stash.parts += 3;
    craftItem('pistol');
    craftItem('cartridge');
    result.pistol = G.stash.pistol === 1 && G.stash.cartridge === 6;
    travel(links.find(l => l.to === 'bridge'));
    craftItem('shotgun');
    craftItem('shell');
    result.shotgun = craftStage() === 4 && G.stash.shotgun === 1 && G.stash.shell === 3;
    travel(links.find(l => l.to === 'namsan'));
    result.namsan = craftStage() === 5 && RECIPES[index('shell', 5)].out.shell === 8;
    travel(links.find(l => l.to === 'bridge'));
    saveGame();
    loadGame();
    result.saved = G.zone === 'bridge' && craftStage() === 5 && G.stash.shotgun === 1;

    sightB.fill(0);
    solid.fill(0);
    G.rain = false;
    Z = [];
    CR = [];
    fx = [];
    P.x = 20.5*T; P.y = 20.5*T; P.fx = 1; P.fy = 0;
    prepare({pistol:1, shotgun:1, bow:1, arrow:2, cartridge:2, shell:2}, G.stash);
    const equipFromBag = id => {openInv();invEquip(id);closeInv();};
    const addWalker = (x,y) => {spawnZ(P.x+x,P.y+y,'walker');const z=Z.at(-1);z.hp=z.max=ZT.walker.hp*(1+(G.day-1)*.06);z.tier=0;return z;};
    const shoot = () => {P.atkCd = 0;attack();};
    equipFromBag('bow');
    const quiet = addWalker(110,45);
    const farthest = addWalker(250,0);
    shoot();
    result.bowShot = P.bag.arrow === 1 && farthest.hp === farthest.max - WEAP.bow.dmg && quiet.state === 'idle';

    equipFromBag('pistol');
    Z = [];
    const blocked = addWalker(100,0);
    sightB[20*MW+22] = 1;
    shoot();
    result.wall = blocked.hp === blocked.max && P.bag.cartridge === 1;
    sightB[20*MW+22] = 0;
    const kills = G.kills;
    shoot();
    result.pistolShot = !Z.includes(blocked) && G.kills === kills+1 && bodiesHere().length > 0 && !P.bag.cartridge;
    const dur = P.weapon.dur;
    shoot();
    result.dry = P.weapon.dur === dur && P.atkCd === 0;

    equipFromBag('shotgun');
    const left = addWalker(55,11), right = addWalker(55,-12), behind = addWalker(-55,0);
    shoot();
    hud();
    result.spread = left.hp < left.max && right.hp < right.max && behind.hp === behind.max && P.bag.shell === 1;
    result.hud = $('#hotbar .wp em').textContent === '1' && $('#bAtk').textContent.includes('발사');
    prepare({pipegun:1, slug:3}, G.stash);
    equipFromBag('pipegun');
    Z = [];
    const R0 = R;
    const pg = addWalker(150,0);
    R = () => .99; shoot();
    result.pipegun = pg.hp === pg.max - WEAP.pipegun.dmg && P.bag.slug === 2;
    const hp1 = pg.hp; R = () => .01; shoot();
    result.jam = pg.hp === hp1 && P.bag.slug === 1 && P.atkCd > 0;
    R = R0;
    result.fist = WEAP.fist.cd >= .8 && WEAP.fist.dmg <= 4;
    // 길에서(작업대 없이) 만드는 수제 무기
    const furn0 = G.furn; G.furn = {};
    const fieldIx = n => RECIPES.findIndex(r => r.n === n);
    prepare({wood:4, cloth:1, nail:3, knife:1, tape:1}, {});
    result.fieldList = ['각목 몽둥이','각목창','급조 못방망이'].every(n => !craftWhy(RECIPES[fieldIx(n)], true));
    craft(fieldIx('각목 몽둥이'), true);
    craft(fieldIx('각목창'), true);
    craft(fieldIx('급조 못방망이'), true);
    result.fieldCraft = P.bag.plank === 1 && P.bag.spear === 1 && P.bag.nailbat === 1 && P.bag.knife === 1 && !P.bag.wood && !P.bag.nail;
    result.fieldPlank = WEAP.plank.dmg > WEAP.fist.dmg && ATTACK_KIND.plank === 'sweep';
    result.fieldHtml = craftList(true).includes('각목 몽둥이');
    G.furn = furn0;
    const icons = Object.keys(ITEMS).map(id => itemIcon(id));
    result.iconCoverage = icons.every(icon => icon.startsWith('data:image/png;base64,'));
    result.distinct = new Set(['bow','pistol','shotgun','arrow','cartridge','shell','wood','blank','binding','paddingkit','fitting'].map(id=>itemIcon(id))).size === 11;
    result.motion = ['bow','pistol','shotgun'].every(id => ATTACK_MOTION[ATTACK_KIND[id]].frames.length === 5);
    return result;
  });
  for (const [check, passed] of Object.entries(result)) assert.equal(passed, true, check);
}

async function check3D(page) {
  const three = path.join(__dirname, 'three.min.js');
  await page.route('**/three.min.js', route => route.fulfill({path:three, contentType:'text/javascript'}));
  await page.evaluate(() => set3D(true));
  await page.waitForFunction(() => v3on());
  const rendered = await page.evaluate(() => {
    const weapons = ['bow','pistol','shotgun'];
    const result = {};
    P.fx = 0; P.fy = -1;
    Z = []; CR = [];
    for (const id of weapons) {
      const w = WEAP[id];
      P.weapon = {id, dur:w.dur};
      P.bag[w.ammo] = 2;
      applyCameraView('orbit',0);
      P.atkCd = 0;
      attack();
      const third = playerAttackFrame(P) && P.attackVisual.id === id;
      render();
      applyCameraView('first',0);
      P.atkCd = 0;
      attack();
      render();
      result[id] = !!third && eyeView() && !P.bag[w.ammo] && [...FIRST_HAND_CACHE.keys()].some(key => key.startsWith(id+':'));
    }
    return result;
  });
  assert.deepEqual(rendered, {bow:true,pistol:true,shotgun:true});
}

(async () => {
  const browser = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    for (const viewport of [{width:390,height:844}, {width:844,height:390}, {width:1280,height:720}]) {
      const context = await browser.newContext({viewport, isMobile:viewport.height!==720, hasTouch:viewport.height!==720});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.addInitScript(() => {
        window.__noAnim = true;
        localStorage.setItem('seoul-survivor-help','1');
        localStorage.setItem('seoul-survivor-sound','0');
      });
      const url = new URL(process.argv[2] || 'http://127.0.0.1:8821');
      url.searchParams.set('view','2d');
      await page.goto(url.href);
      await checkCrafting(page);
      if(viewport.width===1280)await check3D(page);
      assert.deepEqual(errors, []);
      console.log(`제작·원거리 전투 통과 (${viewport.width}×${viewport.height})`);
      await context.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error);process.exitCode=1;});
