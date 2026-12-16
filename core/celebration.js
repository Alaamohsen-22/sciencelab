/* This preference changes reward decorations, not narration or lesson motion. */
const LabCelebration = (() => {
  const key = 'iktashif-celebration-visuals';
  let full = false;
  try { full = localStorage.getItem(key) === 'full'; } catch {}
  function paint() { document.body.classList.toggle('ikt-full-celebrations', full); }
  function setFull(value) {
    full = !!value;
    try { localStorage.setItem(key, full ? 'full' : 'light'); } catch {}
    paint();
  }
  addEventListener('storage', event => {
    if (event.key === key) { full = event.newValue === 'full'; paint(); }
  });
  paint();
  return {
    get full() { return full; },
    setFull,
    allowsMotion: () => full && !document.body.classList.contains('phase1-reduced') && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
})();
