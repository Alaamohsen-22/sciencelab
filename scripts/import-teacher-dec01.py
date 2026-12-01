"""Rebuild reviewed December cuts from archived original files and manifest ranges.
No transcription services or voice generation. Requires local FFmpeg only.
"""
from pathlib import Path
import json,subprocess,hashlib
root=Path(__file__).resolve().parent.parent
m=json.loads((root/'audio/teacher-dec01.json').read_text())
sources={s['sha256'][:10]:root/s['file'] for s in m['sources']}
for s in m['sources']:
 assert hashlib.sha256((root/s['file']).read_bytes()).hexdigest()==s['sha256']
for c in m['clips']:
 subprocess.run(['ffmpeg','-v','error','-y','-ss',str(c['start']),'-i',str(sources[c['source']]),'-t',str(c['end']-c['start']),'-af','loudnorm=I=-18:TP=-1.5:LRA=7,afade=t=in:d=0.008','-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','64k',str(root/c['file'])],check=True)
print('Rebuilt',len(m['clips']),'reviewed cuts')
