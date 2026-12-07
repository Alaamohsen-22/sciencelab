/* When the student answers a question, any explanation audio stops at once, then the right/wrong feedback plays alone. */
(function(){
 if(typeof Effects==='undefined'||window.__answerStop)return;window.__answerStop=true;
 const demo=()=>typeof LabRuntime!=='undefined'&&LabRuntime.isDemonstrating;
 const halt=()=>{try{if(window.stopAllVoices)window.stopAllVoices();}catch{}};
 const r=Effects.result,b=Effects.batch;
 Effects.result=function(ok,key,scope,target,educational,...rest){
  if(scope&&educational!==false&&!demo())halt();
  return r.apply(this,arguments);
 };
 Effects.batch=function(entries){
  if(entries&&entries.length&&!demo())halt();
  return b.apply(this,arguments);
 };
})();
