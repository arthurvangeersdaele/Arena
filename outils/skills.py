#!/usr/bin/env python3
"""Fabrique les deux skills d'IA de l'univers, toujours à jour avec le jeu :
    python3 outils/skills.py            (lancé aussi par outils/version.py)
- <univers>/skills/<univers>-personnage.skill : créer un personnage complet dans la DA du jeu, coups spéciaux compris, stats équilibrées ;
- <univers>/skills/<univers>-tresor.skill : créer un objet de garde-robe, un trésor, un sondage, une Corne d'abondance ou un gage.
Chaque .skill est un zip : SKILL.md (modèle dans outils/skills/<nom>/SKILL.md) et references/, recalculées depuis data/ et le code
(valeurs permises, fourchettes de dégâts par type de coup, budget de stats, codes d'objets déjà pris, exemples)."""
import json, re, zipfile, pathlib, statistics as S, collections, io
R = pathlib.Path(__file__).resolve().parent.parent

def cles(fichier, nom):
    """Les clés de premier niveau de l'objet « nom = { … } » d'un fichier JS (noms, 'chaînes' et méthodes)."""
    f = R / fichier
    if not f.exists(): return []
    s = f.read_text(); m = re.search(r'\b' + nom + r'\s*=\s*\{', s)
    if not m: return []
    i, prof, out, q = m.end() - 1, 0, [], None
    while i < len(s):
        c = s[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q: q = None
        elif c in '\'"`': q = c
        elif c in '{([': prof += 1
        elif c in '})]':
            prof -= 1
            if not prof: break
        if prof == 1 and not q and c in '{,':
            k = re.match(r"""\s*(?:\.\.\.\w+\s*,\s*)?(?:(['"])([^'"]+)\1|([A-Za-z_$][\w$]*))\s*(?::|\()""", s[i + 1:])
            if k: out.append(k[2] or k[3])
        i += 1
    return sorted(set(out))

def son_de(U):  # la musique de l'univers ; un univers qui reprend celle d'Olympe (export * from …) renvoie à Olympe
    f = R / U.name / 'univers/son.js'
    return f'{U.name}/univers/son.js' if f.exists() and 'export * from' not in f.read_text()[:400] else 'Olympe/univers/son.js'
def fourchette(v):
    v = sorted(v); return f'{v[0]} à {v[-1]} (médiane {round(S.median(v), 2)})' if len(v) > 1 else str(v[0])

def personnage(U):
    L = json.load(open(U / 'data/personnages.json')); M = json.load(open(U / 'data/monstres.json'))
    base = [p for p in L if not p.get('legende')]
    sommes = [sum(p['stats'].values()) for p in base]
    ref = io.StringIO(); w = lambda *a: print(*a, file=ref)
    w('# Équilibrage : les chiffres du jeu tel qu\'il est\n'); w(f'Calculé sur {len(base)} personnages jouables (les cartes dorées, `legende`, sont exclues).\n')
    w('## Stats (de 1 à 10)\n'); w(f'- Somme des cinq stats : {fourchette(sommes)}. Valeur la plus fréquente : {collections.Counter(sommes).most_common(1)[0][0]}.')
    for k in ['force', 'defense', 'vitesse', 'vie', 'faveur']: w(f'- `{k}` : {fourchette([p["stats"][k] for p in base])}')
    w('\n| id | nom | type | force | défense | vitesse | vie | faveur | somme | coups (niv. 1 / 2 / 3) |'); w('|---|---|---|---|---|---|---|---|---|---|')
    for p in base:
        s = p['stats']; sp = [p['special']] + p.get('speciaux_suivants', [])
        w(f"| {p['id']} | {p['nom']} | {p['type']} | {s['force']} | {s['defense']} | {s['vitesse']} | {s['vie']} | {s['faveur']} | {sum(s.values())} | {' / '.join(x['type'] for x in sp)} |")
    par = collections.defaultdict(lambda: collections.defaultdict(list)); niv = collections.defaultdict(collections.Counter); ex = {}
    for p in base:
        for n, x in enumerate([p['special']] + p.get('speciaux_suivants', [])):
            niv[n + 1][x['type']] += 1; ex.setdefault(x['type'], (p['id'], x))
            for k, v in x.items():
                par[x['type']][k].append(v)
    w('\n## Types de coups spéciaux\n'); w('Fréquence par niveau : ' + ' ; '.join(f'niveau {n} : ' + ', '.join(f'{t} ({c})' for t, c in niv[n].most_common()) for n in sorted(niv)) + '.\n')
    for t, d in sorted(par.items(), key=lambda x: -len(x[1]['type'])):
        w(f'### `{t}` ({len(d["type"])} coups)'); w(f'Exemple ({ex[t][0]}) : `{json.dumps(ex[t][1], ensure_ascii=False)}`\n')
        for k, v in d.items():
            if k in ('type', 'nom', 'texte'): continue
            if all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in v): w(f'- `{k}` : {fourchette(v)}')
            else: w(f'- `{k}` : ' + ', '.join(f'`{x}`' for x in sorted(set(json.dumps(y, ensure_ascii=False).strip('"') for y in v))))
        w('')
    # valeurs permises
    val = io.StringIO(); v = lambda *a: print(*a, file=val)
    v('# Valeurs permises\n'); v('Une valeur de cette liste est déjà dessinée et animée : le personnage marche tout de suite. Une valeur nouvelle demande du code (voir SKILL.md, « Avec le dépôt »).\n')
    ap = collections.defaultdict(collections.Counter)
    for p in L:
        for k, x in p.get('apparence', {}).items(): ap[k]['couleur #rrggbb' if isinstance(x, str) and x.startswith('#') else json.dumps(x, ensure_ascii=False).strip('"')] += 1
    v('## `apparence`\n')
    for k, c in ap.items(): v(f'- `{k}` : ' + ', '.join(f'`{x}`' for x, _ in c.most_common()))
    dessin = {'arme propre à l\'univers (Olympe/univers/panoplie.js, en plus des armes communes de la liste `apparence.arme`)': cles('Olympe/univers/panoplie.js', 'ARMES'), 'coiffe propre à l\'univers (panoplie.js, en plus de la liste `apparence.coiffe`)': cles('Olympe/univers/panoplie.js', 'COIFFES'),
              'matiere et element (palettes de commun/combat/matiere.js ; suffixe S = translucide)': cles('commun/combat/matiere.js', 'P'), 'element qui tombe du ciel (FORMES de commun/combat/speciaux.js)': cles('commun/combat/speciaux.js', 'FORMES'),
              'objet (dessinés dans commun/combat/dessins/objets.js)': cles('commun/combat/dessins/objets.js', 'OBJ'), 'creature (commun/combat/dessins/legendes.js)': cles('commun/combat/dessins/legendes.js', 'CREATURES') + [m['id'] for m in M],
              f'son (signatures de {U.name}/univers/son.js)': cles(son_de(U), 'PERSO')}
    v('\n## Ce que le code sait dessiner ou jouer\n')
    for k, l in dessin.items(): v(f'- {k} : ' + ', '.join(f'`{x}`' for x in l))
    autres = {k: sorted({str(p.get(k)) for p in L if p.get(k) is not None}) for k in ('type', 'famille', 'decor')}
    for k, l in autres.items(): v(f'- `{k}` : ' + ', '.join(f'`{x}`' for x in l))
    v('- `croissance` : les cinq stats, dans l\'ordre où elles montent avec les niveaux.')
    v('- `palette` : `fond`, `principal`, `eclat`, `metal` (couleurs #rrggbb).')
    v(f'- `hitbox` : ' + ', '.join(sorted({json.dumps(p["hitbox"]) for p in base})[:6]) + '…')
    v('\n## `id` et noms déjà pris\n'); v(', '.join(f'`{p["id"]}` ({p["nom"]})' for p in L))
    exemples = [p for p in L if p['id'] in ('zeus', 'persee', 'diogene', 'hecate')]
    for p in exemples: p.pop('empreinte', None); p.pop('empreintes_bis', None)
    return {'references/equilibrage.md': ref.getvalue(), 'references/valeurs.md': val.getvalue(),
            'references/exemples.json': json.dumps(exemples, ensure_ascii=False, indent=1), 'references/charte.md': (R / 'CHARTE_ATTAQUES.md').read_text()}

