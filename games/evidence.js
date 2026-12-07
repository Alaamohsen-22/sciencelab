export const missions = [
  {
    title: 'ملف الشواهد المفقودة',
    brief: 'اختلطت سجلات ثلاثة مشاهد. استخدم وصف كل ملف لإسناد سجلّين إليه، واترك سجلّ المشهد الآخر في الأرشيف.',
    files: [
      ['المسمار المتغيّر', 'تحوّل تدريجي عند وجود الماء والهواء.', 'طبقة الصدأ مادة تختلف عن الحديد في صفاتها.'],
      ['وعاء مغلق ببالون', 'دليل على انتقال ناتج إلى حيز أعلى الوعاء.', 'تمدد البالون دليل على تصاعد غاز في هذا المشهد.'],
      ['المحلولان الشفّافان', 'ابحث عن جسم صلب جديد ظهر في السائل.', 'الصلب الأبيض في المشهد هو راسب كلوريد الفضة.']
    ],
    records: [
      [2, 'بعد مزج محلولين، ظهرت جسيمات بيضاء في السائل.'],
      [0, 'مرّ وقت في المحاكاة قبل ظهور أي تغيّر على السطح.'],
      [1, 'تمدّد البالون أعلى الدورق.'],
      [-1, 'ظهر ضوء قوي لحظي ثم بقي مسحوق أبيض.'],
      [2, 'تجمّعت الجسيمات في قاع الوعاء.'],
      [1, 'شوهدت فقاعات ترتفع من السائل نحو عنق الدورق.'],
      [0, 'ظهرت طبقة بنية محمرة على سطح المسمار.']
    ],
    success: 'فرّقت بين غاز يصعد وصلب يترسب وطبقة تتكوّن مع الوقت. كل تفسير يستند إلى شواهد مختلفة.'
  },
  {
    title: 'حين يتشابه الدليل',
    brief: 'توجد تغيّرات في اللون والحرارة داخل السجلات. قارن السياق قبل اختيار الملف، فاللون وحده لا يحدّد ما حدث.',
    files: [
      ['لغز العيّنتين الغذائيّتين', 'سجل مقارنة بين عيّنتين بعد إضافة اليود.', 'تغيّر اللون في الخبز يدعم وجود النشا في العينة.'],
      ['دليل حراري', 'مشهد جمع بين قراءتين: الفقاعات ومؤشر حرارة نوعي.', 'الفقاعات تدعم تصاعد الغاز وارتفاع المؤشر يدل على انطلاق حرارة في المحاكاة.'],
      ['الكاشف الطبيعي', 'المادة نفسها تتغيّر باختلاف الوسط.', 'لون كاشف الملفوف يتغير بحسب الوسط في النموذج.']
    ],
    records: [
      [0, 'عند اختبار الخبز، ظهر بنفسجي غامق يميل إلى الأسود.'],
      [2, 'كاشف الملفوف ظهر أزرق مخضر إلى أخضر مع الوسط القاعدي في النموذج.'],
      [-1, 'تحوّل سطح مسمار مبلل إلى بني محمر بعد مرور وقت.'],
      [1, 'في مشهد الألمنيوم ظهرت فقاعات من السائل.'],
      [2, 'كاشف الملفوف ظهر أحمر مع الوسط الحمضي.'],
      [0, 'لم يظهر التغيّر نفسه في عينة الحليب.'],
      [1, 'في مشهد الألمنيوم ارتفع مؤشر الحرارة الرقمي.']
    ],
    success: 'استخدمت المقارنة والقراءات معًا. تغيّر اللون في الكاشف دليل على طبيعة الوسط، وتغيّره في اختبار اليود له دلالة مختلفة.'
  },
  {
    title: 'تدقيق التقرير الأخير',
    brief: 'ركّب تقريرًا لكل حادثة. طابق ملاحظة حقيقية مع الاستنتاج الذي تسمح به، واستبعد الاستنتاج الذي يتجاوز الدليل.',
    files: [
      ['الوميض والمادة البيضاء', 'اربط الوميض بما بقي بعده في مشهد المغنيسيوم.', 'الوميض ملاحظة مرئية، وأكسيد المغنيسيوم هو الناتج المفسَّر في المشهد.'],
      ['بالون الخارصين', 'فرّق بين رصد الغاز وتحديد هويته.', 'الفقاعات دليل على التصاعد، وتُفسَّر هوية الهيدروجين من التفاعل المدروس.'],
      ['ذرات في مواضع جديدة', 'قارن العدّ قبل الحركة وبعدها في نموذج الماء.', 'أعيد ترتيب الذرات وحُفظ عدد ذرات كل عنصر.']
    ],
    records: [
      [1, 'ملاحظة: ارتفع الغاز وتمدّد البالون.'],
      [2, 'ملاحظة: ظل العدد أربع ذرات هيدروجين وذرتَي أكسجين قبل الحركة وبعدها.'],
      [0, 'تفسير: تكوّن أكسيد المغنيسيوم الأبيض عند اتحاد المغنيسيوم مع الأكسجين.'],
      [-1, 'تفسير: رؤية الفقاعات وحدها تكفي لمعرفة هوية أي غاز.'],
      [0, 'ملاحظة: ظهر وميض ثم بقي صلب أبيض.'],
      [2, 'تفسير: أُعيد ترتيب الذرات في جزيئات الماء دون تغيير عددها.'],
      [1, 'تفسير: التفاعل المدروس ينتج الهيدروجين، وانتفاخ البالون يدعم تصاعد الغاز.']
    ],
    success: 'اكتمل التدقيق. الملاحظة تصف ما شاهدته، والاستنتاج يستخدم الملاحظة مع معرفة علمية لتفسيرها.'
  }
];

