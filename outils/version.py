#!/usr/bin/env python3
"""Change le numéro de version de tous les fichiers chargés par le site (?v=N).
À lancer après une modification du code, pour que les téléphones ne mélangent pas anciens et nouveaux fichiers :
    python3 outils/version.py
Inutile pour planning.txt et les fichiers data/*.json : ils sont toujours relus."""
import re, glob, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; F = [*R.glob('commun/js/*.*js'), *R.glob('*/decor*.js'), *R.glob('*.html'), *R.glob('*/*.html')]
v = max([int(x) for f in F for x in re.findall(r'\?v=(\d+)', f.read_text())] or [0]) + 1
for f in F:
    s = f.read_text(); s = re.sub(r"""(['"])((?:\.{1,2}/)[\w./-]+\.(?:js|mjs|css)|decors\.js)(?:\?v=\d+)?\1""", lambda m: f'{m[1]}{m[2]}?v={v}{m[1]}', s); s = re.sub(r"""((?:src|href)=")((?!https?:)[\w./-]+\.(?:js|css))(?:\?v=\d+)?\"""", lambda m: f'{m[1]}{m[2]}?v={v}"', s); f.write_text(s)
print('version', v)
