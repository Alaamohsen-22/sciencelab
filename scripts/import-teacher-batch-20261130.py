"""Reviewed local import. No network, synthesis, credentials or paid services.

Run with the directory containing the four supplied MP3 files (subfolders allowed).
The source hashes and sentence boundaries below belong only to these recordings.
"""
from pathlib import Path
import hashlib
import json
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / 'assets/audio/teacher/bonds-20261130'
PREFIX = 'AUD-20261130-WA'
SOURCES = {
    '0242': '8dc1a30d8166468e5618061789ce7419e1471357fbb31f6097eab46afd6563c3',
    '0243': '2a33bfea54b11295fd5e3b5737424e7e967f30abf0e97536d67d21ee087f2c68',
    '0244': 'a7ae4cfff953f499a99ba22d4d70114af16f38ab5cd67b8f33fb883533b032a9',
    '0245': 'f992a94da5407bdfef3d8a6616595c6a4260602a37a2eabc475342fd5b09cd65',
}
CLIPS = []


def add(ident, source, start, end, text, kind, page, gate='page', selector=None, **extra):
    CLIPS.append(dict(id=ident, source=source, sentence_start=start, sentence_end=end,
                      text=text, kind=kind, lesson='bonds', grade=8, page=page,
                      gate=gate, selector=selector, **extra))


add('bond-result-o2', '0242', 3.08, 20.40,
    'ساهمت كل ذرة أكسجين بإلكترونين في المشاركة، لذلك تكوّن زوجان إلكترونيان مشتركان، أي رابطة تساهمية ثنائية. ويبقى على كل ذرة أكسجين زوجان من الإلكترونات غير المشتركة في الرابطة.',
    'result', 4, 'watched:o2', '[data-explanation]')
add('bond-practice-o2', '0242', 21.63, 41.14,
    'الآن دورك يا عالم! كوّن الزوج المشترك الأول باستخدام إلكترون من كل ذرة، ثم كوّن الزوج المشترك الثاني بالطريقة نفسها. تتبّع الإلكترونات التي استخدمتها، ولا تستخدم الإلكترون نفسه مرتين. بعد اكتمال الزوجين تحقق من الرابطة.',
    'practice', 4, selector='.bond-practice')
add('bond-check-o2-question', '0242', 42.72, 58.75,
    'ماذا تعني الرابطة الثنائية في جزيء الأكسجين؟ الخيار الأول: زوجان إلكترونيان مشتركان. الخيار الثاني: انتقال إلكترونين وتكوّن أيونات. الخيار الثالث: زوج مشترك واحد.',
    'question', 4, 'visible', '[data-check="o2"]')
add('bond-check-o2-feedback', '0242', 61.76, 70.42,
    'الرابطة التساهمية الثنائية تحتوي على زوجين إلكترونيين مشتركين، أي أربعة إلكترونات مشتركة بين ذرتين.',
    'feedback', 4, 'graded', '[data-check="o2"]')
add('bonds-page-5', '0242', 73.65, 96.15,
    'أمامك ذرة كربون وأربع ذرات هيدروجين. للكربون أربعة إلكترونات تكافؤ، ولكل ذرة هيدروجين إلكترون واحد. شاهد كيف تساهم ذرة الكربون بإلكترون في كل رابطة، وكيف تساهم ذرة الهيدروجين المقابلة بإلكترون آخر. بعد المشاهدة ستكوّن الروابط الأربع بنفسك.',
    'page', 5, selector='.bond-example')
