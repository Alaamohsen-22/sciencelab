/* Welcome intro controller: real loading progress + auto welcome + hand-off to the cover. */
(function(){
 const de=document.documentElement,el=document.getElementById('sx-intro');if(!el||de.classList.contains('sx-skip'))return;
 try{sessionStorage.setItem('lab-intro-seen','1');}catch{}
 de.classList.add('sx-introing');
 let calm=false;try{calm=matchMedia('(prefers-reduced-motion:reduce)').matches||!!JSON.parse(localStorage.getItem('lab-settings-v1')||'{}').reduce;}catch{}
 const bar=el.querySelector('.bar i'),msg=el.querySelector('.msg'),prog=el.querySelector('.bar'),t0=performance.now();
 const MIN=calm?500:3600;let loaded=document.readyState==='complete',pct=0,done=false;
 const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 if(!loaded)addEventListener('load',()=>{loaded=true;});
 /* warm the images the cover shows */
 try{const i=new Image();i.src='assets/welcome-teacher.png';}catch{}
 const enter=el.querySelector('.enter'),skip=el.querySelector('.skip');
 function go(){
  if(el.classList.contains('out'))return;
  done=true;el.classList.add('out');de.classList.remove('sx-introing');
  setTimeout(()=>{el.remove();},900);
 }
 /* step 1 ends on a button: the visitor taps to turn the page (this tap also lets the welcome sound play) */
 function finish(){
  if(done)return;done=true;bar.style.width='100%';prog.setAttribute('aria-valuenow','100');
  el.classList.add('welcome','ready');msg.textContent='أهلًا بعلماء المستقبل!';
  enter.hidden=false;skip.hidden=true;try{enter.focus({preventScroll:true});}catch{}
 }
 enter.addEventListener('click',go);
 function tick(){
  if(done)return;
  const t=performance.now()-t0,timePct=Math.min(1,t/MIN)*100;
  const cap=loaded?100:88;pct=Math.max(pct,Math.min(timePct,cap));
  bar.style.width=pct+'%';prog.setAttribute('aria-valuenow',Math.round(pct));
  msg.textContent='جارٍ تجهيز المختبر… '+ar(Math.round(pct))+'٪';
  if(pct>=100&&loaded)return finish();
  requestAnimationFrame(tick);
 }
 skip.addEventListener('click',go);
 requestAnimationFrame(tick);
 setTimeout(()=>{loaded=true;},9000); /* never trap a slow connection */
})();
