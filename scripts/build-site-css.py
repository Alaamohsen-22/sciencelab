"""Combine the main site's cascading stylesheets, retaining order and URL bases."""
from pathlib import Path, PurePosixPath
import hashlib
import json
import posixpath
import re
from urllib.parse import urlsplit, urlunsplit

ROOT = Path(__file__).resolve().parents[1]
ORDER = json.loads((ROOT / 'scripts/site-styles.json').read_text())
URL = re.compile(r'''url\(\s*(?:"([^"]*)"|'([^']*)'|([^'"\s)]+))\s*\)''', re.I)
parts = ['/* Generated from scripts/site-styles.json. */']
for name in ORDER:
    css = (ROOT / name).read_text()
    if re.search(r'@(?:charset|import|namespace)\b', css, re.I):
        raise ValueError(f'Directive needs explicit handling: {name}')
    def rebase(match):
        address = next(group for group in match.groups() if group is not None)
        parsed = urlsplit(address)
        if parsed.scheme or parsed.netloc or not parsed.path or parsed.path.startswith('/'):
            return match[0]
        path = posixpath.normpath(str(PurePosixPath(name).parent / parsed.path))
        return 'url("' + urlunsplit(parsed._replace(path=path)) + '")'
    parts.extend(('/* ' + name + ' */', URL.sub(rebase, css)))
css = '\n'.join(parts).rstrip() + '\n'
(ROOT / 'site.css').write_text(css)
page = ROOT / 'index.html'
source = page.read_text()
source = re.sub(r'(?<=href="site.css\?v=)[^"]+', hashlib.sha256(css.encode()).hexdigest()[:16], source)
page.write_text(source)
