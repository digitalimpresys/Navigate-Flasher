#!/usr/bin/env python3
"""Copia l'app Navigate Core Junior in junior/demo/app/ e ne accende la dimostrazione.

    python3 tools/junior_demo.py [cartella di App-Navigate-Core-Basic]

Senza argomento la cerca accanto a questa cartella. Da rilanciare quando l'app cambia.
"""
import pathlib
import shutil
import sys

repo = pathlib.Path(__file__).resolve().parent.parent
app = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else repo.parent / 'App-Navigate-Core-Basic'
src, dst = app / 'www', repo / 'junior/demo/app'
if not (src / 'js/demo-node.js').is_file():
    sys.exit(f'Non trovo la modalità dimostrativa in {src}')
pages = {}
tag = '<script src="js/demo-node.js"></script>'
for name in ('home.html', 'nav.html'):
    html = (src / name).read_text(encoding='utf-8')
    if html.count(tag) != 1:
        sys.exit(f'{name}: manca la riga {tag}, la demo non si può accendere')
    pages[name] = html.replace(tag, '<script src="../web-demo.js"></script>\n  ' + tag)
if dst.exists():
    shutil.rmtree(dst)
shutil.copytree(src, dst)
for name, html in pages.items():
    (dst / name).write_text(html, encoding='utf-8')
print(f'Demo aggiornata in {dst}')
