const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const base=process.env.TEST_URL||'http://localhost:3001/sciencelab/';
const manifest=JSON.parse(fs.readFileSync('audio/teacher-bonds-20261128.json','utf8'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync(manifest.source.file)),manifest.source.sha256);
assert.equal(manifest.clips.length,5);
assert.equal(manifest.unmatched.length,0);
assert.equal(manifest.clips[0].start,manifest.excluded[0].end);
for(const [i,c] of manifest.clips.entries()){
 assert.equal(hash(fs.readFileSync(c.file)),c.sha256,c.id+' checksum');
 assert(Math.abs(c.duration-(c.end-c.start))<.15,c.id+' exact cut duration');
 if(i)assert.equal(c.start,manifest.clips[i-1].end,'No educational speech gaps');
 const pcm=execFileSync('ffmpeg',['-v','error','-i',c.file,'-f','f32le','-ac','1','-ar','16000','-'],{maxBuffer:8*1024*1024});
 let energy=0,peak=0;for(let j=0;j<pcm.length;j+=4){const x=pcm.readFloatLE(j);energy+=x*x;peak=Math.max(peak,Math.abs(x));}
 assert(Math.sqrt(energy/(pcm.length/4))>.015,c.id+' non-silent decoded speech');
 assert(peak>.1,c.id+' real audio waveform');
}
const scene=async(p,muted=false)=>{
 await p.goto(base);await p.locator('#cover-student').fill('نور فلسطين');await p.locator('#begin').click();if(muted)await p.evaluate(()=>LabAudio.setMuted(true));await p.locator('[data-lesson="bonds"]').click();
 await p.locator('.lab-guide [data-p2-voice-id="bonds-page-0"]').waitFor();
};
const audio=p=>p.locator('audio[data-lab-narration]');
const playing=async(p,id)=>p.waitForFunction(id=>LabNarration.current===id&&[...document.querySelectorAll('audio[data-lab-narration]')].some(a=>!a.paused&&a.currentTime>.12),id);

