const probes = {
  paper: 'سجل دوّار الشمس',
  current: 'قراءة التوصيل',
  formula: 'كشف الصيغة',
  behavior: 'سجل السلوك الكيميائي'
};
const bins = {
  acid: 'حموض',
  base: 'قواعد',
  salt: 'أملاح',
  acidic: 'أكاسيد حمضية',
  basic: 'أكاسيد قاعدية',
  amphoteric: 'أكاسيد مترددة',
  neutral: 'أكاسيد متعادلة'
};

const samples = {
  hcl: {target:'acid', proofs:['paper','formula'], why:'يعطي حمض الهيدروكلوريك أيونات الهيدروجين في الماء.',
    paper:'الورقة الزرقاء تصبح حمراء.', current:'يوصّل المحلول الكهرباء؛ توجد أيونات متحركة.', formula:'HCl', behavior:'يُظهر سلوكًا حمضيًا في الماء.'},
  naoh: {target:'base', proofs:['paper','formula'], why:'يعطي هيدروكسيد الصوديوم أيونات الهيدروكسيل في الماء.',
    paper:'الورقة الحمراء تصبح زرقاء.', current:'يوصّل المحلول الكهرباء؛ توجد أيونات متحركة.', formula:'NaOH', behavior:'يتعادل مع الحمض، وينتج ملح وماء في المثال المدروس.'},
  nacl: {target:'salt', proofs:['formula'], why:'يتكوّن كلوريد الصوديوم من أيونات الصوديوم والكلوريد. المحلول المدروس متعادل ويوصل الكهرباء.',
    paper:'تحافظ الورقتان على لونيهما في المحلول المدروس.', current:'يوصّل المحلول الكهرباء؛ توجد أيونات متحركة.', formula:'NaCl', behavior:'ملح ذائب في الماء في هذا المثال.'},
  cao: {target:'basic', proofs:['paper','behavior'], why:'أكسيد الكالسيوم أكسيد قاعدي. يتكوّن هيدروكسيد الكالسيوم عند تفاعله مع الماء.',
    paper:'تتغيّر الورقة الحمراء إلى الأزرق عند اختبار الوسط الناتج في الماء.', current:'الفحص يقارن محاليل الشحنة الأولى فقط.', formula:'CaO', behavior:'يعطي وسطًا قاعديًا مع الماء في المثال المدروس.'},
  co2: {target:'acidic', proofs:['paper','behavior'], why:'ثاني أكسيد الكربون أكسيد حمضي. عند ذوبان جزء منه في الماء يتكوّن حمض الكربونيك.',
    paper:'يظهر أثر وسط حمضي على ورقة دوّار الشمس الزرقاء المبلّلة.', current:'الفحص يقارن محاليل الشحنة الأولى فقط.', formula:'CO₂', behavior:'يؤدي ذوبان جزء منه في الماء إلى تكوّن حمض الكربونيك.'},
  al2o3: {target:'amphoteric', proofs:['behavior','formula'], why:'أكسيد الألومنيوم متردد؛ يمكن أن يتفاعل مع حموض وقواعد في ظروف مناسبة.',
    paper:'فحص الورقة وحده لا يحدد سلوك هذه العينة.', current:'الفحص يقارن محاليل الشحنة الأولى فقط.', formula:'Al₂O₃', behavior:'يُظهر سلوكًا حمضيًا مع بعض القواعد وسلوكًا قاعديًا مع بعض الحموض.'},
  koh: {target:'base', proofs:['paper','formula'], why:'هيدروكسيد البوتاسيوم قاعدة تنتج أيونات الهيدروكسيل في الماء.',
    paper:'الورقة الحمراء تصبح زرقاء.', current:'يوصّل المحلول الكهرباء.', formula:'KOH', behavior:'تنتج أيونات الهيدروكسيل في الماء.'},
  mgcl2: {target:'salt', proofs:['formula'], why:'كلوريد المغنيسيوم ملح يتكوّن من أيون مغنيسيوم وأيونَي كلوريد.',
    paper:'لا يعتمد تصنيف هذا الملح على ورقة المؤشر وحدها.', current:'يوصّل المحلول الكهرباء؛ توجد أيونات متحركة.', formula:'MgCl₂', behavior:'تتفكك الوحدات الأيونية الذائبة إلى أيوناتها.'},
  no: {target:'neutral', proofs:['behavior','formula'], why:'أحادي أكسيد النيتروجين مثال على أكسيد متعادل في تصنيف الدرس.',
    paper:'هذه القراءة وحدها لا تكفي لتصنيف الأكسيد.', current:'لا ينطبق فحص التوصيل على هذه العينة.', formula:'NO', behavior:'أحادي أكسيد النيتروجين لا يُصنَّف أكسيدًا حمضيًا أو قاعديًا في درس المركبات.'}
};

