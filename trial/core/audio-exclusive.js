/* One voice at a time. Any media element that starts playing pauses every other one, speech is cancelled,
   and a page change stops all voices. Loaded first so every player is covered, whoever creates it. */
(function(){
 if(window.__oneVoice)return;window.__oneVoice=true;
 const P=HTMLMediaElement.prototype,origPlay=P.play,live=new Set();
 const keep=a=>/^data:/.test(a.getAttribute('src')||a.src||'');/* silent unlock keep-alive */
 function stopOthers(me){
  live.forEach(a=>{if(a!==me&&!a.paused&&!keep(a)){try{a.pause();}catch{}}});
  document.querySelectorAll('audio,video').forEach(a=>{if(a!==me&&!a.paused&&!keep(a)){try{a.pause();}catch{}}});
 }
 P.play=function(){
  if(!keep(this)){live.add(this);stopOthers(this);try{speechSynthesis.cancel();}catch{}}
  return origPlay.apply(this,arguments);
 };
 if(window.speechSynthesis&&speechSynthesis.speak){
  const sp=speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak=function(u){stopOthers(null);return sp(u);};
 }
 function stopAll(){
  stopOthers(null);try{speechSynthesis.cancel();}catch{}
  try{if(typeof LabNarration!=='undefined')LabNarration.stop();}catch{}
  try{if(typeof LabAudio!=='undefined')LabAudio.stop();}catch{}
 }
 window.stopAllVoices=stopAll;
 function arm(){
  const app=document.getElementById('app');if(!app||!window.MutationObserver)return;
  new MutationObserver(recs=>{if(recs.some(r=>r.type==='childList'&&(r.addedNodes.length||r.removedNodes.length)))stopAll();}).observe(app,{childList:true});
 }
 addEventListener('pagehide',stopAll);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});
 if(document.getElementById('app'))arm();else document.addEventListener('DOMContentLoaded',arm);
})();
