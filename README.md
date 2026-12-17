# Arena

Jeux d'arène à deux joueurs, 100 % statiques : fiches par code, combats, tournoi et cartes à imprimer.

- Accueil : https://arthurvangeersdaele.github.io/Arena/
- Olympe : https://arthurvangeersdaele.github.io/Arena/Olympe/ (majuscules obligatoires)

## Organisation
| Dossier | Rôle |
|---|---|
| `commun/` | moteur partagé : combat, sprites, sons, sauvegarde, pages, style |
| `Olympe/` | un jeu : ses pages, `data/`, `fonts/`, `decor.js`, `apercu.png` |
| `jeux.json` | liste affichée sur l'accueil |

## Ajouter un jeu
1. Copier `Olympe/` sous un nouveau nom.
2. Dans `data/config.json`, donner un nouvel `jeu.id` (il sépare les sauvegardes) et un `jeu.nom`.
3. Adapter `data/`, `fonts/`, `decor.js`, `apercu.png` et les titres des pages HTML.
4. Ajouter le jeu dans `jeux.json`.

Une correction dans `commun/` profite à tous les jeux. Nouvelles coiffes, armes ou tenues : `commun/js/sprites.js`.

Pour tester sur son ordinateur : `python3 -m http.server` dans ce dossier, puis `http://localhost:8000`.

## Régler un jeu (dans son dossier)
| Fichier | Contenu |
|---|---|
| `data/theme.json` | couleurs, polices, rayons, bordures, cadres bronze/argent/or, ciels |
| `data/personnages.json` | code, nom, `nom_reel`, palette, stats, hitbox, mouvement spécial, apparence |
| `data/config.json` | manches, durée, expérience, niveaux, arène vivante, touches, GoatCounter |
| `data/rivalites.json` | duels mythologiques, répliques, bonus |
| `data/succes.json` | textes des lauriers (garder l'ordre : il sert à la sauvegarde) |
| `data/sauvegarde.json` | progression partagée par tous les appareils |

Ne pas changer l'ordre des personnages : ajouter les nouveaux à la fin.

## Police Dafont
Déposer le fichier (`.ttf`, `.otf` ou `.woff2`) dans `fonts/`, puis changer `nom` et `fichier` dans `polices` de `data/theme.json`.

## Où est gardée la progression
1. Dans le navigateur : elle survit à l'actualisation et à la fermeture.
2. Dans l'adresse de la fiche (`&p=...`) et le QR code de fin de combat : pour passer sur un téléphone.
3. Dans `data/sauvegarde.json` : bouton Exporter du portail, puis remplacer ce fichier dans le dépôt. Tout le monde voit alors la même progression.

Entre deux versions d'une fiche, celle qui a le plus d'expérience gagne. Les codes ne protègent rien : tout le contenu de `data/` est public.

## Licences
Polices Caesar Dressing et Jersey 20 (SIL Open Font License). QR codes : `qrcode-generator` de Kazuhiko Arase (MIT). Dessins et sons générés par le code.
