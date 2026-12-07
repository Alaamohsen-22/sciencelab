const catalog = [
  {
    id: 'bonds', title: 'شبكة الروابط', lesson: 'الروابط الكيميائية', concept: 'الروابط التساهمية',
    description: 'أصلح شبكات جزيئية تالفة بتغيير الروابط بين الذرات، مع مراعاة عدد الأزواج المشتركة حول كل ذرة.',
    goal: 'أن تبني جزيئًا متصلًا وتفسّر الفرق بين رابطة أحادية ورابطة ثنائية.',
    instructions: 'اختر ذرة ثم ذرة ثانية لرسم رابطة. كرّر اختيار الزوج لتغيير الرابطة من أحادية إلى ثنائية ثم إزالتها. راقب العدّادات واختبر الشبكة.',
    load: () => import('./bonds.js?v=1')
  },
  {
    id: 'reaction', title: 'أرشيف الأدلة', lesson: 'التفاعل الكيميائي ودلالاته', concept: 'الملاحظة والاستنتاج',
    description: 'استعدّ لتدقيق سجلات المختبر. اربط بطاقات الملاحظة بكل ملف، واكشف السجل الدخيل قبل اعتماد الأرشيف.',
    goal: 'أن تميّز الشواهد التي تدعم تفسيرًا كيميائيًا، وتفرّق بين الملاحظة والاستنتاج.',
    instructions: 'طابق سجلّين مع كل ملف واترك السجل الدخيل. اسحب السجل إلى الملف، أو حدّده ثم اضغط إضافة. تستطيع استعادة أي سجل قبل اعتماد التحقيق.',
    load: () => import('./evidence.js?v=1')
  },
  {
    id: 'compounds', title: 'مسارات المركّبات', lesson: 'أنواع المركبات الكيميائية', concept: 'التصنيف والكواشف',
    description: 'صنّف عينات مجهولة. اختر الفحص المناسب لكل عينة، ثم وجّهها إلى رفها قبل نفاد رصيد الفحوص.',
    goal: 'أن تستخدم نتائج الكاشف والتوصيل والصيغة لتصنيف المركبات وتفسير حدود كل فحص.',
    instructions: 'اختر عينة، ثم افتح سجل فحصها. لكل فحص جديد نقطة واحدة. انقل العينة إلى رف، واستعمل سجلاتك قبل تسليم الشحنة. يمكنك بدء المهمة مجددًا لاستعادة الرصيد.',
    load: () => import('./compounds.js?v=1')
  }
];

const root = document.querySelector('#app');
const params = new URLSearchParams(location.search);
const selectedGame = catalog.find(item => item.id === params.get('game'));
const embedded = params.get('embedded') === '1' && window.parent !== window;
const galleryUrl = embedded ? './?embedded=1' : './';
const numeral = new Intl.NumberFormat('en-US');

function readSession(key) {
  try { return sessionStorage.getItem(key) || ''; } catch { return ''; }
}
function writeSession(key, value) {
  try { sessionStorage.setItem(key, value); } catch {}
}
function getProgress(name) {
  try { return JSON.parse(readSession('science-games-progress:' + name)) || {}; } catch { return {}; }
}
function saveProgress() {
  writeSession('science-games-progress:' + player, JSON.stringify(progress));
}
let player = readSession('lab-student').trim().slice(0, 70);
let progress = getProgress(player);
let muted = readSession('science-games-muted') === 'yes';
const sound = document.querySelector('#game-sound');

function audioState() {
  const off = muted || LabAudio.muted || LabAudio.effectsMuted || LabAudio.volume === 0;
  sound.textContent = off ? 'الصوت مكتوم' : 'الصوت مفعّل';
  sound.setAttribute('aria-pressed', String(!off));
  sound.title = !muted && off ? 'إعدادات الصوت في المختبر تكتم المؤثرات' : '';
}
sound.onclick = () => {
  muted = !muted;
  if (muted) LabAudio.stop();
  writeSession('science-games-muted', muted ? 'yes' : 'no');
  audioState();
};
audioState();
function tone(kind) {
  if (!muted) {
    LabAudio.unlock();
    LabAudio.tone(kind, {channel: 'game', duration: kind === 'complete' ? .48 : .16});
  }
}
window.addEventListener('pagehide', () => LabAudio.stop());
if (embedded) {
  document.documentElement.classList.add('embedded');
  const back = document.querySelector('#back-lab');
  back.textContent = 'إغلاق التحدي';
  back.onclick = event => {
    event.preventDefault();
    parent.postMessage('science-game-close', location.origin);
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') parent.postMessage('science-game-close', location.origin);
  });
  document.querySelector('.brand').href = galleryUrl;
}

function illustration(id) {
  return `<div class="scene scene-${id}" aria-hidden="true"><div class="scene-grid"></div><div class="model">
    <i></i><i></i><i></i><i></i><i></i><i></i>
  </div></div>`;
}

function hrefFor(id) {
  return '?game=' + id + (embedded ? '&embedded=1' : '');
}