for index, (start, end, text) in enumerate([
    (100.39,104.35,'تظهر ذرة الكربون وأربع ذرات هيدروجين.'),
    (104.35,108.29,'نحدد إلكترونات التكافؤ الأربعة في الكربون.'),
    (108.29,112.07,'تقترب ذرات الهيدروجين من ذرة الكربون.'),
    (112.41,117.87,'يتكوّن الزوج المشترك الأول فتظهر الرابطة الأولى.'),
    (118.19,122.71,'يتكوّن الزوج المشترك الثاني فتظهر الرابطة الثانية.'),
    (122.78,127.46,'يتكوّن الزوج المشترك الثالث فتظهر الرابطة الثالثة.'),
    (127.58,132.52,'يتكوّن الزوج المشترك الرابع فتظهر الرابطة الرابعة.'),
    (132.78,138.62,'اكتمل نموذج جزيء الميثان وصيغته CH₄.'),
]):
    add(f'bond-stage-ch4-{index}', '0242', start, end, text, 'step', 5,
        f'stage:ch4:{index}', f'.bond-stage-list [data-stage="{index}"]')
add('bond-result-ch4', '0242', 142.92, 164.45,
    'ساهمت ذرة الكربون بإلكترون في كل رابطة، وساهمت كل ذرة هيدروجين بإلكترون. تكونت أربعة أزواج إلكترونية مشتركة تمثل أربع روابط تساهمية أحادية. الرسم المسطح يوضح الروابط الأربع، ولا يصف الشكل الفراغي الحقيقي للجزيء.',
    'result', 5, 'watched:ch4', '[data-explanation]')
add('bond-practice-ch4', '0242', 167.43, 199.91,
    'الآن دورك يا عالم! اختر جهة إحدى الروابط حول الكربون. شارك إلكترونًا من الكربون مع إلكترون الهيدروجين المقابل، ثم راقب تكوّن الرابطة. انتقل إلى جهة أخرى وكرر المشاركة باستخدام إلكترون غير مستخدم من الكربون وإلكترون من ذرة هيدروجين أخرى. أكمل الروابط الأربع، ثم اضغط تحقق من الرابطة. يمكنك إعادة النشاط أو تكبير الرسم عندما تحتاج.',
    'practice', 5, selector='.bond-practice')
add('bond-check-ch4-question', '0243', 2.04, 17.97,
    'ما الروابط الموجودة في جزيء الميثان؟ الخيار الأول: أربع روابط تساهمية أحادية. الخيار الثاني: رابطتان تساهميتان ثنائيتان. الخيار الثالث: أربع روابط أيونية.',
    'question', 5, 'visible', '[data-check="ch4"]')
add('bond-check-ch4-feedback', '0243', 21.76, 32.28,
    'تتشارك ذرة الكربون مع أربع ذرات هيدروجين بأربعة أزواج إلكترونية، لذلك يتكوّن جزيء الميثان من أربع روابط تساهمية أحادية.',
    'feedback', 5, 'graded', '[data-check="ch4"]')
add('bond-extra-covalent-question', '0243', 35.61, 67.11,
    'كيف يرتبط النيتروجين مع الهيدروجين لتكوين جزيء الأمونيا الذي صيغته NH₃؟ التوزيع الإلكتروني للنيتروجين اثنان، خمسة. الخيار الأول: ثلاثة أزواج مشتركة تكوّن ثلاث روابط تساهمية أحادية بين النيتروجين والهيدروجين. الخيار الثاني: ينقل النيتروجين خمسة إلكترونات إلى الهيدروجين. الخيار الثالث: تتكوّن رابطة ثنائية مع كل ذرة هيدروجين.',
    'question', 5, 'visible', '.bond-book-question')
add('bond-extra-covalent-feedback', '0243', 70.25, 84.49,
    'تتشارك ذرة نيتروجين مع ثلاث ذرات هيدروجين بثلاثة أزواج إلكترونية. يتكوّن جزيء الأمونيا بثلاث روابط تساهمية أحادية، ويبقى على النيتروجين زوج إلكتروني غير مشترك.',
    'feedback', 5, 'graded', '.bond-book-question')
add('bonds-page-6', '0243', 87.76, 103.34,
    'حان وقت المقارنة. هل تكوّن الارتباط بانتقال الإلكترونات ثم تجاذب أيونات، أم بمشاركة الإلكترونات بين الذرات؟ صنّف كل مثال واستند إلى طريقة تكوّن الرابطة، لا إلى حفظ اسم الصيغة وحدها.',
    'page', 6, selector='.bond-compare')
