#!/usr/bin/env python3
"""Bundle src/ into one self-contained dist/index.html."""
import json, pathlib
root = pathlib.Path(__file__).parent; src = root / 'src'
frag = {p.stem: p.read_text() for p in sorted((src / 'fragments').glob('*.html'))}
img = json.loads((src / 'images.json').read_text())
safe = lambda o: json.dumps(o).replace('</', '<\\/')
cfg = src / 'config.js' if (src / 'config.js').exists() else src / 'config.example.js'
js = [cfg.read_text(), 'const FRAG = ' + safe(frag) + ';', 'const IMG = ' + safe(img) + ';'] + [(src / f).read_text() for f in ['data.js', 'core.js', 'pages1.js', 'pages2.js', 'pages3.js', 'sync.js']]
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
(out / 'index.html').write_text(html)
print('built', out / 'index.html', len(html) // 1024, 'KB')
