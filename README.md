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
2. Dans `data/config.json`, donner un nouvel `jeu.id` (il sépare les sauvegardes et entre dans le calcul des empreintes : il faudra recalculer celles des personnages depuis `cartes.html`) et un `jeu.nom`.
3. Adapter `data/`, `fonts/`, `decor.js`, `apercu.png` et les titres des pages HTML.
4. Ajouter le jeu dans `jeux.json`.

Une correction dans `commun/` profite à tous les jeux. Nouvelles coiffes, armes ou tenues : `commun/js/sprites.js`.

Pour tester sur son ordinateur : `python3 -m http.server` dans ce dossier, puis `http://localhost:8000`.

## Téléphone et ordinateur
Même adresse pour tous. Sur téléphone : le portail, puis la fiche du joueur, sans défilement. Sur ordinateur : le choix du jeu (voir « Parcours sur ordinateur »). Pour tester l'autre vue : `?appareil=telephone` ou `?appareil=ordinateur`.

Bouton « Scanner » de la fiche (et « Scanner ma carte » sur le portail) : `commun/js/scanner.js` lit les QR codes du jeu avec la caméra, dans la page. L'image n'est pas envoyée. Un QR code étranger au jeu est ignoré. La caméra demande le HTTPS et l'autorisation du navigateur.

Déconnexion sur téléphone : « Me présenter », garder le doigt deux secondes sur le code.

