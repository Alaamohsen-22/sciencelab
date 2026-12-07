/* The discovery song starts by itself on the name page, as soon as loading finishes (it used to start at the begin button).
   Browsers only allow sound after a tap or key press, so: try right away; if blocked, start on the first tap/key. */
(function(){
 const app=document.querySelector('#app');if(!app)return;
 const SRC='assets/audio/__ أغنية العلوم للأطفال _ هيا نتعلم ونكتشف مع نجومي __ _ رسوم متحركة 3D _اكسبلور _أطفا_MP3_16.mp3';
 let song=null,done=false,armed=false;
 const intro=()=>{const i=document.getElementById('sx-intro');return i&&!document.documentElement.classList.contains('sx-skip')&&!i.classList.contains('welcome')&&!i.classList.contains('out')?i:null;};
 const onCover=()=>!!document.querySelector('main.cover');
 function btn(){
  const c=document.querySelector('main.cover');if(!c||c.querySelector('.sx-song-btn'))return;
  const b=document.createElement('button');b.type='button';b.className='sx-song-btn';b.setAttribute('data-effect-silent','');
  const lab=()=>{b.textContent=(song&&!song.paused)?'إيقاف الأغنية':'تشغيل الأغنية';};lab();
  b.onclick=()=>{const a=get();if(a.paused){done=true;disarm();a.play().then(lab);}else{a.pause();lab();}};
  const ev=['play','pause'];setInterval(lab,700);
  const bottom=c.querySelector('.p2-cover-bottom');bottom?bottom.before(b):c.append(b);
 }
 function get(){if(!song){song=new Audio();song.preload='auto';song.src=SRC;song.dataset.discoverySong='';window.sxSong=song;}return song;}
 function stop(){if(song){try{song.pause();}catch{}}done=true;disarm();}
 function start(){
  return; /* A14: the song no longer starts by itself; only the button starts it */
  if(done||intro()||!onCover())return;
  if(window.LabAudio&&LabAudio.muted){done=true;disarm();return;}
  const a=get();
  a.play().then(()=>{done=true;disarm();}).catch(()=>arm());
 }
 function onGesture(e){
  if(done||!onCover())return;
  if(e.target.closest&&e.target.closest('.sx-ov,.sx-gear,#begin'))return;
  start();
 }
 function arm(){if(armed||done)return;armed=true;['pointerdown','keydown','touchend'].forEach(t=>document.addEventListener(t,onGesture,true));}
 function disarm(){armed=false;['pointerdown','keydown','touchend'].forEach(t=>document.removeEventListener(t,onGesture,true));}
 try{if(sessionStorage.getItem('lab-song-auto'))done=true;}catch{}
 /* once she leaves the name page the song stops; it never restarts in the lessons */
 document.addEventListener('submit',e=>{if(e.target.id==='entry-form'){try{sessionStorage.setItem('lab-song-auto','1');}catch{}stop();}},true);
 new MutationObserver(()=>{if(song&&!onCover())stop();else if(onCover())btn();}).observe(app,{childList:true,subtree:true});
 const iv=setInterval(()=>{if(done){clearInterval(iv);return;}btn();if(!intro()&&!armed)start();},250);
 setTimeout(()=>clearInterval(iv),120000);
})();
