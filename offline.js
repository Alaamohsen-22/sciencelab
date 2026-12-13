/* Entry-page control. Keeping the download explicit avoids using mobile data without asking. */
(() => {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return;
  const app = document.getElementById('app');
  const node = document.createElement('section');
  node.className = 'ikt-offline';
  node.setAttribute('aria-label','استخدام المختبر دون إنترنت');
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.effectSilent = '';
  const note = document.createElement('p');
  note.setAttribute('role','status');
  note.id = 'ikt-offline-status';
  button.setAttribute('aria-describedby',note.id);
  node.append(button,note);
  let pending = false, last = null, worker = null;
  const number = new Intl.NumberFormat('ar', {maximumFractionDigits:0, numberingSystem:'arab'});
  function paint() {
    if (pending || !worker || !last) return;
    const {ready,current,bytes} = last;
    button.hidden = current || !navigator.onLine;
    button.disabled = false;
    button.textContent = ready ? 'تحديث نسخة المختبر دون إنترنت' : 'حفظ المختبر للاستخدام دون إنترنت';
    note.textContent = current || (ready && !navigator.onLine)
      ? 'المختبر جاهز دون إنترنت على هذا المتصفح.'
      : navigator.onLine
        ? `${ready ? 'النسخة السابقة محفوظة. ' : ''}حوالي ${number.format(Math.ceil(bytes / 1e6))} م.ب. يُفضّل الاتصال بالواي فاي. انتظر رسالة الجاهزية قبل قطع الإنترنت.`
        : 'لم يُحفظ المختبر بعد. افتحه مع اتصال بالإنترنت لحفظه.';
    node.hidden = false;
  }
  function mount() {
    const form = document.getElementById('entry-form');
    if (form && !node.isConnected) form.after(node);
  }
  node.hidden = true;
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
  button.onclick = async () => {
    if (pending || !worker) return;
    pending = true;
    button.disabled = true;
    note.textContent = 'جارٍ حفظ الدروس والتجارب والتسجيلات…';
    try {
      const result = await tell('download', ({saved,bytes}) => {
        // Progress speech at most every 10%, even on fast connections.
        const percent = Math.min(99, Math.floor(saved / bytes * 10) * 10);
        const text = `جارٍ حفظ المختبر… ${number.format(percent)}٪`;
        if (percent && note.textContent !== text) note.textContent = text;
      });
      if (result.type === 'busy') throw new Error('حفظ المختبر جارٍ في تبويب آخر. انتظر قليلًا ثم حدّث الصفحة.');
      last = result;
      pending = false;
      paint();
    } catch (error) {
      pending = false;
      button.disabled = false;
      note.textContent = error.message.startsWith('حفظ المختبر') ? error.message : 'لم يكتمل الحفظ. تأكّد من الاتصال وتوفّر مساحة، ثم حاول مرة أخرى.';
    }
  };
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
