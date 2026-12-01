const {chromium}=require('playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),http=require('node:http');
const {execFileSync,spawn}=require('node:child_process');
const manifest=JSON.parse(fs.readFileSync('audio/teacher-batch-20261130.json'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(manifest.sources.length,4);assert.equal(manifest.clips.length,51);
assert.equal(manifest.review.length,0);assert.equal(new Set(manifest.clips.map(c=>c.id)).size,51);
for(const s of manifest.sources)assert.equal(hash(fs.readFileSync(s.file)),s.sha256,'Original source preserved');
for(const c of manifest.clips){
 assert.equal(hash(fs.readFileSync(c.file)),c.sha256,c.id+' checksum');
 const pcm=execFileSync('ffmpeg',['-v','error','-i',c.file,'-f','f32le','-ac','1','-ar','16000','-'],{maxBuffer:12*1024*1024});
 let sum=0,peak=0;for(let i=0;i<pcm.length;i+=4){const x=pcm.readFloatLE(i);sum+=x*x;peak=Math.max(peak,Math.abs(x));}
 assert(Math.sqrt(sum/(pcm.length/4))>.02,c.id+' audible waveform');assert(peak<1,c.id+' no digital saturation');
 const expected=c.ranges.reduce((n,[a,b])=>n+b-a,0)-(c.ranges.length>1?.012:0);
 assert(Math.abs(expected-c.duration)<.15,c.id+' correct cut duration');
}
for(const file of ['audio/teacher-dec01.json','audio/teacher-reaction-dec01.json']){
 const extra=JSON.parse(fs.readFileSync(file));for(const s of extra.sources)assert.equal(hash(fs.readFileSync(s.file)),s.sha256);
 for(const c of extra.clips){assert.equal(hash(fs.readFileSync(c.file)),c.sha256);const pcm=execFileSync('ffmpeg',['-v','error','-i',c.file,'-f','f32le','-ac','1','-ar','16000','-'],{maxBuffer:12*1024*1024});let sum=0,peak=0;for(let i=0;i<pcm.length;i+=4){const x=pcm.readFloatLE(i);sum+=x*x;peak=Math.max(peak,Math.abs(x));}assert(Math.sqrt(sum/(pcm.length/4))>.02,c.id);assert(peak<1,c.id);assert(Math.abs(pcm.length/64000-c.duration)<.15,c.id+' endpoint');}
}
console.log('PASS 13 unchanged originals and 115 decoded, normalized, non-silent cuts');

async function server(){
 if(process.env.TEST_URL)return {url:process.env.TEST_URL,close:()=>{}};
 const root=path.resolve('.');const s=http.createServer((req,res)=>{
  try{let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/sciencelab\/?/,'');if(!name)name='index.html';
   const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||name.split('/').some(p=>p.startsWith('.')))throw Error('invalid path');
   const data=fs.readFileSync(file),type={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg','.m4a':'audio/mp4','.png':'image/png','.svg':'image/svg+xml','.wav':'audio/wav','.woff2':'font/woff2'}[path.extname(file)]||'application/octet-stream';
   const range=req.headers.range?.match(/bytes=(\d+)-(\d*)/);const a=range?+range[1]:0,b=range&&range[2]?+range[2]:data.length-1;
   res.writeHead(range?206:200,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Length':b-a+1,...(range?{'Content-Range':`bytes ${a}-${b}/${data.length}`}:{})});res.end(data.subarray(a,b+1));
  }catch{res.writeHead(404);res.end();}
 });await new Promise(r=>s.listen(0,'127.0.0.1',r));return {url:`http://127.0.0.1:${s.address().port}/sciencelab/`,close:()=>s.close()};
}
const player=p=>p.locator('audio[data-lab-narration]');
async function heard(p,id,button){
 await p.evaluate(()=>{const a=document.querySelector('audio[data-lab-narration]');if(a){a.defaultPlaybackRate=1;a.playbackRate=1;}LabNarration.stop();});
 if(!await button.isVisible()&&await p.locator(`[data-scoped-audio="${id}"]`).count())button=p.locator(`[data-scoped-audio="${id}"]`);if(await button.count()&&!await button.isVisible()){const closed=button.locator('xpath=ancestor::details[not(@open)]');for(let i=await closed.count()-1;i>=0;i--)await closed.nth(i).locator(':scope>summary').click();}await button.click();await p.waitForFunction(id=>LabNarration.current===id&&[...document.querySelectorAll('audio[data-lab-narration]')].some(a=>!a.paused&&a.currentTime>.12),id);
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>!a.paused).length),1,'Exclusive voice');
}
const guide=p=>p.locator('.lab-guide [data-guide-listen]');
const feedback=(p,id)=>p.locator(`[data-recorded-feedback="${id}"]`);
async function blocked(p,id){assert.equal(await p.evaluate(id=>LabNarration.play(id,document.querySelector('#content')),id),false,id+' must be gated');}