export const missions = [
  {
    title:'شحنة المحاليل', brief:'ثلاث عينات مائية وميزانية خمسة فحوص. استخدم الكاشف أولًا حيث يفيدك. قد يتشابه التوصيل بين عينات مختلفة.',
    order:['nacl','hcl','naoh'], racks:['acid','base','salt'], tools:['paper','current','formula'], budget:5,
    success:'نجحت في فصل شحنة المحاليل. وجود أيونات متحركة يفسّر التوصيل في هذه الأمثلة، وتصنيف كل عينة يحتاج إلى دليل آخر.'
  },
  {
    title:'الأكاسيد خارج القاعدة', brief:'ثلاث عينات من الأكاسيد. صنّفها حسب السلوك الكيميائي. فحص الورقة قد يكون غير حاسم، ووصولك إلى الصيغة يستهلك نقطة.',
    order:['al2o3','co2','cao'], racks:['acidic','basic','amphoteric'], tools:['paper','formula','behavior'], budget:5,
    success:'نجحت في تمييز الأكسيد الحمضي والقاعدي والمتردد. أكسيد الألومنيوم مثال على حدود التعميم.'
  },
  {
    title:'تسليم الشحنة المختلطة', brief:'أربع عينات وخمسة فحوص فقط. قد تؤول عينتان إلى الرف نفسه في تحديات الفرز؛ افحص كل عينة على حدة.',
    order:['mgcl2','no','koh','hcl'], racks:['acid','base','salt','neutral','basic'], tools:['paper','formula','behavior'], budget:5,
    success:'وصلت الشحنة إلى رفوفها. اخترت بين الصيغة وأثر الكاشف والسلوك الكيميائي بحسب نوع العينة.'
  }
];

const letters = ['أ', 'ب', 'ج', 'د'];