for i, (model, start, end, text) in enumerate([
    ('lif',105.66,112.30,'ما نوع الرابطة في فلوريد الليثيوم وصيغته LiF؟ أيونية أم تساهمية؟'),
    ('mgcl2',112.30,120.38,'ما نوع الرابطة في MgCl₂؟ أيونية أم تساهمية؟'),
    ('h2',120.38,127.44,'ما نوع الرابطة في جزيء الهيدروجين وصيغته H₂؟ أيونية أم تساهمية؟'),
    ('o2',127.44,134.42,'ما نوع الرابطة في جزيء الأكسجين وصيغته O₂؟ أيونية أم تساهمية؟'),
    ('ch4',134.42,141.66,'ما نوع الرابطة في جزيء الميثان وصيغته CH₄؟ أيونية أم تساهمية؟'),
]):
    extra = dict(ranges=[[112.905,114.18],[116.65,120.49]],
                 edit='حذف اسم مركب ملتبس لفظيًا مع الإبقاء على السؤال والصيغة MgCl₂ المسموعة، دون إضافة كلام أو تغيير السؤال المكتوب.') if model=='mgcl2' else {}
    add(f'bond-compare-{model}-question', '0243', start, end, text, 'question', 6,
        'visible', f'.bond-comparison-item:nth-child({i+1})', **extra)
for i, (model, start, end, text) in enumerate([
    ('lif',146.28,154.98,'فلوريد الليثيوم مثال على الرابطة الأيونية؛ فقد انتقل إلكترون ثم حدث تجاذب بين الأيونات المختلفة في الشحنة.'),
    ('mgcl2',155.23,163.75,'كلوريد المغنيسيوم مثال على الرابطة الأيونية؛ فقد انتقل إلكترونا المغنيسيوم إلى ذرتي كلور، ثم تجاذبت الأيونات.'),
    ('h2',164.44,171.04,'جزيء الهيدروجين مثال على الرابطة التساهمية؛ تتشارك ذرتاه بزوج إلكتروني واحد.'),
    ('o2',171.59,178.37,'جزيء الأكسجين مثال على الرابطة التساهمية؛ تتشارك ذرتاه بزوجين إلكترونيين.'),
    ('ch4',178.44,188.08,'الميثان مثال على الرابطة التساهمية؛ تتشارك ذرة الكربون مع أربع ذرات هيدروجين بأربعة أزواج إلكترونية.'),
]):
    add(f'bond-compare-{model}-feedback', '0243', start, end, text, 'feedback', 6,
        'graded', f'.bond-comparison-item:nth-child({i+1})')
add('bond-map-concept', '0244', 3.52, 12.28,
    'أمامك خريطة الروابط الكيميائية. ابدأ من مفهوم الرابطة: قوة تربط الذرات أو الأيونات في المواد.',
    'infographic', 7, selector='.bond-map-heading')
add('bond-map-ionic', '0244', 12.28, 30.39,
    'اتبع مسار الرابطة الأيونية: تنتقل إلكترونات فتتكوّن أيونات موجبة وأيونات سالبة، ثم تتجاذب الأيونات المختلفة في الشحنة. راجع مثالي فلوريد الليثيوم وكلوريد المغنيسيوم، وانتبه إلى حفظ الإلكترونات وتعادل الشحنات.',
    'infographic', 7, selector='.map-ionic')
add('bond-map-covalent', '0244', 30.59, 53.15,
    'انتقل إلى مسار الرابطة التساهمية. هنا تتشارك الذرات بإلكترونات التكافؤ. زوج مشترك واحد يمثل رابطة أحادية كما في جزيء الهيدروجين، وزوجان مشتركان يمثلان رابطة ثنائية كما في جزيء الأكسجين. في الميثان تتكوّن أربع روابط تساهمية أحادية حول ذرة الكربون.',
    'infographic', 7, selector='.map-covalent')