(async()=>{
 const host=await server();const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 if(process.env.ONLY_PRESERVATION!=='yes')for(const width of (process.env.TEST_WIDTHS||"1280,390").split(",").map(Number)){
  const p=await browser.newPage({viewport:{width,height:1000},isMobile:width<600,hasTouch:width<600,ignoreHTTPSErrors:true}),errors=[];
  p.setDefaultTimeout(18000);p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('lab-narration-auto','off');window.teacherStarts=[];document.addEventListener('play',e=>{if(e.target.matches('audio[data-lab-narration]'))teacherStarts.push(e.target.currentSrc);},true);});
  await p.goto(host.url);await p.waitForTimeout(200);assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)),'No teacher autoplay on entry');await p.locator('#cover-student').fill('نور فلسطين');await p.locator('#begin').click();await p.locator('[data-lesson="bonds"]').click();
  for(const [page,model,count]of [[1,'lif',5],[2,'mgcl2',6]]){
   await p.locator(`[data-bond-page="${page}"]`).click();if(page===1)await heard(p,'bond-ionic-concept',p.locator('[data-scoped-audio="bond-ionic-concept"]'));await heard(p,'bonds-page-'+page,p.locator(`[data-scoped-audio="bonds-page-${page}"]`));await heard(p,'bond-predict-'+model+'-question',p.locator('.lab-prediction .question-listen'));
   await p.locator('[data-watch]').click();for(let n=0;n<count;n++){await p.waitForFunction(n=>+document.querySelector('.bond-simulation').dataset.stage===n,n);await p.locator('[data-pause]').click();await heard(p,'bond-stage-'+model+'-'+n,guide(p));await p.locator('[data-resume]').click();}await p.waitForFunction(()=>document.querySelector('.bond-simulation').dataset.state==='complete');
   if(page===1){await heard(p,'bond-result-lif',p.locator('[data-p2-result-listen]'));await heard(p,'bond-practice-lif',p.locator('[data-scoped-audio="bond-practice-lif"]'));await p.locator('[data-electron-token="Li-0"]').click();await p.locator('[data-receiver="F"]').click();await p.locator('[data-verify]').click();await heard(p,'bond-check-lif-question',p.locator('[data-check="lif"] .question-listen'));await p.locator('[data-check="lif"] [data-choice="0"]').click();await heard(p,'bond-check-lif-feedback',feedback(p,'bond-check-lif-feedback'));}
  }
  await p.locator('[data-bond-page="4"]').click();await blocked(p,'bond-result-o2');await blocked(p,'bond-check-o2-feedback');await blocked(p,'bond-check-o2-question');
  await p.locator('[data-watch]').click();await p.waitForFunction(()=>document.querySelector('.bond-simulation').dataset.state==='complete');
  await heard(p,'bond-result-o2',p.locator('[data-p2-result-listen]'));
  await heard(p,'bond-practice-o2',guide(p));
  await p.locator('[data-scoped-audio="bond-practice-o2"]').click();assert(await player(p).evaluate(a=>a.paused));const time=await player(p).evaluate(a=>a.currentTime);await p.locator('[data-scoped-audio="bond-practice-o2"]').click();await p.waitForFunction(t=>document.querySelector('audio[data-lab-narration]').currentTime>t,time);
  const manual=p.locator('.bond-practice');for(let i=0;i<2;i++){await manual.locator(`[data-electron-token="A-${i}"]`).click();await manual.locator(`[data-electron-token="B-${i}"]`).click();await manual.locator('[data-share-zone]').click();}
  await manual.locator('[data-verify]').click();await p.locator('[data-check="o2"]').waitFor({state:'visible'});
  await heard(p,'bond-check-o2-question',p.locator('[data-check="o2"] .question-listen'));
  await p.locator('[data-check="o2"] [data-choice="1"]').click();await heard(p,'bond-check-o2-feedback',feedback(p,'bond-check-o2-feedback'));
  await p.locator('[data-check="o2"] [data-answer-retry]').click();await blocked(p,'bond-check-o2-feedback');assert(await player(p).evaluate(a=>a.paused));
  await p.locator('[data-check="o2"] [data-choice="0"]').click();
  await p.locator('[data-bond-page="5"]').click();await heard(p,'bonds-page-5',guide(p));await blocked(p,'bond-result-ch4');await blocked(p,'bond-stage-ch4-7');
  await p.locator('[data-watch]').click();for(let i=0;i<8;i++){
   await p.waitForFunction(i=>+document.querySelector('.bond-simulation').dataset.stage===i,i);await p.locator('[data-pause]').click();
   await heard(p,'bond-stage-ch4-'+i,guide(p));assert.equal(await p.locator('.bond-simulation').getAttribute('data-state'),'paused','Narration never executes the experiment');
   await p.locator('[data-resume]').click();assert(await player(p).evaluate(a=>a.paused),'Resume releases instructional voice for experiment sounds');
  }
  await p.waitForFunction(()=>document.querySelector('.bond-simulation').dataset.state==='complete');const step=p.locator('[data-recorded-step="bond-stage-ch4-0"]');await heard(p,'bond-stage-ch4-0',step);await step.press('Space');assert(await player(p).evaluate(a=>a.paused));await step.press('Enter');await p.waitForFunction(()=>!document.querySelector('audio[data-lab-narration]').paused);await heard(p,'bond-result-ch4',p.locator('[data-p2-result-listen]'));await heard(p,'bond-practice-ch4',guide(p));
  for(let i=0;i<4;i++){await manual.locator('[data-carbon-electron]').click();await manual.locator(`[data-hydrogen="${i}"]`).click();await p.waitForFunction(()=>document.querySelector('.methane-controls').getAttribute('aria-busy')==='false');}
  await manual.locator('[data-verify]').click();await p.locator('[data-check="ch4"]').waitFor({state:'visible'});
  for(const [qid,selector]of [['bond-check-ch4','.bond-check[data-check="ch4"]'],['bond-extra-covalent','.bond-book-question']]){
   await heard(p,qid+'-question',p.locator(selector+' .question-listen'));await blocked(p,qid+'-feedback');await p.locator(selector+' [data-choice="0"]').click();await heard(p,qid+'-feedback',feedback(p,qid+'-feedback'));
  }
  await p.locator('[data-bond-page="6"]').click();await heard(p,'bonds-page-6',guide(p));
  for(const [i,model]of ['lif','mgcl2','h2','o2','ch4'].entries()){
   const item=p.locator('.bond-comparison-item').nth(i),prefix='bond-compare-'+model;await heard(p,prefix+'-question',item.locator('.question-listen'));await blocked(p,prefix+'-feedback');
   await item.locator(`[data-choice="${i<2?0:1}"]`).click();await heard(p,prefix+'-feedback',feedback(p,prefix+'-feedback'));
  }
  await p.locator('[data-bond-page="7"]').click();for(const id of ['bond-map-concept','bond-map-ionic','bond-map-covalent','bond-map-review'])await heard(p,id,p.locator(`[data-scoped-audio="${id}"]`));
  await p.locator('#bond-start-posttest').click();await heard(p,'bonds-page-8',guide(p));const correct=[1,0,2,1,0,2];
  for(let i=0;i<6;i++){
   const prefix='bond-quiz-'+i;await heard(p,prefix+'-question',p.locator('.bond-quiz-item .question-listen'));await blocked(p,prefix+'-feedback');
   await p.locator(`[data-quiz-choice="${i<4?correct[i]:(correct[i]+1)%3}"]`).click();await heard(p,prefix+'-feedback',feedback(p,prefix+'-feedback'));
   if(i<5){await p.locator('[data-quiz-next]').click();assert(await player(p).evaluate(a=>a.paused),'Question change stops old feedback');await blocked(p,prefix+'-feedback');}
  }
  await heard(p,'bond-post-retry',guide(p));await blocked(p,'bond-post-pass');await p.locator('[data-quiz-retry]').click();await blocked(p,'bond-post-retry');
  for(let i=0;i<6;i++){await p.locator(`[data-quiz-choice="${i<5?correct[i]:(correct[i]+1)%3}"]`).click();if(i<5)await p.locator('[data-quiz-next]').click();}
  await heard(p,'bond-post-pass',guide(p));await blocked(p,'bond-post-retry');await p.locator('#bond-to-certificate').click();await heard(p,'bonds-page-9',guide(p));await blocked(p,'bond-certificate-success');
  assert.equal(await p.locator('.bond-certificate').count(),0,'Recorded congratulations cannot unlock a certificate');
  const ledger=await p.evaluate(()=>LabAchievements.snapshot().total);await p.locator('[data-scoped-audio="bonds-page-9"]').click();await p.locator('[data-scoped-audio="bonds-page-9"]').click();assert.equal(await p.evaluate(()=>LabAchievements.snapshot().total),ledger,'No rewards for listening');
  await p.evaluate(()=>LabAudio.setMuted(true));assert(await player(p).evaluate(a=>a.paused));await p.locator('#bond-lessons').click();assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)));
  const played=await p.evaluate(()=>teacherStarts);for(const c of manifest.clips.filter(c=>c.kind!=='certificate'))assert(played.some(url=>url.endsWith(c.file.split('/').pop())),c.id+' reached by its actual control');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await p.close();console.log('PASS 50 bound teacher clips and all question/result/certificate gates, real experiment controls, replay, pause, exclusivity, RTL and rewards',width);
 }
 if(process.env.SKIP_FULL_JOURNEY!=='yes'&&process.env.ONLY_PRESERVATION!=='yes'){
  await new Promise((resolve,reject)=>{const child=spawn(process.execPath,['tests/phase2-bonds-awards.cjs'],{env:{...process.env,TEST_URL:host.url},stdio:['ignore','pipe','pipe']});child.stdout.on('data',b=>process.stdout.write(b));child.stderr.on('data',b=>process.stderr.write(b));child.on('exit',code=>code===0?resolve():reject(Error('Full bonds regression failed '+code)));});

 }
 if(process.env.ONLY_PRESERVATION==='yes'||process.env.SKIP_FULL_JOURNEY!=='yes'){process.env.TEST_URL=host.url;await eval(fs.readFileSync('tests/phase2-preservation.cjs','utf8').split('const navs=')[1].replace(/^/,'const navs='));}
 }finally{await browser.close();host.close();}
})().catch(e=>{console.error(e);process.exit(1);});
