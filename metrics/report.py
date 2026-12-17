"""Private AUF stats. Run with --json for a summary in chat, or open the local HTML."""
import json, os, subprocess, sys, webbrowser
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo

root = Path(__file__).resolve().parent
os.chdir(root)
os.environ['WRANGLER_HIDE_BANNER']='true'
cli=['npx','--yes','wrangler@4.173.1']
for exe in (Path.home()/'.npm/_npx').glob('*/node_modules/.bin/wrangler'):
    package=exe.resolve().parent.parent/'package.json'
    if package.exists() and json.loads(package.read_text()).get('version')=='4.173.1':
        cli=[str(exe)]
        break
query="SELECT day,page,event,total FROM daily ORDER BY day DESC,page,event"
output=subprocess.check_output(cli+['d1','execute','auf-site-metrics','--remote','--json','--command',query])
rows=json.loads(output)[0]['results']
groups=json.loads(Path('events.json').read_text())
now=datetime.now(ZoneInfo('America/New_York'))
if '--json' in sys.argv:
    print(json.dumps(dict(as_of=now.isoformat(),groups=groups,rows=rows),ensure_ascii=False))
else:
    directory=Path.home()/'Library'/'Application Support'/'AUF'
    directory.mkdir(mode=0o700,parents=True,exist_ok=True)
    path=directory/'report.html'
    payload=json.dumps(dict(groups=groups,rows=rows),ensure_ascii=False).replace('<',r'\u003c')
    html=Path('dashboard.html').read_text().replace('/*DATA*/',payload).replace('AS_OF',now.strftime('%Y-%m-%d %H:%M'))
    path.write_text(html)
    path.chmod(0o600)
    print(path)
    if '--save' not in sys.argv: webbrowser.open(path.as_uri())
