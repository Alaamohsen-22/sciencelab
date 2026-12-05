/* Comparative observations alongside the existing chemistry infographics. */
const PacketChemistry = (() => {
  const comparisons = {
    bonds: {
      title:'من نوع الرابطة إلى خواص المركّب',
      page:'٤٠–٤٢',
      prompt:'قارن عيّنات رقمية من ملح الطعام والسكر في الحالة الصلبة وفي محلول مائي. استدل بوجود أيونات قادرة على الحركة.',
      axis:['المادة','الحالة','التوصيل','التفسير'],
      cases:[
        ['ملح الطعام','صلب','لا في هذا المثال','الأيونات مثبتة في الشبكة البلورية.',false],
        ['ملح الطعام','محلول مائي','نعم','الأيونات تتحرك في المحلول وتنقل الشحنة.',true],
        ['سكر المائدة','صلب','لا في هذا المثال','لا توجد حوامل شحنة حرة في هذه العينة.',false],
        ['سكر المائدة','محلول مائي','لا في هذا المثال','يذوب السكر على شكل جزيئات متعادلة.',false]
      ]
    },
    reaction: {
      title:'قارن بين الشاهد والاستنتاج',
      page:'٤٢–٤٦',
      prompt:'اختر مشهدين من المختبر. ضع الملاحظات جنبًا إلى جنب، وحدّد حدود ما يمكن استنتاجه من كل شاهد.',
      axis:['المشهد','الملاحظة','الدليل','حدود التفسير'],
      cases:[
        ['البالون','تمدّد البالون','تكوّن غاز','التمدد دليل على الغاز. تحديد أن الناتج هيدروجين يعتمد على التفاعل المدروس.',true],
        ['الراسب','ظهر صلب أبيض','تكوّن راسب','الرصد يدل على صلب جديد. في المثال المدروس نوع الراسب كلوريد الفضة.',false],
        ['الألمنيوم','فقاعات وارتفاع مؤشر الحرارة','غاز وحرارة','يعرض المشهد مؤشرًا نوعيًا، دون قراءة عددية لدرجة الحرارة.',true],
        ['المغنيسيوم','وميض وبقي صلب أبيض','انبعاث ضوء','تتسق الشواهد مع تكوّن أكسيد المغنيسيوم في النموذج.',true]
      ]
    },
    compounds: {
      title:'خريطة الكواشف وشحنة المحلول',
      page:'٤٧–٥٣',
      prompt:'اختر محلولين وقارن نتيجة ورقتَي دوّار الشمس والتوصيل. التوصيل وحده لا يميّز الحمض من القاعدة.',
      axis:['المحلول','ورقة زرقاء','ورقة حمراء','التوصيل'],
      cases:[
        ['حمض الهيدروكلوريك','تصبح حمراء','تبقى حمراء','موصل بسبب الأيونات المتحركة.',true],
        ['هيدروكسيد الصوديوم','تبقى زرقاء','تصبح زرقاء','موصل بسبب الأيونات المتحركة.',true],
        ['كلوريد الصوديوم','تبقى زرقاء','تبقى حمراء','موصل بسبب الأيونات المتحركة.',true],
        ['ماء مقطّر','تبقى زرقاء','تبقى حمراء','توصيله ضعيف جدًا في هذا النموذج.',false]
      ]
    }
  };

  function add(container, id) {
    const data = comparisons[id];
    const section = document.createElement('section');
    section.className = 'card packet-chemistry';
    const options = data.cases.map((row,index)=>`<option value="${index}">${row[0]} · ${row[1]}</option>`).join('');
    section.innerHTML = `<h3>${data.title}</h3><p>${data.prompt}</p>
      <div class="packet-compare-controls">
        <label>الحالة الأولى<select data-packet-case="0">${options}</select></label>
        <label>الحالة الثانية<select data-packet-case="1">${options}</select></label>
      </div><div class="packet-compare-results" aria-live="polite"></div>
      <p class="packet-reference">المرجع: الرزمة التعليمية ٢٠٢٤، ص ${data.page}.</p>`;
    const choices = [...section.querySelectorAll('select')];
    const result = section.querySelector('.packet-compare-results');
    choices[1].selectedIndex = 1;

    function compare() {
      result.innerHTML = choices.map((input,index)=>{
        const row = data.cases[+input.value];
        const art = id === 'reaction'
          ? ['<path d="M73 49v-10Q50 10 90 6q40 4 17 33v10Z" fill="#a8d8e1" stroke="#1586a0" stroke-width="3"/>',
            '<path d="M61 12v44h58V12" fill="none" stroke="#1586a0" stroke-width="3"/><path d="M63 47h54v7H63Z" fill="#dceadf" stroke="#126b48" stroke-width="2"/>',
            '<path d="M69 13v42h42V13" fill="none" stroke="#1586a0" stroke-width="3"/><circle cx="84" cy="43" r="5" fill="#c2e7e1"/><circle cx="99" cy="27" r="6" fill="#c2e7e1"/>',
            '<path d="m91 6 5 19 17 3-16 7 2 19-12-14-17 8 8-17-13-12 19 3Z" fill="#f4c34f" stroke="#b47719" stroke-width="2"/>'][+input.value]
          : id === 'compounds'
            ? `<path d="M62 14h14v40H62Z" fill="${+input.value === 0 ? '#b9273e' : '#2172a0'}"/><path d="M104 14h14v40h-14Z" fill="${+input.value === 1 ? '#2172a0' : '#b9273e'}"/>`
            : `<path d="M22 18h17v36h101V18h18" fill="none" stroke="#126b48" stroke-width="3"/><circle cx="22" cy="18" r="7" fill="#126b48"/><circle cx="158" cy="18" r="7" fill="#126b48"/><circle cx="90" cy="53" r="11" fill="#f4c34f" opacity="${row[4]?1:.3}"/>`;
        return `<article class="packet-compare-reading"><h4>الحالة ${index===0?'الأولى':'الثانية'}</h4>
          <svg viewBox="0 0 180 66" aria-hidden="true">${art}</svg>
          <dl>${data.axis.map((label,i)=>`<div><dt>${label}</dt><dd>${row[i]}</dd></div>`).join('')}</dl></article>`;
      }).join('');
    }
    choices.forEach(choice=>{choice.onchange=compare;});
    compare();
    container.append(section);
  }
  return {add};
})();
