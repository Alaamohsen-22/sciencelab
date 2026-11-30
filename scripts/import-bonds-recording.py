"""Reproduce the reviewed, local-only cuts of the supplied teacher recording.

Usage: python scripts/import-bonds-recording.py /path/to/AUD-20261128-WA0000.m4a
Requires local ffmpeg/ffprobe; never calls a speech or generation service.
"""
from pathlib import Path
import hashlib
import json
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / 'assets/audio/teacher/bonds-20261128'
MANIFEST = ROOT / 'audio/teacher-bonds-20261128.json'
SOURCE_SHA = 'c6df46492e9f46032c49bc9848a079e37ce96103a18bf6b104780b4e1d89af40'

# Boundaries are inside measured pauses, reviewed against local word timestamps.
# The heading at 0–3.44 is retained in source.m4a but never played to the student.
CLIPS = [
    ('bond-intro-welcome', 3.44, 27.435, 'page', 'الترحيب وطريقة التعلم',
     'أهلًا بك في درس الروابط الكيميائية. انظر إلى المواد من حولك. كيف ترتبط الذرات مع بعضها لتكوّن هذه المواد؟ في هذه الرحلة سنتعرف إلى الروابط الكيميائية، ونشاهد انتقال الإلكترونات ومشاركتها، ثم نمثّل تكوّن الروابط بأنفسنا. ابدأ بالمفهوم، ثم شاهد المثال عندما ترغب، وبعد ذلك يأتي دورك في التطبيق.'),
    ('bond-intro-goals', 27.435, 51.897, 'page', 'الأهداف التعليمية الستة',
     'في نهاية هذه الرحلة يتوقع منك أن تستطيع توضيح مفهوم الرابطة الكيميائية، وتفسير تكوّن الرابطة الأيونية، وتمثيل انتقال الإلكترونات وتكوّن الأيونات. وستتعلم أيضًا تفسير تكوّن الرابطة التساهمية، وتمثيل مشاركة الإلكترونات في جزيئات بسيطة، والتمييز بين الرابطتين الأيونية والتساهمية.'),
    ('bond-intro-concept', 51.897, 70.908, 'page', 'مفهوم الرابطة الكيميائية',
     'الرابطة الكيميائية قوة تربط الذرات أو الأيونات في المواد. سنتعرف في هذا الدرس إلى نوعين من الروابط: الرابطة الأيونية والرابطة التساهمية. راقب في كل مثال ما يحدث لإلكترونات التكافؤ، فهي الإلكترونات الموجودة في مستوى الطاقة الأخير للذرة.'),
    ('bond-check-intro-question', 70.908, 88.603, 'question:bond-intro-check', 'سؤال البداية وخياراته دون التصحيح',
     'ما الذي سنفسره باستخدام الروابط الكيميائية؟ الخيار الأول: كيف ترتبط الذرات أو الأيونات لتكوين المواد؟ الخيار الثاني: كيف تختفي الذرات؟ الخيار الثالث: كيف تتغير أسماء العناصر؟ فكّر ثم اختر إجابتك.'),
    ('bond-check-intro-feedback', 88.603, 99.72, 'graded:bond-intro-check', 'تفسير سؤال البداية بعد التصحيح فقط',
     'الرابطة الكيميائية تفسر ارتباط الذرات أو الأيونات في المواد. الذرات لا تختفي، ولا يتغير اسم العنصر لمجرد تكوّن الرابطة.'),
]


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    source = Path(sys.argv[1])
    if sha(source) != SOURCE_SHA:
        raise SystemExit('The source differs from the reviewed recording; do not reuse its cut times.')
    DEST.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(exist_ok=True)
    original = DEST / 'source.m4a'
    if source.resolve() != original.resolve():
        shutil.copyfile(source, original)
    clips = []
    for ident, start, end, gate, title, text in CLIPS:
        output = DEST / (ident + '.mp3')
        duration = end - start
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-ss', str(start), '-i', str(original),
            '-t', str(duration), '-af', f'afade=t=in:d=0.008,afade=t=out:st={duration-.012:.3f}:d=0.012',
            '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '96k', str(output),
        ], check=True)
        measured = float(subprocess.check_output([
            'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(output)
        ]))
        clips.append(dict(id=ident, lesson='bonds', page=0, gate=gate, title=title,
                          start=start, end=end, duration=round(measured, 3), text=text,
                          file=output.relative_to(ROOT).as_posix(), sha256=sha(output)))
    data = dict(version=1, lesson='bonds', source=dict(file=original.relative_to(ROOT).as_posix(),
                original_name=source.name, sha256=sha(original), duration=99.72),
                processing='Local faster-whisper small / CPU int8 Arabic transcription, reviewed with silence boundaries; local ffmpeg cuts, no speech generation or external transcription.',
                excluded=[dict(start=0, end=3.44, text='الدرس الأول، الروابط الكيميائية',
                               reason='عنوان تنظيمي؛ محفوظ في الأصل وغير مربوط بالتشغيل التعليمي')],
                unmatched=[], clips=clips,
                page_playlist=dict(id='bonds-page-0', clips=[c['id'] for c in clips[:3]],
                                   gate='page', control='.lab-guide [data-guide-listen]'),
                question_control='#bond-intro-check .question-listen',
                feedback_control='#bond-intro-check [data-recorded-feedback]')
    MANIFEST.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    assets = {c['id']: {k:c[k] for k in ['file','text','duration','gate','lesson','page']} for c in clips}
    assets['bonds-page-0'] = dict(playlist=[c['id'] for c in clips[:3]], lesson='bonds', page=0,
                                 gate='page', text='\n\n'.join(c['text'] for c in clips[:3]))
    asset_path = ROOT / 'core/narration-assets.js'
    existing = json.loads(asset_path.read_text().split('=', 1)[1].strip().rstrip(';'))
    existing.update(assets)
    asset_path.write_text(
        '/* Supplied teacher recording. Other lessons retain their existing recordings. */\n'
        + 'window.NarrationAssets = ' + json.dumps(existing, ensure_ascii=False, indent=2) + ';\n')
    print(f'Imported {len(clips)} reviewed clips; original preserved: {sha(original)}')


if __name__ == '__main__':
    main()
