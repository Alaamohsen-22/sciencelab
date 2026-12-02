const {chromium}=require('playwright');const assert=require('node:assert/strict');
const url=process.env.TEST_URL||'http://127.0.0.1:8031';
const ok=(name,cond)=>assert(cond,name);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const mobile of [false,true]){
  const p=await b.newPage({hasTouch:mobile,isMobile:mobile,viewport:{width:mobile?390:1280,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.locator('#cover-student').fill('لينا');
  await p.locator('#begin').click();
  ok('badge hidden on catalog',await p.locator('.adaptive-badge').isHidden());

  // Bonds: placement quiz is injected at the top of the first page.
  await p.locator('[data-lesson=bonds]').click();
  await p.locator('.adaptive-placement').waitFor();
  ok('placement shows 3 questions',await p.locator('.adaptive-placement .quiz-item').count()===3);
  await p.locator('input[name=adaptive-place-0][value="0"]').check();
  await p.locator('input[name=adaptive-place-1][value="1"]').check();
  await p.locator('input[name=adaptive-place-2][value="0"]').check();
  await p.getByRole('button',{name:'حدّد نقطة انطلاقي'}).click();
  await p.locator('.adaptive-reveal').waitFor();
  ok('reveal names level متوسط',(await p.locator('.adaptive-reveal').textContent()).includes('متوسط'));
  ok('badge visible with level',(await p.locator('.adaptive-badge').textContent()).includes('متوسط'));
  await p.locator('.adaptive-reveal button.secondary').click();

  // Wrong answer: level drops and a simplified review appears.
  await p.locator('#bond-intro-check [data-choice="2"]').click();
  await p.locator('.adaptive-review').waitFor();
  ok('review card explains simply',(await p.locator('.adaptive-review').textContent()).includes('خلينا نراجع بشكل أبسط'));
  ok('level dropped to مبتدئ',(await p.locator('.adaptive-badge').textContent()).includes('مبتدئ'));
  await p.locator('.adaptive-review button.secondary').click();
  // Correct retry: level rises back.
  await p.locator('#bond-intro-check [data-answer-retry]').click();
  await p.locator('#bond-intro-check [data-choice="0"]').click();
  ok('level back to متوسط',(await p.locator('.adaptive-badge').textContent()).includes('متوسط'));

  // Complete the LiF practice correctly: level reaches متقدم and the challenge card appears once.
  await p.locator('[data-bond-page="1"]').click();
  for(let i=0;i<3;i++){
   const token=p.locator('[data-electron-token]:not([disabled])').first();
   if(!(await token.count()))break;
   await token.click();
   await p.locator('[data-receiver="F"]').click();
   await p.waitForTimeout(150);
  }
  const verify=p.locator('[data-verify]:not([disabled])');
  if(await verify.count())await verify.first().click();
  await p.locator('.adaptive-challenge').waitFor({timeout:8000});
  ok('challenge card at متقدم',(await p.locator('.adaptive-challenge').textContent()).includes('تحدٍّ للمتقدمين'));
  ok('badge shows متقدم',(await p.locator('.adaptive-badge').textContent()).includes('متقدم'));
  await p.locator('.adaptive-challenge [data-ad-choice="0"]').click();
  ok('challenge graded',(await p.locator('.adaptive-challenge-feedback').textContent()).includes('أحسنت'));
  await p.locator('.adaptive-challenge button.secondary').click();
  // The bonds check question stays intact beside the adaptive layer.
  const check=p.locator('.bond-check[data-check="lif"]:not([hidden])');
  await check.waitFor();
  ok('no horizontal overflow',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));

  // Leaving to the catalog hides the badge; re-entry keeps the level without re-placement.
  await p.locator('#bond-lessons').click();
  ok('badge hidden on catalog again',await p.locator('.adaptive-badge').isHidden());
  await p.locator('[data-lesson=bonds]').click();
  ok('no second placement',await p.locator('.adaptive-placement').count()===0);
  ok('level kept after re-entry',(await p.locator('.adaptive-badge').textContent()).includes('متقدم'));

  // Reaction lesson: the existing pre-test sets the level (4/4 -> متقدم).
  await p.locator('#bond-lessons').click();
  await p.locator('[data-lesson=reaction]').click();
  ok('badge hidden before pre-test',await p.locator('.adaptive-badge').isHidden());
  for(const[i,v]of [1,1,0,2].entries())await p.locator(`input[name=pre${i}][value="${v}"]`).check();
  await p.getByRole('button',{name:'اكتشف نتيجتك'}).click();
  await p.locator('.adaptive-reveal').waitFor();
  ok('pre-test placed at متقدم',(await p.locator('.adaptive-reveal').textContent()).includes('متقدم'));
  // Wrong inference: level drops and a simplified review appears.
  await p.locator('[data-page="2"]').click();
  await p.locator('#rust-water').click();await p.locator('#rust-air').click();await p.locator('#rust-time').click();
  await p.locator('#rust-question').waitFor({state:'visible'});
  await p.locator('[data-rust-answer="shape"]').click();
  await p.locator('.adaptive-review').waitFor();
  ok('reaction review mentions الصدأ',(await p.locator('.adaptive-review').textContent()).includes('الصدأ'));
  ok('reaction level dropped to متوسط',(await p.locator('.adaptive-badge').textContent()).includes('متوسط'));
  // Correct retry rises again; reaching متقدم unlocks the challenge card once.
  await p.locator('#rust-question [data-answer-retry]').click();
  await p.locator('[data-rust-answer="new"]').click();
  ok('reaction level back to متقدم',(await p.locator('.adaptive-badge').textContent()).includes('متقدم'));
  await p.locator('.adaptive-challenge').waitFor();
  await p.locator('.adaptive-challenge [data-ad-choice="0"]').click();
  ok('reaction challenge graded',(await p.locator('.adaptive-challenge-feedback').textContent()).includes('أحسنت'));
  await p.locator('.adaptive-challenge button.secondary').click();
  // Post-test summary reflects the journey.
  await p.locator('[data-page="13"]').click();
  for(let i=0;i<7;i++)await p.locator(`input[name=q${i}][value="${[0,1,0,1,0,1,0][i]}"]`).check();
  await p.getByRole('button',{name:'اعرض نتيجتي'}).click();
  await p.locator('.adaptive-summary').waitFor();
  ok('summary names start and end levels',(await p.locator('.adaptive-summary').textContent()).includes('متقدم'));

  // Compounds lesson: pre-test placement too (correct: pre1=1, pre2=0, pre3=2, pre4=1).
  await p.locator('#home').click();await p.locator('#begin').click();
  await p.locator('[data-lesson=compounds]').click();
  const preHosts=p.locator('#cp-pre .cp-question');
  ok('compounds pre has 4 questions',await preHosts.count()===4);
  const preCorrect=[1,0,2,1];
  for(let i=0;i<4;i++)await preHosts.nth(i).locator(`[data-q-choice="${preCorrect[i]}"]`).click();
  await p.locator('.adaptive-reveal').waitFor();
  ok('compounds pre-test placed at متقدم',(await p.locator('.adaptive-reveal').textContent()).includes('متقدم'));
  ok('compounds badge visible',(await p.locator('.adaptive-badge').textContent()).includes('مستواك الآن:'));
  // A wrong answer in the bases station drops the level with a review card.
  await p.locator('.adaptive-reveal button.secondary').click();
  await p.locator('[data-cp-page="2"]').click();
  const baseQ=p.locator('.cp-question[data-question="base-safe"]');
  await baseQ.locator('[data-q-choice="0"]').click();
  await p.locator('.adaptive-review').waitFor();
  ok('compounds review mentions القواعد',(await p.locator('.adaptive-review').textContent()).includes('القواعد'));
  ok('compounds level dropped',(await p.locator('.adaptive-badge').textContent()).includes('متوسط'));

  ok('no page errors',errors.length===0);
  ok('no horizontal overflow at end',!(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)));
  await p.close();
  console.log('PASS adaptive flow',mobile?'mobile':'desktop');
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
