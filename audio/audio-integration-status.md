# حالة دمج تسجيلات المعلمة
تم الاستكمال من النسخة القائمة، مع حفظ الأصول وبصماتها. جرى التفريغ والقص والتطبيع محليًا دون ElevenLabs أو خدمات مدفوعة.
## الدفعات
| الدفعة | الأصول الفريدة | المقاطع | الدرس |
|---|---:|---:|---|
| تسجيلات 0242–0245 السابقة | 4 | 51 | الروابط الكيميائية |
| دفعة 11:25 | 2 | 20 | الروابط الكيميائية |
| دفعة 11:30–11:32 | 7 | 44 | التفاعل الكيميائي ودلالاته |
آخر إرسالين يحتويان 18 مرفقًا: بعد مقارنة SHA-256 تبقى 13 تسجيلًا فريدًا، أربعة منها واردة سابقًا. أضيفت تسعة أصول جديدة فقط، وحُفظت نسخة واحدة من كل مكرر. مجموع المقاطع في هذه المرحلة 115؛ تبقى مقاطع المقدمة الخمسة المنشورة سابقًا وتسجيلات الشرح الأصلية محفوظة.
حُفظ كذلك تحديث main بتاريخ 1 ديسمبر (5e76ce4) بما فيه المقاطع العشرون الخاصة بالمركبات ونافذة الاكتشاف وحقيبة الإنجازات؛ لم يُستبدل عمل تلك النسخة.
## آلية التشغيل
أيقونة بجوار الجزء المعني؛ الشرح اختياري ولا يبدأ تلقائيًا عند دخول صفحة. النقر أثناء التشغيل يوقف مؤقتًا، والنقر ثانية يستأنف، وبعد النهاية يعيد الاستماع. بدء مقطع آخر يوقف السابق؛ المغادرة وإعادة التجربة وإخفاء السؤال توقف الصوت المعني. بقي مشغل تسجيل الصفحة الأصلي مستقلًا عن مشغل المقاطع مع اشتراكهما في إدارة الصوت الواحدة.
أسئلة الملاحظة تظهر بعد تنفيذ التفاعل، وتفسير الإجابة بعد التصحيح الأصلي، ونتائج الروابط بعد مشاهدة المثال، وتهنئة الشهادة بعد استحقاقها. لا يمنح الاستماع نجومًا.
## خريطة المقاطع
الملفات JSON المجاورة تحتوي النص والتوقيت والبصمة والمحدد وشروط العرض لكل مقطع. توقيت التفاعل الكيميائي يشير إلى تسلسل الأصول الموثق، مع source_ranges لكل جزء من الأصل، بما فيه الجمل الممتدة بين تسجيلين.
| المعرف | الصفحة (من صفر) | نوع المقطع | شرط الإتاحة |
|---|---:|---|---|
|bond-result-o2|4|result|watched:o2|
|bond-practice-o2|4|practice|page|
|bond-check-o2-question|4|question|visible|
|bond-check-o2-feedback|4|feedback|graded|
|bonds-page-5|5|page|page|
|bond-stage-ch4-0|5|step|stage:ch4:0|
|bond-stage-ch4-1|5|step|stage:ch4:1|
|bond-stage-ch4-2|5|step|stage:ch4:2|
|bond-stage-ch4-3|5|step|stage:ch4:3|
|bond-stage-ch4-4|5|step|stage:ch4:4|
|bond-stage-ch4-5|5|step|stage:ch4:5|
|bond-stage-ch4-6|5|step|stage:ch4:6|
|bond-stage-ch4-7|5|step|stage:ch4:7|
|bond-result-ch4|5|result|watched:ch4|
|bond-practice-ch4|5|practice|page|
|bond-check-ch4-question|5|question|visible|
|bond-check-ch4-feedback|5|feedback|graded|
|bond-extra-covalent-question|5|question|visible|
|bond-extra-covalent-feedback|5|feedback|graded|
|bonds-page-6|6|page|page|
|bond-compare-lif-question|6|question|visible|
|bond-compare-mgcl2-question|6|question|visible|
|bond-compare-h2-question|6|question|visible|
|bond-compare-o2-question|6|question|visible|
|bond-compare-ch4-question|6|question|visible|
|bond-compare-lif-feedback|6|feedback|graded|
|bond-compare-mgcl2-feedback|6|feedback|graded|
|bond-compare-h2-feedback|6|feedback|graded|
|bond-compare-o2-feedback|6|feedback|graded|
|bond-compare-ch4-feedback|6|feedback|graded|
|bond-map-concept|7|infographic|page|
|bond-map-ionic|7|infographic|page|
|bond-map-covalent|7|infographic|page|
|bond-map-review|7|infographic|page|
|bonds-page-8|8|page|page|
|bond-quiz-0-question|8|question|visible|
|bond-quiz-1-question|8|question|visible|
|bond-quiz-2-question|8|question|visible|
|bond-quiz-3-question|8|question|visible|
|bond-quiz-4-question|8|question|visible|
|bond-quiz-5-question|8|question|visible|
|bond-quiz-0-feedback|8|feedback|graded|
|bond-quiz-1-feedback|8|feedback|graded|
|bond-quiz-2-feedback|8|feedback|graded|
|bond-quiz-3-feedback|8|feedback|graded|
|bond-quiz-4-feedback|8|feedback|graded|
|bond-quiz-5-feedback|8|feedback|graded|
|bond-post-pass|8|test-result|quiz-pass|
|bond-post-retry|8|test-result|quiz-retry|
|bonds-page-9|9|page|page|
|bond-certificate-success|9|certificate|certificate|
|bond-ionic-concept|1|page|page|
|bonds-page-1|1|page|page|
|bond-predict-lif-question|1|question|visible|
|bond-stage-lif-0|1|step|stage:lif:0|
|bond-stage-lif-1|1|step|stage:lif:1|
|bond-stage-lif-2|1|step|stage:lif:2|
|bond-stage-lif-3|1|step|stage:lif:3|
|bond-stage-lif-4|1|step|stage:lif:4|
|bond-result-lif|1|result|watched:lif|
|bond-practice-lif|1|practice|page|
|bond-check-lif-question|1|question|visible|
|bond-check-lif-feedback|1|feedback|graded|
|bonds-page-2|2|page|page|
|bond-predict-mgcl2-question|2|question|visible|
|bond-stage-mgcl2-0|2|step|stage:mgcl2:0|
|bond-stage-mgcl2-1|2|step|stage:mgcl2:1|
|bond-stage-mgcl2-2|2|step|stage:mgcl2:2|
|bond-stage-mgcl2-3|2|step|stage:mgcl2:3|
|bond-stage-mgcl2-4|2|step|stage:mgcl2:4|
|bond-stage-mgcl2-5|2|step|stage:mgcl2:5|
|reaction-pre-0-question|0|question|visible|
|reaction-pre-0-feedback|0|feedback|graded|
|reaction-pre-1-question|0|question|visible|
|reaction-pre-1-feedback|0|feedback|graded|
|reaction-pre-2-question|0|question|visible|
|reaction-pre-2-feedback|0|feedback|graded|
|reaction-pre-3-question|0|question|visible|
|reaction-pre-3-feedback|0|feedback|graded|
|reaction-guide-rust|2|procedure|visible|
|runtime-rust-question|2|question|visible|
|runtime-rust-feedback|2|feedback|graded|
|reaction-guide-atom-inference|2|procedure|visible|
|runtime-atom-inference-question|2|question|visible|
|runtime-atom-inference-feedback|2|feedback|graded|
|reaction-guide-balance-inference|4|procedure|visible|
|runtime-balance-inference-question|4|question|visible|
|runtime-balance-inference-feedback|4|feedback|graded|
|reaction-guide-equation-inference|5|procedure|visible|
|runtime-equation-inference-question|5|question|visible|
|runtime-equation-inference-feedback|5|feedback|graded|
|reaction-guide-ammonia-inference|5|procedure|visible|
|runtime-ammonia-inference-question|5|question|visible|
|runtime-ammonia-inference-feedback|5|feedback|graded|
|reaction-predict-balloon-question|6|question|visible|
|reaction-guide-balloon|6|procedure|visible|
|reaction-observation-balloon-question|6|question|visible|
|reaction-result-balloon|6|result|visible|
|reaction-predict-heat-question|7|question|visible|
|reaction-guide-heat|7|procedure|visible|
|reaction-observation-heat-question|7|question|visible|
|reaction-result-heat|7|result|visible|
|reaction-predict-iodine-question|8|question|visible|
|reaction-guide-iodine|8|procedure|visible|
|reaction-observation-iodine-question|8|question|visible|
|reaction-result-iodine|8|result|visible|
|reaction-predict-precipitate-question|9|question|visible|
|reaction-guide-precipitate|9|procedure|visible|
|reaction-observation-precipitate-question|9|question|visible|
|reaction-result-precipitate|9|result|visible|
|reaction-predict-cabbage-question|10|question|visible|
|reaction-guide-cabbage|10|procedure|visible|
|reaction-observation-cabbage-question|10|question|visible|
|reaction-result-cabbage|10|result|visible|
|reaction-predict-flash-question|11|question|visible|

