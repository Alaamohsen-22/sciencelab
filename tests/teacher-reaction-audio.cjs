const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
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
 const host=await server(),browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{for(const width of (process.env.TEST_WIDTHS||"1280,390").split(",").map(Number)){
 const p=await browser.newPage({viewport:{width,height:1000},hasTouch:width<600,isMobile:width<600,ignoreHTTPSErrors:true}),errors=[];p.setDefaultTimeout(18000);p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{window.teacherStarts=[];document.addEventListener('play',e=>{if(e.target.matches('audio[data-lab-narration]'))teacherStarts.push(e.target.currentSrc);},true);});
 await p.goto(host.url);await p.locator('#cover-student').fill('نور فلسطين');await p.locator('#begin').click();await p.locator('[data-lesson=reaction]').click();
 const native=()=>p.locator('.lab-guide audio').getAttribute('src');const originalNative=await native();
 for(let i=0;i<4;i++){await heard(p,'reaction-pre-'+i+'-question',p.locator('#pretest .quiz-item').nth(i).locator('.question-listen'));await blocked(p,'reaction-pre-'+i+'-feedback');await p.locator('#pretest [name=pre'+i+'][value="'+[1,1,0,2][i]+'"]').check();await heard(p,'reaction-pre-'+i+'-feedback',feedback(p,'reaction-pre-'+i+'-feedback'));}
 assert.equal(await native(),originalNative,'Segment playback preserves the existing full-page recording');
 await p.locator('[data-page="2"]').click();await heard(p,'reaction-guide-rust',p.locator('[data-scoped-audio="reaction-guide-rust"]'));await blocked(p,'runtime-rust-question');await blocked(p,'reaction-guide-atom-inference');
 for(const id of ['water','air','time'])await p.locator('#rust-'+id).click();await p.locator('#rust-question').waitFor({state:'visible'});await heard(p,'runtime-rust-question',p.locator('#rust-question .question-listen'));await blocked(p,'runtime-rust-feedback');await p.locator('[data-rust-answer=new]').click();await heard(p,'runtime-rust-feedback',feedback(p,'runtime-rust-feedback'));
 await heard(p,'reaction-guide-atom-inference',p.locator('[data-scoped-audio="reaction-guide-atom-inference"]'));await blocked(p,'runtime-atom-inference-question');for(let i=0;i<4;i++)await p.locator('#atoms-manual').click();await heard(p,'runtime-atom-inference-question',p.locator('#atoms-question .question-listen'));await blocked(p,'runtime-atom-inference-feedback');await p.locator('[data-atom-answer="0"]').click();await heard(p,'runtime-atom-inference-feedback',feedback(p,'runtime-atom-inference-feedback'));
 await p.locator('[data-page="4"]').click();await heard(p,'reaction-guide-balance-inference',p.locator('[data-scoped-audio="reaction-guide-balance-inference"]'));await blocked(p,'runtime-balance-inference-question');await p.locator('#water').selectOption('2');await heard(p,'runtime-balance-inference-question',p.locator('[data-extra-question=balance-inference] .question-listen'));await p.locator('[data-extra-question=balance-inference] [data-choice="0"]').click();await heard(p,'runtime-balance-inference-feedback',feedback(p,'runtime-balance-inference-feedback'));
 await p.locator('[data-page="5"]').click();await heard(p,'reaction-guide-equation-inference',p.locator('[data-scoped-audio="reaction-guide-equation-inference"]'));await blocked(p,'runtime-equation-inference-question');await p.locator('#ca').fill('2');await p.locator('#cao').fill('2');await p.locator('#balance').click();await heard(p,'runtime-equation-inference-question',p.locator('[data-extra-question=equation-inference] .question-listen'));await p.locator('[data-extra-question=equation-inference] [data-choice="0"]').click();await heard(p,'runtime-equation-inference-feedback',feedback(p,'runtime-equation-inference-feedback'));
 await heard(p,'reaction-guide-ammonia-inference',p.locator('[data-scoped-audio="reaction-guide-ammonia-inference"]'));await blocked(p,'runtime-ammonia-inference-question');await p.locator('[data-ammonia-demo]').click();await p.locator('[data-extra-question=ammonia-inference]').waitFor({state:'visible'});await heard(p,'runtime-ammonia-inference-question',p.locator('[data-extra-question=ammonia-inference] .question-listen'));await p.locator('[data-extra-question=ammonia-inference] [data-choice="0"]').click();await heard(p,'runtime-ammonia-inference-feedback',feedback(p,'runtime-ammonia-inference-feedback'));
 for(const [page,model,items]of [[6,'balloon',['zinc','acid','balloon']],[7,'heat',['aluminum','clip','acid']],[8,'iodine',['bread','iodine']],[9,'precipitate',['salt','water','stir','silver']],[10,'cabbage',['acid','extract']]]){
 await p.locator('[data-page="'+page+'"]').click();await heard(p,'reaction-predict-'+model+'-question',p.locator('.lab-prediction .question-listen'));await heard(p,'reaction-guide-'+model,p.locator('[data-scoped-audio="reaction-guide-'+model+'"]'));await blocked(p,'reaction-observation-'+model+'-question');await blocked(p,'reaction-result-'+model);
 for(const id of items)await p.locator('[data-material="'+id+'"]').click();await p.waitForFunction(model=>observed[model]===true,model);await heard(p,'reaction-observation-'+model+'-question',p.locator('[data-learning-gated] .question-listen'));await blocked(p,'reaction-result-'+model);await p.locator('[data-learning-gated] [data-choice="0"]').click();await heard(p,'reaction-result-'+model,p.locator('[data-p2-result-listen]'));
 const btn=p.locator('[data-p2-result-listen]');await btn.click();assert(await player(p).evaluate(a=>a.paused));await btn.click();await p.waitForFunction(()=>!document.querySelector('audio[data-lab-narration]').paused);
 await p.locator('.reset-experiment,#reset-lab').click();await blocked(p,'reaction-result-'+model);assert(await player(p).count()===0||await player(p).evaluate(a=>a.paused));
 }
 await p.locator('[data-page="11"]').click();await heard(p,'reaction-predict-flash-question',p.locator('.lab-prediction .question-listen'));
 const all=JSON.parse(fs.readFileSync('audio/teacher-reaction-dec01.json')).clips,played=await p.evaluate(()=>teacherStarts);for(const c of all)assert(played.some(url=>url.endsWith(c.file.split('/').pop())),c.id+' exercised by actual control');
 await p.locator('#reaction-lessons').click();assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)));assert.deepEqual(errors,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.close();console.log('PASS all 44 reaction recordings, actual simulation actions, gating, native audio preservation, pause/resume, navigation and RTL',width);
 }}finally{await browser.close();host.close();}
})().catch(e=>{console.error(e);process.exit(1);});
