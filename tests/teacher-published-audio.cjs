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

const crypto=require('node:crypto');
(async()=>{
 assert(process.env.TEST_URL,'TEST_URL must be the current published site');const host=await server(),browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const c=await browser.newContext({ignoreHTTPSErrors:true});const p=await c.newPage();await p.goto(host.url);const registry=await p.evaluate(()=>NarrationAssets);let count=0;
 const paths=[...new Set(Object.values(registry).map(a=>a.file).filter(Boolean))];
 for(let n=0;n<paths.length;n+=5)await Promise.all(paths.slice(n,n+5).map(async file=>{const response=await c.request.get(new URL(file,host.url).href);assert(response.ok(),file+' HTTP '+response.status());assert.equal(crypto.createHash('sha256').update(await response.body()).digest('hex'),crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),file+' deployed bytes');count++;}));
 console.log('PASS',count,'published recordings have exact expected bytes');await c.close();
 for(const width of[1280,390]){
 const p=await browser.newPage({viewport:{width,height:1000},isMobile:width<600,hasTouch:width<600,ignoreHTTPSErrors:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(host.url);await p.locator('#welcome-button').click();await p.waitForFunction(()=>[...document.querySelectorAll('audio')].some(a=>a.currentSrc.includes('welcome-alaa-clear')&&!a.paused&&a.currentTime>.12));await p.locator('#welcome-button').click();assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)));
 await p.locator('#cover-student').fill('نور فلسطين');await p.locator('#begin').click();await heard(p,'shared-lab-welcome',p.locator('[data-p2-voice-id=shared-lab-welcome]'));await p.locator('[data-lesson=reaction]').click();await heard(p,'reaction-pre-0-question',p.locator('#pretest .quiz-item').first().locator('.question-listen'));await blocked(p,'reaction-pre-0-feedback');await p.locator('[name=pre0][value="1"]').check();await heard(p,'reaction-pre-0-feedback',feedback(p,'reaction-pre-0-feedback'));await p.locator('[data-page="10"]').click();await heard(p,'reaction-guide-cabbage',p.locator('[data-scoped-audio="reaction-guide-cabbage"]'));await blocked(p,'reaction-result-cabbage');
 await p.locator('#reaction-lessons').click();await p.locator('[data-lesson=bonds]').click();await heard(p,'bonds-page-0',guide(p));await p.locator('[data-bond-page="1"]').click();await heard(p,'bond-ionic-concept',p.locator('[data-scoped-audio="bond-ionic-concept"]'));await heard(p,'bond-predict-lif-question',p.locator('.lab-prediction .question-listen'));await p.locator('#bond-lessons').click();await p.locator('[data-lesson=compounds]').click();await p.locator('[data-cp-page="6"]').click();assert.equal(await p.locator('[data-post-question]').getAttribute('data-post-question'),'post1');await p.locator('#cp-back').click();assert(await p.evaluate(()=>[...document.querySelectorAll('audio')].every(a=>a.paused)));assert.deepEqual(errors,[]);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.close();console.log('PASS published native welcome, new and preserved recordings, gates and navigation',width);
 }
 }finally{await browser.close();host.close();}
})().catch(e=>{console.error(e);process.exit(1);});