def tresor(U):
    G = json.load(open(U / 'data/garderobe.json'))['objets']; T = (U / 'tresors.txt').read_text().splitlines() if (U / 'tresors.txt').exists() else []
    r = io.StringIO(); w = lambda *a: print(*a, file=r)
    w('# La garde-robe telle qu\'elle est\n'); w('## Codes déjà pris (ne jamais les réutiliser)\n'); w(', '.join(f'`{o["code"]}`' for o in G) + '\n')
    par = collections.defaultdict(list)
    for o in G: par[o['type']].append(o)
    for t, l in par.items():
        w(f'## `{t}` ({len(l)})\n')
        champs = collections.defaultdict(set)
        for o in l:
            for k, x in o.items():
                if k not in ('code', 'nom', 'texte', 'type'): champs[k].add(json.dumps(x, ensure_ascii=False)[:80])
        for k, s in champs.items(): w(f'- `{k}` : ' + ' ; '.join(sorted(s)[:8]))
        w('\nExemples :'); [w(f'```json\n{json.dumps(o, ensure_ascii=False)}\n```') for o in l[:3]]; w('')
    lignes = [l for l in T if l.strip() and not l.startswith('#')]; GG = [l for l in ((U / 'gages.txt').read_text().splitlines() if (U / 'gages.txt').exists() else []) if l.strip() and not l.startswith('#')]
    sans = lambda l: re.sub(r',"(empreinte|coffre)":"[^"]*"', '', l)
    w('## Lignes de tresors.txt (sans empreinte ni coffre)\n'); w('Trésors à question : ' + str(sum('"objet"' in l for l in lignes)) + ', Cornes : ' + str(sum('"corne"' in l for l in lignes)) + '.\n')
    vus = set()
    for l in lignes:
        k = next((x for x in ('"corne"', '"gage"', '"magasin"', '"bonnes":[]', '"objet"') if x in l), '')
        if k in vus: continue
        vus.add(k); w(f'```json\n{sans(l)}\n```')
    w(f'\n## Gages (gages.txt, {len(GG)})\n'); [w(f'- {x}') for x in GG]
    w('\n## Armes de trésor déjà dessinées (Olympe/univers/armes.js)\n'); w(', '.join(f'`{x}`' for x in cles(f'{U.name}/univers/armes.js', 'ARMES_TRESORS')))
    w('\n## Effets et potions déjà dessinés (commun/combat/parure.js)\n'); w(', '.join(f'`{x}`' for x in cles('commun/combat/parure.js', 'EFFETS')))
    w('\n## Espèces de familiers (commun/combat/especes.js, familiers.js)\n'); w(', '.join(sorted({o.get('espece', '') for o in G if o['type'] == 'familier'})))
    w('\n## Artéfacts (lots de Corne) : niveaux et chances (commun/site/tresors.js, CHANCE)\n'); w('`bronze` 1/3, `argent` 1/8, `or` 1/20, `platine` 1/45, `legende` 1/100 ; sinon gage (22 %) ou perdu.')
    return {'references/garderobe.md': r.getvalue()}

