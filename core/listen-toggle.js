/* Every "listen" button becomes "إيقاف" while its audio plays; pressing it stops the audio. */
(function(){
 const SEL='.audio-listen,.question-listen,[data-p2-voice-id].welcome-toggle,.teacher-audio-toggle,[data-guide-listen],[data-concept-voice],[data-hint-voice],[data-section-audio]';
 const STOP='إيقاف';
 let ttsBtn=null;
 function labelNode(b){const sp=b.querySelector(':scope > span:last-child');if(sp&&!sp.querySelector('svg'))return sp;for(let i=b.childNodes.length-1;i>=0;i--){const n=b.childNodes[i];if(n.nodeType===3&&n.textContent.trim())return n;}return null;}
 function playing(b){return b.getAttribute('aria-pressed')==='true'||b.classList.contains('is-playing')||b===ttsBtn&&window.LabAudio&&LabAudio.speaking;}
 function sync(){
  document.querySelectorAll(SEL).forEach(b=>{
   if(b.closest('.cover')||b.hidden)return;
   const n=labelNode(b);if(!n)return;
   const on=!!playing(b);
   if(b.dataset.lt===undefined){if(on)return;b.dataset.lt=n.textContent;}
   const want=on?STOP:b.dataset.lt;
   if(n.textContent!==want)n.textContent=want;
   b.classList.toggle('is-stop-label',on);
  });
 }
 /* Buttons that read with the device voice have no playing state of their own: track the one just pressed. */
 document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.question-listen,[data-guide-listen]');
  if(!b||b.matches('[data-p2-voice-id]'))return;
  if(b===ttsBtn&&window.LabAudio&&LabAudio.speaking){e.preventDefault();e.stopImmediatePropagation();LabAudio.stop();ttsBtn=null;sync();return;}
  ttsBtn=b;setTimeout(sync,150);
 },true);
 document.addEventListener('lab-audio-state',e=>{if(e.detail&&!e.detail.speaking)ttsBtn=null;setTimeout(sync,50);});
 setInterval(sync,300);
})();
