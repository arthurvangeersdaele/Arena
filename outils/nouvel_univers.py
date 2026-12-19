#!/usr/bin/env python3
"""Prépare un nouvel univers, prêt à ouvrir dans le navigateur :
    python3 outils/nouvel_univers.py Dossier "Nom affiché" "Une phrase pour la carte d'accueil" [--sortie DOSSIER_SECRET]
Copie modele/ (données et dessins de départ) et les pages d'Olympe, crée les codes et la clé de l'arène (hors du dépôt), et ajoute l'univers à jeux.json.
Ensuite : remplacer les personnages de data/personnages.json, les décors de univers/, les couleurs de data/theme.json. Le moteur ne change pas."""
import json, pathlib, re, shutil, subprocess, sys, unicodedata
A = sys.argv[1:]; sortie = '..'
if '--sortie' in A: i = A.index('--sortie'); sortie = A[i + 1]; del A[i:i + 2]
if len(A) < 2: sys.exit(__doc__)
R = pathlib.Path(__file__).resolve().parent.parent; dossier, nom, texte = A[0], A[1], (A[2] if len(A) > 2 else ''); C = R / dossier
if not re.fullmatch(r'[A-Za-z0-9_-]+', dossier) or C.exists(): sys.exit(f'« {dossier} » existe déjà, ou contient autre chose que des lettres sans accent et des chiffres.')
ident = re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', dossier).lower()); shutil.copytree(R / 'modele', C); (C / 'LISEZMOI.md').unlink(missing_ok=True)
for h in (R / 'Olympe').glob('*.html'): (C / h.name).write_text(h.read_text().replace("de l’Olympe", f'de {nom}').replace("de l'Olympe", f'de {nom}').replace('Olympe', nom))
lit = lambda p: json.loads(p.read_text()); ecrit = lambda p, o: p.write_text(json.dumps(o, ensure_ascii=False, indent=2) + '\n')
c = lit(R / 'Olympe/data/config.json'); c['jeu'].update(id=ident, nom=nom); c.pop('exploit', None); c['vitrine'] = {'_aide': c['vitrine']['_aide']}; ecrit(C / 'data/config.json', c)
for n in ('theme', 'succes'): shutil.copy(R / f'Olympe/data/{n}.json', C / f'data/{n}.json')
j = lit(R / 'jeux.json'); j.append({'dossier': dossier, 'nom': nom, 'texte': texte}); (R / 'jeux.json').write_text('[\n' + ',\n'.join('  ' + json.dumps(x, ensure_ascii=False) for x in j) + '\n]\n')
pathlib.Path(sortie).resolve().mkdir(parents=True, exist_ok=True)
for o in ('codes', 'cle_arene'): subprocess.run(['node', f'outils/{o}.mjs', dossier, str(pathlib.Path(sortie).resolve())], cwd=R, check=True)
subprocess.run(['node', 'outils/coffre.mjs', dossier, *map(str, pathlib.Path(sortie).resolve().glob(f'*_codes_{ident}_nouveaux.txt'))], cwd=R, check=True)
subprocess.run([sys.executable, 'outils/version.py'], cwd=R, check=True); print(f'{dossier}/ est prêt.')