add('bond-map-review', '0244', 53.61, 65.67,
    'قارن الرسوم واتبع الأسهم، وكبّر التمثيل الذي تريد مراجعته. تذكر السؤال الذي يساعدك على التمييز: هل انتقلت الإلكترونات بالكامل، أم تشاركت بها هذه الذرات؟',
    'infographic', 7, selector='.map-decision')
add('bonds-page-8', '0244', 68.54, 93.14,
    'أمامك ستة أسئلة، ولكل سؤال نقطة واحدة. اقرأ السؤال والخيارات، ثم اختر إجابتك. تظهر التغذية الراجعة بعد الإجابة، وتُحسب إجابتك الأولى في المحاولة. يمكنك إعادة الاختبار كاملًا لتحسين نتيجتك. تحقيق خمس إجابات صحيحة من ست يحقق نسبة النجاح المطلوبة، مع بقاء متطلبات الشهادة الأخرى كما هي.',
    'page', 8, selector='.bond-quiz-item')
QUESTIONS = [
    ('0244',94.76,108.96,'ما الوصف المناسب للرابطة الكيميائية؟ الخيار الأول: اختفاء الذرات. الخيار الثاني: قوة تربط الذرات أو الأيونات في المواد. الخيار الثالث: تغيّر اسم العنصر فقط.'),
    ('0244',123.06,141.49,'عند تكوّن فلوريد الليثيوم، ماذا يحدث لإلكترون التكافؤ في الليثيوم؟ الخيار الأول: ينتقل إلى الفلور، فيتكوّن أيون ليثيوم موجب وأيون فلوريد سالب. الخيار الثاني: ينتقل من الفلور إلى الليثيوم. الخيار الثالث: يختفي دون أثر.'),
    ('0244',154.82,169.98,'ما عدد أيونات الكلوريد السالب اللازمة لمعادلة شحنة أيون المغنيسيوم الموجبة ومقدارها اثنان؟ الخيار الأول: أيون واحد. الخيار الثاني: أربعة أيونات. الخيار الثالث: أيونان.'),
    ('0245',1.34,17.72,'ما أساس الرابطة التساهمية؟ الخيار الأول: فقد الذرتين كل إلكتروناتهما. الخيار الثاني: مشاركة إلكترونات التكافؤ بين الذرات. الخيار الثالث: التجاذب بين أيونين فقط.'),
    ('0245',33.33,47.01,'كم زوجًا إلكترونيًا مشتركًا يمثل رابطة ثنائية في جزيء الأكسجين؟ الخيار الأول: زوجان. الخيار الثاني: زوج واحد. الخيار الثالث: أربعة أزواج.'),
    ('0245',60.70,82.52,'أي تمثيل يصف روابط الميثان؟ الخيار الأول: أيون كربون بأربع شحنات موجبة وأربع أيونات هيدروجين سالبة. الخيار الثاني: ذرتا كربون مع ذرتي هيدروجين. الخيار الثالث: ذرة كربون مرتبطة بأربع ذرات هيدروجين بروابط أحادية.'),
]
FEEDBACK = [
    ('0244',112.05,121.25,'تربط القوى الكيميائية الذرات أو الأيونات في المواد. تكوّن الرابطة لا يعني اختفاء الذرات أو تغيّر أسماء العناصر.'),
    ('0244',144.59,153.57,'يفقد الليثيوم إلكترونًا يكتسبه الفلور، ثم يتجاذب الأيونان المختلفان في الشحنة. الإلكترون ينتقل ولا يختفي.'),
    ('0244',172.98,187.28,'نحتاج إلى أيوني كلوريد، لكل منهما شحنة سالبة واحدة. موجب اثنين مع سالب واحد مع سالب واحد يكون مجموعها صفرًا، لذلك تكون صيغة المركب MgCl₂.'),
    ('0245',20.96,31.87,'تتشارك الذرات بإلكترونات التكافؤ، فتتكوّن أزواج إلكترونية مشتركة. في جزيء الهيدروجين مثلًا يوجد زوج إلكتروني مشترك واحد.'),
    ('0245',50.32,58.96,'تحتوي الرابطة التساهمية الثنائية على زوجين إلكترونيين مشتركين، أي أن الذرتين تتشاركان بأربعة إلكترونات.'),
    ('0245',85.38,93.70,'يتكوّن الميثان من ذرة كربون وأربع ذرات هيدروجين، ترتبط بأربع روابط تساهمية أحادية.'),
]
for i, (source,start,end,text) in enumerate(QUESTIONS):
    add(f'bond-quiz-{i}-question',source,start,end,text,'question',8,'visible','.bond-quiz-item',quiz_index=i)
