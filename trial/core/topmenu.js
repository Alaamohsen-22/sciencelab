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
