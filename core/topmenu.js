/* Compact top bar: keeps "back to lessons" and mute visible; the other tools sit in one "more" menu.
   The original buttons stay in place (hidden) so existing scripts keep working; the menu items press them. */
(()=>{
 const MOVE='#home,[data-entry-home],.teacher-guide-entry,.p1-motion,.p2-bag-button,.p2-lab-back';
 let queued=false,wrap=null,map=new Map();
 function label(o){return o.textContent.replace(/\s+/g,' ').trim();}
 function install(){
  queued=false;
  const nav=document.querySelector('.entry-navigation');
  if(!nav)return;
  if(!wrap||!wrap.isConnected){
   wrap=document.createElement('details');wrap.className='tb-more';map=new Map();
   wrap.innerHTML='<summary aria-label="المزيد من الأدوات">المزيد ▾</summary><div class="tb-panel" role="group" aria-label="أدوات إضافية"></div>';
   nav.append(wrap);
  }
  const panel=wrap.querySelector('.tb-panel');
  const origs=[...document.querySelectorAll(MOVE)].filter(n=>!n.closest('.tb-more,#content'));
  origs.forEach(o=>{o.classList.add('tb-orig');if(!map.has(o)){const b=document.createElement('button');b.type='button';b.className='secondary tb-item';b.dataset.effectSilent='';b.onclick=()=>{wrap.open=false;o.click();};map.set(o,b);panel.append(b);}});
  map.forEach((b,o)=>{if(!o.isConnected){b.remove();map.delete(o);return;}const t=label(o);if(b.textContent!==t)b.textContent=t;const pr=o.getAttribute('aria-pressed');if(pr!==null)b.setAttribute('aria-pressed',pr);b.hidden=o.hidden;});
  wrap.hidden=![...map.values()].some(b=>!b.hidden);
 }
 const queue=()=>{if(queued)return;queued=true;requestAnimationFrame(install);};
 new MutationObserver(m=>{if(m.every(r=>wrap&&wrap.contains(r.target)))return;queue();}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed','hidden']});
 document.addEventListener('click',e=>{if(wrap?.open&&!wrap.contains(e.target))wrap.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wrap?.open){wrap.open=false;wrap.querySelector('summary').focus();}});
 queue();
})();

/* On phones only, use one tools disclosure on all three lesson headers. */
(()=>{
 const phone=matchMedia('(max-width:700px)');
 const back='#reaction-lessons,#bond-lessons,#cp-back';
 const tools=['#home,[data-entry-home]','.teacher-guide-entry:not(.science-game-entry)','.science-game-entry','.p2-bag-button','.p2-lab-back','.p1-motion'];
 const attributes=['aria-pressed','aria-haspopup','aria-valuenow','disabled','hidden','href','target','rel'];
 const app=document.querySelector('#app');if(!app)return;
 let bar,more,items=[],queued=false;
 function install(){
  queued=false;
  const header=app.querySelector('.topbar');
  if(!phone.matches||!header?.querySelector(back)){
   if(bar?.isConnected){if(more.contains(document.activeElement))bar.querySelector(back)?.focus();more.remove();delete bar.dataset.phoneLessonHeader;}
   bar=more=null;items=[];return;
  }
  if(header!==bar){
   bar=header;items=[];bar.dataset.phoneLessonHeader='';
   more=document.createElement('details');more.className='phone-lesson-more';
   more.innerHTML='<summary>المزيد <span aria-hidden="true">⌄</span></summary><div class="phone-lesson-tools" role="group" aria-label="أدوات إضافية"><div class="phone-lesson-stats"><span data-phone-stars></span><span data-phone-progress role="progressbar" aria-label="الإنجاز الكلي" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span></div><div class="phone-lesson-actions"></div></div>';
   bar.append(more);
  }
  const sources=tools.map(selector=>Array.from(bar.querySelectorAll(selector)).find(n=>!n.closest('.tb-more,.phone-lesson-more')&&!n.hidden)||null);
  const action=more.querySelector('.phone-lesson-actions');
  sources.forEach((source,i)=>{
   if(items[i]?.source!==source){
    items[i]?.view?.remove();items[i]={source};if(!source)return;
    const link=source.matches('a[href]');const view=document.createElement(link?'a':'button');
    view.className='secondary phone-lesson-tool';view.dataset.effectSilent='';view.dataset.phoneTool=String(i);
    if(link){if(source.hasAttribute('data-teacher-plan'))view.dataset.teacherPlan=source.dataset.teacherPlan;if(source.hasAttribute('data-game-entry'))view.dataset.gameEntry='';}
    else{view.type='button';view.addEventListener('click',()=>source.click());}
    items[i].view=view;const after=[...action.children].find(n=>+n.dataset.phoneTool>i);action.insertBefore(view,after||null);
   }
   if(!source)return;const view=items[i].view;
   const label=source.textContent.trim().replace(/\s+/g,' ');if(view.textContent!==label)view.textContent=label;
   attributes.forEach(k=>{const v=source.getAttribute(k);if(v===null){if(view.hasAttribute(k))view.removeAttribute(k);}else if(view.getAttribute(k)!==v)view.setAttribute(k,v);});
  });
  const count=bar.querySelector('.p2-hud .p2-count');const total=bar.querySelector('.p2-hud [role=progressbar]');
  const stats=more.querySelector('.phone-lesson-stats');const hidden=!count||!total;if(stats.hidden!==hidden)stats.hidden=hidden;
  if(count&&total){const stars=stats.querySelector('[data-phone-stars]'),progress=stats.querySelector('[data-phone-progress]');const starText='رصيد النجوم: '+count.textContent.trim();const value=total.getAttribute('aria-valuenow')||'0';const progressText='الإنجاز الكلي: '+value+'٪';if(stars.textContent!==starText)stars.textContent=starText;if(progress.textContent!==progressText)progress.textContent=progressText;if(progress.getAttribute('aria-valuenow')!==value)progress.setAttribute('aria-valuenow',value);}
 }
 const queue=()=>{if(!queued){queued=true;requestAnimationFrame(install);}};
 new MutationObserver(rs=>{if(!rs.every(r=>more&&more.contains(r.target)))queue();}).observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:attributes});
 phone.addEventListener('change',queue);
 document.addEventListener('click',e=>{if(more?.open&&!more.contains(e.target)&&!e.target.closest('dialog')&&!items.some(item=>item?.source?.contains(e.target)))more.open=false;});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&more?.open&&!e.target.closest('dialog')){e.preventDefault();more.open=false;more.querySelector('summary').focus();}});
 queue();
})();
