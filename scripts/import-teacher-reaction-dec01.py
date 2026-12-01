"""Rebuild reviewed reaction clips locally from unchanged original teacher recordings.
The manifest retains exact semantic endpoints, source hashes and contextual gates.
Requires FFmpeg only; no network services or paid generation.
"""
from pathlib import Path
import json,subprocess,hashlib,tempfile
root=Path(__file__).resolve().parent.parent
m=json.loads((root/'audio/teacher-reaction-dec01.json').read_text())
with tempfile.TemporaryDirectory() as temp:
 joined=Path(temp)/'joined.pcm'
 with joined.open('wb') as output:
  for source in m['sources']:
   data=(root/source['file']).read_bytes()
   assert hashlib.sha256(data).hexdigest()==source['sha256']
   output.write(subprocess.check_output(['ffmpeg','-v','error','-i',str(root/source['file']),'-ac','1','-ar','24000','-f','s16le','-']))
 for c in m['clips']:
  subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-ss',str(c['start']),'-i',str(joined),'-t',str(c['end']-c['start']),'-af','loudnorm=I=-18:TP=-1.5:LRA=7,afade=t=in:d=0.008','-c:a','libmp3lame','-b:a','64k',str(root/c['file'])],check=True)
print('Rebuilt',len(m['clips']),'reviewed reaction clips')
