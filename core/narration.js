/* Static recordings only. Supplied teacher clips and existing audio share one bus. */
const LabNarration=(()=>{
 let scripts=null,request=null,player=null,activeId='',currentRoot=null,caption=null,origin=null,lastAuto='',auto=true,unlocked=false;
 let trackIndex=0,tracks=[],playbackVersion=0,activeTarget=null;
 try{auto=localStorage.getItem('lab-narration-auto')!=='off';}catch{}
 const assets=()=>window.NarrationAssets||{};
 const tracksFor=id=>{const a=assets()[id];return a?.playlist?a.playlist.map(key=>assets()[key]).filter(a=>a?.file):a?.file?[a]:[];};
 const sourceFor=id=>tracksFor(id)[0]?.file||null;
 async function catalogue(){if(scripts)return scripts;request??=fetch('phase2/scripts.json').then(r=>{if(!r.ok)throw Error('Narration scripts unavailable');return r.json();}).then(c=>scripts=new Map(c.map(s=>[s.id,s]))).catch(()=>new Map());return request;}
 function context(){if(document.querySelector('.cover'))return {lesson:'cover',page:null};if(document.querySelector('#lesson-catalog'))return {lesson:'shared',page:null};return LabLearning.context();}
 function pageId(){const c=context();return c.lesson==='cover'?'cover-welcome':c.lesson==='shared'?'shared-lab-welcome':c.lesson+'-page-'+c.page;}
 function highlight(node){document.querySelectorAll('.p2-voice-focus').forEach(n=>n.classList.remove('p2-voice-focus'));origin=node?.isConnected?node:null;origin?.classList.add('p2-voice-focus');}
 function clear(){caption?.remove();caption=null;highlight(null);document.querySelectorAll('[data-p2-voice-id]').forEach(b=>{b.setAttribute('aria-pressed','false');b.classList.remove('is-playing');});}
 function stop(){playbackVersion++;if(player){player.pause();player.currentTime=0;}activeId='';activeTarget=null;tracks=[];trackIndex=0;clear();LabAudio.release('narration');}
 function updateButtons(){document.querySelectorAll('[data-p2-voice-id]').forEach(b=>{const yes=b.dataset.p2VoiceId===activeId&&player&&!player.paused;b.setAttribute('aria-pressed',String(yes));b.classList.toggle('is-playing',yes);b.title=yes?'إيقاف مؤقت؛ اضغط للمتابعة':'استمع إلى شرح المعلمة';});}
 async function play(id,node,automatic=false){
  const file=sourceFor(id);if(!file||!eligible(id,automatic)||automatic&&(!auto||LabAudio.muted||LabAudio.volume===0))return false;if(automatic)LabAudio.unlock();else{pendingEvent++;LabAudio.listen();}unlocked=true;
  if(activeId===id&&player&&!player.ended){if(!player.paused){player.pause();clear();return true;}try{await player.play();updateButtons();return true;}catch{return false;}}
  stop();Effects.stop(false);LabAudio.stop();activeId=id;activeTarget=node;tracks=tracksFor(id);trackIndex=0;const version=playbackVersion;currentRoot=document.querySelector('#content,.cover,#lesson-catalog');const native=document.querySelector('.lab-guide audio');if(native&&native!==player){player?.remove();player=native;}player??=document.createElement('audio');player.hidden=true;player.preload='none';player.dataset.labNarration='';if(!player.isConnected)document.body.append(player);player.src=file;
  async function showCaption(){const local=tracks[trackIndex];const script=local?.text?local:(await catalogue()).get(id);if(version!==playbackVersion||activeId!==id||!script||player.paused)return;caption?.remove();caption=document.createElement('div');caption.className='p2-caption';caption.dataset.phase2Ui='';caption.setAttribute('role','status');caption.textContent=script.text;document.body.append(caption);const thisCaption=caption;setTimeout(()=>{if(caption===thisCaption)caption.remove();},Math.min(12000,3000+script.text.length*25));}
  player.onended=()=>{if(version!==playbackVersion)return;if(trackIndex+1<tracks.length&&eligible(id)&&!LabAudio.muted&&LabAudio.volume>0&&currentRoot?.isConnected){trackIndex++;player.src=tracks[trackIndex].file;player.play().catch(()=>{clear();LabAudio.release('narration');});}else{clear();LabAudio.release('narration');}};player.onpause=()=>{document.querySelectorAll('.p2-voice-focus').forEach(n=>n.classList.remove('p2-voice-focus'));updateButtons();};player.onplay=()=>{highlight(node);updateButtons();showCaption();};player.ontimeupdate=()=>{const cue=tracks[trackIndex]?.cues?.find(c=>player.currentTime>=c.start&&player.currentTime<=c.end);if(caption&&cue)caption.textContent=cue.text;};player.onerror=()=>{clear();const button=document.querySelector(`[data-p2-voice-id="${id}"]`);if(button)button.title='تعذر تحميل التسجيل؛ اضغط للمحاولة مجددًا';};
  try{await player.play();return version===playbackVersion;}catch{clear();return false;}
 }
 function button(id,label,node){const b=document.createElement('button');b.type='button';b.className='welcome-toggle audio-listen';b.dataset.effectSilent='';b.dataset.phase2Ui='';b.dataset.p2VoiceId=id;b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12H11L18 6V26L11 20H5Z" fill="currentColor"/><path d="M22 10q8 6 0 12" fill="none" stroke="currentColor" stroke-width="3"/></svg>';b.append(document.createTextNode(label));b.onclick=()=>play(id,node);return b;}
 function preferences(){const box=document.createElement('div');const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=auto?'إيقاف الشرح التلقائي':'تشغيل الشرح التلقائي';b.setAttribute('aria-pressed',String(auto));b.dataset.effectSilent='';b.onclick=()=>{auto=!auto;try{localStorage.setItem('lab-narration-auto',auto?'on':'off');}catch{}b.textContent=auto?'إيقاف الشرح التلقائي':'تشغيل الشرح التلقائي';b.setAttribute('aria-pressed',String(auto));if(!auto)stop();};box.append(b);return box;}
 function eligible(id,automatic=false){
  const a=assets()[id],c=context();
  if(automatic&&a?.manualOnly)return false;
  if(a?.achievementBag)return !!document.querySelector('.p2-bag[open]');
  if(c.lesson==='cover')return id==='cover-welcome';
  if(a?.lesson&&(a.lesson!==c.lesson||a.page!==c.page))return false;
  if(a?.postQuestion){
   const host=document.querySelector('[data-post-question]');
   return host?.dataset.postQuestion===a.postQuestion&&(!a.afterGrading||host.querySelector('[data-post-check]')?.disabled);
  }
  if(a?.gate?.startsWith('graded:')){
   const host=document.getElementById(a.gate.slice(7));
   return !!host&&!host.closest('[hidden],.hidden')&&!!host.querySelector('.answer-correct');
  }
  return true;
 }
 function addListen(id,label,anchor,host=anchor?.parentElement){
  if(!anchor||!host||!sourceFor(id)||!eligible(id))return;
  if(!host.querySelector('[data-p2-voice-id="'+id+'"]'))anchor.after(button(id,label,host));
 }
 function sharedPageVoice(){
  const heading=document.querySelector('#lesson-catalog-title');
  addListen('shared-lab-welcome','استمع إلى ترحيب المعلمة',heading);
  if(context().lesson!=='reaction'||context().page!==10)return;
  const content=document.querySelector('#content'),result=content?.querySelector('#explain');
  addListen('shared-hint','استمع إلى إرشادات النشاط',content?.querySelector('.card h3'));
  if(result&&!result.closest('[hidden],.hidden')){
   addListen('shared-transition','استمع إلى إرشاد الانتقال',result.lastElementChild,result);
  }
 }
 function compoundPostVoice(){
  const host=document.querySelector('[data-post-question]');
  if(!host)return;
  const question='compound-'+host.dataset.postQuestion;
  const heading=host.querySelector('h3'),feedback=host.querySelector('[data-feedback]');
  for(const [id,anchor,label] of [
   [question+'-question',heading,'استمع إلى السؤال'],
   [question+'-feedback',feedback,'استمع إلى تفسير الإجابة']
  ]){
   addListen(id,label,anchor,host);
  }
 }
 function route(){
  const root=document.querySelector('#content,.cover,#lesson-catalog');if(root!==currentRoot){stop();player?.remove();player=null;currentRoot=root;lastAuto='';}
  if(assets()[activeId]?.manualOnly&&activeTarget&&(!activeTarget.isConnected||activeTarget.closest('[hidden],.hidden')))stop();
  sharedPageVoice();
  compoundPostVoice();
  document.querySelectorAll('[data-shared-feedback-voice]').forEach(b=>{if(!b.closest('[data-shared-feedback-host]')?.querySelector('[data-answer-state],.answer-correct,.answer-wrong')){if(activeId===b.dataset.p2VoiceId)stop();b.remove();}});
  const id=pageId(),file=sourceFor(id),guide=document.querySelector('.lab-guide'),cover=document.querySelector('.welcome-card');
  // Keep the native cover button and native playback flow; only its static MP3 changes.
  if(cover&&sourceFor('cover-welcome')){const audio=cover.querySelector('audio');if(audio&&!audio.src.endsWith(sourceFor('cover-welcome'))){audio.pause();audio.src=sourceFor('cover-welcome');audio.setAttribute('aria-label','رسالة الترحيب المسجلة');}}
  if(guide&&file){const existing=guide.querySelector('.teacher-audio-toggle,[data-guide-listen]');if(existing){existing.dataset.p2VoiceId=id;existing.setAttribute('aria-pressed',String(activeId===id&&player&&!player.paused));}else if(!guide.querySelector('[data-p2-voice-id]'))guide.append(button(id,'استمع إلى شرح المعلمة',document.querySelector('.shell>h2,.bond-heading,.cp-heading')));}
  const fact=document.querySelector('.discovery-window');if(fact){const fid='fact-'+fact.dataset.factId;if(sourceFor(fid)&&!fact.querySelector('[data-p2-voice-id]'))fact.querySelector('.p1-discovery-body')?.append(button(fid,'استمع إلى نافذة الاكتشاف',fact));}
  document.querySelectorAll('#explain,[data-explanation],.cp-observation').forEach(n=>{if(n.hidden||n.closest('[hidden],.hidden'))return;const c=context(),model=n.closest('[data-lab]')?.dataset.lab||document.querySelector('[data-model]')?.dataset.model;const resultId=c.lesson==='reaction'?'reaction-result-'+({6:'balloon',7:'heat',8:'iodine',9:'precipitate',10:'cabbage',11:'flash'}[c.page]):c.lesson==='bonds'?'bond-result-'+model:'lab-result-'+model;if(sourceFor(resultId)&&!n.querySelector('[data-p2-result-listen]')){const b=button(resultId,'استمع إلى الملاحظة والاستنتاج',n);b.dataset.p2ResultListen='';n.append(b);}});if(file&&guide&&!guide.querySelector('.p2-narration-transcript')){const detail=document.createElement('details');detail.dataset.phase2Ui='';detail.className='p2-narration-transcript';const summary=document.createElement('summary');summary.textContent='نص الشرح الصوتي';const p=document.createElement('p');detail.append(summary,p);guide.append(detail);if(assets()[id]?.text)p.textContent=assets()[id].text;else catalogue().then(list=>{p.textContent=list.get(id)?.text||'';});}
  const feedbackId='bond-check-intro-feedback',host=document.querySelector('#bond-intro-check'),feedback=host?.querySelector('[data-answer-feedback]');if(host&&feedback&&sourceFor(feedbackId)){const b=feedback.querySelector('[data-recorded-feedback]');if(eligible(feedbackId)){if(!b){const listen=button(feedbackId,'استمع إلى تفسير الإجابة',feedback);listen.dataset.recordedFeedback='';feedback.append(listen);}}else{b?.remove();if(activeId===feedbackId)stop();}}
  if(auto&&eligible(id,true)&&unlocked&&!LabAudio.muted&&LabAudio.volume>0&&file&&id!==lastAuto&&context().lesson!=='cover'){lastAuto=id;const version=playbackVersion,event=pendingEvent;setTimeout(()=>Effects.whenIdle().then(()=>{if(root?.isConnected&&version===playbackVersion&&event===pendingEvent&&auto&&!LabAudio.speaking&&!LabAudio.channel&&!document.querySelector('[data-state=running],[data-running=true]'))play(id,guide,true);}),900);}
 }
 // Only intercept when the corresponding real file is present. No silent or fake buttons.
 document.addEventListener('click',e=>{const target=e.target.closest('[data-guide-listen],.teacher-audio-toggle');if(!target||target.closest('.cover'))return;const id=pageId();if(!sourceFor(id))return;e.preventDefault();e.stopImmediatePropagation();play(id,document.querySelector('.shell>h2,.bond-heading,.cp-heading'));},{capture:true});
 document.addEventListener('pointerdown',()=>{unlocked=true;},{once:true,capture:true});document.addEventListener('keydown',()=>{unlocked=true;},{once:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 document.addEventListener('lab-learning-event',e=>{const d=e.detail;if(d.kind==='answer'&&d.origin?.isConnected){highlight(d.origin);setTimeout(()=>highlight(null),1000);}});

 function questionId(host){const c=context();if(!host)return null;
  if(c.lesson==='reaction'){const pre=host.closest('#pretest'),post=host.closest('#quiz');if(pre||post){const list=[...(pre||post).querySelectorAll('.quiz-item')];return 'reaction-'+(pre?'pre':'post')+'-'+list.indexOf(host.closest('.quiz-item'))+'-question';}}
  if(c.lesson==='bonds'){if(host.closest('#bond-intro-check'))return 'bond-check-intro-question';const check=host.closest('[data-check]');if(check)return 'bond-check-'+check.dataset.check+'-question';if(host.closest('.bond-book-question'))return 'bond-extra-'+(c.page===2?'ionic':'covalent')+'-question';const quiz=host.closest('.bond-quiz-item');if(quiz){const i=+(quiz.querySelector('p')?.textContent.match(/\d+/)?.[0]||1)-1;return 'bond-quiz-'+i+'-question';}}
  if(c.lesson==='compounds'){const q=host.closest('[data-question]');if(q)return 'compound-'+q.dataset.question+'-question';const post=host.closest('.cp-post');if(post){const i=+(post.querySelector('.badge')?.textContent.match(/سؤال (\d+)/)?.[1]||1);return 'compound-post'+i+'-question';}}
  return null;
 }
 document.addEventListener('click',e=>{const b=e.target.closest('.question-listen,[data-concept-voice],[data-hint-voice]');if(!b)return;const id=b.matches('.question-listen')?questionId(b):b.matches('[data-concept-voice]')?'compound-'+b.closest('[data-molecule]')?.dataset.molecule+'-ion':'lab-'+b.closest('[data-lab]')?.dataset.lab;if(id&&sourceFor(id)){b.dataset.p2VoiceId=id;e.preventDefault();e.stopImmediatePropagation();play(id,b.closest('article,section'));}},{capture:true});
 document.addEventListener('lab-learning-event',e=>{
  const d=e.detail;
  if(d.kind!=='answer'||!d.origin?.isConnected||d.origin.closest('.cp-post,#bond-intro-check'))return;
  queueMicrotask(()=>{
   const feedback=d.origin.querySelector('[data-feedback]:not(:empty)');
   if(!feedback)return;
   const previous=document.querySelector('[data-shared-feedback-voice]');
   if(previous){if(activeId===previous.dataset.p2VoiceId)stop();previous.remove();}
   const id=d.ok?'shared-correct':'shared-retry';
   if(!sourceFor(id))return;
   const listen=button(id,d.ok?'استمع إلى التعزيز':'استمع إلى إرشاد إعادة المحاولة',d.origin);
   listen.dataset.sharedFeedbackVoice='';
   d.origin.dataset.sharedFeedbackHost='';
   feedback.after(listen);
  });
 });
 let pendingEvent=0;
 function eventVoice(id,node){if(!auto||!unlocked||LabAudio.muted||LabAudio.volume===0||!sourceFor(id)||!eligible(id)||!node?.isConnected)return;const token=++pendingEvent;queueMicrotask(()=>Effects.whenIdle().then(()=>{setTimeout(()=>{if(token===pendingEvent&&node.isConnected&&!document.hidden&&!LabAudio.speaking&&!LabAudio.channel)play(id,node,true);},150);}));}
 document.addEventListener('lab-learning-event',e=>{const d=e.detail;if(d.kind==='answer'&&d.lesson==='bonds'&&d.key==='intro-check')eventVoice('bond-check-intro-feedback',d.origin);if(d.kind==='certificate'&&(d.lesson==='bonds'||!window.RazanRewardPool))eventVoice('shared-certificate',document.querySelector('.certificate'));if(d.kind==='experiment')eventVoice(d.lesson==='reaction'?'reaction-result-'+d.key:d.lesson==='compounds'?'lab-result-'+d.key:'bond-result-'+d.key,d.origin);});
 document.addEventListener('click',e=>{if(e.target.closest('[data-page],[data-bond-page],[data-cp-page],[data-lesson],#home,#bond-lessons,#cp-back,#reaction-lessons'))pendingEvent++;},{capture:true});
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;route();});}).observe(document.querySelector('#app'),{childList:true,subtree:true});route();
 return {sourceFor,play,stop,button,preferences,get current(){return activeId;}};
})();
