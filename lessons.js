/* Expand this registry to add a lesson without rewriting the original cover. */
const Lessons=(()=>{
 const semIcon='<path d="M10 12h40v38H10ZM10 22h40M20 6v10M40 6v10M20 32h8M32 32h8M20 41h8"/>';const icons={compounds:'<path d="M8 20h14v32H8ZM25 12h13v40H25ZM42 25h13v27H42ZM8 35h14M25 30h13M42 40h13"/>',bonds:'<circle cx="15" cy="18" r="8"/><circle cx="43" cy="18" r="8"/><circle cx="29" cy="43" r="8"/><path d="M22 18H35M19 25L25 36M39 25L33 36"/>',reaction:'<path d="M22 6H38M25 6V24L13 49Q11 55 18 55H43Q49 55 47 49L35 24V6M20 39H40"/><circle cx="43" cy="16" r="4"/><circle cx="14" cy="28" r="3"/>'};
 const games = {
   id: 'games',
   title: 'عالم الألعاب التعليمية',
   icon: '<path d="M18 20h24q8 0 11 10l5 13q2 7-4 9-4 2-8-3l-7-7H21l-7 7q-4 5-8 3-6-2-4-9l5-13q3-10 11-10Z"/><path d="M15 34h12m-6-6v12"/><circle cx="39" cy="34" r="2"/><circle cx="46" cy="29" r="2"/><circle cx="30" cy="8" r="3"/><path d="M30 11v9"/>'
 };
 function renderCard(item, index) {
   const isGame = item === games;
   const label = isGame || item.semester ? '' : `<span class="lesson-number">الدرس ${item.n}</span>`;
   const action = isGame ? 'aria-labelledby="games-card-title"' : item.semester ? `data-semester="${item.semester}"` : `data-lesson="${item.id}"`;
   return `<article class="lesson-card" data-catalog-card="${item.id||('semester-'+item.semester)}"${isGame ? ' data-effect-silent' : ''}>
     ${label}<svg viewBox="0 0 60 62" aria-hidden="true">${item.icon || icons[item.id]}</svg>
     <h3${isGame ? ' id="games-card-title"' : ''}>${item.title}</h3>
     ${item.text ? `<p>${item.text}</p>` : ''}
     <button type="button" ${action}>${item.semester?'افتح الدروس':'ابدأ الاستكشاف'}</button>
   </article>`;
 }
 const sem1=['microscopes','cell','division','reproduction','kinetic','potential','conservation','electronic','periodic','formula'];
 const sem2=['bonds','reaction','compounds','waves','sound','classification','kingdoms1','plantae','animalia'];
 const semesters=[{n:1,title:'الفصل الدراسي الأول',text:'الخلية والحياة، الطاقة وتحولاتها، المادة وتركيبها: عشرة دروس.',ids:sem1,first:1},{n:2,title:'الفصل الدراسي الثاني',text:'الروابط والتفاعلات والمركبات، الأمواج والصوت، وتنوع الكائنات الحية: تسعة دروس.',ids:sem2,first:11}];
 const builtin={bonds:{title:'الروابط الكيميائية',text:'انتقال إلكترونات، مشاركة، وروابط تصنع المواد.',open:()=>Bonds.open(student,back)},reaction:{title:'التفاعل الكيميائي ودلالاته',text:'لاحظ التغيّر، جرّب رقميًا، واستنتج الدليل.',open:()=>go(0)},compounds:{title:'أنواع المركبات الكيميائية',text:'أربع محطات: الحموض والقواعد والأملاح والأكاسيد.',open:()=>Compounds.open(student,back)}};
 let currentSemester=0;
 function lessonItem(id){const b=builtin[id];const d=window.UnitData&&UnitData[id];const sem=semesters.find(x=>x.ids.includes(id));const n=sem.first+sem.ids.indexOf(id);if(b)return {id,n,title:b.title,text:b.text,open:b.open};return {id,n,title:d.title,text:d.intro.split(/[.،]/)[0]+'.',icon:PacketIcons[id],open:()=>UnitLesson.open(id,student,back)};}
 const catalog=[...sem1,...sem2].map(lessonItem);
 function leave(){LabAudio.stop();clearTimeout(quizTransition);clearTimeout(introTimer);stopAudio();Effects.stop(false);atomsCleanup();atomsCleanup=()=>{};celebrationCleanup();Bonds.close();Compounds.close();UnitLesson.close();}
 function home(){leave();go(-1);}
 function shell(headingBadge,title,sub,cardsHtml,leftBtn){return `<header class="topbar"><span class="brand">◈ اكتشف: مختبر التصوّر العلمي</span>${leftBtn}<button class="secondary" id="catalog-home">العودة إلى الصفحة الرئيسية</button></header><main class="shell catalog-page"><section id="lesson-catalog" class="lesson-catalog" aria-labelledby="lesson-catalog-title"><div class="lesson-catalog-heading"><span class="badge">${headingBadge}</span><h1 id="lesson-catalog-title" tabindex="-1">${title}</h1><p>${sub}</p></div><div class="lesson-cards">${cardsHtml}</div></section></main>`;}
 function bindCommon(){document.querySelector('#catalog-home').onclick=home;window.scrollTo(0,0);document.querySelector('#lesson-catalog-title').focus({preventScroll:true});}
 function choose(fromEntry=false){if(!student.trim()){home();return;}leave();page=-2;currentSemester=0;app.innerHTML=shell('رحلاتك العلمية','أيّ فصل دراسي تريد اليوم؟','اختر الفصل ثم الدرس.',semesters.map(x=>renderCard({semester:x.n,title:x.title,text:x.text,icon:semIcon},0)).join('')+renderCard(games),'');bindCommon();document.querySelector('[data-catalog-card="games"]').onclick=()=>{window.location.assign('games/');};document.querySelectorAll('[data-semester]').forEach(b=>b.onclick=()=>list(+b.dataset.semester));}
 function list(n){if(!student.trim()){home();return;}leave();page=-2;currentSemester=n;const sem=semesters.find(x=>x.n===n);app.innerHTML=shell(sem.title,'أيّ اكتشاف ينتظرك اليوم؟','اختر درسًا وابدأ رحلتك.',sem.ids.map(id=>renderCard(catalog.find(c=>c.id===id),0)).join(''),'<button class="secondary" id="catalog-semesters">العودة إلى الفصول</button>');bindCommon();document.querySelector('#catalog-semesters').onclick=choose;document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>open(b.dataset.lesson));}
 function playDiscoverySong(){const player=document.createElement('audio');player.hidden=true;player.preload='none';player.dataset.discoverySong='';player.src='assets/audio/__ أغنية العلوم للأطفال _ هيا نتعلم ونكتشف مع نجومي __ _ رسوم متحركة 3D _اكسبلور _أطفا_MP3_16.mp3';document.querySelector('#lesson-catalog').append(player);const play=()=>{LabAudio.listen();return player.play();};player.onplay=()=>{if(!player.isConnected)player.pause();};play().catch(()=>{if(!player.isConnected)return;const retry=document.createElement('button');retry.type='button';retry.className='welcome-toggle';retry.dataset.effectSilent='';retry.textContent='تشغيل أغنية الاكتشاف';player.after(retry);retry.onclick=()=>play().then(()=>retry.remove()).catch(()=>{retry.textContent='تعذر تشغيل الأغنية؛ اضغط للمحاولة مجددًا';});});}
 function back(){if(currentSemester)list(currentSemester);else choose();}
 function open(id){const lesson=catalog.find(l=>l.id===id);if(!lesson)return;if(!student.trim()){const field=document.querySelector('#cover-student');field?.setCustomValidity('اكتب اسمك يا مبدع قبل اختيار الدرس');field?.reportValidity();field?.focus();return;}leave();lesson.open();window.scrollTo(0,0);}
 return {back,home,open,choose,list};
})();
