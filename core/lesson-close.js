/* Optional lesson closing. Media stays in this page's memory until the learner saves it. */
const LessonClose = (() => {
  const prompts = {
    reaction: 'اختر تجربة: ماذا لاحظت؟ وكيف عرفت أن مادة جديدة تكوّنت؟',
    bonds: 'ارسم مثالًا يوضّح الفرق بين انتقال الإلكترونات ومشاركتها، ثم اشرح رسمك.',
    compounds: 'اختر نوعين من المركّبات. ارسم أو اشرح كيف ميّزت بينهما في تجربة رقمية.'
  };
  const criterion = {
    reaction:'ذكرتُ دليلًا من التجربة وبيّنتُ كيف يدلّ على تكوّن مادة جديدة.',
    bonds:'ميّزتُ بين انتقال الإلكترونات ومشاركتها.',
    compounds:'ذكرتُ دليلًا يميّز بين نوعين من المركّبات.'
  };
  function rubricKey(){
    const name=(typeof student==='string'?student:'').trim().normalize('NFKC');
    if(!name)return null;
    let hash=2166136261;for(const c of name){hash^=c.codePointAt(0);hash=Math.imul(hash,16777619);}
    return 'iktashif-lesson-close-rubric-v1-'+(hash>>>0).toString(16);
  }
  function rubricRead(){const key=rubricKey();try{return key?JSON.parse(localStorage.getItem(key)||'{}'):{}}catch{return {}};}
  function rubricSave(lesson){const key=rubricKey();if(!key)return false;try{const data=rubricRead()||{};data[lesson]=true;localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}}
  const icon = '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="24" height="18" rx="3"/><path d="M9 27h14M16 23v4M10 18l4-4 3 3 5-7"/></svg>';
  const MIME = {audio:['audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'],video:['video/mp4;codecs=avc1.42001E,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4']};
  const fileExt = (type, mode) => type.includes('png')?'png':type.includes('mp4')?(mode==='audio'?'m4a':'mp4'):type.includes('ogg')?'ogg':'webm';
  const stopTracks = stream => stream?.getTracks().forEach(t => t.stop());
  async function save(blob, filename) {
    if (window.IktashifDevice?.beginLessonFile) {
      // Native WebView cannot save blobs directly. Transfer bounded chunks to the app's private cache.
      const device = window.IktashifDevice;
      const id = device.beginLessonFile(filename, blob.size);
      if (!id) throw new Error('local-save');
      try {
        for (let i=0;i<blob.size;i+=49152) {
          const bytes = new Uint8Array(await blob.slice(i,i+49152).arrayBuffer());
          let raw='';
          for (const byte of bytes) raw+=String.fromCharCode(byte);
          if (!device.writeLessonFile(id,btoa(raw))) throw new Error('local-save');
        }
        if (!device.finishLessonFile(id)) throw new Error('local-save');
      } catch (e) { device.cancelLessonFile(id); throw e; }
      return;
    }
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href=url; a.download=filename; a.hidden=true;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  function mount(host, lesson) {
    const section=document.createElement('section');section.className='ik-close-entry';
    section.innerHTML=`<div><span class="ik-close-kicker">نشاط ختامي اختياري</span><h3>غلق الدرس</h3><p>اشرح الفكرة بكلماتك وارسم ما يساعدك على توضيحها.</p><p class="ik-close-complete" data-close-complete ${rubricRead()?.[lesson]===true?'':'hidden'}>✓ اكتمل المقوّم الذاتي</p></div><button type="button" aria-haspopup="dialog" data-ik-close-open data-effect-silent>${icon}غلق الدرس</button>`;
    host.append(section);
    const opener=section.querySelector('button');opener.addEventListener('click',()=>open(lesson,opener));
  }
  function open(lesson, opener) {
    LabAudio.stop();
    const dlg=document.createElement('dialog');dlg.className='ik-close-dialog';dlg.setAttribute('aria-labelledby','ik-close-title');
    dlg.innerHTML=`<div class="ik-close-head"><div><span class="ik-close-kicker">غلق الدرس</span><h2 id="ik-close-title">اشرحها بطريقتك</h2></div><button type="button" class="secondary" data-close-dialog data-effect-silent aria-label="إغلاق غلق الدرس">إغلاق</button></div>
      <p class="ik-close-prompt">${prompts[lesson]}</p>
      <p class="ik-close-privacy">التسجيل اختياري. لا نستخدم الكاميرا ولا نرفع شيئًا. نزّل ما تريد الاحتفاظ به قبل الإغلاق.</p>
      <section class="ik-close-board" aria-label="أدوات السبورة"><div class="ik-close-board-head"><h3>سبورتي</h3><div class="ik-close-tools"><label>لون القلم <select data-ink aria-label="لون القلم"><option value="#174737">أخضر</option><option value="#92243a">أحمر</option><option value="#17477b">أزرق</option><option value="#201e1c">أسود</option></select></label><button type="button" class="secondary" data-undo data-effect-silent disabled>تراجع</button><button type="button" class="secondary" data-clear data-effect-silent disabled>امسح السبورة</button></div></div>
      <canvas width="720" height="420" aria-label="ارسم على السبورة بإصبعك أو بالفأرة"></canvas>
      <button type="button" class="secondary" data-board-save data-effect-silent disabled>تنزيل صورة السبورة</button></section>
      <section class="ik-close-record"><h3>سجّل شرحك</h3><p>الفيديو يصوّر السبورة مع صوتك. مدة التسجيل دقيقتان كحد أقصى.</p><div class="ik-close-tools">
      <button type="button" data-mode="audio" data-effect-silent>سجّل صوتًا</button><button type="button" data-mode="video" data-effect-silent>سجّل فيديو للسبورة</button><button type="button" class="secondary" data-stop data-effect-silent disabled>أوقف التسجيل</button><span data-timer aria-hidden="true"></span></div>
      <p class="ik-close-status" data-status role="status">يمكنك الرسم دون تشغيل الميكروفون.</p><div data-preview></div><button type="button" class="secondary" data-clip-save data-effect-silent hidden>تنزيل التسجيل</button><p data-rubric-hint hidden>استمع إلى تسجيلك حتى النهاية، ثم قيّم شرحك بنفسك.</p></section>
      <section class="ik-close-rubric" data-close-rubric aria-labelledby="ik-rubric-title" hidden><h3 id="ik-rubric-title">المقوّم الذاتي</h3><p>راجع شرحك بصدق. هذا النشاط لا يغيّر علامة الاختبار أو الشهادة.</p>
      <form data-rubric-form>${[criterion[lesson],'شرحتُ بكلماتي وبطريقة بسيطة.','كان صوتي واضحًا وأمكن سماع الشرح.'].map((text,i)=>`<fieldset><legend>${text}</legend><label><input type="radio" name="check${i}" value="yes"> نعم</label><label><input type="radio" name="check${i}" value="no"> لا، سأحسّنها</label></fieldset>`).join('')}<button type="submit" data-rubric-check data-effect-silent disabled>تحقّق من مراجعتي</button><p data-rubric-result role="status"></p></form></section>`;
    document.body.append(dlg);
    const q = s=>dlg.querySelector(s), canvas=q('canvas'), ctx=canvas.getContext('2d',{alpha:false});
    const lines=[];let drawing=null, pointer=null;
    function mark(first,second,ink){ctx.strokeStyle=ctx.fillStyle=ink;ctx.beginPath();if(!second){ctx.arc(first[0],first[1],2,0,Math.PI*2);ctx.fill();}else{ctx.moveTo(...first);ctx.lineTo(...second);ctx.stroke();}}
    function boardButtons(){for(const selector of ['[data-undo]','[data-clear]','[data-board-save]'])q(selector).disabled=!lines.length;}
    function paint(){
      ctx.fillStyle='#fffef9';ctx.fillRect(0,0,720,420);
      ctx.fillStyle='#dbebe2';for(let y=20;y<420;y+=20)for(let x=20;x<720;x+=20){ctx.beginPath();ctx.arc(x,y,1,0,Math.PI*2);ctx.fill();}
      ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';
      for(const l of lines){const [x,y]=l.points[0];ctx.strokeStyle=ctx.fillStyle=l.ink;ctx.beginPath();if(l.points.length===1){ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}else{ctx.moveTo(x,y);for(const pt of l.points.slice(1))ctx.lineTo(...pt);ctx.stroke();}}
      boardButtons();
    }
    function point(e){const bounds=canvas.getBoundingClientRect();return [Math.min(720,Math.max(0,(e.clientX-bounds.left)*720/bounds.width)),Math.min(420,Math.max(0,(e.clientY-bounds.top)*420/bounds.height))];}
    canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0||lines.length>=240)return;pointer=e.pointerId;canvas.setPointerCapture(pointer);drawing={ink:q('[data-ink]').value,points:[point(e)]};lines.push(drawing);mark(drawing.points[0],null,drawing.ink);boardButtons();});
    canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!drawing||drawing.points.length>=1600)return;const next=point(e);mark(drawing.points.at(-1),next,drawing.ink);drawing.points.push(next);});
    for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(e.pointerId===pointer){pointer=null;drawing=null;}});
    q('[data-undo]').onclick=()=>{if(pointer===null){lines.pop();paint();}};
    q('[data-clear]').onclick=()=>{if(pointer===null){lines.length=0;paint();}};
    let recorder=null,mic=null,board=null,clock=null,frame=null,clip=null,clipMode='',previewUrl=null,active=false,closed=false,request=0;
    const status=text=>q('[data-status]').textContent=text;
    const form=q('[data-rubric-form]');let rubricReady=false;
    const rubricResult=q('[data-rubric-result]');
    function rubricAnswers(){return [...form.querySelectorAll('input:checked')];}
    form.onchange=()=>{q('[data-rubric-check]').disabled=rubricAnswers().length!==3;rubricResult.textContent='';rubricResult.className='';};
    form.onsubmit=e=>{
      e.preventDefault();const answers=rubricAnswers();if(!rubricReady||answers.length!==3)return;
      const done=answers.every(a=>a.value==='yes');
      if(done){
        const saved=rubricSave(lesson);const badge=opener.parentElement.querySelector('[data-close-complete]');if(badge)badge.hidden=false;
        rubricResult.className='ik-rubric-ok';rubricResult.textContent=saved?'✓ صح! أكملتَ النشاط بحسب مراجعتك الذاتية.':'✓ صح! أكملتَ النشاط بحسب مراجعتك الذاتية. لم تُحفظ النتيجة بعد الإغلاق.';
      }else{rubricResult.className='ik-rubric-retry';rubricResult.textContent='لم تكتمل هذه المحاولة. راجع البنود التي اخترت لها «لا»، ثم سجّل مجددًا إن أحببت.';}
      rubricResult.scrollIntoView({block:'nearest',behavior:'auto'});
    };
    function resetRubric(player){
      rubricReady=false;form.reset();q('[data-rubric-check]').disabled=true;rubricResult.textContent='';rubricResult.className='';q('[data-close-rubric]').hidden=true;q('[data-rubric-hint]').hidden=false;
      player.addEventListener('ended',()=>{if(player!==q('[data-preview]').firstChild||closed||active)return;rubricReady=true;q('[data-rubric-hint]').hidden=true;q('[data-close-rubric]').hidden=false;});
    }
    function release(){clearInterval(clock);clock=null;if(frame!==null)cancelAnimationFrame(frame);frame=null;stopTracks(mic);stopTracks(board);mic=board=null;}
    function buttons(){q('[data-stop]').disabled=!active||!recorder||recorder.state!=='recording';for(const b of dlg.querySelectorAll('[data-mode]'))b.disabled=active;q('[data-preview]').hidden=active;q('[data-clip-save]').hidden=active||!clip;q('[data-close-rubric]').hidden=active||!rubricReady;q('[data-rubric-hint]').hidden=active||!clip||rubricReady;}
    function stop(){if(recorder?.state==='recording'){recorder.stop();release();buttons();}}
    const background=()=>{if(document.hidden){request++;stop();if(!recorder){active=false;buttons();status('توقّف طلب التسجيل عند مغادرة الصفحة. يمكنك المحاولة من جديد.');}}};
    const pagehide=()=>{request++;stop();release();};
    document.addEventListener('visibilitychange',background);addEventListener('pagehide',pagehide);
    function finishClip(current, chunks, mode, mime){
      if(!chunks.length){status('لم يصل صوت أو فيديو للتسجيل. حاول مرة أخرى.');return;}
      if(previewUrl)URL.revokeObjectURL(previewUrl);
      clip=new Blob(chunks,{type:current.mimeType||chunks[0].type||mime});clipMode=mode;previewUrl=URL.createObjectURL(clip);
      const player=document.createElement(mode);player.controls=true;player.preload='metadata';player.src=previewUrl;player.setAttribute('playsinline','');q('[data-preview]').replaceChildren(player);q('[data-clip-save]').hidden=false;resetRubric(player);
      status('التسجيل جاهز للمعاينة والتنزيل.');
    }
    function encoderMessage(mode, interrupted){
      return interrupted?'توقّف الترميز أثناء التسجيل ولم يكتمل الملف. أعد التسجيل.':mode==='video'?'تعذّر تشغيل ترميز فيديو السبورة على هذا الجهاز. جرّب تسجيل الصوت وتنزيل صورة السبورة.':'تعذّر تشغيل ترميز الصوت على هذا الجهاز. جرّب تحديث المتصفح أو فتح الموقع في Chrome.';
    }
    function startRecorder(input, mode, turn){
      // A format reported as supported can still fail to open on this device.
      // Try defaults too. Bitrate hints are optional and deliberately not forced.
      const candidates=[...new Set([...MIME[mode].filter(type=>{
        try{return typeof MediaRecorder.isTypeSupported!=='function'||MediaRecorder.isTypeSupported(type);}catch{return false;}
      }),''])];
      const started=performance.now();
      const message=mode==='audio'?'يُسجَّل الصوت الآن.':'يُسجَّل صوتك وما ترسمه على السبورة الآن.';
      function conclude(text){release();recorder=null;active=false;buttons();if(!closed)status(text);}
      function next(){
        if(closed||turn!==request||!active){conclude('توقّف التسجيل.');return;}
        while(candidates.length){
          const mime=candidates.shift();let current;
          try{current=mime?new MediaRecorder(input,{mimeType:mime}):new MediaRecorder(input);}catch{continue;}
          const chunks=[];let bytes=0;
          current.ondataavailable=e=>{
            if(recorder!==current||!e.data.size)return;
            bytes+=e.data.size;chunks.push(e.data);if(bytes>12*1024*1024&&current.state==='recording')stop();
          };
          current.onerror=()=>{
            if(recorder!==current)return;
            current.ondataavailable=current.onstop=current.onerror=null;
            recorder=null;
            if(current.state==='recording'){try{current.stop();}catch{}}
            if(closed||turn!==request||!active){conclude('توقّف التسجيل.');return;}
            // Retry only a failure before any data. Never discard a working recording for a new one.
            if(!bytes&&performance.now()-started<8000){status('نجرب صيغة تسجيل أخرى…');next();return;}
            conclude(encoderMessage(mode,true));
          };
          current.onstop=()=>{
            if(recorder!==current)return;
            release();recorder=null;active=false;buttons();if(!closed)finishClip(current,chunks,mode,mime);
          };
          recorder=current;
          try{current.start(1000);}catch{recorder=null;current.ondataavailable=current.onstop=current.onerror=null;continue;}
          buttons();status(message);
          if(clock===null){q('[data-timer]').textContent='0:00';clock=setInterval(()=>{
            const seconds=Math.floor((performance.now()-started)/1000);q('[data-timer]').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;if(seconds>=120)stop();
          },250);}
          return;
        }
        conclude(encoderMessage(mode,false));
      }
      next();
    }
    async function record(mode){
      if(active)return;
      if(!navigator.mediaDevices?.getUserMedia){status('الميكروفون غير متاح هنا. افتح الموقع في Chrome، أو ارسم ونزّل صورة السبورة.');return;}
      if(!globalThis.MediaRecorder){status(encoderMessage(mode,false));return;}
      if(mode==='video'&&typeof canvas.captureStream!=='function'){status('التقاط صورة السبورة للفيديو غير متاح هنا. جرّب تسجيل الصوت وتنزيل صورة السبورة.');return;}
      LabAudio.stop();q('[data-preview] audio,[data-preview] video')?.pause();active=true;buttons();status('اسمح باستخدام الميكروفون عند ظهور الطلب.');
      const turn=++request;
      function fail(text){if(closed||turn!==request)return;release();recorder=null;active=false;buttons();status(text);}
      try{
        const source=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
        if(closed||turn!==request){stopTracks(source);return;}
        mic=source;
        if(!mic.getAudioTracks().some(t=>t.readyState==='live')){fail('الميكروفون لم يرسل صوتًا للتسجيل. راجع إذنه ثم حاول مجددًا.');return;}
      }catch(e){
        const message=e.name==='NotAllowedError'||e.name==='SecurityError'?'لم يُسمح باستخدام الميكروفون. اسمح له من الإعدادات ثم حاول مجددًا.':e.name==='NotFoundError'?'لم يعثر الجهاز على ميكروفون. يمكنك تنزيل صورة السبورة.':'تعذّر تشغيل الميكروفون. تأكّد من تشغيل وصول الميكروفون وأغلق أي تطبيق آخر يستخدمه، ثم حاول مجددًا.';
        fail(message);return;
      }
      let input=mic;
      if(mode==='video'){
        try{
          board=canvas.captureStream(12);
          const video=board.getVideoTracks().filter(t=>t.readyState==='live');
          if(!video.length)throw new Error('canvas-track');
          input=new MediaStream([...video,...mic.getAudioTracks()]);
          let prev=0;const refresh=t=>{if(t-prev>115){ctx.fillStyle='#fffef9';ctx.fillRect(0,0,1,1);prev=t;}frame=requestAnimationFrame(refresh);};frame=requestAnimationFrame(refresh);
        }catch{fail('تعذّر التقاط صورة السبورة للفيديو على هذا الجهاز. سجّل الصوت ونزّل صورة السبورة بدلًا من ذلك.');return;}
      }
      startRecorder(input,mode,turn);
    }
    for(const b of dlg.querySelectorAll('[data-mode]'))b.onclick=()=>record(b.dataset.mode);
    q('[data-stop]').onclick=stop;
    q('[data-board-save]').onclick=()=>canvas.toBlob(async png=>{try{if(!png)throw new Error('empty');await save(png,`iktashif-${lesson}-board.png`);}catch{status('تعذّر تنزيل صورة السبورة. حاول مرة أخرى.');}},'image/png');
    q('[data-clip-save]').onclick=async()=>{if(!clip)return;try{await save(clip,`iktashif-${lesson}-explanation.${fileExt(clip.type,clipMode)}`);}catch{status('تعذّر تنزيل التسجيل. حاول مرة أخرى.');}};
    q('[data-close-dialog]').onclick=()=>dlg.close();
    dlg.addEventListener('close',()=>{closed=true;request++;stop();release();document.removeEventListener('visibilitychange',background);removeEventListener('pagehide',pagehide);if(previewUrl)URL.revokeObjectURL(previewUrl);dlg.remove();if(opener.isConnected)opener.focus();},{once:true});
    if(!globalThis.MediaRecorder||!navigator.mediaDevices?.getUserMedia)status('التسجيل غير متاح في هذا المتصفح. يمكنك الرسم وتنزيل السبورة.');
    paint();dlg.showModal();
  }
  function afterMap(host, go, selector) {
    const btn=selector?host.querySelector(selector):document.createElement('button');
    if(!btn)return;
    btn.type='button';btn.classList.add('ik-close-after-map');btn.dataset.effectSilent='';btn.setAttribute('data-ik-close-after-map','');btn.innerHTML=icon+'<span>غلق الدرس</span>';
    btn.onclick=()=>{go();const h=document.querySelector('#app main h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}};
    if(!selector){const row=document.createElement('div');row.className='ik-close-map-row';row.append(btn);host.append(row);}
  }
  return {mount,afterMap};
})();
