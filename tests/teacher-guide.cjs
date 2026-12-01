const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const {readFile} = require('node:fs/promises');

const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:8000/');
const lessons = [
  {id: 'bonds', title: 'الروابط الكيميائية', nav: 'data-bond-page', total: 10, station: 1, back: '#bond-lessons'},
  {id: 'reaction', title: 'التفاعل الكيميائي ودلالاته', nav: 'data-page', total: 15, station: 6, back: '#reaction-lessons'},
  {id: 'compounds', title: 'أنواع المركبات الكيميائية', nav: 'data-cp-page', total: 7, station: 3, back: '#cp-back'}
];

async function checkDownload(page, label, filename) {
  const ready = page.waitForEvent('download');
  await page.getByRole('link', {name: label, exact: true}).click();
  const download = await ready;
  assert.equal(download.suggestedFilename(), filename);
  assert.equal((await readFile(await download.path())).subarray(0, 5).toString(), '%PDF-');
}

async function checkLearningActivity(page, lesson) {
  if (lesson === 'bonds') {
    await page.locator('#content [data-watch]').click();
    await page.locator('.bond-simulation[data-state="complete"]').waitFor();
    assert(await page.locator('.bond-example [data-explanation]').isVisible());
  } else if (lesson === 'reaction') {
    for (const item of ['zinc', 'acid', 'balloon']) {
      await page.locator('#content [data-material="' + item + '"]').click();
    }
    await page.waitForFunction(() => observed.balloon);
    await page.locator('[data-page="13"]').click();
    for (const [index, choice] of [0, 1, 0, 1, 0, 1, 0].entries()) {
      await page.locator('input[name="q' + index + '"][value="' + choice + '"]').check();
    }
    await page.locator('#quiz button[type="submit"]').click();
    await page.locator('#cert-name').waitFor();
    assert.equal(await page.locator('#cert-name').textContent(), 'طالب الاستكشاف');
  } else {
    await page.locator('[data-cp-page="6"]').click();
    await page.locator('[data-post-select]').selectOption('0');
    assert(await page.locator('[data-post-check]').isDisabled());
    await page.locator('[data-post-next]').click();
    assert.equal(await page.locator('.cp-post').getAttribute('data-post-question'), 'post2');
  }
}

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--no-sandbox']});
  try {
    for (const width of [1280, 768, 390, 320]) {
      const page = await browser.newPage({viewport: {width, height: 880}, hasTouch: width < 800, reducedMotion: 'reduce'});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && !response.url().endsWith('favicon.ico')) errors.push(response.status() + ' ' + response.url());
      });
      await page.addInitScript(() => {
        window.print = () => { window.printed = true; };
      });
      await page.goto(base.href);
      await page.getByRole('link', {name: 'دليل المعلم', exact: true}).click();
      assert.equal(await page.locator('h1').textContent(), 'دليل المعلم');
      assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
      assert.equal(await page.locator('.section-nav a').count(), 11);
      await page.locator('.section-nav a[href="#walkthrough"]').click();
      assert(page.url().endsWith('#walkthrough'));
      assert.equal(await page.locator('.walkthrough img').count(), 4);
      assert(await page.locator('.walkthrough img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)));
      await checkDownload(page, 'تحميل الدليل كاملًا PDF', 'teacher-guide.pdf');

      await page.locator('#plan-grade').selectOption('الصف الثامن');
      await page.locator('#plan-unit').selectOption('الكيمياء');
      await page.locator('#plan-search').fill('انواع المركبات');
      assert.equal(await page.locator('.plan:visible').count(), 1);
      assert(await page.locator('#plan-compounds').isVisible());
      await page.locator('#plan-search').fill('الفيزياء');
      assert.equal(await page.locator('.plan:visible').count(), 0);
      assert.match(await page.locator('#plan-count').textContent(), /لا توجد خطة/);
      await page.locator('#plan-search').clear();
      assert.equal(await page.locator('.plan:visible').count(), 3);
      await page.locator('#plan-bonds summary').click();
      assert(await page.locator('#plan-bonds table').isVisible());
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.locator('#plan-bonds').getByRole('link', {name: 'فتح الخطة والطباعة'}).click();
      assert.equal(await page.locator('h1').textContent(), lessons[0].title);
      await page.getByRole('button', {name: 'طباعة الخطة'}).click();
      assert(await page.evaluate(() => window.printed));

      await page.getByRole('link', {name: 'العودة إلى الصفحة الرئيسية'}).click();
      await page.locator('#cover-student').fill('طالب الاستكشاف');
      await page.locator('#begin').click();
      for (const lesson of lessons) {
        await page.locator('#lesson-catalog [data-lesson="' + lesson.id + '"]').click();
        assert.equal(await page.locator('[' + lesson.nav + ']').count(), lesson.total);
        if (width === 1280) {
          for (let i = 0; i < lesson.total; i++) {
            await page.locator('[' + lesson.nav + '="' + i + '"]').click();
            assert(await page.locator('#content').isVisible());
            assert.equal(await page.locator('[data-teacher-plan]').count(), 1);
          }
        }
        const active = page.locator('[' + lesson.nav + '="' + lesson.station + '"]');
        await active.click();
        const content = await page.locator('#content').evaluate(node => {
          window.labContent = node;
          return node.textContent;
        });
        const link = page.getByRole('link', {name: 'إرشادات المعلم'});
        await link.click();
        const dialog = page.getByRole('dialog', {name: 'إرشادات المعلم'});
        const frame = dialog.frameLocator('iframe');
        assert.equal(await frame.locator('h1').textContent(), lesson.title);
        assert.equal(await frame.locator('table thead th').count(), 7);
        assert.equal(await frame.locator('table tbody tr').count(), 7);
        await frame.getByRole('button', {name: 'طباعة الخطة'}).click();
        assert(await frame.locator('body').evaluate(() => window.printed));
        const ready = page.waitForEvent('download');
        await frame.getByRole('link', {name: 'تحميل الخطة PDF'}).click();
        const download = await ready;
        assert.equal(download.suggestedFilename(), lesson.id + '.pdf');
        assert.equal((await readFile(await download.path())).subarray(0, 5).toString(), '%PDF-');
        if (width === 1280) await frame.getByRole('button', {name: 'طباعة الخطة'}).press('Escape');
        else await dialog.getByRole('button', {name: 'إغلاق'}).click();
        await dialog.waitFor({state: 'detached'});
        assert(await link.evaluate(node => document.activeElement === node));
        assert.equal(await active.getAttribute('aria-current'), 'step');
        assert(await page.locator('#content').evaluate(node => node === window.labContent));
        assert.equal(await page.locator('#content').textContent(), content);
        if (width === 1280) await checkLearningActivity(page, lesson.id);
        await page.locator(lesson.back).click();
      }
      assert.deepEqual(errors, []);
      await page.close();
      console.log('PASS: teacher guide, filters, print, PDFs and three lesson dialogs at ' + width + 'px');
    }
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
