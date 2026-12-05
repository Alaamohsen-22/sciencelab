/* Load the packet's visual activities on demand, leaving narration and lesson state in UnitLesson. */
const PacketModels = (() => {
  function add(container,id,kind) {
    const host = document.createElement('section');
    host.className = 'card packet-models';
    host.dataset.packetView = kind;
    host.innerHTML = '<p role="status">جارٍ تحميل النموذج…</p>';
    container.append(host);
    if (kind==='lab') {
      const jump = document.createElement('button');
      jump.className = 'secondary packet-jump';
      jump.type = 'button';
      jump.dataset.effectSilent = '';
      jump.textContent = 'افتح محاكاة أنشطة الرزمة ↓';
      jump.onclick = () => {
        host.scrollIntoView({block:'start'});
        (host.querySelector('[data-packet-activity]') || host).focus({preventScroll:true});
      };
      host.tabIndex = -1;
      container.closest('.shell').querySelector('.unit-heading').append(jump);
    }
    import('./lab.mjs?v=20261205').then(module => {
      if (!host.isConnected) return;
      if (kind==='lab') module.renderLab(host,id);
      else module.renderMap(host,id);
    }).catch(error=>{
      if (!host.isConnected) return;
      host.textContent = 'تعذّر تحميل النموذج. جرّب فتح المحطة مجددًا بعد التحقق من الاتصال.';
      console.error(error);
    });
  }
  return {add};
})();
