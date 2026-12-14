/* Static recordings only. Supplied teacher clips and existing audio share one bus. */
const LabNarration=(()=>{
 let scripts=null,request=null,player=null,activeId='',currentRoot=null,caption=null,origin=null,lastAuto='',auto=false,unlocked=false;const EVENT_AUTO=false;
 let trackIndex=0,tracks=[],playbackVersion=0,guideScope='',activeTarget=null;
 // Teacher recordings start by explicit choice; existing laboratory effects are unchanged.
 const assets=()=>window.NarrationAssets||{};
 const tracksFor=id=>{
  if(id==='bonds-page-0'&&document.querySelector('.adaptive-placement'))id='bond-placement-intro';
  const a=assets()[id];
  if(a?.questionTrack?.file&&a.orderedChoices){
   const question=document.querySelector('#app '+a.selector);
   const order=[...(question?.querySelectorAll('input[type=radio]')||[])].map(input=>Number(input.value));
   if(order.length!==a.orderedChoices.length||new Set(order).size!==order.length||!order.every(i=>a.orderedChoices[i]?.file))return [];
   return [a.questionTrack,...order.map(i=>a.orderedChoices[i])];
  }
  return a?.playlist?a.playlist.map(key=>assets()[key]).filter(a=>a?.file):a?.file?[a]:[];
 };

 const sourceFor=id=>tracksFor(id)[0]?.file||null;
 async function catalogue(){if(scripts)return scripts;request??=fetch('phase2/scripts.json').then(r=>{if(!r.ok)throw Error('Narration scripts unavailable');return r.json();}).then(c=>scripts=new Map(c.map(s=>[s.id,s]))).catch(()=>new Map());return request;}
 function context(){if(document.querySelector('#app .cover'))return {lesson:'cover',page:null};if(document.querySelector('#app #lesson-catalog'))return {lesson:'shared',page:null};return LabLearning.context();}
 function pageId(){const c=context();return c.lesson==='cover'?'cover-welcome':c.lesson==='shared'?'shared-lab-welcome':c.lesson+'-page-'+c.page;}
 function quizIndex(){return +(document.querySelector('.bond-quiz-item>p')?.textContent.match(/السؤال\s+(\d+)/)?.[1]||0)-1;}
 function quizOutcome(){const result=document.querySelector('#bond-quiz-result');if(!result)return '';return result.querySelector('p')?.textContent.includes('حققت درجة النجاح')?'bond-post-pass':'bond-post-retry';}
 function guideId(){const c=context();if(c.lesson!=='bonds')return pageId();const status=Bonds.status(),model=document.querySelector('[data-model]')?.dataset.model,sim=document.querySelector('.bond-simulation');if(c.page===9&&document.querySelector('.bond-certificate'))return 'bond-certificate-success';if(c.page===8&&quizOutcome())return quizOutcome();if(model&&sim?.dataset.state==='paused'){const step='bond-stage-'+model+'-'+sim.dataset.stage;if(sourceFor(step)&&eligible(step))return step;}const practice='bond-practice-'+model;if(sourceFor(practice)&&(guideScope==='practice'||status?.watched.includes(model)))return practice;return pageId();}
 function highlight(node){document.querySelectorAll('.p2-voice-focus').forEach(n=>n.classList.remove('p2-voice-focus'));origin=node?.isConnected?node:null;origin?.classList.add('p2-voice-focus');}
 function clear(){caption?.remove();caption=null;highlight(null);document.querySelectorAll('[data-p2-voice-id]').forEach(b=>{b.setAttribute('aria-pressed','false');b.classList.remove('is-playing');});}
 function stop(){playbackVersion++;if(player){player.pause();player.currentTime=0;}activeId='';activeTarget=null;tracks=[];trackIndex=0;clear();LabAudio.release('narration');}
 function updateButtons(){document.querySelectorAll('[data-p2-voice-id]').forEach(b=>{const yes=b.dataset.p2VoiceId===activeId&&player&&!player.paused;b.setAttribute('aria-pressed',String(yes));b.classList.toggle('is-playing',yes);b.title=yes?'إيقاف مؤقت؛ اضغط للمتابعة':'استمع إلى شرح المعلمة';});}
 async function play(id,node,automatic=false){
  const file=sourceFor(id);if(!file||!eligible(id,automatic)||automatic&&(!auto||LabAudio.muted||LabAudio.volume===0))return false;if(automatic)LabAudio.unlock();else{pendingEvent++;LabAudio.listen();}unlocked=true;
  if(activeId===id&&player&&!player.ended){if(!player.paused){player.pause();clear();return true;}try{await player.play();updateButtons();return true;}catch{return false;}}
  stop();Effects.stop(false);LabAudio.stop();activeId=id;activeTarget=node;tracks=tracksFor(id);trackIndex=0;const version=playbackVersion;currentRoot=document.querySelector('#content,.cover,#lesson-catalog');player??=document.createElement('audio');player.hidden=true;player.preload='none';player.dataset.labNarration='';if(!player.isConnected)document.body.append(player);player.src=file;
  async function showCaption(){return;const local=tracks[trackIndex];const script=local?.text?local:(await catalogue()).get(id);if(version!==playbackVersion||activeId!==id||!script||player.paused)return;caption?.remove();caption=document.createElement('div');caption.className='p2-caption';caption.dataset.phase2Ui='';caption.setAttribute('role','status');caption.textContent=script.text;document.body.append(caption);const focus=local?.selector&&document.querySelector(local.selector);highlight(focus||node);const thisCaption=caption;setTimeout(()=>{if(caption===thisCaption)caption.remove();},Math.min(12000,3000+script.text.length*25));}
  player.onended=()=>{if(version!==playbackVersion)return;if(trackIndex+1<tracks.length&&eligible(id)&&!LabAudio.muted&&LabAudio.volume>0&&currentRoot?.isConnected&&(!assets()[id]?.orderedChoices||activeTarget?.isConnected)){trackIndex++;player.src=tracks[trackIndex].file;player.play().catch(()=>{clear();LabAudio.release('narration');});}else{clear();LabAudio.release('narration');}};player.onpause=()=>{document.querySelectorAll('.p2-voice-focus').forEach(n=>n.classList.remove('p2-voice-focus'));updateButtons();};player.onplay=()=>{highlight(node);updateButtons();showCaption();};player.ontimeupdate=()=>{const cue=tracks[trackIndex]?.cues?.find(c=>player.currentTime>=c.start&&player.currentTime<=c.end);if(caption&&cue)caption.textContent=cue.text;};player.onerror=()=>{clear();const button=document.querySelector(`[data-p2-voice-id="${id}"]`);if(button)button.title='تعذر تحميل التسجيل؛ اضغط للمحاولة مجددًا';};
  try{await player.play();return version===playbackVersion;}catch{clear();return false;}
 }
 function button(id,label,node){const b=document.createElement('button');b.type='button';b.className='welcome-toggle audio-listen';b.dataset.effectSilent='';b.dataset.phase2Ui='';b.dataset.p2VoiceId=id;b.setAttribute('aria-pressed','false');b.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12H11L18 6V26L11 20H5Z" fill="currentColor"/><path d="M22 10q8 6 0 12" fill="none" stroke="currentColor" stroke-width="3"/></svg>';b.append(document.createTextNode(label));b.onclick=()=>play(id,node);return b;}
 function preferences(){const box=document.createElement('p');box.textContent='الشرح الصوتي اختياري؛ اضغط أيقونة السماعة بجانب الجزء الذي تريد سماعه.';return box;}
 function eligible(id,automatic=false){const a=assets()[id],c=context();if(automatic&&a?.manualOnly)return false;if(a?.achievementBag)return !!document.querySelector('.p2-bag[open]');if(a?.postQuestion){const host=document.querySelector('[data-post-question]');return host?.dataset.postQuestion===a.postQuestion&&(!a.afterGrading||host.querySelector('[data-post-check]')?.disabled);}if(c.lesson==='cover')return id==='cover-welcome';if(id.startsWith('lab-result-')&&c.lesson==='compounds'&&document.querySelector('[data-lab="'+id.slice(11)+'"] [data-lab-conclusion]')?.hidden)return false;if(a?.lesson&&(a.lesson!==c.lesson||a.page!==c.page))return false;if(a?.quiz_index!==undefined&&quizIndex()!==a.quiz_index)return false;const visible=host=>!!host&&!host.closest('[hidden],.hidden');if(a?.gate?.startsWith('graded:')){const host=document.getElementById(a.gate.slice(7));return visible(host)&&!!host.querySelector('.answer-correct');}if(a?.gate==='graded'||a?.gate==='visible'){const host=a.selector&&document.querySelector(a.selector);return visible(host)&&(a.gate==='visible'||!!host.querySelector('.answer-correct'));}if(a?.gate?.startsWith('watched:'))return !!Bonds.status()?.watched.includes(a.gate.slice(8));if(a?.gate?.startsWith('stage:')){const[,model,index]=a.gate.split(':');if(model==='hcl'){const hs=document.querySelector('.bond-hcl-simulation');return !!hs&&['paused','complete'].includes(hs.dataset.hclState)&&+hs.dataset.hclStage>=+index;}const sim=document.querySelector('.bond-simulation');return document.querySelector('[data-model]')?.dataset.model===model&&['paused','complete'].includes(sim?.dataset.state)&&+sim.dataset.stage>=+index;}if(a?.gate==='hcl-complete')return document.querySelector('.bond-hcl-simulation')?.dataset.hclState==='complete';if(a?.gate==='quiz-pass')return quizOutcome()==='bond-post-pass';if(a?.gate==='quiz-retry')return quizOutcome()==='bond-post-retry';if(a?.gate==='certificate')return visible(document.querySelector('.bond-certificate'));return true;}
 function recordedFeedback(){const bindings=Object.entries(assets()).filter(([,a])=>a.kind==='feedback');bindings.push(['bond-check-intro-feedback',{selector:'#bond-intro-check'}]);for(const[id,a]of bindings){if(!sourceFor(id))continue;const host=document.querySelector(a.selector),line=(host?.querySelector('[data-answer-feedback],[id^=pre-feedback],.graded-explanation,#rust-feedback,#atoms-feedback,[data-feedback]')||host);if(!line)continue;const existing=[...line.querySelectorAll('[data-recorded-feedback]')].find(b=>b.dataset.p2VoiceId===id);if(eligible(id)){if(!existing){const listen=button(id,'استمع إلى تفسير الإجابة',line);listen.dataset.recordedFeedback=id;line.append(listen);}}else existing?.remove();}}
 function scopedAudio(){for(const[id,a]of Object.entries(assets())){if(!['page','practice','infographic','procedure','question'].includes(a.kind)||!a.selector||!eligible(id))continue;const host=document.querySelector(a.selector);if(!host||a.kind==='question'&&host.querySelector('.question-listen')||host.closest('[hidden],.hidden')||host.querySelector('[data-scoped-audio="'+id+'"]'))continue;const b=button(id,['practice','procedure'].includes(a.kind)?'استمع إلى التعليمات':a.kind==='question'?'استمع إلى السؤال':a.kind==='infographic'?'استمع إلى الشرح':'استمع إلى الشرح',host);b.dataset.scopedAudio=id;const anchor=a.anchor&&host.querySelector(a.anchor),heading=host.querySelector(':scope>h3,:scope>header');if(anchor)anchor.after(b);else if(heading)heading.after(b);else host.prepend(b);}const b=document.querySelector('.lab-guide [data-guide-listen]');if(b){const items=tracksFor(guideId());b.hidden=!!items.length&&items.every(a=>a.selector&&['page','practice','infographic'].includes(a.kind));}}
 function recordedSteps(){document.querySelectorAll('.bond-stage-list [data-stage]').forEach(li=>{const model=li.closest('.bond-hcl-example')?'hcl':document.querySelector('[data-model]')?.dataset.model,id='bond-stage-'+model+'-'+li.dataset.stage;if(!sourceFor(id))return;li.dataset.recordedStep=id;li.dataset.p2VoiceId=id;li.setAttribute('aria-disabled',String(!eligible(id)));li.setAttribute('aria-pressed',String(activeId===id&&player&&!player.paused));li.title='استمع إلى شرح هذه الخطوة بعد مشاهدتها';});}
 function addListen(id,label,anchor,host=anchor?.parentElement){
  if(!anchor||!host||!sourceFor(id)||!eligible(id))return;
  if(!host.querySelector('[data-p2-voice-id="'+id+'"]'))anchor.after(button(id,label,host));
 }
 function hclResultVoice(){
  const sim=document.querySelector('.bond-hcl-simulation'),phase=sim?.querySelector('[data-hcl-phase]');
  if(!sim||!phase)return;
  const existing=sim.querySelector('[data-hcl-result-listen]');
  if(sim.dataset.hclState==='complete'&&sourceFor('bond-result-hcl')&&eligible('bond-result-hcl')){if(!existing){const b=button('bond-result-hcl','استمع إلى الملاحظة والاستنتاج',sim);b.dataset.hclResultListen='';phase.after(b);}}else if(existing){if(activeId==='bond-result-hcl')stop();existing.remove();}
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
   const existing=id.endsWith('-question')&&host.querySelector('.question-listen');
   if(existing&&sourceFor(id)&&eligible(id)){existing.dataset.p2VoiceId=id;host.querySelectorAll('[data-phase2-ui][data-p2-voice-id="'+id+'"]').forEach(b=>{if(b!==existing)b.remove();});}
   else addListen(id,label,anchor,host);
  }
 }
 function route(){
  const root=document.querySelector('#content,.cover,#lesson-catalog');if(root!==currentRoot){stop();player?.remove();player=null;currentRoot=root;lastAuto='';guideScope='';}if(activeId&&(!eligible(activeId)||assets()[activeId]?.manualOnly&&activeTarget&&(!activeTarget.isConnected||activeTarget.closest('[hidden],.hidden'))))stop();sharedPageVoice();compoundPostVoice();hclResultVoice();document.querySelectorAll('[data-shared-feedback-voice]').forEach(b=>{if(!b.closest('[data-shared-feedback-host]')?.querySelector('[data-answer-state],.answer-correct,.answer-wrong')){if(activeId===b.dataset.p2VoiceId)stop();b.remove();}});
  const id=guideId(),file=eligible(id)?sourceFor(id):null,guide=document.querySelector('.lab-guide'),cover=document.querySelector('.welcome-card');
  // Keep the native cover button and native playback flow; only its static MP3 changes.
  if(cover&&sourceFor('cover-welcome')){const audio=cover.querySelector('audio');if(audio&&!audio.src.endsWith(sourceFor('cover-welcome'))){audio.pause();audio.src=sourceFor('cover-welcome');audio.setAttribute('aria-label','رسالة الترحيب المسجلة');}}
  if(guide){const existing=guide.querySelector('.teacher-audio-toggle,[data-guide-listen]');if(existing&&file){existing.dataset.p2VoiceId=id;existing.setAttribute('aria-pressed',String(activeId===id&&player&&!player.paused));}else if(existing){delete existing.dataset.p2VoiceId;}else if(file&&!guide.querySelector('[data-p2-voice-id]'))guide.append(button(id,'استمع إلى شرح المعلمة',document.querySelector('.shell>h2,.bond-heading,.cp-heading')));}
  const fact=document.querySelector('.discovery-window');if(fact){const fid='fact-'+fact.dataset.factId;if(sourceFor(fid)&&!fact.querySelector('[data-p2-voice-id]'))fact.querySelector('.p1-discovery-body')?.append(button(fid,'استمع إلى نافذة المعرفة',fact));}
  document.querySelectorAll('#explain,[data-explanation],.cp-observation').forEach(n=>{if(n.hidden||n.closest('[hidden],.hidden'))return;const c=context(),model=n.closest('[data-lab]')?.dataset.lab||document.querySelector('[data-model]')?.dataset.model;const resultId=c.lesson==='reaction'?'reaction-result-'+({6:'balloon',7:'heat',8:'iodine',9:'precipitate',10:'cabbage',11:'flash'}[c.page]):c.lesson==='bonds'?'bond-result-'+model:'lab-result-'+model;if(sourceFor(resultId)&&eligible(resultId)&&!n.querySelector('[data-p2-result-listen]')){const b=button(resultId,'استمع إلى الملاحظة والاستنتاج',n);b.dataset.p2ResultListen='';n.append(b);}});if(file&&guide&&!guide.querySelector('.p2-narration-transcript')){const detail=document.createElement('details');detail.dataset.phase2Ui='';detail.className='p2-narration-transcript';const summary=document.createElement('summary');summary.textContent='نص الشرح الصوتي';const p=document.createElement('p');detail.append(summary,p);guide.append(detail);if(assets()[id]?.text)p.textContent=assets()[id].text;else catalogue().then(list=>{p.textContent=list.get(id)?.text||'';});}
  if(auto&&unlocked&&!LabAudio.muted&&LabAudio.volume>0&&file&&id!==lastAuto&&context().lesson!=='cover'){lastAuto=id;const version=playbackVersion,event=pendingEvent;setTimeout(()=>Effects.whenIdle().then(()=>{if(root?.isConnected&&version===playbackVersion&&event===pendingEvent&&auto&&!LabAudio.speaking&&!LabAudio.channel&&!document.querySelector('[data-state=running],[data-running=true]'))play(id,guide,true);}),900);}
  recordedFeedback();recordedSteps();scopedAudio();{const pa=assets()[id],dupHost=pa&&pa.kind==='page'&&pa.selector&&pa.selector!=='#content'?document.querySelector(pa.selector):null,dup=!!(dupHost&&dupHost.querySelector('[data-scoped-audio="'+id+'"]'));guide?.querySelectorAll('.teacher-audio-toggle,[data-guide-listen],:scope>.audio-listen').forEach(b=>{if(b.closest('[data-scoped-audio]'))return;b.hidden=dup;b.style.display=dup?'none':'';});}const detail=guide?.querySelector('.p2-narration-transcript');if(detail&&file&&detail.dataset.narrationId!==id){detail.dataset.narrationId=id;const p=detail.querySelector('p');if(assets()[id]?.text)p.textContent=assets()[id].text;else catalogue().then(list=>{if(detail.isConnected&&detail.dataset.narrationId===id)p.textContent=list.get(id)?.text||'';});}
 }
 // Only intercept when the corresponding real file is present. No silent or fake buttons.
 document.addEventListener('click',e=>{const target=e.target.closest('[data-guide-listen],.teacher-audio-toggle');if(!target||target.closest('.cover'))return;const id=guideId();if(!sourceFor(id)||!eligible(id))return;e.preventDefault();e.stopImmediatePropagation();play(id,document.querySelector('.shell>h2,.bond-heading,.cp-heading'));},{capture:true});
 document.addEventListener('pointerdown',e=>{if(e.target.closest('.bond-practice'))guideScope='practice';else if(e.target.closest('.bond-simulation'))guideScope='simulation';},{capture:true});
 document.addEventListener('click',e=>{const step=e.target.closest('[data-recorded-step]');if(step&&eligible(step.dataset.recordedStep)){e.preventDefault();play(step.dataset.recordedStep,step);}const a=assets()[activeId],quizMove=e.target.closest('[data-quiz-next],[data-quiz-back]'),retry=e.target.closest('[data-quiz-retry],[data-answer-retry]');if(quizMove&&a?.quiz_index!==undefined||retry&&(a?.gate?.startsWith('graded')||a?.kind==='test-result')){pendingEvent++;stop();}if(e.target.closest('[data-watch],[data-replay],[data-resume],[data-reset-practice],[data-hcl-watch],[data-hcl-replay],[data-hcl-resume],[data-hcl-reset]'))stop();},{capture:true});
 document.addEventListener('keydown',e=>{const step=e.target.closest('[data-recorded-step]');if(step&&['Enter',' '].includes(e.key)&&eligible(step.dataset.recordedStep)){e.preventDefault();play(step.dataset.recordedStep,step);}});
 document.addEventListener('pointerdown',()=>{unlocked=true;},{once:true,capture:true});document.addEventListener('keydown',()=>{unlocked=true;},{once:true,capture:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 document.addEventListener('lab-learning-event',e=>{const d=e.detail;if(d.kind==='answer'&&d.origin?.isConnected){highlight(d.origin);setTimeout(()=>highlight(null),1000);}});

 function questionId(host){const c=context();if(!host)return null;
  if(c.lesson==='reaction'){const pre=host.closest('#pretest'),post=host.closest('#quiz');if(pre||post){const list=[...(pre||post).querySelectorAll('.quiz-item')],qi=host.closest('.quiz-item');return 'reaction-'+(pre?'pre':'post')+'-'+(post&&qi?.dataset.q!==undefined?qi.dataset.q:list.indexOf(qi))+'-question';}}
  if(c.lesson==='bonds'){if(host.closest('.lab-prediction'))return 'bond-predict-'+document.querySelector('[data-model]')?.dataset.model+'-question';if(host.closest('#bond-intro-check'))return 'bond-check-intro-question';const check=host.closest('[data-check]');if(check)return 'bond-check-'+check.dataset.check+'-question';if(host.closest('.bond-book-question'))return 'bond-extra-'+(c.page===2?'ionic':'covalent')+'-question';const compare=host.closest('.bond-comparison-item');if(compare){const i=[...document.querySelectorAll('.bond-comparison-item')].indexOf(compare);return 'bond-compare-'+BondData.models[i]?.id+'-question';}const quiz=host.closest('.bond-quiz-item');if(quiz){const i=+(quiz.querySelector('p')?.textContent.match(/\d+/)?.[0]||1)-1;return 'bond-quiz-'+i+'-question';}}
  if(c.lesson==='compounds'){const q=host.closest('[data-question]');if(q)return 'compound-'+q.dataset.question+'-question';const post=host.closest('.cp-post');if(post){const i=+(post.querySelector('.badge')?.textContent.match(/سؤال (\d+)/)?.[1]||1);return 'compound-post'+i+'-question';}}
  return null;
 }
 document.addEventListener('click',e=>{const b=e.target.closest('.question-listen,[data-concept-voice],[data-hint-voice]');if(!b)return;const id=b.matches('.question-listen')?(Object.entries(assets()).find(([id,a])=>a.kind==='question'&&a.selector&&eligible(id)&&b.closest(a.selector))?.[0]||questionId(b)):b.matches('[data-concept-voice]')?'compound-'+b.closest('[data-molecule]')?.dataset.molecule+'-ion':'lab-'+b.closest('[data-lab]')?.dataset.lab;if(id&&sourceFor(id)){b.dataset.p2VoiceId=id;e.preventDefault();e.stopImmediatePropagation();play(id,b.closest('article,section'));}},{capture:true});
 document.addEventListener('lab-learning-event',e=>{
  const d=e.detail;
  if(d.kind!=='answer'||!d.origin?.isConnected||d.origin.closest('.cp-post,#bond-intro-check'))return;
  queueMicrotask(()=>{
   const feedback=d.origin.querySelector('[data-feedback]:not(:empty)');
   const previous=document.querySelector('[data-shared-feedback-voice]');
   if(previous){if(activeId===previous.dataset.p2VoiceId)stop();previous.remove();}
   if(d.ok||!feedback)return;
   const id='shared-retry';
   if(!sourceFor(id))return;
   const listen=button(id,'استمع إلى إرشاد إعادة المحاولة',d.origin);
   listen.dataset.sharedFeedbackVoice='';
   d.origin.dataset.sharedFeedbackHost='';
   feedback.after(listen);
  });
 });
 let pendingEvent=0;
 function eventVoice(id,node){if(!EVENT_AUTO||!unlocked||LabAudio.muted||LabAudio.volume===0||!sourceFor(id)||!eligible(id)||!node?.isConnected)return;const token=++pendingEvent;queueMicrotask(()=>Effects.whenIdle().then(()=>{setTimeout(()=>{if(token===pendingEvent&&node.isConnected&&!document.hidden&&!LabAudio.speaking&&!LabAudio.channel)play(id,node,true);},150);}));}
 document.addEventListener('lab-learning-event',e=>{const d=e.detail;if(d.kind==='answer'&&d.lesson==='bonds'){const id=d.key==='intro-check'?'bond-check-intro-feedback':d.key==='covalent-extra'?'bond-extra-covalent-feedback':d.key.startsWith('compare-')?'bond-'+d.key+'-feedback':d.key.startsWith('quiz-')?'bond-'+d.key+'-feedback':d.key.endsWith('-check')?'bond-check-'+d.key.slice(0,-6)+'-feedback':null;if(id)eventVoice(id,d.origin);}if(d.kind==='certificate')eventVoice(d.lesson==='bonds'?'bond-certificate-success':'shared-certificate',document.querySelector('.certificate'));if(d.kind==='experiment')eventVoice(d.lesson==='reaction'?'reaction-result-'+d.key:d.lesson==='compounds'?'lab-result-'+d.key:'bond-result-'+d.key,d.origin);});
 document.addEventListener('click',e=>{if(e.target.closest('[data-page],[data-bond-page],[data-cp-page],[data-lesson],#home,#bond-lessons,#cp-back,#reaction-lessons'))pendingEvent++;},{capture:true});
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;route();});}).observe(document.querySelector('#app'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-state','data-stage']});route();
 return {sourceFor,play,stop,button,preferences,get current(){return activeId;}};
})();
