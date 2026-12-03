/* Interactive picture for the bond definition card (bonds, step 1, "كيف ترتبط الذرات..."):
   it starts only from that section's listen button and follows the recording; atoms can also be dragged. */
(function(){
 const FILE='bonds-01-04.mp3',NS='http://www.w3.org/2000/svg';
 const SEP=[[62,170],[246,62],[240,186]],REST=[[112,126],[207,126],[151,54]],R=[40,32,22],FILL=['#bceaf0','#d7c6ed','#ead9a5'];
 const calm=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('sx-reduce');}catch{return false;}};
 const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function build(card){
  const old=card.querySelector(':scope > svg');if(!old||card.querySelector('.bd-sim'))return;
  const wrap=document.createElement('div');wrap.className='bd-sim';
  wrap.innerHTML=`<svg viewBox="0 0 300 230" role="img" aria-label="محاكاة: ذرات منفصلة تقترب فتربطها الرابطة الكيميائية. يمكنك سحب الذرات."><defs>${FILL.map((c,i)=>`<radialGradient id="bdg${i}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".78"/></radialGradient>`).join('')}</defs><rect x="4" y="4" width="292" height="222" rx="22" fill="#faf7ff" stroke="#e1d8f1"/><g class="bd-bonds"><line stroke="#b0a0cc" stroke-width="13" stroke-linecap="round"/><line stroke="#b0a0cc" stroke-width="13" stroke-linecap="round"/></g><circle class="bd-ring" r="10" fill="none" stroke="#7b57b5" stroke-width="3" opacity="0"/>${R.map((r,i)=>`<g class="bd-atom" data-i="${i}" style="touch-action:none;cursor:grab"><circle r="${r}" fill="url(#bdg${i})" stroke="#9a86c4" stroke-width="1.5"/><circle class="bd-nuc" r="${Math.max(4,r/7)}" fill="#7b57b5" opacity=".55"/></g>`).join('')}</svg><p class="bd-cap" aria-live="polite"></p><div class="bd-chips" hidden><span>الرابطة الأيونية: انتقال إلكترونات</span><span>الرابطة التساهمية: مشاركة إلكترونات</span></div>`;
  old.replaceWith(wrap);
  const atoms=[...wrap.querySelectorAll('.bd-atom')],lines=[...wrap.querySelectorAll('.bd-bonds line')],ring=wrap.querySelector('.bd-ring'),cap=wrap.querySelector('.bd-cap'),chips=wrap.querySelector('.bd-chips'),svg=wrap.querySelector('svg');
  const off=[[0,0],[0,0],[0,0]];let prog=0,mode='idle',audio=null,drag=-1,raf=0,t0=performance.now(),pulse=0;
  const IDLE='اضغط «استمع إلى هذا الجزء» وشاهد كيف تتحد الذرات. ويمكنك سحب الذرات بإصبعك.';
  cap.textContent=IDLE;
  function pos(i){const k=ease(prog),f=calm()||drag>=0?0:Math.sin((performance.now()-t0)/700+i*2)*(1-k)*4;return [SEP[i][0]+(REST[i][0]-SEP[i][0])*k+off[i][0],SEP[i][1]+(REST[i][1]-SEP[i][1])*k+off[i][1]+f];}
  function draw(){
   const P=[0,1,2].map(pos);atoms.forEach((a,i)=>a.setAttribute('transform',`translate(${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)})`));
   const vis=clamp((prog-.78)/.2,0,1);lines.forEach((l,j)=>{const a=P[0],b=P[j+1];l.setAttribute('x1',a[0]);l.setAttribute('y1',a[1]);l.setAttribute('x2',b[0]);l.setAttribute('y2',b[1]);l.style.opacity=vis;const stretch=Math.hypot(a[0]-b[0],a[1]-b[1])-Math.hypot(REST[0][0]-REST[j+1][0],REST[0][1]-REST[j+1][1]);l.setAttribute('stroke-width',Math.max(6,13-Math.max(0,stretch)/9));l.setAttribute('stroke',stretch>18?'#c9a0b8':'#b0a0cc');});
   if(pulse>0){ring.setAttribute('cx',(P[0][0]+P[1][0])/2);ring.setAttribute('cy',(P[0][1]+P[1][1])/2);ring.setAttribute('r',10+(1-pulse)*70);ring.setAttribute('opacity',pulse*.7);}else ring.setAttribute('opacity',0);
  }
  function words(){
   if(drag>=0&&prog>.9){cap.textContent='الرابطة قوة تشدّ الذرات إلى بعضها: اترك الذرة لتعود';return;}
   if(mode==='idle'&&prog===0){cap.textContent=IDLE;return;}
   cap.textContent=prog<.12?'ذرات منفصلة، لا شيء يربط بينها':prog<.78?'الذرات تقترب من بعضها':'الرابطة الكيميائية قوة تربط الذرات معًا';
  }
  function step(){
   raf=0;
   if(mode==='sync'&&audio&&audio.duration>0){const f=audio.currentTime/audio.duration;const goal=clamp((f-.12)/.5,0,1);prog+=(goal-prog)*.25;if(Math.abs(goal-prog)<.002)prog=goal;if(f>.72)chips.hidden=false;}
   else if(mode==='done'){prog+=(1-prog)*.2;if(prog>.999)prog=1;chips.hidden=false;}
   else if(mode==='reset'){prog=Math.max(0,prog-.03);if(prog===0){mode='idle';chips.hidden=true;}}
   const prev=pulse;if(prog>=.97&&prev===0&&!pulse&&!card.dataset.bdp){pulse=1;card.dataset.bdp='1';}
   if(pulse>0)pulse=Math.max(0,pulse-.03);
   if(prog<.9)delete card.dataset.bdp;
   if(drag<0){let moving=false;off.forEach(o=>{if(Math.abs(o[0])+Math.abs(o[1])>.3){const k=prog>.9?.78:.93;o[0]*=k;o[1]*=k;moving=true;}else{o[0]=0;o[1]=0;}});}
   draw();words();
   if(mode!=='idle'||drag>=0||pulse>0||off.some(o=>o[0]||o[1])||(!calm()&&prog<1&&isVisible()))raf=requestAnimationFrame(step);
  }
  const isVisible=()=>wrap.isConnected&&wrap.getBoundingClientRect().bottom>0&&wrap.getBoundingClientRect().top<innerHeight;
  const kick=()=>{if(!raf)raf=requestAnimationFrame(step);};
  document.addEventListener('sa-clip',e=>{
   if(!wrap.isConnected)return;const d=e.detail||{};if(!(d.file||'').endsWith(FILE)){if(mode==='sync'){mode=prog>0?'reset':'idle';}kick();return;}
   if(d.state==='play'){audio=d.audio;mode='sync';prog=0;chips.hidden=true;delete card.dataset.bdp;}
   else{mode=d.ended?'done':'reset';}
   kick();
  });
  function pt(e){const r=svg.getBoundingClientRect();return [(e.clientX-r.left)*300/r.width,(e.clientY-r.top)*230/r.height];}
  atoms.forEach((g,i)=>{
   g.addEventListener('pointerdown',e=>{drag=i;g.setPointerCapture(e.pointerId);g.style.cursor='grabbing';g._p=pt(e);g._o=[off[i][0],off[i][1]];e.preventDefault();kick();});
   g.addEventListener('pointermove',e=>{if(drag!==i)return;const p=pt(e),lim=prog>.9?70:90;let dx=g._o[0]+p[0]-g._p[0],dy=g._o[1]+p[1]-g._p[1];const m=Math.hypot(dx,dy);if(m>lim){dx*=lim/m;dy*=lim/m;}off[i]=[dx,dy];if(prog>.9)[0,1,2].forEach(j=>{if(j!==i)off[j]=[dx*.4,dy*.4];});});
   const up=e=>{if(drag!==i)return;drag=-1;g.style.cursor='grab';try{g.releasePointerCapture(e.pointerId);}catch{}kick();};
   g.addEventListener('pointerup',up);g.addEventListener('pointercancel',up);
  });
  draw();if(!calm())kick();
 }
 function scan(){document.querySelectorAll('#content .bond-intro').forEach(build);}
 let t=0;new MutationObserver(()=>{if(t)return;t=setTimeout(()=>{t=0;try{scan();}catch{}},120);}).observe(document.documentElement,{childList:true,subtree:true});
 document.addEventListener('DOMContentLoaded',scan);
})();