for i, (source,start,end,text) in enumerate(FEEDBACK):
    add(f'bond-quiz-{i}-feedback',source,start,end,text,'feedback',8,'graded','.bond-quiz-item',quiz_index=i)
add('bond-post-pass', '0245', 95.84, 111.53,
    'أحسنت أيها المستكشف! حققت درجة النجاح في اختبار الروابط الكيميائية. راجع متطلبات الرحلة، فإذا أكملت مشاهدة الأمثلة والأنشطة والتقويم والمقارنة أصبحت شهادة الإنجاز مستحقة لك.',
    'test-result', 8, 'quiz-pass', '#bond-quiz-result')
add('bond-post-retry', '0245', 114.61, 132.19,
    'أحسنت المحاولة. كل محاولة تقربك من الفهم والإتقان. ارجع إلى خريطة الروابط وراجع انتقال الإلكترونات ومشاركتها، ثم أعد الاختبار عندما تكون مستعدًا. لا تقلق من الخطأ؛ استخدم التفسير لتعرف كيف تحسن إجابتك.',
    'test-result', 8, 'quiz-retry', '#bond-quiz-result')
add('bonds-page-9', '0245', 134.23, 152.23,
    'تجمع شهادة الروابط بين مشاهدة الأمثلة الخمسة وإنجاز الأنشطة وأسئلة التقويم والمقارنة والنجاح في الاختبار. عندما تستوفي المتطلبات تظهر شهادتك باسمك ونتيجتك وتاريخ إنجازك. يمكنك طباعتها أو حفظها بصيغة PDF.',
    'page', 9, selector='#content')
add('bond-certificate-success', '0245', 155.88, 177.30,
    'أحسنت أيها المستكشف! استوفيت شروط شهادة الإنجاز في درس الروابط الكيميائية. لقد تتبعت الإلكترونات، ومثلت انتقالها ومشاركتها، وميّزت بين الرابطتين الأيونية والتساهمية. هذه ثمرة ملاحظتك وتجاربك وتفكيرك العلمي. احتفظ بشهادتك وواصل رحلة الاكتشاف.',
    'certificate', 9, 'certificate', '.bond-certificate')


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def command(args):
    return subprocess.run(args, check=True, capture_output=True, text=True).stderr


def pauses(source):
    log = command(['ffmpeg','-hide_banner','-i',str(source),'-af',
                   'silencedetect=noise=-38dB:d=0.08','-f','null','-'])
    pairs = re.findall(r'silence_start: ([0-9.]+)\n.*?silence_end: ([0-9.]+)',log)
    return [(float(a),float(b)) for a,b in pairs]


def boundary(point, side, intervals, duration):
    # Whisper word bounds can include a neighbouring pause. Move the cut only
    # inside a nearby measured pause; keep 160 ms padding and the whole word.
    nearby = [(a,b) for a,b in intervals if abs((a+b)/2-point)<.65]
    if not nearby:
        return round(max(0,point-.08) if side=='start' else min(duration,point+.08),3)
    a,b = min(nearby,key=lambda pair:abs(sum(pair)/2-point))
    return round(max((a+b)/2,b-.16) if side=='start' else min((a+b)/2,a+.16),3)


