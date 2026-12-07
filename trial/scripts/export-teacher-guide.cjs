// Run from the repository root with the lab served over HTTP.
// TEST_URL can include the GitHub Pages project subpath.
const {chromium} = require('playwright');
const {execFileSync} = require('node:child_process');
const {mkdtempSync, rmSync} = require('node:fs');
const {tmpdir} = require('node:os');
const {join} = require('node:path');

const base = new URL(process.env.TEST_URL || 'http://127.0.0.1:8000/');
const temp = mkdtempSync(join(tmpdir(), 'teacher-guide-'));

async function screenshot(locator, name) {
  const file = join(temp, name + '.png');
  await locator.screenshot({path: file, animations: 'disabled'});
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-i', file, '-vf',
    'scale=460:300:force_original_aspect_ratio=decrease,pad=460:300:(ow-iw)/2:(oh-ih)/2:color=0xf0f7f2',
    '-quality', '88', 'teacher-guide/screens/' + name + '.webp'
  ]);
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox']
  });
  try {
    const lab = await browser.newPage({viewport: {width: 1200, height: 920}, reducedMotion: 'reduce'});
    await lab.goto(base.href);
    await screenshot(lab.locator('#entry-form'), 'entry');
    await lab.locator('#cover-student').fill('طالب الاستكشاف');
    await lab.locator('#begin').click();
    await screenshot(lab.locator('#lesson-catalog .lesson-cards'), 'catalog');
    await lab.locator('#lesson-catalog [data-lesson="bonds"]').click();
    await lab.locator('[data-bond-page="1"]').click();
    await screenshot(lab.locator('.bond-simulation .simulation-stage'), 'model');
    await lab.locator('#bond-lessons').click();
    await lab.locator('#lesson-catalog [data-lesson="reaction"]').click();
    await lab.locator('[data-page="13"]').click();
    await screenshot(lab.locator('#quiz .quiz-item').first(), 'quiz');
    await lab.close();

    const document = await browser.newPage();
    for (const [name, query] of [['teacher-guide', ''], ...['bonds', 'reaction', 'compounds'].map(id => [id, '?lesson=' + id])]) {
      await document.goto(new URL('teacher-guide/' + query, base).href);
      await document.locator('.plan').first().waitFor();
      await document.evaluate(async () => {
        await window.document.fonts.ready;
        const visibleImages = [...window.document.images].filter(image => image.closest('section').getClientRects().length);
        await Promise.all(visibleImages.map(image => image.decode()));
        window.document.querySelectorAll('.plan details').forEach(details => { details.open = true; });
      });
      await document.pdf({path: 'teacher-guide/pdf/' + name + '.pdf', preferCSSPageSize: true, printBackground: true, tagged: true});
    }
  } finally {
    await browser.close();
    rmSync(temp, {recursive: true, force: true});
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
