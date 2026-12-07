const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:8000/');
const gameUrl = id => new URL('games/' + (id ? '?game=' + id : ''), base).href;
const lessons = [
  ['bonds', 'شبكة الروابط', 'data-bond-page', 1, '#bond-lessons'],
  ['reaction', 'أرشيف الأدلة', 'data-page', 6, '#reaction-lessons'],
  ['compounds', 'مسارات المركّبات', 'data-cp-page', 3, '#cp-back']
];

async function openMission(page, level) {
  await page.locator('[data-mission="' + level + '"]').click();
  await page.getByRole('button', {name:'ابدأ المهمة'}).click();
}

async function bonds(page, keyboard) {
  const pair = async (a,b) => {
    for (const i of [a,b]) {
      const atom = page.locator('[data-atom="' + i + '"]');
      if (keyboard) await atom.press('Enter');
      else await atom.click();
    }
  };
  await openMission(page, 0);
  await page.locator('[data-verify]').click();
  assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'error');
  await pair(1,2);
  await pair(1,2);
  await pair(0,1);
  await pair(0,2);
  await page.locator('[data-verify]').click();
  assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'success');
  await page.getByRole('button', {name:'المهمة التالية'}).click();
  await pair(0,1);
  await pair(0,1);
  await pair(0,3);
  await page.locator('[data-verify]').click();
  assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'success');
  await page.getByRole('button', {name:'المهمة التالية'}).click();
  await pair(1,2);
  await pair(1,2);
  await pair(0,1);
  await pair(0,2);
  assert.equal(await page.locator('.wire-2').count(), 2);
  await page.locator('[data-verify]').click();
}

async function evidence(page, drag) {
  for (const [level, cases] of [[2,0,1,-1,2,1,0],[0,2,-1,1,2,0,1],[1,2,0,-1,0,2,1]].entries()) {
    await openMission(page, level);
    if (level === 0) {
      await page.locator('[data-record="0"]').click();
      await page.locator('[data-add="0"]').click();
      assert(await page.locator('[data-return="0"]').isVisible());
      await page.locator('[data-verify]').click();
      assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'error');
      await page.locator('[data-return="0"]').click();
    }
    for (const [card, file] of cases.entries()) {
      if (file < 0) continue;
      const source = page.locator('[data-record="' + card + '"]');
      if (drag && level === 0 && card === 2) {
        await source.dragTo(page.locator('[data-drop="' + file + '"]'));
      } else {
        if (await source.getAttribute('aria-pressed') !== 'true') await source.click();
        await page.locator('[data-add="' + file + '"]').click();
      }
      assert(await page.locator('[data-drop="' + file + '"] [data-return="' + card + '"]').isVisible());
    }
    await page.locator('[data-verify]').click();
    assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'success');
  }
}

async function compounds(page, drag) {
  const configs = [
    [['formula','salt'],['paper','acid'],['paper','base']],
    [['behavior','amphoteric'],['paper','acidic'],['paper','basic']],
    [['formula','salt'],['behavior','neutral'],['paper','base'],['paper','acid']]
  ];
  for (const [level, config] of configs.entries()) {
    await openMission(page, level);
    if (level === 0) {
      await page.locator('[data-verify]').click();
      assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'error');
      for (const tool of ['paper','current','formula']) await page.locator('[data-probe="' + tool + '"]').click();
      await page.locator('[data-sample="1"]').click();
      for (const tool of ['paper','current']) await page.locator('[data-probe="' + tool + '"]').click();
      assert.match(await page.locator('#budget').textContent(), /^0/);
      assert(await page.locator('[data-probe="formula"]').isDisabled());
      await page.getByRole('button', {name:'إعادة المهمة'}).click();
      assert.match(await page.locator('#budget').textContent(), /^5/);
    }
    for (const [index,[probe,rack]] of config.entries()) {
      const sample = page.locator('[data-sample="' + index + '"]');
      await sample.click();
      await page.locator('[data-probe="' + probe + '"]').click();
      assert(await page.locator('[data-probe="' + probe + '"]').isDisabled());
      const target = page.locator('[data-rack="' + rack + '"]');
      if (drag && level === 0 && index === 0) await sample.dragTo(target);
      else await target.click();
      assert.match(await sample.textContent(), /الرف/);
    }
    await page.locator('[data-verify]').click();
    assert.equal(await page.locator('#game-feedback').getAttribute('data-kind'), 'success');
  }
}

