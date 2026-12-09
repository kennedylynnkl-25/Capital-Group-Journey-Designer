#!/usr/bin/env python3
"""Bundle src/ into one self-contained dist/index.html."""
import json, pathlib
root = pathlib.Path(__file__).parent; src = root / 'src'
frag = {p.stem: p.read_text() for p in sorted((src / 'fragments').glob('*.html'))}
img = json.loads((src / 'images.json').read_text())
safe = lambda o: json.dumps(o).replace('</', '<\\/')
import os
env = {k: os.environ.get(k, '').strip() for k in ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'MAPJD_ROOM']}
if env['SUPABASE_URL'] and env['SUPABASE_ANON_KEY']:
    cfg_js = 'const MAPJD_CONFIG = ' + json.dumps({'supabaseUrl': env['SUPABASE_URL'], 'supabaseAnonKey': env['SUPABASE_ANON_KEY'], 'room': env['MAPJD_ROOM']}) + ';'
    print('shared database: on (from environment variables)')
else:
    cfg = src / 'config.js' if (src / 'config.js').exists() else src / 'config.example.js'
    cfg_js = cfg.read_text()
    print('shared database:', 'from ' + cfg.name)
js = [cfg_js, 'const FRAG = ' + safe(frag) + ';', 'const IMG = ' + safe(img) + ';'] + [(src / f).read_text() for f in ['data.js', 'model.js', 'core.js', 'pages1.js', 'pages2.js', 'pages3.js', 'designer.js', 'sync.js']]
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAP Journey Designer</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
{(src / 'styles.css').read_text()}
</style>
</head>
<body>
<div id="app"></div>
<div id="modal"></div>
<div id="drawerbd" data-act="closeDrawer"></div>
<div id="drawer" role="dialog" aria-label="Challenge who decides"></div>
<div id="toast" role="status" aria-live="polite"></div>
<script>
{chr(10).join(js)}
</script>
</body>
</html>
'''
out = root / 'dist'; out.mkdir(exist_ok=True)
# Marketing Hub prototype, shown inside the Run and tune tab's illustrative browser
import shutil
hub_out = out / 'hub'
if hub_out.exists(): shutil.rmtree(hub_out)
hub_out.mkdir()
for f in sorted((src / 'hub').iterdir()):
    if f.suffix == '.html':
        page = f.read_text()
        page = page.replace('</body>', '<script src="hub-embed.js"></script>\n</body>', 1)
        (hub_out / f.name).write_text(page)
    else:
        shutil.copyfile(f, hub_out / f.name)
shutil.copyfile(src / 'hub-embed.js', hub_out / 'hub-embed.js')
(out / 'index.html').write_text(html)
print('built', out / 'index.html', len(html) // 1024, 'KB')