export function mount(board, mission, {report, complete, tone}) {
  let selected = null;
  const positions = mission.records.map(() => -1);
  let finished = false;
  let dragged = null;

  function paint(focus) {
    board.innerHTML = `<p class="mission-note">${mission.brief}</p>
      <div class="archive"><section><h3>سجلات الملاحظة</h3>
        <div class="record-pool">${mission.records.map(([, text], i) => positions[i] < 0 ? `<button class="record" type="button" draggable="${!finished}" data-record="${i}" aria-pressed="${i === selected}" ${finished ? 'disabled' : ''}>${text}</button>` : '').join('')}</div>
      </section>
      <section><h3>ملفات التحقيق</h3>
        <div class="case-list">${mission.files.map(([title, clue], i) => {
          const cards = positions.flatMap((file, j) => file === i ? [j] : []);
          return `<article class="case-file" data-drop="${i}"><div><h4>${title}</h4><p>${clue}</p></div>
            <ul>${cards.map(j => `<li><button class="placed-record" type="button" data-return="${j}" aria-label="استعد السجل: ${mission.records[j][1]}" ${finished ? 'disabled' : ''}>${mission.records[j][1]} <b aria-hidden="true">×</b></button></li>`).join('')}</ul>
            <button class="button pale add-record" type="button" data-add="${i}" ${finished ? 'disabled' : ''}>أضف سجلًا <bdi>${cards.length}/2</bdi></button>
          </article>`;
        }).join('')}</div>
      </section></div>
      <p class="board-caption" role="status">${selected === null ? 'حدّد سجلًا، ثم أضفه إلى الملف المناسب.' : 'السجل المحدد: ' + mission.records[selected][1]}</p>
      <div class="work-actions"><button type="button" class="button bright" data-verify ${finished ? 'disabled' : ''}>اعتمد التحقيق</button></div>`;
    if (focus) board.querySelector(focus)?.focus();
  }

  function place(record, file) {
    if (finished || !Number.isInteger(record) || positions[record] !== -1) return;
    if (positions.filter(id => id === file).length === 2) {
      return report('هذا الملف ممتلئ. اضغط سجلًا فيه لاستعادته إلى الأرشيف.', 'error');
    }
    positions[record] = file;
    selected = null;
    tone('pickup');
    paint(`[data-add="${file}"]`);
  }

  board.onclick = event => {
    if (finished) return;
    const button = event.target.closest('button');
    if (!button) return;
    const {record, add, return: recovered} = button.dataset;
    if (record !== undefined) {
      selected = selected === +record ? null : +record;
      paint(`[data-record="${record}"]`);
    } else if (add !== undefined) {
      if (selected === null) return report('حدّد سجلًا من الأرشيف أولًا.', 'info');
      place(selected, +add);
    } else if (recovered !== undefined) {
      positions[recovered] = -1;
      selected = +recovered;
      paint(`[data-record="${recovered}"]`);
    } else if ('verify' in button.dataset) {
      const incomplete = mission.files.findIndex((_, i) => positions.filter(id => id === i).length !== 2);
      if (incomplete >= 0) return report(`ملف «${mission.files[incomplete][0]}» ما زال بحاجة إلى سجلّين.`, 'error');
      const incorrect = positions.findIndex((file, i) => file >= 0 && mission.records[i][0] !== file);
      if (incorrect >= 0) {
        const [title, clue] = mission.files[positions[incorrect]];
        return report(`راجع الملف «${title}». ${clue} افحص هل يدعم كل سجل هذا الدليل.`, 'error');
      }
      finished = true;
      paint();
      complete(mission.success);
    }
  };
  board.ondragstart = event => {
    const record = event.target.closest('[data-record]');
    if (!record || finished) return;
    dragged = +record.dataset.record;
    event.dataTransfer.setData('text/plain', record.dataset.record);
    event.dataTransfer.effectAllowed = 'move';
  };
  board.ondragover = event => {
    if (dragged !== null && event.target.closest('[data-drop]')) event.preventDefault();
  };
  board.ondrop = event => {
    const target = event.target.closest('[data-drop]');
    if (dragged === null || !target) return;
    event.preventDefault();
    place(dragged, +target.dataset.drop);
    dragged = null;
  };
  board.ondragend = () => { dragged = null; };
  paint();
  return () => {
    board.onclick = board.ondragstart = board.ondragover = board.ondrop = board.ondragend = null;
  };
}
