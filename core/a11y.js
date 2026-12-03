/* Accessibility step 1: structure and semantics only. No change to look beyond contrast and target size. */
(()=>{
 const app=document.querySelector('#app');if(!app)return;
 let queued=false;
 function fixSteps(){
  document.querySelectorAll('li[data-recorded-step]').forEach(li=>{
   if(li.getAttribute('role')==='button')li.removeAttribute('role');
   li.removeAttribute('tabindex');
   let b=li.querySelector(':scope>.step-btn');
   if(!b){b=document.createElement('button');b.type='button';b.className='step-btn';b.dataset.effectSilent='';while(li.firstChild)b.append(li.firstChild);li.append(b);
    new MutationObserver(()=>sync(li,b)).observe(li,{attributes:true,attributeFilter:['aria-pressed','aria-disabled','title']});}
   sync(li,b);
  });
 }
 function sync(li,b){['aria-pressed','aria-disabled','title'].forEach(a=>{const v=li.getAttribute(a);if(v===null)return;b.setAttribute(a,v);li.removeAttribute(a);});if(b.getAttribute('aria-disabled')==='true')b.setAttribute('tabindex','-1');else b.removeAttribute('tabindex');}
 function fixStructure(){
  const brand=document.querySelector('.topbar .brand');
  if(brand&&!document.querySelector('h1')&&!brand.hasAttribute('role')){brand.setAttribute('role','heading');brand.setAttribute('aria-level','1');}
  document.querySelectorAll('[data-catalog-card] > h3').forEach(h=>{if(!h.hasAttribute('aria-level'))h.setAttribute('aria-level','2');});
  document.querySelectorAll('.cp-post>.cp-actions').forEach(n=>{if(!n.hasAttribute('aria-label'))n.setAttribute('aria-label','إجراءات الاختبار');});
  document.querySelectorAll('.bond-diagram-toolbar,.cp-small').forEach(()=>{});
  const main=document.querySelector('main');if(main&&!main.id)main.id='main-content';
  if(!document.querySelector('.skip-link')){const a=document.createElement('a');a.className='skip-link';a.href='#main-content';a.textContent='تخطَّ إلى المحتوى';a.addEventListener('click',e=>{const m=document.querySelector('#main-content')||document.querySelector('main')||app;e.preventDefault();m.setAttribute('tabindex','-1');m.focus();m.scrollIntoView();});document.body.prepend(a);}
 }
 /* Zoomed diagram boxes: reachable and pannable by keyboard (arrow keys scroll a focused scroll box). */
 const ZOOMED='.bond-view.is-zoomed,.bond-practice-view.is-zoomed,.cp-bench.cp-zoomed,.zv-on';
 function fixZoomed(){
  document.querySelectorAll(ZOOMED).forEach(v=>{v.setAttribute('tabindex','0');v.setAttribute('role','region');v.setAttribute('aria-label','الرسم المكبّر. استخدم الأسهم للتحرك داخله');});
  document.querySelectorAll('.bond-view:not(.is-zoomed),.bond-practice-view:not(.is-zoomed),.cp-bench:not(.cp-zoomed),.cp-molecule-view:not(.zv-on),.zv-box:not(.zv-on)').forEach(v=>{if(v.getAttribute('aria-label')==='الرسم المكبّر. استخدم الأسهم للتحرك داخله'){v.removeAttribute('tabindex');v.removeAttribute('role');v.removeAttribute('aria-label');}});
 }
 function run(){queued=false;fixSteps();fixStructure();fixZoomed();}
 const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(run);};
 new MutationObserver(schedule).observe(app,{childList:true,subtree:true});
 document.addEventListener('click',()=>{setTimeout(fixZoomed,60);setTimeout(fixZoomed,200);},true);
 run();
})();