## التسجيلات التي لا تغطيها هذه الدفعة
الروابط: تفسير MgCl₂ وتطبيقه وتقويمه وسؤال X/Y، شرح الرابطة التساهمية وأمثلة H₂ وHCl، وتمهيد الأكسجين ومراحله. التفاعل الكيميائي: خطوات المغنيسيوم وملاحظته وتفسيره بعد سؤال التوقع، وأجزاء الإنفوجرافيك والختامي غير الواردة في الدفعة. لا تسجيلات جديدة لدرس المركبات ضمن هذه المرفقات؛ تسجيلاته المنشورة محفوظة. هذه فجوات تغطية التسجيلات الجديدة ولا تعني حذف محتوى أو تعطيل الأنشطة.

## الفحص
tests/teacher-audio-batch.cjs يفك جميع المقاطع الـ115 ويفحص الموجات وعدم التشبع والأصول ثم يشغّل أزرار الروابط الفعلية على الحاسوب والهاتف، ويتحقق من الحجب والتداخل والتوقف واللمس ولوحة المفاتيح. tests/teacher-reaction-audio.cjs يشغّل المقاطع الـ44 وأدوات التجارب فعليًا ويحافظ على تسجيل الصفحة الأصلي. يشمل الفحص أيضًا رحلة الروابط والشهادة ومقارنة النصوص الأصلية عبر 32 صفحة وخمسة عروض. تُذكر النتيجة النهائية للنشر والاختبارات في تقرير التسليم بعد اكتمالها.