async function checkEntry(page) {
  await page.goto(base.href);
  assert(await page.getByRole('link',{name:'دليل المعلم',exact:true}).isVisible());
  assert.equal(await page.getByText('عالم الألعاب التعليمية',{exact:true}).count(), 0);
  assert.equal(await page.locator('.teacher-guide-home-bar a[href="games/"]').count(), 0);
  await page.locator('#cover-student').fill('مستكشف الألعاب');
  await page.locator('#begin').click();
  const grid = page.locator('#lesson-catalog .p1-map');
  const card = grid.locator('.lesson-card.p1-station[data-catalog-card="games"]');
  const lesson = grid.locator('.lesson-card.p1-station[data-catalog-card="bonds"]');
  await card.waitFor();
  assert.deepEqual(await grid.locator('.lesson-card h3').allTextContents(), [
    'الروابط الكيميائية', 'التفاعل الكيميائي ودلالاته', 'أنواع المركبات الكيميائية', 'عالم الألعاب التعليمية'
  ]);
  assert(await card.locator('.p1-station-art svg.games .p1-station-tools').isVisible());
  const [cardBox,lessonBox,previousBox] = await Promise.all([
    card.boundingBox(), lesson.boundingBox(),
    grid.locator('[data-catalog-card="compounds"]').boundingBox()
  ]);
  assert(cardBox.y >= previousBox.y + previousBox.height);
  assert(Math.abs(cardBox.width - lessonBox.width) < 1);
  assert(Math.abs(cardBox.height - lessonBox.height) < 1);
  for (const prop of ['background','borderRadius','boxShadow','padding','transition']) {
    assert.equal(await card.evaluate((node,p) => getComputedStyle(node)[p],prop),
      await lesson.evaluate((node,p) => getComputedStyle(node)[p],prop),prop);
  }
  if (page.viewportSize().width >= 1000) await card.locator('.p1-station-art').click();
  else await card.getByRole('button',{name:'عالم الألعاب التعليمية'}).press('Enter');
  await page.locator('#game-filter').waitFor();
  await page.locator('#game-filter').selectOption('reaction');
  assert.equal(await page.locator('.game-card:visible').count(),1);
  await page.getByRole('link',{name:'الصفحة الرئيسية',exact:true}).click();
  await page.locator('#cover-student').fill('مستكشف الألعاب');
  await page.locator('#begin').click();
  for (const [id,title,nav,station,back] of lessons) {
    await page.locator('#lesson-catalog [data-lesson="' + id + '"]').click();
    await page.locator('[' + nav + '="' + station + '"]').click();
    await page.locator('#content').evaluate(el => {window.gameTestLesson = el;});
    const entry = page.getByRole('link',{name:'تحدٍّ علمي'});
    await entry.click();
    const dialog = page.getByRole('dialog',{name:'تحدٍّ علمي'});
    const frame = dialog.frameLocator('iframe');
    assert.equal(await frame.locator('h1').textContent(),title);
    if (id === 'bonds') await frame.getByRole('button',{name:'ابدأ المهمة'}).press('Escape');
    else await dialog.getByRole('button',{name:'العودة إلى الدرس'}).click();
    await dialog.waitFor({state:'detached'});
    assert(await entry.evaluate(el => document.activeElement === el));
    assert(await page.locator('#content').evaluate(el => el === window.gameTestLesson));
    assert.equal(await page.locator('[' + nav + '="' + station + '"]').getAttribute('aria-current'),'step');
    await page.locator(back).click();
  }
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
  try {
    for (const width of [1280,390]) {
      const page = await browser.newPage({viewport:{width,height:900},hasTouch:width<600,reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && !response.url().endsWith('favicon.ico')) errors.push(response.status() + ' ' + response.url());
      });
      await checkEntry(page);
      for (const [index, game] of [['bonds',bonds],['reaction',evidence],['compounds',compounds]].entries()) {
        const [id, play] = game;
        await page.goto(gameUrl(id));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        const mute = page.locator('#game-sound');
        await mute.click();
        assert.equal(await mute.getAttribute('aria-pressed'),'false');
        await mute.click();
        await play(page, id === 'bonds' || width === 1280);
        assert.match(await page.locator('#game-result').textContent(), /أكملت التحدي/);
        const state = await page.evaluate(() => LabAchievements.snapshot());
        assert.equal(state.awards['game:' + id].value,3);
        assert.equal(state.total,(index+1)*3);
        assert.deepEqual(state.progress,{reaction:0,bonds:0,compounds:0});
        assert.equal(state.badges.includes('games'),index===2);
        assert.equal(state.tests.length,0);
        await page.reload();
        assert.equal((await page.evaluate(() => LabAchievements.snapshot())).total,(index+1)*3);
      }
      await page.goto(base.href);
      await page.locator('.p2-bag-button').click();
      assert.match(await page.locator('.p2-badge.earned').allTextContents().then(items=>items.join(' ')), /وسام مستكشف الألعاب العلمية/);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('PASS: all nine missions, recovery, controls and linked achievements at ' + width + 'px');
    }
    const guest = await browser.newPage({viewport:{width:320,height:780},hasTouch:true});
    await guest.goto(gameUrl('bonds'));
    await bonds(guest,true);
    assert.equal((await guest.evaluate(() => LabAchievements.snapshot())).total,0);
    await guest.locator('#game-player').fill('اسم مستكشف جديد');
    await guest.locator('#game-profile-form button').click();
    assert.equal((await guest.evaluate(() => LabAchievements.snapshot())).total,3);
    await guest.getByRole('button', {name:'العب من جديد'}).click();
    assert(await guest.locator('.molecule-board').isVisible());
    assert.equal((await guest.evaluate(() => LabAchievements.snapshot())).total,3);
    assert(await guest.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    console.log('PASS: guest mode, later save, replay and narrow layout');
  } finally {await browser.close();}
})().catch(error => { console.error(error); process.exitCode = 1; });
