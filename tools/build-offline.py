#!/usr/bin/env python3
"""Construit offline.html : ProcureLab Local, version mono-fichier utilisable
hors ligne (double-clic, intranet). Usage : python3 tools/build-offline.py
À relancer après chaque modification d'index.html ou d'app.js."""
import re, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
h = (root / 'index.html').read_text(encoding='utf-8')
js = (root / 'app.js').read_text(encoding='utf-8')

# 1. Retirer la CSP (le script est inliné, elle le bloquerait)
h = re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\s*', '', h, count=1)

# 2. Inliner app.js
tag = '<script src="app.js"></script>'
assert h.count(tag) == 1, 'script tag'
js_safe = js.replace('</script>', '<\\/script>')
h = h.replace(tag, '<!-- ProcureLab Local — version hors ligne mono-fichier -->\n  <script>\n' + js_safe + '\n  </script>')

# 3. Bandeau discret mode local
h = h.replace('<body>', '<body>\n<!-- OFFLINE BUILD -->', 1)

out = root / 'offline.html'
out.write_text(h, encoding='utf-8')
print('offline.html écrit :', len(h), 'octets')
