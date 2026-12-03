/* Phones: let Web Audio sounds play even when the iPhone silent switch is on, and wake audio on the first touch. */
(()=>{
 try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch{}
 const n=2400,h=new DataView(new ArrayBuffer(44+n*2));
 const w=(o,s)=>[...s].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');h.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,24000,true);h.setUint32(28,48000,true);h.setUint16(32,2,true);h.setUint16(34,16,true);w(36,'data');h.setUint32(40,n*2,true);
 let bin='';new Uint8Array(h.buffer).forEach(b=>bin+=String.fromCharCode(b));
 let done=false;
 function unlock(){
  if(done)return;done=true;
  try{const a=new Audio('data:audio/wav;base64,'+btoa(bin));a.loop=true;a.volume=0.01;a.setAttribute('playsinline','');a.play().catch(()=>{done=false;});}catch{done=false;}
  ['pointerdown','touchend','keydown'].forEach(t=>removeEventListener(t,unlock,true));
 }
 ['pointerdown','touchend','keydown'].forEach(t=>addEventListener(t,unlock,{capture:true,passive:true}));
})();
