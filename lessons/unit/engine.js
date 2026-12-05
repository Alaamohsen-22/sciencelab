/* Shared data-driven lesson engine for the grade-eight expansion lessons.
   Every lesson renders the same stations, sounds, feedback and navigation:
   التهيئة والأهداف ← صفحات الشرح ← النشاط الرقمي ← ملخص الدرس ← اختبر اكتشافك.
   Data packs live in lessons/unit/data-*.js and register into window.UnitData. */
const UnitLesson = (() => {
  const phrases = [['excellent', 'ممتاز! 🌟'], ['wonderful', 'رائع! 👏'], ['well-done', 'أحسنت! 🎉'], ['bravo', 'برافو! ⭐'], ['creative', 'إبداع! ✨'], ['wow', 'يا سلام! 🏆']];
  const states = {};
  let lesson = null, back = null, active = false, dispose = () => {}, toastTimer = null, lastPhrase = null;
  let player = null, playingFile = null, autoTimer = null;

  function stopNarration() {
    clearTimeout(autoTimer);
    if (player) { player.onended = null; player.pause(); }
    playingFile = null;
  }

  function playClip(file, automatic = false) {
    if (!file) return;
    if (!player) { player = document.createElement('audio'); player.hidden = true; player.preload = 'none'; player.dataset.unitNarration = ''; }
    if (!player.isConnected) document.body.append(player);
    if (playingFile === file && !player.paused) { stopNarration(); updateNarrationButtons(); return; }
    LabAudio.stop();
    Effects.stop(false);
    player.src = 'assets/audio/teacher/unit/' + file;
    playingFile = file;
    if (!LabAudio.claim('unit-narration', () => player.pause())) { playingFile = null; updateNarrationButtons(); return; }
    player.onended = () => { LabAudio.release('unit-narration'); playingFile = null; updateNarrationButtons(); };
    player.onerror = () => { LabAudio.release('unit-narration'); playingFile = null; updateNarrationButtons(true); };
    player.play().catch(() => { if (!automatic) return; LabAudio.release('unit-narration'); playingFile = null; updateNarrationButtons(); });
    updateNarrationButtons();
  }

  /* The teacher-guide button ("استمع إلى شرح المعلمة") used the phone's Arabic text-to-speech, which many phones lack.
     In these lessons it plays this section's recorded teacher voice instead. */
  function guideClip() {
    if (!active || !lesson || !states[lesson.id]) return null;
    const list = (lesson.narration || []).filter(e => e.s === states[lesson.id].page);
    return (list.find(e => !e.btn) || list[0] || {}).f || null;
  }
  document.addEventListener('click', e => {
    const g = e.target.closest && e.target.closest('[data-guide-listen]');
    const f = g && document.body.classList.contains('unit-lesson-active') ? guideClip() : null;
    if (!f) return;
    e.preventDefault(); e.stopImmediatePropagation();
    playClip(f);
  }, true);

  function updateNarrationButtons(error = false) {
    const gf = guideClip();
    document.querySelectorAll('[data-guide-listen]').forEach(b => {
      const on = !!gf && gf === playingFile;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-playing', on);
    });
    document.querySelectorAll('[data-unit-clip]').forEach(b => {
      const on = b.dataset.unitClip === playingFile;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-playing', on);
      b.title = error && !on ? 'التسجيل الصوتي قيد الإضافة؛ جرّب لاحقًا' : (on ? 'إيقاف الاستماع' : 'استمع إلى الشرح');
    });
  }

  function narrationButton(file) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'welcome-toggle audio-listen';
    b.dataset.effectSilent = '';
    b.dataset.unitClip = file;
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 12H11L18 6V26L11 20H5Z" fill="currentColor"/><path d="M22 10q8 6 0 12" fill="none" stroke="currentColor" stroke-width="3"/></svg>';
    b.append(document.createTextNode('استمع إلى الشرح'));
    b.onclick = () => playClip(file);
    return b;
  }

  function attachNarration(sectionIndex) {
    const entries = (lesson.narration || []).filter(e => e.s === sectionIndex);
    if (!entries.length) return;
    const cards = [...document.querySelectorAll('#content > .card')];
    entries.forEach(e => {
      const card = cards[Math.min(e.card ?? 0, cards.length - 1)];
      if (!card) return;
      const heading = card.querySelector(':scope > h3');
      const btn = narrationButton(e.f);
      if (heading) heading.after(btn); else card.prepend(btn);
    });
    const auto = entries.find(e => !e.btn);
    if (auto) {
      const page = states[lesson.id].page;
      autoTimer = setTimeout(() => { if (active && states[lesson.id] && states[lesson.id].page === page) playClip(auto.f, true); }, 900);
    }
  }

  function initial() { return { page: 0, done: new Set(), answered: {} }; }

  function close() {
    if (!active) return;
    stopNarration();
    LabAudio.stop();
    active = false;
    dispose(); dispose = () => {};
    Effects.stop(false);
    clearTimeout(toastTimer);
    document.body.classList.remove('unit-lesson-active');
  }

  function open(id, student, returnToLessons) {
    const pack = (window.UnitData || {})[id];
    if (!pack) return;
    lesson = pack;
    back = returnToLessons;
    states[id] ??= initial();
    active = true;
    document.body.classList.add('unit-lesson-active');
    show(states[lesson.id].page);
  }

  function sectionTitles() {
    return ['التهيئة ونواتج التعلم', ...lesson.pages.map(p => p.title), 'النشاط الرقمي: ' + lesson.activity.title, 'ملخص الدرس', 'اختبر اكتشافك'];
  }

  function feedback(ok, key, scope, hint = '', explain = '') {
    if (window.LabLearning) LabLearning.answer(ok, key, scope);
    const box = document.querySelector('#unit-feedback');
    clearTimeout(toastTimer);
    box.className = 'unit-toast ' + (ok ? 'is-success' : 'is-error');
    if (ok) {
      const available = phrases.filter(([id]) => id !== lastPhrase);
      const phrase = available[Math.floor(Math.random() * available.length)];
      lastPhrase = phrase[0];
      box.textContent = phrase[1];
      const stars = document.createElement('span');
      stars.className = 'unit-stars';
      stars.textContent = ' ✦ ✧ ✦';
      stars.setAttribute('aria-hidden', 'true');
      box.append(stars);
      Effects.result(true, key, scope, scope, true, phrase[0]);
    } else {
      Effects.stop(false);
      box.textContent = 'حاول مرة أخرى. ' + hint;
      Effects.result(false, key, scope);
    }
    box.hidden = false;
    toastTimer = setTimeout(() => { if (box.isConnected) box.hidden = true; }, 2100);
  }

  function choices(host, key, q) {
    const state = states[lesson.id];
    LabAssessment.choices(host, q, {
      solved: state.done.has(key),
      onCorrect: () => state.done.add(key),
      onAnswer: ok => feedback(ok, key, host, q.hint, q.explain)
    });
  }

  function show(n) {
    stopNarration();
    LabAudio.stop();
    dispose(); dispose = () => {};
    Effects.stop(false);
    clearTimeout(toastTimer);
    const state = states[lesson.id];
    const sections = sectionTitles();
    state.page = Math.max(0, Math.min(sections.length - 1, n));
    const p = state.page;
    document.querySelector('#app').innerHTML = `<div class="unit-lesson"><header class="topbar"><span class="brand">◈ اكتشف: مختبر التصوّر العلمي</span><button class="secondary" id="unit-lessons" data-effect-silent>العودة إلى الدروس</button><button class="secondary" data-entry-home data-effect-silent>العودة إلى الصفحة الرئيسية</button>${TeacherGuideEntry.lesson(lesson.id)}</header><main class="shell"><nav class="steps" aria-label="محطات درس ${lesson.title}">${sections.map((t, i) => `<button data-unit-page="${i}" data-effect-silent class="${i === p ? 'active' : ''}" ${i === p ? 'aria-current="step"' : ''}>${i + 1}. ${t}</button>`).join('')}</nav><div class="unit-heading"><span class="badge">العلوم والحياة · الصف الثامن الفلسطيني</span><p class="meta">${lesson.title} · محطة ${p + 1} من ${sections.length}</p><h2>${sections[p]}</h2></div><progress class="journey-progress" max="${sections.length}" value="${p + 1}" aria-label="تقدم الدرس"></progress><div id="content" class="unit-content"></div><nav class="nav"><button id="unit-prev" class="secondary" data-effect-silent ${p === 0 ? 'disabled' : ''}>→ السابق</button><button id="unit-next" data-effect-silent ${p === sections.length - 1 ? 'disabled' : ''}>التالي ←</button></nav><footer>المصدر العلمي: الرزمة التعليمية (٢٠٢٤)، ${lesson.book} · رسوم ومحاكاة تعليمية</footer></main><div id="unit-feedback" class="unit-toast" role="status" aria-live="polite" hidden></div></div>`;
    document.querySelectorAll('[data-unit-page]').forEach(button => button.onclick = () => show(+button.dataset.unitPage));
    document.querySelector('[data-entry-home]').onclick = Lessons.home;
    document.querySelector('#unit-lessons').onclick = () => { close(); back(); };
    document.querySelector('#unit-prev').onclick = () => show(p - 1);
    document.querySelector('#unit-next').onclick = () => show(p + 1);
    const c = document.querySelector('#content');
    if (p === 0) renderIntro(c);
    else if (p <= lesson.pages.length) renderPage(c, lesson.pages[p - 1], p - 1);
    else if (p === lesson.pages.length + 1) renderActivity(c);
    else if (p === lesson.pages.length + 2) renderSummary(c);
    else renderQuiz(c);
    attachNarration(p);
    if (p === lesson.pages.length + 1) PacketModels.add(c, lesson.id, 'lab');
    else if (p === lesson.pages.length + 2) PacketModels.add(c, lesson.id, 'summary');
    window.scrollTo(0, 0);
  }

  function renderIntro(c) {
    c.innerHTML = `<article class="card"><span class="badge">التهيئة</span><h3>بداية الاكتشاف</h3><p data-explain>${lesson.intro}</p></article><article class="card"><span class="badge">نواتج التعلم</span><h3>في نهاية هذا الدرس ستكون قادرًا على أن:</h3><ol class="goals">${lesson.goals.map(g => `<li>${g}</li>`).join('')}</ol></article><article class="card unit-check" id="unit-prior"></article>`;
    choices(c.querySelector('#unit-prior'), 'prior', lesson.prior);
  }

  function renderPage(c, pg, index) {
    c.innerHTML = `<article class="card unit-page"><span class="badge">${pg.badge}</span><h3>${pg.title}</h3>${pg.art && window.UnitArt && UnitArt[pg.art] ? `<div class="unit-art">${UnitArt[pg.art]()}</div>` : ''}${pg.paragraphs.map(t => `<p data-explain>${t}</p>`).join('')}${pg.example ? `<div class="unit-example"><h4>مثال</h4><p>${pg.example}</p></div>` : ''}${pg.note ? `<p class="unit-note">${pg.note}</p>` : ''}</article>${pg.check ? '<article class="card unit-check" id="unit-page-check"></article>' : ''}`;
    if (pg.check) choices(c.querySelector('#unit-page-check'), 'check-' + index, pg.check);
  }

  function renderActivity(c) {
    const a = lesson.activity;
    c.innerHTML = `<article class="card"><span class="badge">النشاط الرقمي</span><h3>${a.title}</h3><p data-explain>${a.intro}</p><div id="unit-widget"></div></article><article class="card unit-check" id="unit-observe"></article>`;
    const host = c.querySelector('#unit-widget');
    if (a.kind === 'calc') widgetCalc(host, a);
    else if (a.kind === 'order') widgetOrder(host, a);
    else if (a.kind === 'match') widgetMatch(host, a);
    else if (a.kind === 'sim') widgetSim(host, a);
    choices(c.querySelector('#unit-observe'), 'observe', a.question);
  }

  function digits(value) { return String(value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫.]/g, '.').trim(); }

  function widgetCalc(host, a) {
    host.innerHTML = `<div class="unit-calc"><div class="equation">${a.formula}</div><div class="unit-calc-row">${a.inputs.map(inp => `<label>${inp.label}<input id="calc-${inp.id}" inputmode="decimal" aria-label="${inp.label}"></label>`).join('')}</div><div class="unit-widget-actions"><button class="action" id="unit-calc-go">تحقّق من الحل</button></div><p class="feedback unit-feedback-line" data-calc-feedback role="status"></p></div>`;
    host.querySelector('#unit-calc-go').onclick = () => {
      let all = true, answered = true;
      a.inputs.forEach(inp => {
        const field = host.querySelector('#calc-' + inp.id);
        const value = parseFloat(digits(field.value));
        field.classList.remove('answer-correct', 'answer-wrong');
        if (Number.isNaN(value)) { answered = false; return; }
        const ok = Math.abs(value - inp.answer) <= (inp.tolerance ?? 0.01);
        field.classList.add(ok ? 'answer-correct' : 'answer-wrong');
        if (!ok) all = false;
      });
      const line = host.querySelector('[data-calc-feedback]');
      if (!answered) { line.textContent = 'أكمل كل الخانات ثم اضغط تحقّق.'; return; }
      line.className = 'feedback unit-feedback-line' + (all ? '' : ' wrong');
      line.textContent = all ? '✓ ' + a.explain : 'راجع الحساب. ' + a.hint;
      feedback(all, 'activity', host, a.hint, a.explain);
      if (all) states[lesson.id].done.add('activity');
    };
  }

  function widgetOrder(host, a) {
    const order = a.items.map((_, i) => i).sort(() => Math.random() - .5);
    const picked = [];
    host.innerHTML = `<div class="unit-order"><div class="unit-order-pool">${order.map(i => `<button data-item="${i}" data-effect-silent>${a.items[i]}</button>`).join('')}</div><div class="unit-order-seq" aria-label="الترتيب الذي اخترته"></div><div class="unit-widget-actions"><button class="action" id="unit-order-go" data-effect-silent>تحقّق من الترتيب</button><button class="secondary" id="unit-order-reset" data-effect-silent>إعادة الترتيب</button></div><p class="feedback unit-feedback-line" data-order-feedback role="status"></p></div>`;
    const pool = host.querySelector('.unit-order-pool'), seq = host.querySelector('.unit-order-seq'), line = host.querySelector('[data-order-feedback]');
    pool.querySelectorAll('button').forEach(b => b.onclick = () => { picked.push(+b.dataset.item); b.disabled = true; const s = document.createElement('button'); s.dataset.item = b.dataset.item; s.dataset.effectSilent = ''; s.textContent = b.textContent; s.onclick = () => { picked.splice(picked.indexOf(+s.dataset.item), 1); pool.querySelector(`[data-item="${s.dataset.item}"]`).disabled = false; s.remove(); }; seq.append(s); });
    host.querySelector('#unit-order-reset').onclick = () => { picked.length = 0; seq.innerHTML = ''; pool.querySelectorAll('button').forEach(b => b.disabled = false); line.textContent = ''; };
    host.querySelector('#unit-order-go').onclick = () => {
      if (picked.length < a.items.length) { line.textContent = 'رتّب كل البطاقات قبل التحقق.'; return; }
      const ok = picked.every((v, i) => v === i);
      line.className = 'feedback unit-feedback-line' + (ok ? '' : ' wrong');
      line.textContent = ok ? '✓ ' + a.explain : 'الترتيب غير صحيح بعد. ' + a.hint;
      feedback(ok, 'activity', host, a.hint, a.explain);
      if (ok) states[lesson.id].done.add('activity');
    };
  }

  function widgetMatch(host, a) {
    host.innerHTML = `<div class="unit-match">${a.pairs.map((pair, i) => `<div class="unit-match-row"><span>${pair.item}</span><select data-pair="${i}" aria-label="${pair.item}"><option value="">اختر الإجابة المناسبة</option>${pair.options.map((o, j) => `<option value="${j}">${o}</option>`).join('')}</select></div>`).join('')}<div class="unit-widget-actions"><button class="action" id="unit-match-go" data-effect-silent>تحقّق من المطابقة</button></div><p class="feedback unit-feedback-line" data-match-feedback role="status"></p></div>`;
    host.querySelector('#unit-match-go').onclick = () => {
      let all = true, answered = true;
      a.pairs.forEach((pair, i) => {
        const select = host.querySelector(`[data-pair="${i}"]`);
        select.classList.remove('answer-correct', 'answer-wrong');
        if (select.value === '') { answered = false; return; }
        const ok = +select.value === pair.correct;
        select.classList.add(ok ? 'answer-correct' : 'answer-wrong');
        if (!ok) all = false;
      });
      const line = host.querySelector('[data-match-feedback]');
      if (!answered) { line.textContent = 'أكمل كل الصفوف ثم اضغط تحقّق.'; return; }
      line.className = 'feedback unit-feedback-line' + (all ? '' : ' wrong');
      line.textContent = all ? '✓ ' + a.explain : 'بعض الاختيارات تحتاج مراجعة. ' + a.hint;
      feedback(all, 'activity', host, a.hint, a.explain);
      if (all) states[lesson.id].done.add('activity');
    };
  }

  function widgetSim(host, a) {
    const total = a.stages.length;
    host.innerHTML = `<div class="unit-sim"><div class="unit-sim-view" role="img" aria-label="مشهد المحاكاة"></div><div class="unit-sim-controls"><button id="unit-sim-next" data-effect-silent>ابدأ الملاحظة</button><button class="secondary" id="unit-sim-replay" data-effect-silent disabled>إعادة المشاهدة</button></div><progress data-timeline max="${total}" value="0" aria-label="تقدم الملاحظة"></progress><p data-phase role="status">المشهد جاهز. اضغط زر الملاحظة لتنتقل بين المراحل.</p><ol class="unit-stage-list">${a.stages.map((s, i) => `<li data-stage="${i}">${s.label}</li>`).join('')}</ol></div>`;
    const view = host.querySelector('.unit-sim-view'), phase = host.querySelector('[data-phase]'), bar = host.querySelector('[data-timeline]'), next = host.querySelector('#unit-sim-next'), replay = host.querySelector('#unit-sim-replay');
    let stepIndex = -1;
    function paint() {
      view.innerHTML = a.stages[stepIndex].render();
      phase.textContent = a.stages[stepIndex].caption;
      bar.value = stepIndex + 1;
      host.querySelectorAll('.unit-stage-list li').forEach((li, i) => li.classList.toggle('current', i === stepIndex));
    }
    next.onclick = () => {
      stepIndex++;
      if (stepIndex >= total) stepIndex = total - 1;
      paint();
      Effects.step(true, 'sim-' + stepIndex, host);
      next.textContent = stepIndex < total - 1 ? 'المرحلة التالية' : 'أعد قراءة النتيجة';
      replay.disabled = false;
      if (stepIndex === total - 1) states[lesson.id].done.add('activity-seen');
    };
    replay.onclick = () => { stepIndex = 0; paint(); next.textContent = 'المرحلة التالية'; };
  }

  function renderSummary(c) {
    c.innerHTML = `<article class="card"><span class="badge">أتذكر وألخص</span><h3>ماذا تعلمنا في درس ${lesson.title}؟</h3><ol class="goals">${lesson.summary.map(s => `<li>${s}</li>`).join('')}</ol></article>${lesson.closing ? `<article class="card unit-explain"><h4>فكرة أخيرة</h4><p>${lesson.closing}</p></article>` : ''}`;
  }

  function renderQuiz(c) {
    const state = states[lesson.id];
    c.innerHTML = `<article class="card"><span class="badge">أسئلة مستمدة من الدرس</span><p>أجب عن الأسئلة، واقرأ التغذية الراجعة بعد كل إجابة. يمكنك إعادة الاختبار في أي وقت.</p><div id="unit-quiz">${lesson.quiz.map((q, i) => `<div class="unit-quiz-item" data-quiz="${i}"></div>`).join('')}</div><div class="feedback unit-quiz-summary" id="unit-quiz-result" role="status" aria-live="polite"></div><div class="unit-widget-actions"><button id="unit-quiz-reset" class="secondary" type="button" data-effect-silent>إعادة الاختبار</button></div></article>`;
    lesson.quiz.forEach((q, i) => {
      const host = c.querySelector(`[data-quiz="${i}"]`);
      LabAssessment.choices(host, q, {
        solved: state.done.has('quiz-' + i),
        onCorrect: () => state.done.add('quiz-' + i),
        onAnswer: ok => { feedback(ok, 'quiz-' + i, host, q.hint, q.explain); tally(); }
      });
    });
    function tally() {
      const correct = lesson.quiz.filter((_, i) => state.done.has('quiz-' + i)).length;
      const box = c.querySelector('#unit-quiz-result');
      box.textContent = correct === lesson.quiz.length ? `أحسنت! أجبت إجابات صحيحة عن الأسئلة كلها (${correct} من ${lesson.quiz.length}). أنهيت درس ${lesson.title}.` : `أجبت بشكل صحيح عن ${correct} من ${lesson.quiz.length} أسئلة.`;
    }
    tally();
    c.querySelector('#unit-quiz-reset').onclick = () => {
      lesson.quiz.forEach((_, i) => state.done.delete('quiz-' + i));
      show(states[lesson.id].page);
    };
  }

  return { open, close };
})();