def construit(U):
    sortie = U / 'skills'; sortie.mkdir(exist_ok=True); jeu = json.load(open(U / 'data/config.json')).get('jeu', {})
    for nom, f in (('personnage', personnage), ('tresor', tresor)):
        modele = (R / f'outils/skills/{nom}/SKILL.md').read_text().replace('{{UNIVERS}}', U.name).replace('{{univers}}', U.name.lower()).replace('{{DEPOT}}', jeu.get('depot', ''))
        fichiers = {'SKILL.md': modele, **f(U)}; dossier = f'{U.name.lower()}-{nom}'
        tampon = io.BytesIO()
        with zipfile.ZipFile(tampon, 'w', zipfile.ZIP_DEFLATED) as z:
            for k, s in sorted(fichiers.items()):
                i = zipfile.ZipInfo(f'{dossier}/{k}', (2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; z.writestr(i, s)
        cible = sortie / f'{dossier}.skill'
        if not cible.exists() or cible.read_bytes() != tampon.getvalue(): cible.write_bytes(tampon.getvalue()); print('skill', cible.relative_to(R))

for U in sorted(p.parent.parent for p in R.glob('*/data/personnages.json') if p.parent.parent.name not in ('modele',)):
    if (U / 'data/garderobe.json').exists(): construit(U)
