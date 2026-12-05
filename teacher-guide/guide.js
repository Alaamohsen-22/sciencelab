(() => {
  const params = new URLSearchParams(location.search);
  const selected = teacherPlans.find(plan => plan.id === params.get('lesson'));
  const embedded = Boolean(selected && params.get('embedded') === '1' && window.parent !== window);
  const planList = document.querySelector('#plan-list');
  const title = document.querySelector('#guide-title');
  const semester = document.querySelector('#plan-semester');
  const grade = document.querySelector('#plan-grade');
  const unit = document.querySelector('#plan-unit');
  const search = document.querySelector('#plan-search');
  const planCount = document.querySelector('#plan-count');
  const labels = ['المرحلة', 'الزمن', 'الهدف', 'الاستراتيجية', 'إجراءات المعلم', 'نشاط المتعلم', 'التقويم'];
  const number = new Intl.NumberFormat('ar-PS');
  const semNames = {1: 'الفصل الأول', 2: 'الفصل الثاني'};
  const baseOrder = {bonds: 11, reaction: 12, compounds: 13};
  const catalog = teacherPlans.map(plan => ({grade: 'الصف الثامن', unit: 'الكيمياء', semester: 2, ...plan}))
    .map(plan => ({...plan, order: plan.order || baseOrder[plan.id] || 99, semesterName: semNames[plan.semester]}))
    .sort((a, b) => a.order - b.order);

  function definitionList(items) {
    return `<dl class="plan-facts">${Object.entries(items).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  }

  function planBody(plan) {
    const tableRows = plan.rows.map(row => `<tr>${row.map((cell, i) => {
      const value = i === 1 ? `${number.format(cell)} د` : cell;
      return i === 0 ? `<th scope="row">${value}</th>` : `<td>${value}</td>`;
    }).join('')}</tr>`).join('');
    return `<div class="plan-body">
      ${definitionList({'الصف': plan.grade + ' الفلسطيني', 'المبحث': 'العلوم والحياة · ' + plan.semesterName, 'الوحدة': plan.unit, 'الزمن المقترح': plan.duration})}
      <section><h3>نواتج التعلم</h3>${definitionList(plan.outcomes)}</section>
      <section><h3>التحضير للحصة</h3>${definitionList({'المعارف السابقة': plan.prerequisites, 'التهيئة والتمهيد': plan.warmup, 'الوسائل التعليمية': plan.materials, 'استراتيجيات التدريس': plan.strategies, 'توظيف الصوت والرسم والمحاكاة': plan.media})}</section>
      <section><h3 id="stages-${plan.id}">إجراءات التنفيذ</h3>
        <div class="table-scroll" tabindex="0" role="region" aria-labelledby="stages-${plan.id}">
          <table><thead><tr>${labels.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${tableRows}</tbody></table>
        </div>
      </section>
      <section><h3>أسئلة التوقع والاستقصاء والتفكير الناقد</h3><ul>${plan.inquiry.map(item => `<li>${item}</li>`).join('')}</ul></section>
      <section><h3>التقويم</h3>${definitionList(plan.assessment)}</section>
      <section><h3>المتابعة وغلق الدرس</h3>${definitionList({'نشاط علاجي': plan.remediation, 'نشاط إثرائي': plan.enrichment, 'غلق الدرس': plan.closure, 'تأمل المعلم بعد الحصة': plan.reflection})}</section>
    </div>`;
  }

  function renderPlan(plan, standalone) {
    return `<article class="plan" id="plan-${plan.id}">
      <h3 class="print-plan-title">${plan.title}</h3>
      <details ${standalone ? 'open' : ''}><summary>
        <span class="plan-name">${plan.title}</span>
        <span class="plan-meta">${plan.duration} · ${plan.focus}</span>
      </summary>${planBody(plan)}</details>
      ${standalone ? '' : `<div class="plan-actions">
        <a class="action" href="?lesson=${plan.id}">فتح الخطة والطباعة</a>
        <a class="action" href="pdf/${plan.id}.pdf" download>تحميل الخطة PDF</a>
      </div>`}
    </article>`;
  }

  function normalize(value) {
    return value.trim().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');
  }

  function filterPlans() {
    const words = normalize(search.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const plan of catalog) {
      const text = normalize(`${plan.title} ${plan.grade} ${plan.unit}`);
      const match = (!semester.value || semester.value === plan.semesterName) && (!grade.value || grade.value === plan.grade) && (!unit.value || unit.value === plan.unit) && words.every(word => text.includes(word));
      document.querySelector('#plan-' + plan.id).hidden = !match;
      if (match) count++;
    }
    planCount.textContent = count ? `الخطط المعروضة: ${number.format(count)} من ${number.format(catalog.length)}` : 'لا توجد خطة تطابق البحث. جرّب كلمات أخرى أو غيّر التصفية.';
  }

  if (selected) {
    document.body.classList.add('standalone');
    if (embedded) document.body.classList.add('embedded');
    const plan = catalog.find(item => item.id === selected.id);
    title.textContent = plan.title;
    document.title = plan.title + ' | دليل المعلم';
    document.querySelector('#guide-lead').textContent = plan.focus;
    const download = document.querySelector('#download-guide');
    download.href = 'pdf/' + plan.id + '.pdf';
    download.textContent = 'تحميل الخطة PDF';
    download.insertAdjacentHTML('afterend', '<button class="action" type="button" data-print>طباعة الخطة</button>');
    const back = document.querySelector('#open-plans');
    back.href = './#plans';
    back.textContent = 'عرض الدليل الكامل';
    if (embedded) {
      back.target = '_blank';
      back.rel = 'noopener';
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape') parent.postMessage('teacher-guide-close', location.origin);
      });
    }
    planList.innerHTML = renderPlan(plan, true);
    document.querySelector('[data-print]').onclick = () => window.print();
  } else {
    planList.innerHTML = catalog.map(plan => renderPlan(plan, false)).join('');
    for (const [select, key] of [[semester, 'semesterName'], [grade, 'grade'], [unit, 'unit']]) {
      select.replaceChildren(select.options[0], ...[...new Set(catalog.map(plan => plan[key]))].map(value => new Option(value)));
      select.addEventListener('change', filterPlans);
    }
    search.addEventListener('input', filterPlans);
    search.form.onsubmit = event => event.preventDefault();
    filterPlans();
  }

  let collapsed = [];
  window.addEventListener('beforeprint', () => {
    collapsed = [...planList.querySelectorAll('details:not([open])')];
    collapsed.forEach(details => { details.open = true; });
  });
  window.addEventListener('afterprint', () => {
    collapsed.forEach(details => { details.open = false; });
    collapsed = [];
  });
})();
