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

(async()=>{const host=await server(),browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{for(const width of[1280,390]){
 const p=await browser.newPage({viewport:{width,height:1000},isMobile:width<600,hasTouch:width<600,ignoreHTTPSErrors:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(host.url);await p.locator('#cover-student').fill('نور فلسطين');await p.locator('#begin').click();await heard(p,'shared-lab-welcome',p.locator('[data-p2-voice-id=shared-lab-welcome]'));await p.locator('[data-lesson=compounds]').click();await p.locator('[data-cp-page="6"]').click();
 for(let i=0;i<16;i++){
 const c=await p.evaluate(i=>({id:CompoundData.quiz[i].id,type:CompoundData.quiz[i].type,correct:CompoundData.quiz[i].correct}),i);
 if(i>=10&&i<=13){await p.waitForTimeout(70);assert.equal(await p.locator('[data-p2-voice-id="compound-'+c.id+'-question"]').count(),1,'One question listening button');await heard(p,'compound-'+c.id+'-question',p.locator('.cp-post .question-listen'));if(i<13)await blocked(p,'compound-'+c.id+'-feedback');}
 if(c.type==='balance'){await p.locator('[data-ca-coeff]').fill('2');await p.locator('[data-cao-coeff]').fill('2');await p.locator('[data-post-check]').click();}else if(await p.locator('[data-post-select]').count())await p.locator('[data-post-select]').selectOption(String(c.correct));else await p.locator('[data-post-choice][value="'+c.correct+'"]').check();
 if(i>=10&&i<=12)await heard(p,'compound-'+c.id+'-feedback',p.locator('[data-p2-voice-id="compound-'+c.id+'-feedback"]'));
 if(i<15)await p.locator('[data-post-next]').click();
 }
 await p.locator('.p2-bag-button').click();await heard(p,'shared-stars',p.locator('[data-p2-voice-id=shared-stars]'));await heard(p,'shared-medal',p.locator('[data-p2-voice-id=shared-medal]'));await p.locator('.p2-bag-head button').click();assert(await player(p).evaluate(a=>a.paused),'Closing achievement bag stops its message');
 await p.locator('#cp-back').click();await p.locator('[data-lesson=reaction]').click();const facts=new Set();for(let i=0;i<15;i++){
 await p.locator('[data-page="'+i+'"]').click();const box=p.locator('.discovery-window'),id=await box.getAttribute('data-fact-id');const b=box.locator('[data-p2-voice-id="fact-'+id+'"]');if(await b.count()){await box.evaluate(e=>e.open=true);await heard(p,'fact-'+id,b);facts.add(id);}}
 assert(facts.size>=4,'Existing fact recordings kept');await p.locator('[data-page="10"]').click();await heard(p,'shared-hint',p.locator('[data-p2-voice-id=shared-hint]'));for(const id of['acid','extract'])await p.locator('[data-material="'+id+'"]').click();await p.waitForFunction(()=>observed.cabbage);await p.locator('[data-learning-gated] [data-choice="0"]').click();await heard(p,'shared-transition',p.locator('[data-p2-voice-id=shared-transition]'));
 assert.deepEqual(errors,[]);await p.close();console.log('PASS merged compound questions 11–14, exclusive listening controls, bag, existing facts and cabbage guides',width);
 }}finally{await browser.close();host.close();}})().catch(e=>{console.error(e);process.exit(1);});
