/* Page turn with a soft paper sound. Detects when #app swaps one page for another, keeps the old page on top and turns it. */
(function(){
 const app=document.getElementById('app');if(!app||!window.MutationObserver)return;
 const de=document.documentElement;
 let lastY=scrollY,leaf=null,kill=0;
 addEventListener('scroll',()=>{if(!leaf)lastY=scrollY;},{passive:true});
 /* ---- sound: the generated pageturn.wav, routed through the site's volume/mute so the mute controls work ---- */
 let ctx=null,buf=null,loading=false;
 function prep(){
  if(ctx||loading)return;loading=true;
  try{ctx=new(window.AudioContext||window.webkitAudioContext)();}catch{ctx=null;loading=false;return;}
  fetch('assets/sounds/pageturn.wav?v=20261203-soft').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(d=>{buf=d;}).catch(()=>{});
 }
 ['pointerdown','keydown','touchend'].forEach(t=>addEventListener(t,()=>{prep();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});},{capture:true,passive:true}));
 setTimeout(prep,400); /* decode the page-turn sound early so even the first turn has it; the context starts on the first tap */
 function allowed(){
  try{if(typeof LabAudio!=='undefined'&&(LabAudio.muted||LabAudio.effectsMuted||LabAudio.volume===0))return false;}catch{}
  try{if(JSON.parse(localStorage.getItem('lab-settings-v1')||'{}').sound===false)return false;}catch{}
  return true;
 }
 function sound(){
  if(!ctx||!buf||ctx.state!=='running'||!allowed())return;
  try{
   const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;s.connect(g);g.connect(ctx.destination);
   let vol=.55;try{vol=LabAudio.volume;}catch{}
   g.gain.value=.8*vol/.55*.55;s.start();s.onended=()=>{try{g.disconnect();}catch{}};
  }catch{}
 }
 /* ---- page identity ---- */
 const depthOf=m=>!m?1:m.classList.contains('cover')?0:m.classList.contains('catalog-page')?1:2;
 function pageOf(nodes){
  for(const n of nodes){
   if(n.nodeType!==1)continue;
   const m=n.matches&&n.matches('main')?n:n.querySelector&&n.querySelector('main');
   if(m){const h=m.querySelector('h1,h2');return {m,sig:m.className+'|'+(h?h.textContent.trim().slice(0,40):'')};}
  }
  return {m:null,sig:''};
 }
 function turn(oldNodes,back){
  clearTimeout(kill);leaf&&leaf.remove();
  const L=document.createElement('div');L.className='sx-leaf'+(back?' back':'');L.setAttribute('aria-hidden','true');L.setAttribute('inert','');
  const shade=document.createElement('div');shade.className='sx-leaf-shade';
  const page=document.createElement('div');page.className='sx-leaf-page';
  const bs=getComputedStyle(document.body);page.style.backgroundColor=bs.backgroundColor;page.style.backgroundImage=bs.backgroundImage;
  const inn=document.createElement('div');inn.className='sx-leaf-in';inn.style.transform='translateY('+(-lastY)+'px)';
  oldNodes.forEach(n=>{try{n.querySelectorAll&&n.querySelectorAll('audio,video').forEach(a=>{try{a.pause();}catch{}});}catch{}inn.append(n);});
  page.append(inn);L.append(shade,page);document.body.append(L);leaf=L;
  sound();
  const end=()=>{if(leaf===L){L.remove();leaf=null;}};
  page.addEventListener('animationend',e=>{if(e.target===page)end();});
  kill=setTimeout(end,1500);
 }
 new MutationObserver(recs=>{
  if(de.classList.contains('sx-reduce')||de.classList.contains('sx-introing'))return;
  const removed=[];let touched=false;
  for(const r of recs){if(r.target!==app)continue;touched=true;r.removedNodes.forEach(n=>{if(n.nodeType===1)removed.push(n);});}
  if(!touched||!removed.length)return;
  const old=pageOf(removed),now=pageOf([...app.children]);
  if(!old.m||!now.m||old.sig===now.sig)return;
  const d0=depthOf(old.m),d1=depthOf(now.m);
  turn(removed,d1<d0);
 }).observe(app,{childList:true});
})();
