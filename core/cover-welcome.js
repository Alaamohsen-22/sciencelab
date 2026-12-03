/* Start the welcome recording by itself when the visitor reaches the cover.
   Browsers only allow sound after a tap or key press, so: try right away; if blocked, start on the first tap/key. */
(function(){
 const app=document.querySelector('#app');if(!app)return;
 let done=false,armed=false,tries=0,own=false;
 function press(b){own=true;try{b.click();}finally{own=false;}}
 try{if(sessionStorage.getItem('lab-welcome-auto'))done=true;}catch{}
 const intro=()=>{const i=document.getElementById('sx-intro');return i&&!i.classList.contains('welcome')&&!i.classList.contains('out')?i:null;}; /* loading finished = go */
 const btn=()=>document.getElementById('welcome-button');
 const audio=()=>btn()&&btn().parentElement.querySelector('audio');
 function mark(){done=true;try{sessionStorage.setItem('lab-welcome-auto','1');}catch{}disarm();}
 function attempt(){
  const b=btn(),a=audio();if(done||!b||!a||intro())return;
  if(!a.paused){mark();return;}
  press(b);
  setTimeout(()=>{if(!a.paused)mark();else arm();},350);
 }
 function onGesture(e){
  if(done)return;const b=btn(),a=audio();if(!b||!a||intro())return;
  if(b.contains(e.target))return;            /* she pressed the button herself: let it work normally */
  if(e.target.closest&&e.target.closest('.sx-ov,.sx-gear,input,textarea,a'))return;
  if(a.paused)press(b);
  setTimeout(()=>{if(!a.paused)mark();},350);
 }
 function arm(){if(armed||done)return;armed=true;['pointerdown','keydown','touchend'].forEach(t=>document.addEventListener(t,onGesture,true));}
 function disarm(){armed=false;['pointerdown','keydown','touchend'].forEach(t=>document.removeEventListener(t,onGesture,true));}
 function watch(){if(done)return;if(btn()&&!intro())attempt();}
 new MutationObserver(()=>{if(!done)setTimeout(watch,120);}).observe(app,{childList:true,subtree:true});
 /* when the intro fades out, or is skipped by a tap (a real gesture, so sound is allowed) */
 const iv=setInterval(()=>{if(done||++tries>400){clearInterval(iv);return;}if(!intro())watch();},250);
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#sx-intro .skip'))setTimeout(watch,900);},true);
 /* pressing the button herself pauses on purpose: count that as handled */
 document.addEventListener('click',e=>{const b=btn();if(!own&&b&&b.contains(e.target))mark();},true);
 arm();
})();
