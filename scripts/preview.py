"""Build the single-file phone preview from the editable site, using Python 3."""
import base64
import json
import mimetypes
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]) if len(sys.argv) > 1 else root.parent / 'LK-Home-Preview.html'
def data_uri(path):
    kind = mimetypes.guess_type(path)[0] or 'application/octet-stream'
    return 'data:' + kind + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')
def safe_script(value):
    return value.replace('</script', '<\\/script')
def text(name):
    return (root / name).read_text(encoding='utf-8')
media = {p.relative_to(root).as_posix(): data_uri(p) for p in sorted((root/'assets/images').iterdir()) if p.suffix in ('.webp', '.svg')}
html = text('index.html')
css = re.sub(r"""url\(["']([^"']+)["']\)""", lambda m:"url('" + data_uri(root/m[1]) + "')", text('style.css'))
html = re.sub(r'<link\s+rel="stylesheet"\s+href="style.css"\s*/?>', lambda _: '<style>'+css+'</style>', html)
html = re.sub(r'((?:src|href|srcset)=")(assets/images/[^"]+)(")',lambda m:m[1]+media[m[2]]+m[3],html)
# Preserve lazy renderer initialization in a network-independent artifact.
asset_script = 'window.LK_ASSETS='+json.dumps(media)+';window.LK_MODEL_SOURCE='+json.dumps(text('house.js'))+';'
html = html.replace('<script src="content.js"></script>', '<script>'+safe_script(asset_script+'\n'+text('content.js'))+'</script>')
html = html.replace('<script src="app.js"></script>', '<script>'+safe_script(text('app.js'))+'</script>')
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(html,encoding='utf-8')
print(target, target.stat().st_size)
