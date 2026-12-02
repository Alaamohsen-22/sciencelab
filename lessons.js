/* Expand this registry to add a lesson without rewriting the original cover. */
const Lessons=(()=>{
 const icons={compounds:'<path d="M8 20h14v32H8ZM25 12h13v40H25ZM42 25h13v27H42ZM8 35h14M25 30h13M42 40h13"/>',bonds:'<circle cx="15" cy="18" r="8"/><circle cx="43" cy="18" r="8"/><circle cx="29" cy="43" r="8"/><path d="M22 18H35M19 25L25 36M39 25L33 36"/>',reaction:'<path d="M22 6H38M25 6V24L13 49Q11 55 18 55H43Q49 55 47 49L35 24V6M20 39H40"/><circle cx="43" cy="16" r="4"/><circle cx="14" cy="28" r="3"/>'};
 const games = {
   id: 'games',
   title: 'عالم الألعاب التعليمية',
   icon: '<path d="M18 20h24q8 0 11 10l5 13q2 7-4 9-4 2-8-3l-7-7H21l-7 7q-4 5-8 3-6-2-4-9l5-13q3-10 11-10Z"/><path d="M15 34h12m-6-6v12"/><circle cx="39" cy="34" r="2"/><circle cx="46" cy="29" r="2"/><circle cx="30" cy="8" r="3"/><path d="M30 11v9"/>'
 };
 function renderCard(item, index) {
   const isGame = item === games;
   const label = isGame ? '' : `<span class="lesson-number">الدرس ${index + 1}</span>`;
   const action = isGame ? 'aria-labelledby="games-card-title"' : `data-lesson="${item.id}"`;
   return `<article class="lesson-card" data-catalog-card="${item.id}"${isGame ? ' data-effect-silent' : ''}>
     ${label}<svg viewBox="0 0 60 62" aria-hidden="true">${item.icon || icons[item.id]}</svg>
     <h3${isGame ? ' id="games-card-title"' : ''}>${item.title}</h3>
     ${item.text ? `<p>${item.text}</p>` : ''}
     <button type="button" ${action}>ابدأ الاستكشاف</button>
   </article>`;
 }
 const catalog=[{id:'bonds',title:'الروابط الكيميائية',text:'انتقال إلكترونات، مشاركة، وروابط تصنع المواد.',open:()=>Bonds.open(student,back)},{id:'reaction',title:'التفاعل الكيميائي ودلالاته',text:'لاحظ التغيّر، جرّب رقميًا، واستنتج الدليل.',open:()=>go(0)},{id:'compounds',title:'أنواع المركبات الكيميائية',text:'أربع محطات: الحموض والقواعد والأملاح والأكاسيد.',open:()=>Compounds.open(student,back)}];
 function leave(){LabAudio.stop();clearTimeout(quizTransition);clearTimeout(introTimer);stopAudio();Effects.stop(false);atomsCleanup();atomsCleanup=()=>{};celebrationCleanup();Bonds.close();Compounds.close();}
 function home(){leave();go(-1);}
 function choose(fromEntry=false){if(!student.trim()){home();return;}leave();page=-2;app.innerHTML=`<header class="topbar"><span class="brand">◈ مختبر اكتشف الافتراضي</span><button class="secondary" id="catalog-home">العودة إلى الصفحة الرئيسية</button></header><main class="shell catalog-page"><section id="lesson-catalog" class="lesson-catalog" aria-labelledby="lesson-catalog-title"><div class="lesson-catalog-heading"><span class="badge">رحلاتك العلمية</span><h1 id="lesson-catalog-title" tabindex="-1">أيّ اكتشاف ينتظرك اليوم؟</h1><p>اختر درسًا وابدأ رحلتك.</p></div><div class="lesson-cards">${catalog.map(renderCard).join('')}${renderCard(games)}</div></section></main>`;document.querySelector('#catalog-home').onclick=home;document.querySelector('[data-catalog-card="games"]').onclick=()=>{window.location.assign('games/');};document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>open(b.dataset.lesson));window.scrollTo(0,0);document.querySelector('#lesson-catalog-title').focus({preventScroll:true});if(fromEntry)playDiscoverySong();}
 function playDiscoverySong(){const player=document.createElement('audio');player.hidden=true;player.preload='none';player.dataset.discoverySong='';player.src='assets/audio/__ أغنية العلوم للأطفال _ هيا نتعلم ونكتشف مع نجومي __ _ رسوم متحركة 3D _اكسبلور _أطفا_MP3_16.mp3';document.querySelector('#lesson-catalog').append(player);const play=()=>{LabAudio.listen();return player.play();};player.onplay=()=>{if(!player.isConnected)player.pause();};play().catch(()=>{if(!player.isConnected)return;const retry=document.createElement('button');retry.type='button';retry.className='welcome-toggle';retry.dataset.effectSilent='';retry.textContent='تشغيل أغنية الاكتشاف';player.after(retry);retry.onclick=()=>play().then(()=>retry.remove()).catch(()=>{retry.textContent='تعذر تشغيل الأغنية؛ اضغط للمحاولة مجددًا';});});}
 function back(){choose();}
 function open(id){const lesson=catalog.find(l=>l.id===id);if(!lesson)return;if(!student.trim()){const field=document.querySelector('#cover-student');field?.setCustomValidity('اكتب اسمك يا مبدع قبل اختيار الدرس');field?.reportValidity();field?.focus();return;}leave();lesson.open();window.scrollTo(0,0);}
 return {back,home,open,choose};
})();
