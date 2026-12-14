/* Adaptive learning paths by student level. Additive layer over the learning-events bus:
   measures a starting level per lesson, then simplifies or challenges as answers arrive.
   Nothing is saved: the level lives in memory for this visit only. */
const LabAdaptive=(()=>{
 const NAMES={1:'مبتدئ',2:'متوسط',3:'متقدم'};
 const LESSON_NAMES={bonds:'الروابط الكيميائية',reaction:'التفاعل الكيميائي ودلالاته',compounds:'أنواع المركبات الكيميائية'};
 const levels={},startLevels={},enriched={},streaks={};
 let badge=null,sweepQueued=false;

 const PLACEMENT={
  bonds:[
   {text:'ما الرابطة الكيميائية؟',options:['قوة تربط الذرات أو الأيونات في المواد','اختفاء الذرات عند خلط المواد','تغيّر أسماء العناصر'],correct:0},
   {text:'ذرة فقدت إلكترونًا من مستواها الأخير تصبح…',options:['أيونًا موجب الشحنة','أيونًا سالب الشحنة','متعادلة تمامًا'],correct:0},
   {text:'في جزيء H₂ ترتبط الذرتان بـ…',options:['مشاركة زوج إلكتروني واحد بينهما','انتقال إلكترون كامل من ذرة إلى أخرى','تجاذب بين أيونين موجبين'],correct:0}
  ]
 };

 const REMEDIAL={
  bonds:{
   1:'ببساطة: لليثيوم إلكترون واحد زائد، والفلور ينقصه إلكترون واحد. يعطي الليثيوم إلكترونه للفلور تمامًا، فيصبح Li⁺ موجبًا وF⁻ سالبًا، ثم يتجاذبان. تذكّر: الفقد يعني شحنة موجبة، والكسب يعني شحنة سالبة.',
   2:'ببساطة: المغنيسيوم عنده إلكترونان زائدان، وكل ذرة كلور تحتاج إلكترونًا واحدًا فقط. لذلك يوزّع المغنيسيوم إلكترونيه على ذرتَي كلور، فيصبح Mg²⁺ ومعه أيونا Cl⁻، وتتعادل الشحنات في الصيغة MgCl₂.',
   3:'ببساطة: لا أحد يتنازل هنا؛ كل ذرة هيدروجين تضع إلكترونها في زوج مشترك بينهما. الزوج المشترك الواحد يعني رابطة تساهمية أحادية: H–H.',
   4:'ببساطة: كل ذرة أكسجين تحتاج إلكترونين، لذلك لا يكفي زوج واحد؛ تتشارك الذرتان بزوجين. كل خط في O=O يمثّل زوجًا مشتركًا، فالرابطة ثنائية.',
   5:'ببساطة: الكربون يحتاج أربعة إلكترونات، وكل ذرة هيدروجين تشارك بإلكترون واحد. أربع ذرات هيدروجين مع أربعة أزواج مشتركة تعطي أربع روابط أحادية حول الكربون: CH₄.',
   6:'قارن بهدوء: في الرابطة الأيونية يوجد فقد وكسب كامل للإلكترونات وتتكوّن أيونات مشحونة؛ أما في التساهمية فمشاركة بأزواج إلكترونية دون شحنات.',
   default:'تذكّر القاعدة الذهبية: إذا انتقل إلكترون كامل من ذرة إلى أخرى فالرابطة أيونية، وإذا تشاركت الذرتان بالإلكترونات فالرابطة تساهمية.'
  },
  reaction:{
   2:'ببساطة: الطبقة البنية المحمرة مادة جديدة اسمها الصدأ، تختلف تمامًا عن الحديد اللامع. كلما تكوّنت مادة جديدة فما حدث تفاعل كيميائي، وليس تغيّرًا في الشكل فقط.',
   3:'ببساطة: الذرات نفسها لا تختفي ولا تتحول إلى عنصر آخر؛ الروابط بينها هي التي تُعاد ترتيبها، فتظهر مادة جديدة بصفات جديدة.',
   4:'ببساطة: الذرات محفوظة: عدد ذرات كل عنصر قبل التفاعل يساوي عددها بعده، لذلك يستقر الميزان فقط عندما تتساوى الذرات في الطرفين.',
   5:'ببساطة: نوازن المعادلة بتغيير الأرقام الكبيرة أمام الصيغ (المعاملات) فقط؛ أما تغيير الصيغة نفسها فيغيّر هوية المادة، وهذا غير مسموح.',
   6:'ببساطة: راقب البالون: نفخه الغاز المتصاعد من تفاعل الخارصين مع الحمض. تصاعد غاز عند تفاعل مادتين دليل على تفاعل كيميائي.',
   7:'ببساطة: تصاعد الغاز وارتفاع الحرارة معًا دليلان على حدوث تفاعل كيميائي؛ لاحظهما في التجربة ثم اختر إجابتك.',
   8:'ببساطة: تغيّر اللون دليل على تفاعل كيميائي: اليود يغيّر لون النشا في الخبز، وهذا تغيّر في المادة نفسها وليس في شكلها فقط.',
   9:'ببساطة: الراسب مادة صلبة جديدة تظهر عند خلط محلولين. ظهور مادة جديدة يعني حدوث تفاعل كيميائي.',
   10:'ببساطة: ماء الملفوف الأحمر كاشف طبيعي: يتغير لونه مع الحمض باتجاه ومع القاعدة باتجاه آخر، فيدلّنا على نوع المادة.',
   11:'ببساطة: الوميض والحرارة والمادة البيضاء الجديدة (أكسيد المغنيسيوم) كلها أدلة على تفاعل كيميائي.',
   default:'اسأل نفسك دائمًا: هل تكوّنت مادة جديدة؟ غاز يتصاعد، لون يتغيّر، راسب يظهر، حرارة أو وميض — كلها أدلة على تفاعل كيميائي.'
  },
  compounds:{
   1:'ببساطة: الحموض طعمها حامض مثل الليمون (ولا نتذوق المواد في المختبر أبدًا)، وتحوّل ورقة دوار الشمس الزرقاء إلى الحمراء، وتعطي أيونات H⁺ في الماء.',
   2:'ببساطة: القواعد مثل محاليل الصابون، وتحوّل ورقة دوار الشمس الحمراء إلى الزرقاء، وتعطي أيونات OH⁻ في الماء. لا نلمسها ولا نتذوقها؛ نستخدم الكواشف.',
   3:'ببساطة: عند تعادل حمض مع قاعدة يتكوّن ملح وماء: يتحد H⁺ مع OH⁻ ليكوّنا الماء، وتبقى أيونات الملح في المحلول، ثم تظهر بلورات الملح بعد تبخير الماء.',
   4:'ببساطة: الأكسيد مركب من الأكسجين وعنصر آخر. أكاسيد الفلزات غالبًا قاعدية، وأكاسيد اللافلزات غالبًا حمضية، وبعضها متردد مثل أكسيد الألومنيوم.',
   default:'ثلاث خطوات للتصنيف: لاحظ أثر المادة في ورقة دوار الشمس، وتأمّل أيوناتها في الماء، ثم صنّفها: حمض أم قاعدة أم ملح أم أكسيد.'
  }
 };

 const CHALLENGES={
  bonds:{text:'تحدٍّ للمتقدمين: المغنيسيوم (توزيعه 2، 8، 2) يتفاعل مع الأكسجين (توزيعه 2، 6). ما الصيغة الناتجة ونوع الرابطة؟',options:['MgO برابطة أيونية','MgO₂ برابطة تساهمية','Mg₂O برابطة أيونية'],correct:0,explain:'يفقد Mg إلكترونين وتكتسبهما O، فتتعادل الشحنات بنسبة 1 إلى 1 برابطة أيونية: MgO.'},
  reaction:{text:'تحدٍّ للمتقدمين: في المعادلة الموزونة N₂ + 3H₂ → 2NH₃، إذا بدأنا بثلاث جزيئات N₂، فكم جزيء H₂ نحتاج؟',options:['9','3','6'],correct:0,explain:'كل جزيء N₂ يحتاج ثلاث جزيئات H₂؛ إذن 3 × 3 = 9 جزيئات هيدروجين.'},
  compounds:{text:'تحدٍّ للمتقدمين: محلول مجهول حوّل ورقة دوار الشمس الحمراء إلى الزرقاء. أي المواد التالية يُرجّح أن يكون؟',options:['KOH','HCl','NaCl'],correct:0,explain:'تحويل الورقة الحمراء إلى الزرقاء من صفات القواعد؛ وKOH قاعدة، بينما HCl حمض وNaCl ملح متعادل.'}
 };

 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;n.dataset.adaptiveUi='';n.dataset.phase2Ui='';return n;}
 function lessonActive(lesson){
  if(lesson==='bonds')return !!document.querySelector('.bond-lesson');
  if(lesson==='compounds')return !!document.querySelector('.cp-lesson');
  return !document.querySelector('.bond-lesson,.cp-lesson,.cover,#lesson-catalog')&&typeof page==='number'&&page>=0;
 }
 function hostCard(origin){return origin?.isConnected?origin.closest('article,.card,.quiz-item,section,fieldset'):null;}
 function insertAfter(origin,node){const host=hostCard(origin),content=document.querySelector('#content');if(host?.parentElement)host.after(node);else content?.append(node);}
 function levelName(lesson){return NAMES[levels[lesson]]||'';}

 function mountBadge(){
  if(badge?.isConnected)return;
  badge=el('div','adaptive-badge');badge.setAttribute('role','status');badge.setAttribute('aria-live','polite');badge.hidden=true;document.body.append(badge);
 }
 function paintBadge(lesson,changed=''){
  mountBadge();
  if(!lesson||!levels[lesson]||!lessonActive(lesson)){badge.hidden=true;return;}
  const content=document.querySelector('#app #content');
  if(content&&badge.parentElement!==content.parentElement)content.before(badge);
  badge.hidden=false;const level=String(levels[lesson]);
  if(badge.dataset.level!==level||!badge.querySelector('.adaptive-badge-text')||changed){
   badge.dataset.level=level;
   badge.replaceChildren(el('span','adaptive-badge-dot'),el('span','adaptive-badge-text','مستواك الآن: '+levelName(lesson)));
   if(changed){const note=el('span','adaptive-badge-change',changed);badge.append(note);badge.classList.remove('adaptive-pulse');void badge.offsetWidth;badge.classList.add('adaptive-pulse');}
  }
 }
 function currentLesson(){if(typeof LabLearning==='undefined')return null;const c=LabLearning.context();return LESSON_NAMES[c.lesson]?c.lesson:null;}

 function setLevel(lesson,level,note=''){
  const before=levels[lesson];levels[lesson]=Math.max(1,Math.min(3,level));
  if(!(lesson in startLevels))startLevels[lesson]=levels[lesson];
  paintBadge(lesson,note||(before&&before!==levels[lesson]?(levels[lesson]>before?'↑ ارتفع مستواك!':'سنبسّط الشرح قليلًا'):''));
 }

 function reviewCard(d){
  document.querySelectorAll('.adaptive-review').forEach(n=>n.remove());
  const isTest=(d.lesson==='reaction'&&d.page===13)||(d.lesson==='bonds'&&d.page===8)||(d.lesson==='compounds'&&(d.page===0||d.page===6));
  const map=REMEDIAL[d.lesson]||{},text=isTest?map[d.page]||map.default:({reaction:'ارجع لآخر ملاحظة وسجّل ما تغيّر وما بقي كما هو. قارن ملاحظتك بالخيارات.',bonds:'ارجع إلى الرسم، وتتبع ما يحدث لكل إلكترون قبل تكوّن الرابطة وبعدها.',compounds:'ارجع إلى الدليل في المحطة. قارن الاختيارات بأثر المادة في التجربة أو بصيغتها.'}[d.lesson]);if(!text)return;
  const card=el('article','card adaptive-review');
  card.append(el('span','badge','مراجعة مبسطة · المسار المتكيّف'),el('h3','','خلينا نراجع بشكل أبسط'),el('p','',text));
  const dismiss=el('button','secondary','فهمت، أكمل');dismiss.dataset.effectSilent='';dismiss.onclick=()=>card.remove();
  const actions=el('div','adaptive-actions');actions.append(dismiss);card.append(actions);
  insertAfter(d.origin,card);
 }
 function challengeCard(d){
  const q=CHALLENGES[d.lesson];if(!q)return;
  const card=el('article','card adaptive-challenge');
  card.append(el('span','badge','مستوى متقدم · المسار المتكيّف'),el('h3','',q.text));
  const box=el('div','choices');card.append(box);
  q.options.forEach((option,i)=>{const b=el('button','',option);b.dataset.adChoice=String(i);b.dataset.effectSilent='';box.append(b);});
  const feedback=el('p','adaptive-challenge-feedback');feedback.setAttribute('role','status');card.append(feedback);
  const dismiss=el('button','secondary','أكمل الدرس');dismiss.dataset.effectSilent='';dismiss.onclick=()=>card.remove();
  const actions=el('div','adaptive-actions');actions.append(dismiss);card.append(actions);
  let locked=false;
  box.querySelectorAll('[data-ad-choice]').forEach(b=>b.onclick=()=>{
   if(locked)return;locked=true;const i=+b.dataset.adChoice,ok=i===q.correct;
   LabAssessment.practicePaint(box,'[data-ad-choice]',i,q.correct,{retry:!ok,onRetry:()=>{locked=false;feedback.textContent='';}});
   feedback.textContent=ok?'✓ أحسنت، تحدٍّ ناجح! '+q.explain:'✗ راجع المعطيات في السؤال وقارنها بكل خيار، ثم حاول مرة أخرى.';
   if(ok)Effects.result(true,'adaptive-challenge-'+d.lesson,card);
  });
  insertAfter(d.origin,card);
 }
 function revealCard(lesson,first){
  const content=document.querySelector('#content');if(!content||content.querySelector('.adaptive-reveal'))return;
  const card=el('article','card adaptive-reveal');
  card.append(el('span','badge','المسار المتكيّف'),el('h3','',first?'قيّمنا نقطة انطلاقك':'نقطة انطلاقك في هذا الدرس'),
   el('p','','مستواك الآن: «'+levelName(lesson)+'». سيتابع المختبر إجاباتك في '+LESSON_NAMES[lesson]+': يقدّم مراجعة مبسطة عند الخطأ وتحدّيًا عند التقدم، ويتغير مستواك بعد ثلاث إجابات متتالية.'),
   el('p','adaptive-note','مستواك يتغير معك أثناء الدرس فقط، ولا يُحفظ شيء من إجاباتك بعد إغلاق الصفحة.'));
  const dismiss=el('button','secondary','لنبدأ الاكتشاف');dismiss.dataset.effectSilent='';dismiss.onclick=()=>card.remove();
  const actions=el('div','adaptive-actions');actions.append(dismiss);card.append(actions);
  content.prepend(card);
 }
 function summaryCard(d){
  if(!levels[d.lesson])return;const content=document.querySelector('#content');if(!content||content.querySelector('.adaptive-summary'))return;
  const start=startLevels[d.lesson],end=levels[d.lesson];
  const card=el('article','card adaptive-summary');
  card.append(el('span','badge','المسار المتكيّف · ملخص الدرس'),el('h3','','مسارك في '+LESSON_NAMES[d.lesson]),
   el('p','','بدأت الدرس بمستوى «'+NAMES[start]+'» وأنهيته بمستوى «'+NAMES[end]+'».'+(end>start?' تقدّم رائع أثناء الرحلة!':end===start?' ثبات طيب في المستوى.':'راجعنا معًا ما احتاج تبسيطًا، وإعادة الدرس تقوّيك أكثر.')));
  content.prepend(card);
 }

 /* Lesson engines emit each grading twice (direct hook plus Effects.result); count it once. */
 const seen=new Map();
 function duplicate(d){
  const id=d.lesson+':'+d.page+':'+d.key+':'+!!d.ok,now=performance.now(),last=seen.get(id)||0;
  seen.set(id,now);if(seen.size>200)seen.clear();
  return now-last<800;
 }
 function onAnswer(d){
  const lesson=d.lesson;if(!LESSON_NAMES[lesson]||!levels[lesson]||(lesson==='reaction'&&d.page===0)||duplicate(d))return;
  /* The level moves only after 3 answers in a row of the same kind; a review card still appears at every mistake. */
  const run=streaks[lesson]=streaks[lesson]&&streaks[lesson].ok===!!d.ok?streaks[lesson]:{ok:!!d.ok,n:0};run.n++;
  if(d.ok){
   if(run.n>=3){run.n=0;setLevel(lesson,levels[lesson]+1);}
   if(levels[lesson]===3&&!enriched[lesson]){enriched[lesson]=true;challengeCard(d);}
  }else{
   if(run.n>=3){run.n=0;setLevel(lesson,levels[lesson]-1);}
   reviewCard(d);
  }
 }
 function onTest(d){
  if(d.key==='pre'&&(d.lesson==='reaction'||d.lesson==='compounds')&&!levels[d.lesson]){
   const level=d.score<=1?1:d.score<=3?2:3;
   setLevel(d.lesson,level);revealCard(d.lesson,true);
  }
  if(d.key==='post')summaryCard(d);
 }

 /* Placement quiz for the bonds lesson, injected at the top of its first page. */
 function placementCard(){
  const content=document.querySelector('#content');if(!content||content.querySelector('.adaptive-placement'))return;
  const questions=PLACEMENT.bonds,answers=Array(questions.length).fill(null);
  const card=el('article','card adaptive-placement');
  card.append(el('span','badge','المسار المتكيّف · قياس نقطة الانطلاق'),el('h3','','ثلاثة أسئلة سريعة لنحدد من أين نبدأ معك'),
   el('p','adaptive-note','يقدّم الموقع مراجعة مبسطة عند الخطأ وتحدّيًا عند التقدم، ويتغير مستواك بعد ثلاث إجابات متتالية. لا يُحتسب شيء من هذا في شهادتك، ولا يُحفظ شيء بعد إغلاق الصفحة.'));
  const form=el('form','adaptive-placement-form');form.noValidate=false;
  questions.forEach((q,i)=>{
   const field=el('fieldset','quiz-item'),legend=el('legend','',(i+1)+'. '+q.text);field.append(legend);
   const order=q.options.map((o,j)=>j);for(let k=order.length-1;k>0;k--){const r=Math.floor(Math.random()*(k+1));[order[k],order[r]]=[order[r],order[k]];}if(order[0]===q.correct&&Math.random()<0.75){const k=1+Math.floor(Math.random()*(order.length-1));[order[0],order[k]]=[order[k],order[0]];}
   order.forEach(j=>{const option=q.options[j];const label=el('label'),input=document.createElement('input');input.type='radio';input.name='adaptive-place-'+i;input.value=String(j);input.required=true;label.append(input,document.createTextNode(' '+option));field.append(label);});
   form.append(field);
  });
  const submit=el('button','action','حدّد نقطة انطلاقي');submit.type='submit';form.append(submit);
  form.addEventListener('change',e=>{if(e.target.matches('input[type=radio]'))answers[+e.target.name.slice(-1)]=+e.target.value;});
  form.onsubmit=e=>{
   e.preventDefault();if(answers.some(a=>a===null)){form.reportValidity();return;}
   const score=answers.reduce((n,a,i)=>n+(a===questions[i].correct),0);
   setLevel('bonds',score===3?3:score===2?2:1);
   card.remove();revealCard('bonds',false);
  };
  card.append(form);
  content.prepend(card);
 }

 function sweep(){
  sweepQueued=false;
  const lesson=currentLesson();
  paintBadge(lesson&&levels[lesson]?lesson:null);
  if(document.querySelector('.bond-lesson')&&!levels.bonds&&(Bonds.status()?.page??-1)===0)placementCard();
 }
 function queueSweep(){if(sweepQueued)return;sweepQueued=true;requestAnimationFrame(sweep);}

 document.addEventListener('lab-learning-event',e=>{const d=e.detail||{};if(d.kind==='answer')onAnswer(d);if(d.kind==='test')onTest(d);queueSweep();});
 const appHost=document.querySelector('#app');if(appHost)new MutationObserver(sweep).observe(appHost,{childList:true,subtree:true});
 queueSweep();
 return {status:()=>({levels:{...levels},startLevels:{...startLevels}}),_names:NAMES};
})();
