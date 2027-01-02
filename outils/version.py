#!/usr/bin/env python3
"""À lancer après une modification du code :
    python3 outils/version.py
1. change le numéro de version de tous les fichiers de code (?v=N), pour que les navigateurs ne mélangent pas anciens et nouveaux ;
2. recopie l'écran de chargement de chaque univers (univers/chargeur.js ; accueil/chargeur.js pour la page Arena) dans chacune de ses pages, avec sa feuille de style (css/style.css), ses polices (fonts/) et la liste des fichiers dont elle a besoin ;
3. écrit precache.json : la liste de tout le site avec une empreinte par fichier. sw.js s'en sert pour tout précharger, et ne retélécharger que ce qui a changé.
4. régénère les skills d'IA de chaque univers (outils/skills.py).
Inutile pour planning.txt, nouveaux.txt, tresors.txt et les fichiers data/*.json : ils sont toujours relus."""
import re, json, hashlib, pathlib
R = pathlib.Path(__file__).resolve().parent.parent; F = [f for m in ('commun/**/*.*js', 'accueil/*.js', '*/univers/*.js', '*/univers/site/*.js', '*/*/univers/*.js', '*.html', '*/*.html', '*/*/*.html') for f in R.glob(m)]
v = max([int(x) for f in F for x in re.findall(r'\?v=(\d+)', f.read_text())] or [0]) + 1
for f in F:
    s = f.read_text(); s = re.sub(r"""(['"])((?:(?:\.{1,2}/)|univers/)[\w./-]+\.(?:js|mjs|css))(?:\?v=\d+)?\1""", lambda m: f'{m[1]}{m[2]}?v={v}{m[1]}', s); s = re.sub(r"""((?:src|href)=")((?!https?:)[\w./-]+\.(?:js|css))(?:\?v=\d+)?\"""", lambda m: f'{m[1]}{m[2]}?v={v}"', s); f.write_text(s)

# ---------- les skills d'IA (personnage, trésor) : recalculés avec le jeu ----------
import runpy; runpy.run_path(str(R / 'outils/skills.py'))

# ---------- qui a besoin de quoi ----------
TARD = {'lecteur.js', 'scanner.js', 'jsqr.mjs', 'attente.js', 'ecran.js', 'identite.js'}  # chargés seulement quand on s'en sert : ils ne retardent pas la page
def liens(f, uni):  # (tout de suite, plus tard)
    s = f.read_text(); a, b = [], []
    for m in re.finditer(r"""(?:from\s*|import\s+|(import\())'(\.{1,2}/[^'?]+)\?v=\d+'""", s): (b if m[1] else a).append((f.parent / m[2]).resolve())
    if uni: b += [(uni / m).resolve() for m in re.findall(r"new URL\('(univers/[\w/.-]+\.js)", s)]  # ce que le moteur demande à l'univers ouvert (univers/index.js, univers/site/*.js)
    return a, b
def cloture(debut, uni, tout=False, sans=()):
    vus, file = [], list(debut)
    while file:
        f = file.pop(0)
        if f in vus or f.name in sans or not f.exists(): continue
        vus.append(f); a, b = liens(f, uni); file += a + [x for x in b if tout or x.name not in TARD]
    return vus
