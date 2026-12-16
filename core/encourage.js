/* Encouragement toast: additive layer over Effects. Does not touch the teacher guide. */
(()=>{
 if(typeof Effects==='undefined')return;
 const praise=[['أحسنت','ahsant'],['رائع','raie'],['إبداع','ibdaa'],['واصل تقدمك','continue'],['ممتاز','mumtaz'],['عمل جميل','amal-jamil'],['إجابة صحيحة','sahiha'],['مذهل','mudhhil']];const RETRY=[['حاول مرة أخرى','retry'],['فكر قليلاً وحاول من جديد','fakkar'],['لا بأس، حاول مجددًا','la-baas']];const DIR='assets/audio/feedback/';let last=-1,lastRetry=-1,timer=null,voice=null;const seen=new WeakMap();
 function host(){let h=document.getElementById('encourage-toast');if(!h){h=document.createElement('div');h.id='encourage-toast';h.setAttribute('role','status');h.setAttribute('aria-live','polite');document.body.append(h);}return h;}
 let lastShow=0;
 function show(ok){
  const now=Date.now();if(now-lastShow<700)return;lastShow=now;
  const h=host();let text,clip;
  if(ok){let i;do{i=Math.floor(Math.random()*praise.length);}while(i===last&&praise.length>1);last=i;text=praise[i][0];clip=praise[i][1];}else{let i;do{i=Math.floor(Math.random()*RETRY.length);}while(i===lastRetry&&RETRY.length>1);lastRetry=i;text=RETRY[i][0];clip=RETRY[i][1];}
  h.className='';void h.offsetWidth;h.textContent='';
  const t=document.createElement('span');t.className='enc-text';t.textContent=(ok?'⭐ ':'💪 ')+text;h.append(t);
  if(ok&&LabCelebration.allowsMotion())for(let k=0;k<8;k++){const s=document.createElement('i');s.className='enc-spark';s.style.setProperty('--a',(k*45)+'deg');h.append(s);}
  h.className=ok?'enc-show enc-ok':'enc-show enc-try';
  speak(clip);
  clearTimeout(timer);timer=setTimeout(()=>{h.className='';},1900);
 }
 function speak(name){
  try{
   if(voice){voice.onended=null;voice.pause();voice=null;}
   if(typeof LabAudio!=='undefined'&&LabAudio.muted)return;
   const a=new Audio(DIR+name+'.mp3?v=20261201-encourage2');voice=a;a.preload='auto';
   setTimeout(()=>{if(voice!==a)return;const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{});},250);
  }catch{}
 }
 function fresh(ok,key,scope){if(!ok)return true;if(!scope||typeof scope!=='object')return true;let s=seen.get(scope);if(!s){s=new Set();seen.set(scope,s);}if(s.has(key))return false;s.add(key);return true;}
 const demo=()=>typeof LabRuntime!=='undefined'&&LabRuntime.isDemonstrating;
 const origResult=Effects.result,origStep=Effects.step,origBatch=Effects.batch,origReset=Effects.reset;
 Effects.result=function(ok,key,scope,...rest){const f=fresh(ok,key,scope);const r=origResult.call(this,ok,key,scope,...rest);if(scope&&!demo()&&f)show(ok);return r;};
 Effects.step=function(ok,key,scope,...rest){const r=origStep.call(this,ok,key,scope,...rest);if(!ok&&scope&&!demo())show(false);return r;};
 Effects.batch=function(entries,...rest){const r=origBatch.call(this,entries,...rest);if(!demo()&&entries&&entries.length){const anyNew=entries.some(e=>e.ok&&fresh(true,e.key,e.scope));if(anyNew)show(true);else if(entries.some(e=>!e.ok))show(false);}return r;};
 Effects.reset=function(scope){if(scope&&typeof scope==='object')seen.delete(scope);return origReset.call(this,scope);};
})();
