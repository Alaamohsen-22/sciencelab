/* One listen button at the top of each lesson section. Plays only that section.
   Sections that already have a teacher recording keep their own button; the rest read their own text with the device voice. */
(()=>{
 const LISTEN='.audio-listen,.question-listen,[data-p2-voice-id],.teacher-audio-toggle,[data-concept-voice],[data-hint-voice],[data-guide-listen],[data-section-audio]';
 const SKIP='button,input,select,textarea,svg,canvas,form,style,script,.lab-guide,.p2-narration-transcript,[hidden],.hidden,[data-section-audio],.answer-tile,.stepper,.steps';
 let token=0,active=null,queue=[],timer=0;
 const ICON='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12H11L18 6V26L11 20H5Z" fill="currentColor"/><g class="welcome-waves" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 11Q27 16 22 21"/><path d="M26 7Q34 16 26 25"/></g></svg>';
 const isHead=e=>/^H[2-4]$/.test(e.tagName);
 const clean=t=>t.replace(/\s+/g,' ').trim();
 function blockText(h){
  const hh=clean(h.textContent),parts=[hh];let el=h.nextElementSibling,has=false;
  for(;el&&!isHead(el)&&!el.querySelector('h2,h3,h4');el=el.nextElementSibling){
   if(!el.matches('[data-section-audio]')&&(el.matches(LISTEN)||el.querySelector(LISTEN.replace(',[data-section-audio]',''))&&!el.matches('p,ul,ol')))has=true;
   if(el.matches(LISTEN)&&!el.matches('[data-section-audio]'))has=true;
   if(el.matches(SKIP))continue;
   if(el.matches('div,section,article,details')&&el.querySelector('button,input,select,textarea'))continue;
   const c=el.cloneNode(true);c.querySelectorAll(SKIP).forEach(n=>n.remove());c.querySelectorAll('li').forEach(l=>l.append('. '));const t=clean(c.textContent);if(t&&t!==hh)parts.push(t);
  }
  return {text:parts.join('. '),parts:parts.length,has,end:el};
 }
 window.SectionAudioDebug={blockText};
 function split(text){const out=[];let cur='';text.split(/(?<=[.؟!:])\s+/).forEach(s=>{if((cur+' '+s).length>170&&cur){out.push(cur);cur=s;}else cur=(cur?cur+' ':'')+s;});if(cur)out.push(cur);return out;}
 function setState(b,on){document.querySelectorAll('[data-section-audio]').forEach(x=>{const y=on&&x===b;x.setAttribute('aria-pressed',String(y));x.classList.toggle('is-playing',y);});}
 function halt(){token++;queue=[];clearTimeout(timer);if(active){setState(null,false);active=null;}}
 function next(my){
  if(my!==token)return;const t=queue.shift();
  if(!t){setState(null,false);active=null;return;}
  if(!LabAudio.say(t)){setState(null,false);active=null;note('لا يتوفر صوت عربي على هذا الجهاز لقراءة هذا الجزء.');return;}
  const wait=()=>{if(my!==token)return;if(LabAudio.speaking||LabAudio.channel==='guide'&&!queue.length&&false){timer=setTimeout(wait,250);return;}
   if(LabAudio.channel||window.LabNarration?.current){setState(null,false);active=null;token++;return;}
   next(my);};
  timer=setTimeout(()=>{const poll=()=>{if(my!==token)return;if(LabAudio.speaking){timer=setTimeout(poll,250);}else wait();};poll();},700);
 }
 function note(m){let n=document.querySelector('.sa-note');if(!n){n=document.createElement('p');n.className='sa-note';n.setAttribute('role','status');document.body.append(n);}n.textContent=m;n.hidden=false;clearTimeout(n._t);n._t=setTimeout(()=>{n.hidden=true;},4000);}
 function click(b,text){
  if(active===b){halt();LabAudio.stop?.();return;}
  try{LabNarration.stop();}catch{}try{Effects.stop(false);}catch{}document.querySelectorAll('audio').forEach(a=>{if(!a.paused&&!a.dataset.discoverySong)a.pause();});LabAudio.stop();halt();
  active=b;setState(b,true);const my=++token;queue=split(text);next(my);
 }
 function scan(){
  const root=document.querySelector('#content');if(!root||document.querySelector('.cover,#lesson-catalog'))return;
  let made=0;
  root.querySelectorAll('h2,h3,h4').forEach(h=>{
   if(h.closest('button,.lab-guide,dialog,[hidden],.hidden,summary,.quiz-item,[data-question],[data-post-question],[data-check],.p2-bag,.bond-quiz-item'))return;
   if(h.nextElementSibling?.matches('[data-section-audio]')){made++;return;}
   if(h.parentElement&&h.parentElement.querySelector(':scope>[data-scoped-audio],:scope>[data-p2-voice-id],:scope>.audio-listen:not([data-section-audio]),:scope>.question-listen'))return;const card=h.closest('article,section,.card,.cp-card,.cp-lab');if(card&&card.querySelectorAll('h2,h3,h4').length<=1&&card.querySelector(LISTEN.replace(',[data-section-audio]','')))return;const b=blockText(h);if(b.has||b.parts<2||b.text.length<40)return;
   const btn=document.createElement('button');btn.type='button';btn.className='welcome-toggle audio-listen sa-btn';btn.dataset.sectionAudio='1';btn.setAttribute('aria-pressed','false');btn.title='استمع إلى هذا الجزء';btn.innerHTML=ICON+'<span>استمع إلى هذا الجزء</span>';
   btn.onclick=()=>click(btn,blockText(h).text);h.after(btn);made++;
  });
  document.querySelectorAll('[data-section-audio]').forEach(b=>{const h=b.previousElementSibling;if(!h||!isHead(h))return;const bt=blockText(h);if(bt.has||h.parentElement.querySelector(':scope>[data-scoped-audio],:scope>[data-p2-voice-id]')){if(active===b)halt();b.remove();made--;}});
  attachClips();
  root.dataset.sectionAudioCount=made;
  if(made||[...document.querySelectorAll('#content .question-listen,#content [data-p2-voice-id],#content .audio-listen')].some(x=>!x.closest('.lab-guide')))document.querySelectorAll('.lab-guide [data-guide-listen]:not([data-p2-voice-id]),.lab-guide>.audio-listen:not([data-p2-voice-id]),.slide-audio').forEach(n=>{n.hidden=true;n.style.display='none';});
 }
 function voices(){try{const has=(speechSynthesis.getVoices()||[]).some(v=>/^ar/i.test(v.lang));document.documentElement.toggleAttribute('data-no-ar-voice',!has);}catch{document.documentElement.setAttribute('data-no-ar-voice','');}}
 voices();try{speechSynthesis.addEventListener('voiceschanged',voices);}catch{}setTimeout(voices,1500);setTimeout(voices,5000);

 /* ---- recorded clips for sections and device-voice buttons ---- */
 const headOf=b=>{const sec=b.closest('fieldset,.question-surface,.quiz-item,article,section,.card,.cp-card')||b.parentElement;const h=sec.querySelector('h2,h3,h4,legend');return h?h.textContent.trim().slice(0,60):'';};
 const kindOf=b=>b.dataset.sectionAudio?'section':(b.classList.contains('question-listen')||/السؤال/.test(b.textContent))?'question':'other';
 let clipPlayer=null,clipBtn=null;
 function stopClip(){const old=clipBtn,ended=!!(clipPlayer&&clipPlayer.ended);if(clipPlayer){try{clipPlayer.pause();}catch{}}if(clipBtn){clipBtn.setAttribute('aria-pressed','false');clipBtn.classList.remove('is-playing');}clipBtn=null;if(old)document.dispatchEvent(new CustomEvent('sa-clip',{detail:{file:old.dataset.clip,state:'stop',ended,audio:clipPlayer}}));}
 function playClip(b){
  if(clipBtn===b){stopClip();return;}
  stopClip();halt();try{LabNarration.stop();}catch{}try{Effects.stop(false);}catch{}try{LabAudio.stop();}catch{}
  document.querySelectorAll('audio').forEach(a=>{if(a!==clipPlayer&&!a.paused&&!a.dataset.discoverySong)a.pause();});
  clipPlayer??=new Audio();clipPlayer.preload='auto';clipPlayer.src=b.dataset.clip;clipPlayer.volume=LabAudio.muted?0:Math.min(1,LabAudio.volume*1.35);
  clipBtn=b;b.setAttribute('aria-pressed','true');b.classList.add('is-playing');document.dispatchEvent(new CustomEvent('sa-clip',{detail:{file:b.dataset.clip,state:'play',audio:clipPlayer}}));
  clipPlayer.onended=clipPlayer.onerror=()=>{if(clipBtn===b)stopClip();};
  clipPlayer.play().catch(()=>{if(clipBtn===b)stopClip();note('تعذر تشغيل التسجيل، اضغط مرة أخرى.');});
 }
 function attachClips(){
  if(!window.SectionClips||typeof LabLearning==='undefined')return;let c;try{c=LabLearning.context();}catch{return;}if(!c||!c.lesson||c.page==null)return;
  const seen={};
  [...document.querySelectorAll('#content button')].filter(b=>/استمع|المفهوم|التوجيه/.test(b.textContent)&&!b.dataset.p2VoiceId).forEach(b=>{
   const k=c.lesson+'|'+(c.page+1)+'|'+kindOf(b)+'|'+headOf(b);const o=seen[k]=(seen[k]??-1)+1;
   if(b.dataset.clip)return;const m=SectionClips.find(x=>x.k===k&&x.o===o);if(m){b.dataset.clip=m.f;b.hidden=false;}
  });
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-clip]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();playClip(b);},true);
 document.addEventListener('click',e=>{if(clipBtn&&!e.target.closest('[data-clip]')&&e.target.closest('.audio-listen,.question-listen,[data-p2-voice-id],[data-concept-voice],[data-hint-voice],[data-guide-listen]'))stopClip();},true);
 let pend=0;const sched=()=>{if(pend)return;pend=setTimeout(()=>{pend=0;try{scan();}catch{}},250);};
 new MutationObserver(sched).observe(document.documentElement,{childList:true,subtree:true});
 addEventListener('load',sched);document.addEventListener('DOMContentLoaded',sched);
 /* any other audio starting ends our reading */
 document.addEventListener('click',e=>{const b=e.target.closest('.audio-listen,.question-listen,[data-p2-voice-id],[data-concept-voice],[data-hint-voice],[data-guide-listen]');if(b&&!b.matches('[data-section-audio]')&&active){halt();}},true);
})();