export function mount(board, mission, {report, complete, tone}) {
  let selected = 0;
  let budget = mission.budget;
  const readings = mission.order.map(() => new Set());
  const placements = mission.order.map(() => null);
  let finished = false;
  let dragged = null;

  function paint(focus) {
    const sample = samples[mission.order[selected]];
    board.innerHTML = `<p class="mission-note">${mission.brief}</p>
      <div class="instrument-strip"><strong>فحوص متبقية <bdi id="budget">${budget} / ${mission.budget}</bdi></strong><progress value="${budget}" max="${mission.budget}" aria-label="رصيد الفحوص المتبقي"></progress></div>
      <div class="sorting-layout">
        <section><h3>العينات</h3><div class="samples">${mission.order.map((_, i) => `<button type="button" class="sample" draggable="${!finished}" data-sample="${i}" aria-pressed="${selected === i}" ${finished ? 'disabled' : ''}>
          <span class="tube" aria-hidden="true"></span><span><strong>العينة ${letters[i]}</strong><small>${placements[i] ? 'الرف: ' + bins[placements[i]] : 'بلا رف'}</small></span></button>`).join('')}</div></section>
        <section class="scanner"><h3>سجلّ العينة ${letters[selected]}</h3>
          <div class="probe-list">${mission.tools.map(tool => `<button type="button" class="button pale" data-probe="${tool}" ${finished || !budget || readings[selected].has(tool) ? 'disabled' : ''}>${probes[tool]}${readings[selected].has(tool) ? ' ✓' : ''}</button>`).join('')}</div>
          <div class="readings" id="readings" aria-live="polite">${readings[selected].size ? [...readings[selected]].map(tool => `<p><strong>${probes[tool]}</strong> ${tool === 'formula' ? `<bdi class="formula">${sample[tool]}</bdi>` : sample[tool]}</p>`).join('') : '<p>لم تفحص هذه العينة بعد.</p>'}</div>
        </section>
      </div>
      <section class="rack-section"><h3>رفوف التصنيف</h3><p class="subtle">حدّد العينة واضغط الرف، أو اسحب بطاقة العينة وأفلتها عليه.</p>
        <div class="racks">${mission.racks.map(type => {
          const matches = placements.flatMap((value, i) => value === type ? [letters[i]] : []);
          return `<button type="button" class="rack" data-rack="${type}" ${finished ? 'disabled' : ''}><strong>${bins[type]}</strong><small>${matches.length ? 'العينات: ' + matches.join('، ') : 'رف فارغ'}</small></button>`;
        }).join('')}</div>
      </section>
      <div class="work-actions"><button type="button" class="button bright" data-verify ${finished ? 'disabled' : ''}>سلّم الشحنة</button><button type="button" class="button pale" data-remove ${finished || !placements[selected] ? 'disabled' : ''}>أعد العينة المحددة</button></div>`;
    if (focus) board.querySelector(focus)?.focus();
  }

  function place(index, type) {
    selected = index;
    placements[index] = type;
    tone('pickup');
    paint(`[data-rack="${type}"]`);
    report(`نقلت العينة ${letters[index]} إلى رف ${bins[type]}.`);
  }

  board.onclick = event => {
    if (finished) return;
    const button = event.target.closest('button');
    if (!button) return;
    const {sample, probe, rack} = button.dataset;
    if (sample !== undefined) {
      selected = +sample;
      paint(`[data-sample="${selected}"]`);
    } else if (probe && budget > 0 && !readings[selected].has(probe)) {
      readings[selected].add(probe);
      budget--;
      tone('glass');
      paint('#readings');
      const output = board.querySelector('#readings');
      output.tabIndex = -1;
      output.focus();
      report(budget ? 'أضيفت نتيجة الفحص إلى سجل هذه العينة.' : 'نفد رصيد الفحوص. استخدم السجلات المتاحة، أو أعد المهمة لتجربة فحوص مختلفة.');
    } else if (rack) {
      place(selected, rack);
    } else if ('remove' in button.dataset) {
      placements[selected] = null;
      paint(`[data-sample="${selected}"]`);
      report(`عادت العينة ${letters[selected]} إلى منطقة الفرز.`);
    } else if ('verify' in button.dataset) {
      const unplaced = placements.indexOf(null);
      if (unplaced >= 0) return report(`العينة ${letters[unplaced]} ما زالت بلا رف.`, 'error');
      const unjustified = mission.order.findIndex((id, i) => !samples[id].proofs.some(key => readings[i].has(key)));
      if (unjustified >= 0) return report(`سجلّ العينة ${letters[unjustified]} لا يكفي للتصنيف. ${budget ? 'جرّب الصيغة أو الفحص الذي يكشف طبيعة الوسط.' : 'أعد المهمة وجرب فحصًا مختلفًا لهذه العينة.'}`, 'error');
      const incorrect = mission.order.findIndex((id, i) => placements[i] !== samples[id].target);
      if (incorrect >= 0) return report(`راجع العينة ${letters[incorrect]}. ${samples[mission.order[incorrect]].why}`, 'error');
      finished = true;
      paint();
      complete(mission.success);
    }
  };
  board.ondragstart = event => {
    const token = event.target.closest('[data-sample]');
    if (!token || finished) return;
    dragged = +token.dataset.sample;
    event.dataTransfer.setData('text/plain', token.dataset.sample);
    event.dataTransfer.effectAllowed = 'move';
  };
  board.ondragover = event => {
    if (dragged !== null && event.target.closest('[data-rack]')) event.preventDefault();
  };
  board.ondrop = event => {
    const target = event.target.closest('[data-rack]');
    if (dragged === null || !target) return;
    event.preventDefault();
    place(dragged, target.dataset.rack);
    dragged = null;
  };
  board.ondragend = () => { dragged = null; };
  paint();
  return () => {
    board.onclick = board.ondragstart = board.ondragover = board.ondrop = board.ondragend = null;
  };
}
