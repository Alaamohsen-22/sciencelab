/* Accessibility settings panel (step 2). Saved per student in localStorage. */
(function(){
  const KEY='lab-a11y:',DEF={size:0,space:false,contrast:false,calm:false,font:false,cb:false,big:false,quiet:false,focus:false};
  const body=document.body;let addedReduced=false;let s={...DEF},panel,btn,lastFocus=null,reading=false;
  const nameNow=()=>{try{return (sessionStorage.getItem('lab-student')||document.querySelector('#cover-student')?.value||localStorage.getItem('lab-last-student')||'').trim().slice(0,70);}catch{return '';}};
  const keyFor=n=>KEY+(n||'_default');
  function read(n){try{const d=JSON.parse(localStorage.getItem(keyFor(n)));return d?{...DEF,...d}:null;}catch{return null;}}
  function save(){try{localStorage.setItem(keyFor(nameNow()),JSON.stringify(s));localStorage.setItem(KEY+'_last',JSON.stringify(s));}catch{}}
  function apply(){
    const c=body.classList;
    c.toggle('a11y-space',s.space);c.toggle('a11y-hc',s.contrast);c.toggle('a11y-calm',s.calm||s.focus);c.toggle('a11y-font',s.font);c.toggle('a11y-cb',s.cb);c.toggle('a11y-big',s.big);c.toggle('a11y-focus',s.focus);
    c.remove('a11y-size-1','a11y-size-2');if(s.size)c.add('a11y-size-'+s.size);
    if(s.calm||s.focus){if(!c.contains('phase1-reduced')){c.add('phase1-reduced');addedReduced=true;}}else if(addedReduced){c.remove('phase1-reduced');addedReduced=false;}
    try{if(typeof LabAudio!=='undefined')LabAudio.setEffectsMuted(!!s.quiet);}catch{}
    sync();
  }
  function set(patch){Object.assign(s,patch);save();apply();}
  const PRESETS=[
    ['👁️','بصري',{size:2,contrast:true,space:true,big:true}],
    ['👂','سمعي',{quiet:true}],
    ['✋','حركي',{big:true,calm:true}],
    ['📖','عسر قراءة',{font:true,space:true,size:1}],
    ['🎨','ألوان',{cb:true,contrast:true}],
    ['🎯','تركيز',{focus:true,calm:true,quiet:true}]
  ];
  const TOGGLES=[
    ['space','↔️','مسافات أوسع بين الأسطر والكلمات'],
    ['contrast','◐','تباين عالٍ (أسود على أبيض)'],
    ['font','Aa','خط مريح للقراءة'],
    ['cb','🎨','ألوان آمنة لعمى الألوان مع علامات ✓ و ✗'],
    ['big','🔘','أزرار أكبر للمس'],
    ['calm','🌿','حركة هادئة'],
    ['focus','🎯','وضع التركيز (إخفاء المشتتات)'],
    ['quiet','🔇','إيقاف المؤثرات الصوتية']
  ];
  function el(t,cls,txt){const e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function build(){
    btn=el('button','a11y-open');btn.type='button';btn.dataset.effectSilent='';btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
    btn.append(el('span','a11y-ico','♿'),el('span','a11y-lbl','إعدادات الوصول'));btn.onclick=()=>open();
    panel=el('div','a11y-panel');panel.id='a11y-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','a11y-title');panel.hidden=true;
    const head=el('div','a11y-head');const h=el('h2',null,'إعدادات الوصول');h.id='a11y-title';
    const x=el('button','a11y-x','إغلاق ✕');x.type='button';x.dataset.effectSilent='';x.onclick=close;head.append(h,x);
    const note=el('p','a11y-note','اختاري ما يريحك. تنحفظ الإعدادات باسمك.');
    const pre=el('div','a11y-presets');pre.setAttribute('role','group');pre.setAttribute('aria-label','اختيارات جاهزة');
    PRESETS.forEach(([i,l,p])=>{const b=el('button','a11y-preset');b.type='button';b.dataset.effectSilent='';b.append(el('span','a11y-ico',i),el('span',null,l));b.onclick=()=>set({...DEF,...p});pre.append(b);});
    const sz=el('div','a11y-size');sz.setAttribute('role','group');sz.setAttribute('aria-label','حجم الخط');
    [['أ','عادي',0],['أ','كبير',1],['أ','كبير جداً',2]].forEach(([g,l,v])=>{const b=el('button','a11y-sz a11y-sz'+v);b.type='button';b.dataset.effectSilent='';b.dataset.size=v;b.append(el('span','a11y-glyph',g),el('span',null,l));b.onclick=()=>set({size:v});sz.append(b);});
    const list=el('div','a11y-list');
    TOGGLES.forEach(([k,i,l])=>{const b=el('button','a11y-toggle');b.type='button';b.dataset.effectSilent='';b.dataset.k=k;b.append(el('span','a11y-ico',i),el('span','a11y-t',l),el('span','a11y-state'));b.onclick=()=>set({[k]:!s[k]});list.append(b);});
    const rd=el('button','a11y-read');rd.type='button';rd.dataset.effectSilent='';rd.id='a11y-read';rd.onclick=toggleRead;
    const rs=el('button','a11y-reset','↺ إعادة الضبط');rs.type='button';rs.dataset.effectSilent='';rs.onclick=()=>{stopRead();set({...DEF});};
    panel.append(head,note,pre,el('h3',null,'حجم الخط'),sz,el('h3',null,'خيارات'),list,rd,rs);
    const live=el('div','a11y-live');live.setAttribute('role','status');live.setAttribute('aria-live','polite');live.id='a11y-live';
    body.append(panel,live);
    document.addEventListener('keydown',e=>{if(panel.hidden)return;if(e.key==='Escape'){e.preventDefault();close();}if(e.key==='Tab'){const f=[...panel.querySelectorAll('button:not([disabled])')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
  }
  function sync(){
    if(!panel)return;
    panel.querySelectorAll('.a11y-toggle').forEach(b=>{const on=!!s[b.dataset.k];b.setAttribute('aria-pressed',String(on));b.querySelector('.a11y-state').textContent=on?'مفعّل ✓':'مغلق';});
    panel.querySelectorAll('.a11y-sz').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.size===s.size)));
    const rd=panel.querySelector('#a11y-read');if(rd){rd.textContent=reading?'⏹ إيقاف القراءة':'🔊 اقرأ لي هذه الصفحة';rd.setAttribute('aria-pressed',String(reading));}
  }
  function open(){lastFocus=document.activeElement;panel.hidden=false;btn.setAttribute('aria-expanded','true');body.classList.add('a11y-panel-open');panel.querySelector('.a11y-x').focus();}
  function close(){panel.hidden=true;btn.setAttribute('aria-expanded','false');body.classList.remove('a11y-panel-open');stopRead();(btn.isConnected?btn:lastFocus)?.focus();}
  function pageText(){const root=document.querySelector('#content')||document.querySelector('main')||document.querySelector('#app');const c=root.cloneNode(true);c.querySelectorAll('script,style,svg,[aria-hidden="true"],.a11y-open,.a11y-panel,button:not(.step-btn)').forEach(n=>n.remove());return c.textContent.replace(/\s+/g,' ').trim().slice(0,4000);}
  function stopRead(){if(reading){try{speechSynthesis.cancel();}catch{}reading=false;sync();}}
  function toggleRead(){
    if(reading){stopRead();return;}
    if(!('speechSynthesis' in window)){say('القراءة بصوت عالٍ غير متوفرة في هذا المتصفح.');return;}
    try{if(typeof LabAudio!=='undefined')LabAudio.stop();}catch{}
    const t=pageText();if(!t){say('ما في نص لقراءته.');return;}
    const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';u.rate=.9;const v=speechSynthesis.getVoices().find(x=>/^ar/i.test(x.lang));if(v)u.voice=v;
    u.onend=u.onerror=()=>{reading=false;sync();};reading=true;speechSynthesis.cancel();speechSynthesis.speak(u);sync();
    if(!v)say('إذا ما سمعتِ صوت، فعّلي صوت عربي من إعدادات الجهاز.');
  }
  function say(m){const l=document.getElementById('a11y-live');if(l){l.textContent='';setTimeout(()=>l.textContent=m,30);}}
  function mount(){
    if(!btn)return;
    const bar=document.querySelector('.topbar');
    if(bar){if(btn.parentElement!==bar){btn.classList.remove('a11y-float');bar.append(btn);}}
    else if(btn.parentElement!==body||!btn.classList.contains('a11y-float')){btn.classList.add('a11y-float');body.append(btn);}
  }
  function init(){
    build();s=read(nameNow())||read('')||(()=>{try{return {...DEF,...JSON.parse(localStorage.getItem(KEY+'_last'))};}catch{return {...DEF};}})();apply();mount();
    new MutationObserver(()=>mount()).observe(document.getElementById('app')||body,{childList:true,subtree:true});
    document.addEventListener('submit',e=>{if(e.target.id==='entry-form'){const n=(e.target.querySelector('input')?.value||'').trim().slice(0,70);const saved=read(n);if(saved){s=saved;apply();}else{try{localStorage.setItem(keyFor(n),JSON.stringify(s));}catch{}}}},true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  window.LabAccess={get settings(){return {...s};},set};
})();
