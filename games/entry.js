const ScienceGamesEntry = (() => {
  const icon = '<span class="science-game-icon" aria-hidden="true"></span>';
  function home() {
    return `<a class="teacher-guide-entry science-game-entry" data-effect-silent href="games/">${icon}عالم الألعاب العلمية</a>`;
  }
  function lesson(id) {
    return `<a class="teacher-guide-entry science-game-entry" data-effect-silent data-game-entry aria-haspopup="dialog" href="games/?game=${id}">${icon}تحدٍّ علمي</a>`;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('[data-game-entry]');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const dialog = document.createElement('dialog');
    if (!dialog.showModal) return;
    event.preventDefault();
    LabAudio.stop();
    dialog.className = 'teacher-guide-dialog science-game-dialog';
    dialog.setAttribute('aria-label', 'تحدٍّ علمي');
    dialog.innerHTML = '<header><strong>تحدٍّ علمي</strong><button type="button" class="secondary" data-effect-silent autofocus>العودة إلى الدرس</button></header><iframe title="ساحة التحدي العلمي"></iframe>';
    const frame = dialog.querySelector('iframe');
    const url = new URL(link.href);
    url.searchParams.set('embedded', '1');
    frame.src = url.href;
    dialog.querySelector('button').onclick = () => dialog.close();

    function closeFromGame(message) {
      if (message.origin === location.origin && message.source === frame.contentWindow && message.data === 'science-game-close') dialog.close();
    }

    window.addEventListener('message', closeFromGame);
    dialog.addEventListener('close', () => {
      window.removeEventListener('message', closeFromGame);
      dialog.remove();
      link.focus();
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
  });

  return {home, lesson};
})();
