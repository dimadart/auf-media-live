"""Export regular NY27 assets only. Never execute files or hooks from the event project."""
from pathlib import Path
import re
import subprocess
import sys

def git(*args):
    return subprocess.check_output(['git', '-C', sys.argv[1], *args])

target = Path(sys.argv[2])
target.mkdir(exist_ok=False)
revision = git('rev-parse', 'HEAD').decode().strip()
allowed = re.compile(r'ny27/(?:[a-zA-Z0-9_-]+/)*[a-zA-Z0-9_-][a-zA-Z0-9_.-]*\.(?:html|css|js|json|webp|jpe?g|png|gif|avif|svg|ico|woff2?|mp4|webm|txt|mp3|m4a|vtt)', re.I)
for entry in git('ls-tree', '-rz', revision, '--', 'ny27/').split(b'\0'):
    if not entry:
        continue
    info, filename = entry.split(b'\t', 1)
    mode, kind, sha = info.decode().split()
    name = filename.decode()
    if kind != 'blob' or mode not in ('100644', '100755') or not allowed.fullmatch(name):
        raise ValueError('Unapproved path or object in event tree')
    output = target / name.removeprefix('ny27/')
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_bytes(git('cat-file', 'blob', sha))
for required in ('index.html','fonts/unbounded.woff2','images/night-2027.jpg'):
    if not (target / required).is_file():
        raise ValueError('Missing ' + required)
(target / 'revision.txt').write_text(revision + '\n')