(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of [1280,390]){
  const p=await b.newPage({viewport:{width,height:900},isMobile:width<600,hasTouch:width<600,ignoreHTTPSErrors:true}),errors=[];
  p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(15000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('lab-narration-auto','off');window.audioStarts=[];document.addEventListener('play',e=>{if(e.target.tagName==='AUDIO')audioStarts.push(e.target.currentSrc);},true);});
  await scene(p);
  console.log('Checking supplied recording',width);
  assert.equal(await p.locator('.lab-guide [data-p2-voice-id="bonds-page-0"]').count(),1,'One existing guide action');
  assert.equal(await p.locator('[data-recorded-feedback]').count(),0,'No interpretation before grading');
  assert.equal(await p.evaluate(()=>LabNarration.play('bond-check-intro-feedback',document.querySelector('#bond-intro-check'))),false,'Direct API also enforces grading');
  assert(!(await p.locator('.p2-narration-transcript').textContent()).includes('الذرات لا تختفي'),'Page transcript never includes feedback');
  const listen=p.locator('.lab-guide [data-p2-voice-id="bonds-page-0"]');
  await listen.click();await playing(p,'bonds-page-0');
  assert((await audio(p).getAttribute('src')).endsWith('bond-intro-welcome.mp3'));
  await listen.click();assert(await audio(p).evaluate(a=>a.paused));const t=await audio(p).evaluate(a=>a.currentTime);
  await p.waitForTimeout(150);assert.equal(await audio(p).evaluate(a=>a.currentTime),t);
  await listen.click();await playing(p,'bonds-page-0');assert(await audio(p).evaluate((a,t)=>a.currentTime>t,t),'Resume position retained');
  await audio(p).evaluate(a=>{a.defaultPlaybackRate=16;a.playbackRate=16;});
  for(const next of ['bond-intro-goals.mp3','bond-intro-concept.mp3']){
   await p.waitForFunction(next=>{const a=document.querySelector('audio[data-lab-narration]');return a.currentSrc.endsWith(next)&&!a.paused&&a.currentTime>.1;},next);
   assert.equal(await listen.getAttribute('aria-pressed'),'true','Playlist keeps one active control');
  }
  console.log('PASS three real playback parts',width);
  await p.waitForFunction(()=>document.querySelector('audio[data-lab-narration]').ended);
  await listen.click();await playing(p,'bonds-page-0');assert((await audio(p).getAttribute('src')).endsWith('bond-intro-welcome.mp3'),'Replay starts whole explanation');
  await p.locator('#bond-intro-check .question-listen').click();await playing(p,'bond-check-intro-question');
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('audio')].filter(a=>!a.paused).length),1,'Exclusive audio');
  assert((await audio(p).getAttribute('src')).endsWith('bond-check-intro-question.mp3'));
  await p.locator('#bond-intro-check [data-choice="1"]').click();
  await p.locator('[data-recorded-feedback]').waitFor();
  await p.locator('[data-recorded-feedback]').click();await playing(p,'bond-check-intro-feedback');
  await p.locator('#bond-intro-check [data-answer-retry]').click();
  await p.waitForFunction(()=>!document.querySelector('[data-recorded-feedback]')&&document.querySelector('audio[data-lab-narration]').paused);
  assert.equal(await p.evaluate(()=>LabNarration.play('bond-check-intro-feedback',document.querySelector('#bond-intro-check'))),false,'Retry closes feedback gate');
  await p.locator('#bond-intro-check [data-choice="0"]').click();await p.locator('[data-recorded-feedback]').waitFor();
  const stars=await p.evaluate(()=>LabAchievements.snapshot().total);
  await p.locator('[data-recorded-feedback]').click();await playing(p,'bond-check-intro-feedback');
  assert.equal(await p.evaluate(()=>LabAchievements.snapshot().total),stars,'Listening never awards stars');
  await p.evaluate(()=>LabAudio.setMuted(true));assert(await audio(p).evaluate(a=>a.paused),'Mute stops supplied speech');
  await p.locator('#bond-intro-check .question-listen').click();await playing(p,'bond-check-intro-question');
  await p.locator('[data-bond-page="1"]').click();await p.waitForTimeout(150);
  assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)),'Page navigation stops and removes old audio');
  assert.equal(await p.evaluate(()=>LabNarration.play('bond-check-intro-feedback',document.querySelector('#content'))),false,'No cross-page feedback');
  assert(await p.locator('[data-explanation]').isHidden(),'Simulation results retain their original gate');
  assert.equal(await p.locator('[data-p2-voice-id]').count(),0,'Uncovered stations keep existing audio');
  await p.locator('#bond-lessons').click();await p.locator('[data-lesson="reaction"]').click();
  await p.locator('.teacher-audio-toggle').click();await p.waitForFunction(()=>document.querySelector('.slide-audio audio').currentTime>.15);
  assert(!(await p.locator('.slide-audio audio').getAttribute('src')).includes('bonds-20261128'),'Other lesson original recording preserved');
  await p.locator('#reaction-lessons').click();await p.locator('#catalog-home').click();
  await p.locator('#welcome-button').click();await p.waitForFunction(()=>document.querySelector('.compact-welcome audio').currentTime>.15);
  assert(!(await p.locator('.compact-welcome audio').getAttribute('src')).includes('bonds-20261128'),'Personal cover welcome preserved');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  await p.close();console.log('PASS supplied recording on',width,'pause/resume, three-part sequence/replay, question, post-grade feedback/retry, exclusivity, mute, route cleanup, original audio');
 }
 const p=await b.newPage({ignoreHTTPSErrors:true});
 p.setDefaultTimeout(15000);
 await p.addInitScript(()=>{localStorage.setItem('lab-narration-auto','on');localStorage.setItem('lab-effects','muted');});
 await scene(p,true);await p.waitForTimeout(1200);assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)),'Autoplay respects saved mute');
 await p.evaluate(()=>LabAudio.setMuted(false));await p.locator('[data-bond-page="1"]').click();await p.locator('[data-bond-page="0"]').click();await playing(p,'bonds-page-0');
 await p.evaluate(()=>LabAudio.setVolume(0));assert(await audio(p).evaluate(a=>a.paused));
 await p.locator('[data-bond-page="1"]').click();await p.locator('[data-bond-page="0"]').click();await p.waitForTimeout(1200);assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)),'Autoplay respects zero volume');
 await p.close();await b.close();console.log('PASS five real local clips, archived original checksum, continuous reviewed boundaries, automatic narration preferences');
})().catch(e=>{console.error(e);process.exit(1);});
