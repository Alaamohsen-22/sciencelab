/* Downloads are opt-in and keep student work separate from site assets. */
(() => {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return;
  const app = document.getElementById('app');
  const lessons = {
    bonds:'الروابط الكيميائية',
    reaction:'التفاعل الكيميائي ودلالاته',
    compounds:'أنواع المركبات الكيميائية',
  };
  const packLabels = {full:'المختبر', ...lessons};
  const number = new Intl.NumberFormat('ar', {maximumFractionDigits:0, numberingSystem:'arab'});
  let pending = '', last = null, worker = null;
  const rows = {};
  function row(pack) {
    const wrap = document.createElement('section');
    wrap.className = 'ikt-offline';
    wrap.setAttribute('aria-label', `حفظ ${packLabels[pack]} دون إنترنت`);
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.effectSilent = '';
    button.dataset.savePack = pack;
    const note = document.createElement('p');
    note.setAttribute('role','status');
    note.id = pack === 'full' ? 'ikt-offline-status' : 'ikt-offline-status-' + pack;
    button.setAttribute('aria-describedby',note.id);
    button.onclick = () => save(pack);
    wrap.hidden = true;
    wrap.append(button,note);
    rows[pack] = {wrap, button, note};
    return wrap;
  }
  const home = row('full');
  const packs = document.createElement('details');
  packs.className = 'ikt-offline-packs';
  const summary = document.createElement('summary');
  summary.textContent = 'حفظ درس واحد دون إنترنت';
  packs.append(summary);
  Object.keys(lessons).forEach(id => packs.append(row(id)));
  const disabled = new Set();
  function paint() {
    if (!worker || !last) return;
    const state = last.state || {full:last};
    packs.hidden = !last.state;
    for (const [id, {wrap, button, note}] of Object.entries(rows)) {
      const info = state[id];
      if (!info) continue;
      const {ready,current,bytes} = info;
      const name = packLabels[id];
      const available = navigator.onLine;
      wrap.hidden = false;
      button.hidden = current || !available;
      button.disabled = !!pending;
      button.textContent = ready ? `تحديث ${name} دون إنترنت` : `حفظ ${name} للاستخدام دون إنترنت`;
      if (pending === id) continue;
      note.textContent = current || (ready && !available)
        ? (id === 'full' ? 'المختبر جاهز دون إنترنت على هذا المتصفح.' : `الدرس جاهز دون إنترنت: ${name}.`)
        : available
          ? `${ready ? 'النسخة السابقة محفوظة. ' : ''}حوالي ${number.format(Math.ceil(bytes / 1e6))} م.ب. يُفضّل الاتصال بالواي فاي. انتظر رسالة الجاهزية قبل قطع الإنترنت.`
          : (id === 'full' ? 'المختبر غير محفوظ. اتصل بالإنترنت لحفظه.' : `لم يُحفظ درس ${name}. اتصل بالإنترنت لحفظه.`);
    }
    for (const id of Object.keys(lessons)) {
      const button = app.querySelector(`[data-lesson="${id}"]`);
      if (!button) continue;
      const resume = app.querySelector(`[data-resume-lesson="${id}"]`);
      const unavailable = !navigator.onLine && last.state && (state.full.ready || Object.values(state).some(x => x.ready)) && !state[id]?.ready;
      if (resume) resume.disabled=!!unavailable;
      if (unavailable && !button.disabled) {
        button.disabled = true;
        button.dataset.offlineUnavailable = '';
        const hint = document.createElement('p');
        hint.dataset.offlineNotice = '';
        hint.textContent = 'هذا الدرس غير محفوظ. افتحه عند الاتصال بالإنترنت.';
        button.after(hint);
        disabled.add(button);
      } else if (!unavailable && disabled.has(button)) {
        button.disabled = false;
        delete button.dataset.offlineUnavailable;
        button.parentElement.querySelector('[data-offline-notice]')?.remove();
        disabled.delete(button);
      }
    }
    for (const button of disabled) if (!button.isConnected) disabled.delete(button);
  }
  function mount() {
    const form = document.getElementById('entry-form');
    if (form && !home.isConnected) form.after(home);
    const catalog = document.getElementById('lesson-catalog');
    if (catalog && !packs.isConnected) { catalog.append(packs); paint(); }
  }
  new MutationObserver(mount).observe(app,{childList:true});
  mount();
  function tell(command, progress) {
    return new Promise((resolve,reject) => {
      const channel = new MessageChannel();
      let timer;
      function end(error, value) {
        clearTimeout(timer);
        channel.port1.close();
        error ? reject(error) : resolve(value);
      }
      function refresh() { clearTimeout(timer); timer = setTimeout(() => end(new Error('Offline request timed out')), 90000); }
      channel.port1.onmessage = ({data}) => {
        if (data.type === 'progress') { refresh(); progress?.(data); }
        else if (data.type === 'error') end(new Error('Offline request failed'));
        else end(null,data);
      };
      refresh();
      worker.postMessage(command,[channel.port2]);
    });
  }
  async function check() {
    if (pending || !worker) return;
    try { last = await tell('status'); paint(); } catch {}
  }
  async function save(pack) {
    if (pending || !worker) return;
    pending = pack;
    const {note} = rows[pack];
    note.textContent = 'جارٍ حفظ المحتوى والتجارب والتسجيلات…';
    paint();
    try {
      // Keep the old full-download message compatible during service-worker updates.
      const result = await tell(pack === 'full' ? 'download' : {type:'download',pack}, ({saved,bytes}) => {
        const percent = Math.min(99, Math.floor(saved / bytes * 10) * 10);
        const text = `جارٍ الحفظ… ${number.format(percent)}٪`;
        if (percent && note.textContent !== text) note.textContent = text;
      });
      if (result.type === 'busy') throw new Error('busy');
      last = result;
      pending = '';
      paint();
    } catch (error) {
      pending = '';
      paint();
      note.textContent = error.message === 'busy' ? 'الحفظ جارٍ في تبويب آخر. انتظر ثم حاول مرة أخرى.' : 'لم يكتمل الحفظ. تأكّد من الاتصال وتوفّر مساحة، ثم حاول مرة أخرى.';
    }
  }
  addEventListener('online', () => { paint(); check(); });
  addEventListener('offline', paint);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    worker = navigator.serviceWorker.controller || worker;
    check();
  });
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'}).then(async () => {
    worker = navigator.serviceWorker.controller || (await navigator.serviceWorker.ready).active;
    check();
  }).catch(() => {});
})();
