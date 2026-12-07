/* Inline zoom: the existing zoom buttons toggle .is-zoomed / .cp-zoomed; CSS (polish.css) grows the diagram in place.
   This only recentres the scrolled diagram after the toggle so the middle stays in view. */
(()=>{
 const SEL='[data-zoom],[data-zoom-practice],[data-hcl-zoom]';
 const ZOOMED='.bond-view.is-zoomed,.bond-practice-view.is-zoomed,.cp-bench.cp-zoomed';
 function centre(){document.querySelectorAll(ZOOMED).forEach(v=>{if(v.dataset.zvCentred)return;v.dataset.zvCentred='1';v.scrollLeft=(v.scrollWidth-v.clientWidth)/2;v.scrollTop=0;});
  document.querySelectorAll('.bond-view:not(.is-zoomed),.bond-practice-view:not(.is-zoomed),.cp-bench:not(.cp-zoomed)').forEach(v=>{delete v.dataset.zvCentred;});}
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest(SEL)){setTimeout(centre,0);setTimeout(centre,120);}},true);
})();
/* Lesson 3 (compounds): molecule views get an inline zoom button; the map figures' zoom buttons grow in place instead of opening a dialog. */
(()=>{
 const app=document.querySelector('#app');if(!app)return;
 const label=(b,on)=>{const t=b.querySelector('.zv-t');(t||b).textContent=on?'تصغير الرسم':'تكبير الرسم';b.setAttribute('aria-pressed',String(on));};
 function centre(box){box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;box.scrollTop=0;}
 function toggle(box,btn){const on=box.classList.toggle('zv-on');label(btn,on);if(on){centre(box);setTimeout(()=>centre(box),80);}else{box.scrollLeft=0;}}
 function prepare(){
  app.querySelectorAll('.cp-molecule-view').forEach(v=>{
   if(v.dataset.zvReady)return;v.dataset.zvReady='1';
   const b=document.createElement('button');b.type='button';b.className='secondary zv-btn';b.dataset.effectSilent='';b.setAttribute('aria-pressed','false');b.textContent='تكبير الرسم';
   b.addEventListener('click',()=>toggle(v,b));v.after(b);
  });
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest&&e.target.closest('.p1-figure-zoom');if(!btn)return;
  let prev=btn.previousElementSibling;if(!prev)return;
  let box;
  if(prev.classList.contains('zv-box'))box=prev;else if(prev.tagName.toLowerCase()==='svg'){box=document.createElement('div');box.className='zv-box';prev.before(box);box.append(prev);}else return;
  e.preventDefault();e.stopImmediatePropagation();
  toggle(box,btn);
 },true);
 new MutationObserver(prepare).observe(app,{childList:true,subtree:true});prepare();
})();