## نتيجة التحقق قبل الدمج — 1 ديسمبر 2026

- نجح فك وتشغيل 115 ملف MP3 مع سلامة بصمات الأصول الـ13 وعدم تكرارها أو تشبع الموجة.
- نجحت أزرار المقاطع في الروابط والتفاعل على 1280 و390، بما فيها الاستئناف وإعادة المحاولة وحجب الملاحظة والتفسير والتوقف عند المغادرة وإعادة التجربة.
- نجحت رحلة الروابط الخمس كاملة على الحاسوب والهاتف: حفظ الإلكترونات، المهام اليدوية، التصنيف، الدرجات الأصلية 4/6 و5/6، حفظ الإنجازات واستحقاق الشهادة وصوتها وPDF والكتم وتقليل الحركة.
- نجحت مقارنة النصوص في 32 صفحة عبر عروض 1440 و1280 و768 و390 و320 دون فقد نص أو تمرير أفقي.
- نجحت أصوات المركبات المنشورة للأسئلة 11–14 ونافذة الاكتشاف والحقيبة وإرشادات الكاشف بعد دمج تحديث main. لكل سؤال زر استماع واحد.
- بقيت 193 من ملفات المحتوى والصور والتسجيلات والوظائف المنشورة مطابقة بايتًا ببايت للنسخة 5e76ce4، وبقيت جميع تعريفات التسجيلات السابقة الـ26 كما هي.
- نجح اختبار تحميل البصمات لجميع التسجيلات المرتبطة الـ140 وفحص الترحيب والتشغيل والتنقل في نسخة الاختبار؛ يُعاد هذا الفحص على عنوان Pages بعد الدمج.
- لم تُضمّن ملفات مفاتيح أو إعدادات خاصة أو أدوات التفريغ المؤقتة في Git. لم تُستخدم خدمة مدفوعة أو أصوات اصطناعية.

طلب المراجعة: https://github.com/Alaamohsen-22/sciencelab/pull/24
نقطة الاستعادة قبل المرحلة: restore/pre-teacher-audio-20261201
