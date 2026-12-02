const TeacherGuideEntry = (() => {
  const icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 10v10M3 9v9c3-.7 6 0 9 2 3-2 6-2.7 9-2V9M2 6l10-4 10 4-10 4L2 6Z"/><path d="M7 8v3c2 1.5 8 1.5 10 0V8"/></svg>';

  function home() {
    return `<header class="teacher-guide-home-bar"><a class="teacher-guide-entry" data-effect-silent href="teacher-guide/">${icon}دليل المعلم</a>${ScienceGamesEntry.home()}</header>`;
  }

  function lesson(id) {
    return `<a class="teacher-guide-entry" data-effect-silent data-teacher-plan="${id}" aria-haspopup="dialog" href="teacher-guide/?lesson=${id}">${icon}إرشادات المعلم</a>`;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-teacher-plan]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') return;

    event.preventDefault();
    dialog.className = 'teacher-guide-dialog';
    dialog.setAttribute('aria-label', 'إرشادات المعلم');
    dialog.innerHTML = '<header><strong>إرشادات المعلم</strong><button type="button" class="secondary" data-effect-silent autofocus>إغلاق</button></header><iframe title="الخطة التدريسية"></iframe>';
    const frame = dialog.querySelector('iframe');
    const url = new URL(link.href);
    url.searchParams.set('embedded', '1');
    frame.src = url.href;
    dialog.querySelector('button').onclick = () => dialog.close();

    function closeFromPlan(message) {
      if (message.origin === location.origin && message.source === frame.contentWindow && message.data === 'teacher-guide-close') dialog.close();
    }

    window.addEventListener('message', closeFromPlan);
    dialog.addEventListener('close', () => {
      window.removeEventListener('message', closeFromPlan);
      dialog.remove();
      link.focus();
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  });

  return {home, lesson};
})();
