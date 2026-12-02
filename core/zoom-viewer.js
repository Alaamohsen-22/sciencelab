(()=>{
 const SEL='[data-zoom],[data-zoom-practice],[data-hcl-zoom]';
 const VIEWS='.bond-view,.bond-practice-view,.cp-bench';
 function findView(btn){
  let n=btn;
  for(let i=0;i<6&&n;i++){n=n.parentElement;if(!n)break;const v=n.querySelector(VIEWS);if(v)return v;}
  return null;
 }
 function open(view){
  const old=document.querySelector('.zv-dialog');if(old)old.remove();
  const dlg=document.createElement('dialog');dlg.className='zv-dialog';dlg.setAttribute('aria-label','تكبير الرسم');
  const bar=document.createElement('div');bar.className='zv-bar';
  const mk=(t,l)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',l);b.dataset.effectSilent='';return b;};
  const minus=mk('−','تصغير'),plus=mk('+','تكبير'),close=mk('إغلاق','إغلاق');close.className='zv-close';
  const label=document.createElement('span');label.className='zv-level';
  bar.append(plus,minus,label,close);
  const stage=document.createElement('div');stage.className='zv-stage';
  const clone=view.cloneNode(true);clone.className='zv-clone';clone.removeAttribute('style');
  clone.querySelectorAll('[id]').forEach(n=>{const id=n.id;clone.querySelectorAll('*').forEach(t=>{for(const a of [...t.attributes])if(a.value.includes('url(#'+id+')'))t.setAttribute(a.name,a.value.split('url(#'+id+')').join('url(#zv-'+id+')'));});n.id='zv-'+id;});
  clone.querySelectorAll('button,[tabindex]').forEach(n=>n.setAttribute('tabindex','-1'));
  stage.append(clone);dlg.append(bar,stage);document.body.append(dlg);
  let level=1;const apply=()=>{clone.style.width=(level*100)+'%';label.textContent=Math.round(level*100)+'%';minus.disabled=level<=1;plus.disabled=level>=3;};
  plus.onclick=()=>{level=Math.min(3,level+.5);apply();};minus.onclick=()=>{level=Math.max(1,level-.5);apply();};
  close.onclick=()=>dlg.close();dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  apply();dlg.showModal();
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest&&e.target.closest(SEL);if(!btn)return;
  const view=findView(btn);if(!view)return;
  e.preventDefault();e.stopImmediatePropagation();open(view);
 },true);
})();