function bagSummary() {
  const snapshot = LabAchievements.snapshot();
  const games = catalog.filter(game => snapshot.awards['game:' + game.id]).length;
  return games === 3 ? 'وسام مستكشف الألعاب العلمية مكتسب' : `${numeral.format(games)} / 3 ألعاب مكتملة في حقيبة الإنجازات`;
}

function awardIfComplete(game, count) {
  if (player && progress[game.id]?.length === count) return LabAchievements.completeGame(game.id);
  return false;
}

function showGallery() {
  root.innerHTML = `<section class="hero">
    <div class="hero-copy">
      <p class="eyebrow">اكتشف: مختبر التصوّر العلمي</p>
      <h1>عالم الألعاب<br>العلمية</h1>
      <p class="intro">أعد بناء شبكة، حقّق في دليل، أو صنّف شحنة مجهولة. اختر تحدّيك وانطلق.</p>
      <a class="button bright" href="#challenges">اختر لعبة</a>
    </div>
    <div class="hero-visual" aria-hidden="true"><div class="hero-orbit orbit-one"></div><div class="hero-orbit orbit-two"></div><div class="hero-orbit orbit-three"></div><span class="hero-core"></span><i></i><i></i><i></i></div>
  </section>
  <section class="collection" id="challenges" aria-labelledby="collection-title">
    <div class="collection-head"><div><p class="eyebrow">الصف الثامن الفلسطيني</p><h2 id="collection-title">اختر تحدّيك</h2></div>
    <label class="filter">تصفية حسب الدرس والمفهوم<select id="game-filter"><option value="">كل التحديات</option>
    ${catalog.map(game => `<option value="${game.id}">${game.lesson} · ${game.concept}</option>`).join('')}</select></label></div>
    <div class="game-grid">${catalog.map(game => `<article class="game-card" data-card="${game.id}">
      <a href="${hrefFor(game.id)}" class="card-visual" tabindex="-1" aria-hidden="true">${illustration(game.id)}</a>
      <div class="card-body">
        <p class="tag">${game.concept}</p><h3>${game.title}</h3><p>${game.description}</p>
        <div class="card-action"><a class="button" href="${hrefFor(game.id)}" aria-label="العب ${game.title}">العب الآن</a><span>3 مهمات</span></div>
      </div>
    </article>`).join('')}</div>
  </section>`;
  root.querySelector('#game-filter').onchange = event => {
    root.querySelectorAll('[data-card]').forEach(card => {
      card.hidden = Boolean(event.target.value && card.dataset.card !== event.target.value);
    });
  };
}