## Régler un jeu (dans son dossier)
| Fichier | Contenu |
|---|---|
| `data/theme.json` | couleurs, polices, rayons, bordures, cadres, ciels |
| `data/personnages.json` | nom, `nom_reel`, empreinte du code, palette, stats, hitbox, mouvement spécial, apparence |
| `data/config.json` | manches, durée, expérience, niveaux, arène vivante, touches |
| `data/monstres.json` | les huit monstres jouables par l'ordinateur (mêmes champs, sans code) |
| `data/rivalites.json` | duels mythologiques, répliques, bonus |
| `data/succes.json` | lauriers et icônes (garder l'ordre : il sert à la sauvegarde) |
| `data/sauvegarde.json` | progression de départ, visible partout |

Ajouter les nouveaux personnages à la fin de la liste, sans changer l'ordre ni les `id`.

Plusieurs joueurs pour un même personnage : `empreintes_bis` contient les empreintes des codes suivants. Chacun ouvre un joueur distinct (`zeus_2`, `zeus_3`), avec sa fiche, sa progression et une variante de couleurs ; les attaques, les sons et les rivalités sont ceux du modèle. `legende: true` marque une carte dorée : niveau maximal dès le départ, hors concours au classement, `base` désigne le personnage du mythe.
Police : déposer le fichier dans `fonts/`, puis changer `nom` et `fichier` dans `data/theme.json`.

## Mise en scène
- `commun/js/effets.js` : arcs de frappe, impacts, éclairs, lignes de vitesse, gros plan du mouvement spécial.
- `commun/js/monstres.js` : têtes et corps des monstres. `apparence.echelle` règle leur taille.
- `decor.js` du jeu : plans mobiles (`lointain`, `anime`, `premierPlan`). L'orage commence quand il reste `arene.orage_sous` secondes (`data/config.json`).
- Trois attaques de suite : la troisième est un coup lourd. Attaquer et esquiver fatigue.
- Si le système demande moins d'animations, la caméra, les secousses et les flashs sont coupés.

## Décors et mouvements spéciaux

- `decors.js` : les cinq arènes. Chaque personnage a la sienne (`decor` dans `data/personnages.json`), utilisée derrière lui sur sa fiche et proposée par défaut dans l'arène. `cadrage` est l'endroit du décor montré sur la fiche (0 à 640).
- De minuit à 6 h, la nuit tombe et les feux d'artifice commencent. Pour l'essayer en journée : `arene.html?minuit=1`.
- `speciaux_suivants` : les deuxième et troisième mouvements. Ils se gagnent aux niveaux `niveaux_speciaux` de `data/config.json` (1, 3 et 5).
- Deux spéciaux en même temps ouvrent un duel de puissance : celui qui martèle le plus vite l'emporte.

- Fiche sur téléphone : `commun/js/scene.js` dessine le décor en plusieurs plans et la vie du personnage (marche, coups, saut). Les cadres en pixels sont les variables `--pix-…` à la fin de `commun/css/style.css`.

## Prénoms, écran d'attente et grand final

- `Olympe/joueurs.txt` : qui joue qui, une ligne par joueur (`Zeus - Thomas`). Modifiable directement sur GitHub. Le fichier est public : pas de code dedans.
- `pause_manches` (secondes) dans `data/config.json` : pause entre deux manches. Elle s'arrête plus tôt si les deux joueurs appuient sur Attaque.
- `attente_apres` (secondes) : délai sans activité avant l'écran d'attente de l'ordinateur. Il s'ouvre aussi avec le bouton du haut.
- Le grand final se lance après la finale du tournoi. « Revoir le grand final » le rejoue depuis la page Tournoi.

## Dessin des attaques

`commun/js/matiere.js` calcule chaque matière pixel par pixel (eau, feu, lave, pierre, lumière, vent, âmes, nuage atomique…). Chaque image n'est calculée qu'une fois puis gardée en mémoire ; celles d'un grand mouvement se préparent pendant le gros plan. Les règles de création sont dans `CHARTE_ATTAQUES.md`. Les types de mouvements sont dans `commun/js/divins.js` : `pluie`, `tourbillon`, `onde`, `assaut`, `voltige`, `invocation`, `grenades`, `mines`, `faille`, `atomique`, `cataclysme`.

## Après une modification du code

Lancer `python3 outils/version.py` avant de publier, pour que les navigateurs ne mélangent pas anciens et nouveaux fichiers. Inutile pour `planning.txt` et `data/*.json`.

## Son
Tout est dans `commun/js/son.js`, sans fichier audio. Instruments : `lyre`, `cithare`, `aulos`, `syrinx`, `salpinx`, `conque`, `choeur`, `bronze`, `crotale`, `doum`/`tek`. Bruits de la nature : objet `N`. Signatures des personnages : objet `PERSO`, relié au champ `son` des données. Volumes : `NIVEAUX`.
Le thème calme, la victoire et les enchaînements de coups jouent un arrangement de l'épitaphe de Seikilos (Ier ou IIe siècle, domaine public).

## Parcours sur ordinateur
Arena (choix de l'univers) › Olympe : Jouer, Planning ou Ressources › Jouer : 1v1 ou Tournoi. Le fil en haut à gauche ramène à chaque étape.

- **Se présenter** : avec le QR code de la carte ou de la fiche, devant la caméra de l'ordinateur (`commun/js/identite.js`). Taper le code est un secours, éteint par défaut : icône QR code, « QR code ou code à taper ». La caméra se choisit au même endroit.
- **Les portes** (`portes.html`, `commun/js/page-portes.js`) : une deuxième fenêtre, seulement si un deuxième écran est branché. On y présente son QR code pendant que d'autres se battent, sans clavier ni souris : garder le QR code devant la caméra, ou le présenter une deuxième fois, fait entrer dans la file (1v1) ou dans le tournoi. Les réglages de la file apparaissent avec la roue, en bougeant la souris. Sans deuxième écran, on se présente directement à la caméra de l'arène et il n'y a pas de file.
- **Ressources** (`ressources.html`, `documents.html`, `cartes.html`) : cartes, listes et affiches à imprimer, classement, sauvegarde, liens vers les fichiers à modifier (`jeu.depot` dans `config.json`).

## Transformations
Un QR code spécial pointe vers `https://…/Olympe/?x=SECRET` (8 à 12 lettres et chiffres). Scanné avec le téléphone, il ajoute une forme à la fiche. Le QR code « Me présenter » l'emporte ensuite jusqu'à l'ordinateur de l'arène, qui la vérifie et la garde. Seule l'empreinte du secret est dans `data/transformations.json` (mode d'emploi en tête du fichier). La liste est vide pour le moment.

## Planning de la soirée
Modifier `Olympe/planning.txt` directement sur GitHub (crayon, puis « Commit changes »). Une ligne par événement : `21:00 - Tournoi`. Les téléphones relisent le fichier toutes les 20 secondes ; GitHub met en général une à deux minutes à le publier.

## Codes et récompenses
- Les codes ne sont **jamais** dans le dépôt : `personnages.json` n'en contient que l'empreinte (PBKDF2). Ne pas publier le fichier des codes.
- Changer un code : `cartes.html`, « Changer le code d'un personnage », puis coller la nouvelle empreinte.
- En fin de combat, chaque joueur a son QR code, signé (HMAC) avec une clé tirée de son code. Un autre personnage ne peut pas l'utiliser, et toute modification le rend invalide. Une ancienne récompense ne peut pas faire reculer une fiche.
- Limite d'un site statique : un joueur qui sait programmer peut fabriquer une fausse récompense pour lui-même, sur son propre téléphone. L'ordinateur de l'arène reste la référence.

L'ordinateur de l'arène garde la progression de tout le monde. Exporter, importer, effacer : page Ressources, Sauvegarde.

## Licences
Polices Caesar Dressing et Jersey 20 (SIL Open Font License). QR codes : `qrcode-generator` de Kazuhiko Arase (MIT). Lecture : `jsQR` de Cosmo Wolfe (Apache 2.0), dans `commun/js/jsqr.mjs`. Dessins et sons générés par le code.

## Réglages et verrouillage

Réglages : `commun/js/reglages.js` (son, musique, commandes, effets, écran d'attente, cadenas) avec les icônes de `commun/js/icones.js`.

Mode verrouillé : le cadenas ouvre `verrou.html`, qui affiche la page dans un cadre et garde le plein écran d'une page à l'autre. Quatre chiffres pour entrer, les mêmes pour sortir, avec le cadenas en haut à droite. Code oublié : ajouter `?deverrouille` à l'adresse.

## Dialogues

`data/rivalites.json` : les duels qui ont une histoire (titre, une réplique par personnage, un petit atout pour chacun). `data/repliques.json` : la voix de chaque personnage, en entrant, en gagnant et en perdant, plus les scènes « miroir » (même personnage en face) et « dore » (une légende face à son modèle).
