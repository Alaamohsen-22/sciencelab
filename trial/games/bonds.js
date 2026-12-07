const elements = {
  H: {name: 'هيدروجين', capacity: 1},
  O: {name: 'أكسجين', capacity: 2},
  N: {name: 'نيتروجين', capacity: 3},
  C: {name: 'كربون', capacity: 4}
};

export const missions = [
  {
    title: 'إصلاح شبكة الماء', formula: 'H₂O',
    brief: 'وصلت ذرتا الهيدروجين ببعضهما أثناء تلف المخطط. افصل الوصلة الخاطئة وأعد بناء شبكة الماء المتصلة.',
    atoms: [['O', 50, 32], ['H', 24, 72], ['H', 76, 72]],
    initial: {'1-2': 1}, answer: {'0-1': 1, '0-2': 1},
    success: 'يرتبط الأكسجين بذرتَي هيدروجين برابطتين أحاديتين. في كل رابطة زوج إلكتروني مشترك.'
  },
  {
    title: 'استعادة مخطّط الأمونيا', formula: 'NH₃',
    brief: 'المخطط يربط النيتروجين بهيدروجين واحد برابطة ثنائية. أصلحه لتصبح جميع الذرات جزءًا من جزيء الأمونيا.',
    atoms: [['N', 50, 44], ['H', 50, 14], ['H', 24, 72], ['H', 76, 72]],
    initial: {'0-1': 2, '0-2': 1}, answer: {'0-1': 1, '0-2': 1, '0-3': 1},
    success: 'تشكّل ثلاث ذرات هيدروجين ثلاث روابط أحادية مع النيتروجين، ويبقى للنيتروجين زوج إلكتروني غير رابط.'
  },
  {
    title: 'تشغيل شبكة ثاني أكسيد الكربون', formula: 'CO₂',
    brief: 'يحتاج المخطّط النهائي إلى زوجين مشتركين على كل جانب من الكربون. عالج الوصلة بين ذرتَي الأكسجين ثم وازن الشبكة.',
    atoms: [['C', 50, 49], ['O', 18, 49], ['O', 82, 49]],
    initial: {'0-1': 1, '0-2': 1, '1-2': 1}, answer: {'0-1': 2, '0-2': 2},
    success: 'ذرة الكربون في الوسط، وبينها وبين كل ذرة أكسجين رابطة ثنائية. الروابط الثنائية تساوي أربعة أزواج مشتركة في الجزيء.'
  }
];

export function mount(board, mission, {report, complete, tone}) {
  let edges = {...mission.initial};
  let selected = null;
  let finished = false;
  const names = mission.atoms.map(([element], i) => elements[element].name + ' ' + (i + 1));
  board.innerHTML = `<p class="mission-note">${mission.brief} <bdi class="formula">${mission.formula}</bdi></p>
    <p class="subtle">الرسم يمثل مخطّط الروابط وعدد الأزواج المشتركة.</p>
    <div class="molecule-board" dir="ltr" aria-label="لوحة تركيب الروابط">
      <div class="bond-wires" aria-hidden="true"></div>
      ${mission.atoms.map(([element, x, y], i) => `<button type="button" class="atom atom-${element}" data-atom="${i}" style="--x:${x}%;--y:${y}%" aria-pressed="false"><span>${element}</span><small>${i + 1}</small></button>`).join('')}
    </div>
    <p class="board-caption" id="bond-status" role="status"></p>
    <ul class="atom-targets">${mission.atoms.map(([element], i) => `<li data-target="${i}"><bdi>${element}${i + 1}</bdi><span></span></li>`).join('')}</ul>
    <div class="work-actions"><button type="button" class="button bright" data-verify>اختبر الشبكة</button><button type="button" class="button pale" data-clear>أزل كل الروابط</button></div>`;

  const nodes = [...board.querySelectorAll('[data-atom]')];
  const wires = board.querySelector('.bond-wires');
  const targets = [...board.querySelectorAll('[data-target]')];
  const status = board.querySelector('#bond-status');

  function counts() {
    const totals = mission.atoms.map(() => 0);
    for (const [key, order] of Object.entries(edges)) {
      for (const index of key.split('-')) totals[index] += order;
    }
    return totals;
  }

  function paint() {
    wires.innerHTML = Object.entries(edges).map(([key, order]) => {
      const [first, second] = key.split('-').map(i => mission.atoms[i]);
      const [, x, y] = first;
      const dx = second[1] - x;
      const dy = (second[2] - y) * .6;
      const length = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      return `<span class="wire wire-${order}" style="--x:${x}%;--y:${y}%;--length:${length}%;--angle:${angle}rad"></span>`;
    }).join('');
    const totals = counts();
    nodes.forEach((node, i) => {
      const max = elements[mission.atoms[i][0]].capacity;
      node.setAttribute('aria-pressed', String(i === selected));
      node.setAttribute('aria-label', `${names[i]}، ${totals[i]} من ${max} أزواج مشتركة`);
      targets[i].querySelector('span').textContent = `${totals[i]} / ${max} زوج`;
      targets[i].dataset.state = totals[i] === max ? 'fit' : totals[i] > max ? 'over' : 'open';
    });
    const links = Object.entries(edges).map(([key, order]) => {
      const [a, b] = key.split('-');
      return `${names[a]} مع ${names[b]}: ${order === 1 ? 'أحادية' : 'ثنائية'}`;
    });
    status.textContent = (selected === null ? 'الروابط الحالية: ' : `اختر ذرة ثانية للربط مع ${names[selected]}. `) + (links.join('، ') || 'لا توجد روابط.');
  }

  nodes.forEach((node, i) => node.onclick = () => {
    if (finished) return;
    if (selected === null || selected === i) {
      selected = selected === null ? i : null;
      paint();
      return;
    }
    const key = [selected, i].sort().join('-');
    const next = ((edges[key] || 0) + 1) % 3;
    if (next) edges[key] = next;
    else delete edges[key];
    selected = null;
    tone('wire');
    paint();
  });

  board.querySelector('[data-clear]').onclick = () => {
    edges = {};
    selected = null;
    paint();
    report('الشبكة فارغة. ابدأ من الذرة المركزية.');
  };
  board.querySelector('[data-verify]').onclick = () => {
    const totals = counts();
    const over = totals.findIndex((count, i) => count > elements[mission.atoms[i][0]].capacity);
    const under = totals.findIndex((count, i) => count < elements[mission.atoms[i][0]].capacity);
    if (over >= 0) return report(`${names[over]} تحمل أزواجًا مشتركة أكثر مما يحتاجه هذا النموذج. خفّف إحدى روابطها.`, 'error');
    if (under >= 0) return report(`${names[under]} تحتاج إلى أزواج مشتركة إضافية في هذا الجزيء. راقب عدّادها.`, 'error');
    if (Object.entries(mission.answer).some(([key, order]) => edges[key] !== order) || Object.keys(edges).length !== Object.keys(mission.answer).length) {
      return report('بعض الروابط لا تتصل بالذرة المركزية كما يتطلب مخطّط هذا الجزيء. افحص أطراف كل رابطة.', 'error');
    }
    finished = true;
    board.querySelectorAll('button').forEach(button => { button.disabled = true; });
    complete(mission.success);
  };
  paint();
}