def main():
    supplied = Path(sys.argv[1]);DEST.mkdir(parents=True,exist_ok=True)
    sources={};intervals={};source_meta=[]
    for code,expected in SOURCES.items():
        found=list(supplied.rglob(PREFIX+code+'.mp3'))
        if len(found)!=1 or sha(found[0])!=expected:
            raise SystemExit(f'{code}: source missing/changed; reviewed cut times do not apply.')
        target=DEST/('source-'+code+'.mp3');shutil.copyfile(found[0],target)
        duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(target)]))
        sources[code]=(target,duration);intervals[code]=pauses(target)
        source_meta.append(dict(id=code,original_name=found[0].name,file=target.relative_to(ROOT).as_posix(),sha256=expected,duration=duration))
    for clip in CLIPS:
        source,duration=sources[clip['source']]
        ranges=clip.get('ranges') or [[boundary(clip['sentence_start'],'start',intervals[clip['source']],duration),boundary(clip['sentence_end'],'end',intervals[clip['source']],duration)]]
        clip['ranges']=ranges
        parts=[]
        for i,(a,b) in enumerate(ranges):
            parts.append(f'[0:a]atrim=start={a}:end={b},asetpts=PTS-STARTPTS[p{i}]')
        if len(parts)>1:
            parts.append('[p0][p1]acrossfade=d=0.012:c1=tri:c2=tri[joined]')
            joined='joined'
        else:joined='p0'
        graph=';'.join(parts)+f';[{joined}]'
        measure=command(['ffmpeg','-hide_banner','-i',str(source),'-filter_complex',graph+'loudnorm=I=-18:TP=-1.5:LRA=7:print_format=json[out]','-map','[out]','-f','null','-'])
        loud=json.loads(re.search(r'\{\s*"input_i"[\s\S]*?\}',measure).group())
        filt='loudnorm=I=-18:TP=-1.5:LRA=7:linear=true:'+':'.join([
            'measured_I='+loud['input_i'],'measured_TP='+loud['input_tp'],
            'measured_LRA='+loud['input_lra'],'measured_thresh='+loud['input_thresh'],
            'offset='+loud['target_offset']])
        output=DEST/('g8-'+clip['id']+'.mp3')
        command(['ffmpeg','-v','error','-y','-i',str(source),'-filter_complex',graph+filt+',afade=t=in:d=0.008[out]',
                 '-map','[out]','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','64k',str(output)])
        clip.update(file=output.relative_to(ROOT).as_posix(),sha256=sha(output),
                    duration=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(output)])),3),
                    input_lufs=float(loud['input_i']))
        print(clip['id'],clip['ranges'],flush=True)
    manifest=dict(version=1,lesson='bonds',grade=8,sources=source_meta,clips=CLIPS,
                  review=[],processing=dict(transcription='Local faster-whisper small, Arabic, word timestamps; a dropped comparison phrase was re-transcribed locally and reviewed.',
                    audio='Local FFmpeg, two-pass -18 LUFS / -1.5 dBTP, mono 24 kHz 64 kbps. Original recordings preserved; no synthesis, network transcription or denoising required.',
                    excluded='Organizational headings, spoken recording instructions and surplus boundary silence only. All original speech remains in the four source files.'))
    path=ROOT/'audio/teacher-batch-20261130.json';path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    asset_path=ROOT/'core/narration-assets.js'
    assets=json.loads(asset_path.read_text().split('=',1)[1].strip().rstrip(';'))
    for clip in CLIPS:
        assets[clip['id']]={k:v for k,v in clip.items() if k in ['file','duration','text','kind','lesson','page','gate','selector','quiz_index']}
    assets['bonds-page-7']=dict(playlist=['bond-map-concept','bond-map-ionic','bond-map-covalent','bond-map-review'],
        lesson='bonds',page=7,gate='page',text='\n\n'.join(assets[k]['text'] for k in ['bond-map-concept','bond-map-ionic','bond-map-covalent','bond-map-review']))
    asset_path.write_text('/* Supplied teacher recordings; retain all previous audio outside their coverage. */\nwindow.NarrationAssets = '+json.dumps(assets,ensure_ascii=False,indent=2)+';\n')
    print(f'Imported {len(CLIPS)} clips from {len(sources)} originals.')


if __name__=='__main__':main()
