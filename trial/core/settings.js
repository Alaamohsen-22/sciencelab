/* Settings gear + dialog. Saved on this device in localStorage. */
(function(){
 const KEY='lab-settings-v1',DEF={size:100,reduce:false,dark:false,sound:true};
 let s={...DEF},ok=true,touched=false,ov=null,lastFocus=null;
 try{const raw=JSON.parse(localStorage.getItem(KEY)||'{}');touched='sound' in raw;Object.assign(s,raw);}catch{ok=false;}
 try{localStorage.setItem('lab-settings-probe','1');localStorage.removeItem('lab-settings-probe');}catch{ok=false;}
 s.size=Math.max(90,Math.min(140,+s.size||100));
 const de=document.documentElement,ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}}
 function apply(){
  de.classList.toggle('sx-dark',!!s.dark);de.classList.toggle('sx-reduce',!!s.reduce);
  document.body&&document.body.classList.toggle('phase1-reduced',!!s.reduce);
  const a=document.querySelector('#app');if(a)a.style.zoom=s.size===100?'':String(s.size/100);
  try{if(touched&&typeof LabAudio!=='undefined')LabAudio.setEffectsMuted(!s.sound);}catch{}
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=s.dark?'#0b1f19':'#126B48';
 }
 const gearSVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01A1.7 1.7 0 0 0 20.91 10H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/></svg>';
 const orn='<svg class="sx-orn" viewBox="0 0 120 10" aria-hidden="true"><path d="M2 5H50M70 5H118" stroke="currentColor" stroke-width="1" opacity=".6"/><path d="M60 0L65 5L60 10L55 5Z" fill="currentColor"/></svg>';
 const sw=(id,l,sub)=>'<div class="sx-row"><label for="'+id+'">'+l+(sub?'<small>'+sub+'</small>':'')+'</label><button id="'+id+'" class="sx-sw" type="button" role="switch" aria-checked="false"><span></span></button></div>';
 function html(){return '<div class="sx-card" role="dialog" aria-modal="true" aria-labelledby="sxT"><h3 id="sxT">الإعدادات</h3>'+orn+
  '<div class="sx-row"><label for="sxSize">حجم الخط</label><input id="sxSize" type="range" min="90" max="140" step="5"><span class="sx-val" id="sxSizeV"></span></div>'+
  sw('sxSound','المؤثرات الصوتية','أصوات التفاعل والتشجيع')+
  sw('sxReduce','تقليل الحركة','يوقف الحركات والانتقالات')+
  '<div class="sx-theme"><span class="sx-lab" id="sxThL">مظهر الموقع</span><div class="sx-seg" role="group" aria-labelledby="sxThL"><button type="button" id="sxLight">فاتح</button><button type="button" id="sxDark">داكن</button></div></div>'+
  '<button class="sx-reset" id="sxReset" type="button">إعادة الإعدادات الافتراضية</button>'+
  '<p class="sx-note" id="sxNote"></p><button class="sx-close" id="sxClose" type="button">تمّ</button></div>';}
 const $=id=>document.getElementById(id);
 function paint(){
  $('sxSize').value=s.size;$('sxSizeV').textContent=ar(s.size)+'٪';$('sxSize').setAttribute('aria-valuetext',ar(s.size)+'٪');
  [['sxSound',s.sound],['sxReduce',s.reduce]].forEach(([i,v])=>{const b=$(i);b.classList.toggle('on',!!v);b.setAttribute('aria-checked',v?'true':'false');});
  $('sxLight').setAttribute('aria-pressed',s.dark?'false':'true');$('sxDark').setAttribute('aria-pressed',s.dark?'true':'false');
  $('sxNote').textContent=ok?'تفضيلاتك محفوظة في هذا الجهاز وتبقى بعد إغلاق الموقع.':'هذا المتصفح يمنع الحفظ المحلي، فتبقى التفضيلات ما دام الموقع مفتوحًا.';
 }
 function set(p){if('sound' in p)touched=true;Object.assign(s,p);save();apply();paint();}
 function open(){
  if(!ov){ov=document.createElement('div');ov.className='sx-ov';ov.id='sxOv';ov.innerHTML=html();document.body.appendChild(ov);
   ov.addEventListener('click',e=>{if(e.target===ov)close();});
   $('sxClose').onclick=close;
   $('sxSize').oninput=e=>set({size:+e.target.value});
   $('sxSound').onclick=()=>set({sound:!s.sound});
   $('sxReduce').onclick=()=>set({reduce:!s.reduce});
   $('sxLight').onclick=()=>set({dark:false});$('sxDark').onclick=()=>set({dark:true});
   $('sxReset').onclick=()=>set({...DEF});
   ov.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return;}
    if(e.key==='Tab'){const f=[...ov.querySelectorAll('button,input')].filter(x=>!x.disabled);const a=f[0],z=f[f.length-1];
     if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});}
  lastFocus=document.activeElement;paint();ov.classList.add('on');document.body.style.overflow='hidden';$('sxClose').focus();
  gear.setAttribute('aria-expanded','true');
 }
 function close(){if(!ov)return;ov.classList.remove('on');document.body.style.overflow='';gear.setAttribute('aria-expanded','false');(lastFocus||gear).focus&&(lastFocus||gear).focus();}
 const gear=document.createElement('button');gear.type='button';gear.className='sx-gear';gear.id='sxGear';gear.setAttribute('aria-label','الإعدادات');gear.setAttribute('aria-haspopup','dialog');gear.setAttribute('aria-expanded','false');gear.title='الإعدادات';gear.dataset.effectSilent='';gear.innerHTML=gearSVG;
 gear.onclick=open;document.body.appendChild(gear);
 if(!touched&&typeof LabAudio!=='undefined'){try{s.sound=!LabAudio.effectsMuted;}catch{}}
 apply();
 /* #app re-renders on every page change; keep the zoom after each render */
 const app=document.querySelector('#app');if(app)new MutationObserver(()=>{const z=s.size===100?'':String(s.size/100);if(app.style.zoom!==z)app.style.zoom=z;}).observe(app,{childList:true});
})();