COMMUN = R / 'commun'; ACCUEIL = R / 'accueil'
def chargeur(f): c = f.read_text(); c = re.sub(r'^\s*//.*\n', '', c, flags=re.M); return re.sub(r' // [^\n\'"`]*$', '', c, flags=re.M)  # l'écran de chargement, sans ses commentaires
src = (COMMUN / 'site/commun.js').read_text(); DONNEES = re.findall(r"'([\w.]+)'", re.search(r'OBLIGES = \[(.*?)\], LIBRES = \[(.*?)\]', src)[0]); UNIVERS = sorted(p.parent.parent for p in R.glob('*/data/config.json') if p.parent.parent.name != 'modele'); TEL = {}
for h in [R / 'index.html', *[f for u in [*UNIVERS, R / 'modele'] for f in sorted(u.glob('*.html'))]]:
    uni = None if h.parent == R else h.parent; s = h.read_text(); page = re.search(r'src="([^"?]+page-[\w-]+\.js)', s)
    if not page: continue
    ici = lambda f: ('' if uni is None else '../') + f.relative_to(R).as_posix() if uni is None or uni not in f.parents else f.relative_to(uni).as_posix(); V = [COMMUN / f'site/vue-{x}.js' for x in ('telephone', 'ordinateur')]; P = (h.parent / page[1]).resolve(); accueil = P.name == 'page-index.js'
    base = cloture([P], uni, sans=('vue-telephone.js', 'vue-ordinateur.js') if accueil else ('verrou.js', 'reglages.js') if P.name == 'page-arena.js' else ()); A = uni or ACCUEIL; o = {'css': ici(A / 'css/style.css') + f'?v={v}', 'm': [f'{ici(f)}?v={v}' for f in base], 'p': [ici(f) for f in sorted((A / 'fonts').glob('*.woff2'))]}  # allure propre : la feuille de style et les polices de l'univers (ou de l'accueil)
    if accueil:
        for k, x in (('tel', V[0]), ('pc', V[1])): o[k] = [f'{ici(f)}?v={v}' for f in cloture([x], uni) if f not in base]
        TEL[uni.name] = [f for f in cloture([P, V[0]], uni, True, ('vue-ordinateur.js', 'attente.js'))]  # la vue du téléphone est importée par une expression : on la donne à la main
    if uni: o['d'] = [d for d in DONNEES if (uni / (d if d.endswith('.txt') else f'data/{d}.json')).exists()]
    if uni and (uni / 'img/mont.png').exists(): o['mont'] = f'img/mont.png?v={v}'  # la montagne au loin du chargement, propre à l'univers
    bloc = '<!--chargeur--><script>\n' + chargeur(uni / 'univers/chargeur.js' if uni else ACCUEIL / 'chargeur.js').replace('/*LISTE*/{}', json.dumps(o, separators=(',', ':'))).strip() + '\n</script><noscript><link rel="stylesheet" href="' + o['css'] + '"></noscript><!--/chargeur-->'
    s = re.sub(r'<!--chargeur-->.*?<!--/chargeur-->', lambda m: bloc, s, flags=re.S) if '<!--chargeur-->' in s else re.sub(r'<link rel="stylesheet" href="[^"]+">', lambda m: bloc, s, count=1); h.write_text(s)

# ---------- tout ce que le site peut demander ----------
BINAIRE = {'.woff2', '.png'}; chemin = lambda f: f.relative_to(R).as_posix()
def fiche(f): b = f.read_bytes(); return [hashlib.sha256(b if f.suffix in BINAIRE else re.sub(r'\?v=\d+', '', b.decode()).encode()).hexdigest()[:12], len(b)]
tout = [f for d in (COMMUN, ACCUEIL) for f in sorted(d.rglob('*')) if f.suffix in {'.js', '.mjs', '.css', '.woff2', '.png', '.json'} and f.name != 'chargeur.js'] + [R / 'index.html'] + [f for u in UNIVERS for m in ('*.html', 'univers/**/*.js', 'apercu.png', 'img/*.png', 'css/*.css', 'fonts/*.woff2') for f in sorted(u.glob(m)) if f.name != 'chargeur.js']
donnees = ['jeux.json'] + [chemin(f) for u in UNIVERS for f in [*sorted(u.glob('data/*.json')), *[u / d for d in DONNEES + ['planning.txt'] if d.endswith('.txt') and (u / d).exists()]]]
vivants = re.findall(r"'([\w.]+)'", re.search(r'VIVANTS = \[(.*?)\]', src)[0]) + ['planning.txt']
(R / 'precache.json').write_text(json.dumps({'v': v, 'f': {chemin(f): fiche(f) for f in tout}, 'd': donnees, 'vivants': vivants, 'tel': {u: [chemin(f) for f in l] + [f'{u}/index.html', 'index.html', f'{u}/css/style.css', *[chemin(f) for f in sorted((R / u / 'fonts').glob('*.woff2'))]] for u, l in TEL.items()}}, ensure_ascii=False, separators=(',', ':')) + '\n')
print('version', v)