async function showGame(game) {
  document.title = game.title + ' | عالم الألعاب العلمية';
  root.innerHTML = `<p class="loading" role="status">جارٍ تجهيز التحدي…</p>`;
  let module;
  try { module = await game.load(); } catch {
    root.innerHTML = `<section class="error-card"><h1>تعذّر تحميل اللعبة</h1><p>تأكّد من الاتصال وحاول تحميلها مجددًا.</p><button class="button" type="button">إعادة التحميل</button> <a href="${galleryUrl}">جميع الألعاب</a></section>`;
    root.querySelector('button').onclick = () => showGame(game);
    return;
  }
  const {missions, mount} = module;
  let level = 0;
  let running = false;
  let destroy;
  root.innerHTML = `<section class="game-page">
    <a class="breadcrumb" href="${galleryUrl}">جميع الألعاب</a>
    <header class="game-header">
      <div><p class="eyebrow">${game.lesson}</p><h1>${game.title}</h1><p>${game.description}</p></div>
      ${illustration(game.id)}
    </header>
    <div class="game-layout">
      <aside class="mission-side">
        <h2>المهمات</h2>
        <nav class="mission-nav" aria-label="مهمات اللعبة">${missions.map((mission, i) => `<button class="mission-item" type="button" data-mission="${i}"><span class="mission-index">${numeral.format(i + 1)}</span><span>${mission.title}</span><span class="mission-tick" aria-label="مكتملة" hidden>✓</span></button>`).join('')}</nav>
        <p id="game-progress" class="subtle"></p>
        <details class="instructions"><summary>كيف ألعب؟</summary><p>${game.instructions}</p><p><strong>هدف التحدي</strong> ${game.goal}</p></details>
        <section class="game-profile" aria-labelledby="profile-title">
          <h3 id="profile-title">حقيبة الإنجازات</h3>
          <p id="player-progress"></p>
          <form id="game-profile-form" hidden><label for="game-player">اسمك لحفظ النجوم</label><div class="profile-form"><input id="game-player" maxlength="70" required autocomplete="off"><button type="submit" class="button">حفظ</button></div></form>
        </section>
      </aside>
      <section class="arena" aria-labelledby="mission-title">
        <header class="arena-head"><div><p id="mission-number" class="eyebrow"></p><h2 id="mission-title" tabindex="-1"></h2></div><button id="restart" type="button" class="button pale" hidden>إعادة المهمة</button></header>
        <div id="game-board"></div>
        <p id="game-feedback" class="feedback" role="status" aria-live="polite" hidden></p>
        <div id="game-result" hidden></div>
      </section>
    </div>
  </section>`;

  const title = root.querySelector('#mission-title');
  const board = root.querySelector('#game-board');
  const feedback = root.querySelector('#game-feedback');
  const result = root.querySelector('#game-result');
  const restart = root.querySelector('#restart');
  const profile = root.querySelector('#game-profile-form');
  const buttons = [...root.querySelectorAll('[data-mission]')];

  function showAward() {
    const status = root.querySelector('#player-progress');
    profile.hidden = Boolean(player);
    if (player) {
      const snapshot = LabAchievements.snapshot();
      status.textContent = (snapshot.awards['game:' + game.id] ? '★ 3 نجوم لهذه اللعبة. ' : '★ 3 نجوم عند إكمال المهمات الثلاث لأول مرة. ') + bagSummary() + '.';
    } else {
      status.textContent = 'يمكنك اللعب ضيفًا. أضف اسمك لحفظ نجومك في الحقيبة.';
    }
  }

  function updateProgress() {
    const done = progress[game.id] || [];
    buttons.forEach((button, i) => {
      button.toggleAttribute('data-active', i === level);
      if (i === level) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
      button.querySelector('.mission-tick').hidden = !done.includes(i);
    });
    root.querySelector('#game-progress').textContent = `المهمات المكتملة: ${numeral.format(done.length)} من ${numeral.format(missions.length)}`;
    showAward();
  }

  function report(message, kind = 'info') {
    feedback.hidden = false;
    feedback.dataset.kind = kind;
    feedback.textContent = message;
    if (kind === 'error') tone('drop');
  }

  function complete(message) {
    if (!running) return;
    running = false;
    const done = new Set(progress[game.id] || []);
    done.add(level);
    progress[game.id] = [...done];
    saveProgress();
    const awarded = awardIfComplete(game, missions.length);
    updateProgress();
    tone('complete');
    report(message, 'success');
    const next = missions.findIndex((_, i) => !done.has(i));
    result.hidden = false;
    result.innerHTML = `<div class="result-card"><span class="result-mark" aria-hidden="true">✓</span><div><h3>${next === -1 ? 'أكملت التحدي' : 'تمت المهمة'}</h3><p>${awarded ? 'أضيفت 3 نجوم إلى حقيبة إنجازاتك.' : next === -1 && !player ? 'أضف اسمك لحفظ النجوم في الحقيبة.' : 'يمكنك مراجعة حلك أو إعادة اللعب.'}</p></div>
      <button type="button" class="button">${next === -1 ? 'العب من جديد' : 'المهمة التالية'}</button></div>`;
    result.querySelector('button').onclick = () => {
      if (next === -1) prepare(0, true);
      else prepare(next, true);
    };
    result.querySelector('button').focus();
  }

  function prepare(index, immediately = false) {
    destroy?.();
    destroy = undefined;
    LabAudio.stop();
    level = index;
    running = false;
    result.hidden = true;
    result.replaceChildren();
    feedback.hidden = true;
    restart.hidden = true;
    root.querySelector('#mission-number').textContent = `مهمة ${numeral.format(level + 1)} من ${numeral.format(missions.length)}`;
    title.textContent = missions[level].title;
    updateProgress();
    if (immediately) {
      start();
      title.focus();
    } else {
      board.innerHTML = `<div class="mission-intro">${illustration(game.id)}<div class="mission-brief"><h3>المهمة</h3><p>${missions[level].brief}</p>
        <h3>طريقة اللعب</h3><p>${game.instructions}</p><button type="button" class="button bright">ابدأ المهمة</button></div></div>`;
      board.querySelector('button').onclick = () => { start(); title.focus(); };
    }
  }

  function start() {
    running = true;
    restart.hidden = false;
    board.replaceChildren();
    destroy = mount(board, missions[level], {report, complete, tone});
  }

  profile.onsubmit = event => {
    event.preventDefault();
    const name = profile.querySelector('input').value.trim().slice(0, 70);
    if (!name) {
      profile.querySelector('input').focus();
      report('اكتب اسمك لحفظ الإنجاز.');
      return;
    }
    const earlier = getProgress(name);
    for (const [id, done] of Object.entries(progress)) earlier[id] = [...new Set([...(earlier[id] || []), ...done])];
    player = name;
    progress = earlier;
    writeSession('lab-student', player);
    writeSession('science-games-progress:', '{}');
    saveProgress();
    for (const item of catalog) awardIfComplete(item, 3);
    updateProgress();
    const status = root.querySelector('#player-progress');
    status.tabIndex = -1;
    status.focus();
  };
  buttons.forEach((button, i) => button.onclick = () => prepare(i));
  restart.onclick = () => prepare(level, true);
  awardIfComplete(game, missions.length);
  prepare(0);
}

if (selectedGame) showGame(selectedGame);
else showGallery();
