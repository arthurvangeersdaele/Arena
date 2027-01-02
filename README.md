# Arena

Jeux d'arène à deux joueurs, 100 % statiques : fiches par code, combats, tournoi et cartes à imprimer.

- Accueil : https://arthurvangeersdaele.github.io/Arena/
- Olympe : https://arthurvangeersdaele.github.io/Arena/Olympe/ (majuscules obligatoires)

| Dossier | Contenu |
|---|---|
| `commun/combat/` | le moteur : règles du combat, sprites, matières et attaques, sons, décors paramétrables. `dessins/` est la réserve d'attaques dessinées, utilisable par tous les univers |
| `commun/site/` | la structure du site : navigation, fiche sur téléphone, caméra, portes, programme, verrou, sauvegarde, sceau. Quelques fichiers n'y sont que des aiguillages vers l'univers ouvert (voir plus bas) |
| `commun/pages/` | une page = un fichier `page-*.js` |
| `commun/lib/` | lecture et écriture des QR codes, enveloppes chiffrées |
| `accueil/` | l'allure de la page Arena, à part des univers : feuille de style, polices, thème, cosmos, écran de chargement, `page-arena.js` |
| `Olympe/` | un univers : `data/` (personnages, règles chiffrées, couleurs, mots), `univers/` (décors, pièces de dessin, façade des portes), `univers/site/` (montagne des tournois, monument du ciel, affiches, décors des platines, cadre des cartes), `img/mont.png` (la montagne du chargement), `planning.txt`, `nouveaux.txt`, et des pages HTML presque vides |
| `modele/` | le point de départ d'un nouvel univers |
| `outils/` | `nouvel_univers.py`, `codes.mjs`, `cle_arene.mjs`, `version.py` |
| `jeux.json` | la liste des univers de la page d'accueil |

Le moteur ne connaît aucun univers. Chacun se branche sur lui avec `univers/index.js` (voir `commun/combat/univers.js` pour tout ce qu'on peut fournir) et change les mots du site avec `data/textes.json` (voir `commun/site/textes.js`, dont les valeurs par défaut sont neutres). L'allure appartient à l'univers, pas au commun :
- feuille de style `css/style.css` et polices `fonts/` dans le dossier de chaque univers ;
- écran de chargement `univers/chargeur.js`, musique et bruitages `univers/son.js` ;
- dessins du site dans `univers/site/` : ciel des pages, icônes, écran d'attente, accueil sur ordinateur, façade des portes, montagne et monument des tournois, grand final, affiches, décors des platines, cartes des personnages et des trésors, corne d'abondance.

Dans `commun/`, `site/ciel.js`, `icones.js`, `attente.js`, `vue-ordinateur.js`, `facade.js`, `mont.js`, `ilots.js`, `finale.js`, `affiche.js`, `musique-decor.js`, `tableau.js`, `cartes-personnages.js`, `carte-tresor.js`, `corne.js` et `combat/son.js` ne sont que des aiguillages vers le dossier de l'univers ouvert. Un univers qui n'a pas encore les siens reprend ceux d'Olympe par une ligne `export * from '../../../Olympe/…'`. Pour les changer, on remplace cette ligne par son propre fichier, sans toucher à Olympe.

## Créer un nouvel univers
Le déroulé complet (brief, références, charte, lexique, bestiaire, sprites, intégration, impressions) est dans [`NOUVEL_UNIVERS.md`](NOUVEL_UNIVERS.md). Commencer par là.
```
python3 outils/nouvel_univers.py Dossier "Nom affiché" "Une phrase d'accueil" --sortie ../secrets
```
L'univers s'ouvre aussitôt, avec deux personnages d'exemple, un mannequin et une plaine. Ensuite, dans l'ordre : `data/theme.json` (couleurs, polices), `data/personnages.json`, `univers/teintes.js` (couleurs des attaques), `univers/decors.js`, `data/rivalites.json` et `data/repliques.json`, `apercu.png`. Puis `node outils/codes.mjs Dossier ../secrets` pour les nouveaux personnages. Les codes et la clé de l'arène ne vont jamais dans le dépôt.

Une correction dans `commun/` profite à tous les jeux. Nouvelles coiffes, armes ou tenues : `commun/combat/sprites.js`.

Pour tester sur son ordinateur : `python3 -m http.server` dans ce dossier, puis `http://localhost:8000`.

## Téléphone et ordinateur
Même adresse pour tous. Sur téléphone : le portail, puis la fiche du joueur, sans défilement. Sur ordinateur : le choix du jeu (voir « Parcours sur ordinateur »). Pour tester l'autre vue : `?appareil=telephone` ou `?appareil=ordinateur`.

Bouton « Scanner » de la fiche (et « Scanner ma carte » sur le portail) : `commun/site/scanner.js` lit les QR codes du jeu avec la caméra, dans la page. L'image n'est pas envoyée. Un QR code étranger au jeu est ignoré. La caméra demande le HTTPS et l'autorisation du navigateur.

Déconnexion sur téléphone : « Mon QR code », garder le doigt deux secondes sur le code.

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
Police : déposer le fichier dans `fonts/` du dossier de l'univers, puis changer `nom` et `fichier` dans `data/theme.json`.

## Mise en scène
- `commun/combat/effets.js` : arcs de frappe, impacts, éclairs, lignes de vitesse, gros plan du mouvement spécial.
- `Olympe/univers/monstres.js` : têtes et corps des monstres. `apparence.echelle` règle leur taille.
- `univers/decors.js` (et `commun/combat/decor.js`) : plans mobiles (`lointain`, `anime`, `premierPlan`). L'orage commence quand il reste `arene.orage_sous` secondes (`data/config.json`).
- Trois attaques de suite : la troisième est un coup lourd. Attaquer et esquiver fatigue.
- Si le système demande moins d'animations, la caméra, les secousses et les flashs sont coupés.

## Décors et mouvements spéciaux

- `decors.js` : les cinq arènes. Chaque personnage a la sienne (`decor` dans `data/personnages.json`), utilisée derrière lui sur sa fiche et proposée par défaut dans l'arène. `cadrage` est l'endroit du décor montré sur la fiche (0 à 640).
- De minuit à 6 h, la nuit tombe et les feux d'artifice commencent. Pour l'essayer en journée : `arene.html?minuit=1`.
- `speciaux_suivants` : les deuxième et troisième mouvements. Ils se gagnent aux niveaux `niveaux_speciaux` de `data/config.json` (1, 3 et 5).
- Deux spéciaux en même temps ouvrent un duel de puissance : chacun martèle la touche de son coup spécial, le plus rapide l'emporte.

- Fiche sur téléphone : `commun/combat/scene.js` dessine le décor en plusieurs plans et la vie du personnage (marche, coups, saut). Les cadres en pixels sont les variables `--pix-…` à la fin de `commun/css/style.css`.

## Prénoms, écran d'attente et grand final

- Prénoms : chacun tape le sien sur sa fiche avant de voir son QR code. Le QR code le porte, et l'ordinateur qui le lit le garde (`prenoms` dans `commun/site/commun.js`). Aucun prénom n'est sur GitHub, ni dans la sauvegarde exportée : présenter de nouveau son téléphone suffit à le retrouver.
- `pause_manches` (secondes) dans `data/config.json` : pause entre deux manches. Elle s'arrête plus tôt si les deux joueurs appuient sur Attaque.
- `attente_apres` (secondes) : délai sans activité avant l'écran d'attente de l'ordinateur. Il s'ouvre aussi avec le bouton du haut.
- Arbre du tournoi (`commun/site/arbre.js`, paysage dans `commun/site/mont.js`, podium de marbre compris) : le mont Olympe. Chaque tour est une terrasse, on monte jusqu'à la finale et son podium. Les plans glissent avec la souris (ou tout seuls sans souris, et pas du tout si l'appareil demande moins d'animations). Le grand final se joue sur le même sommet. Un premier clic sur « Combattre » arme le bouton, un second lance le duel, qui commence après cinq secondes dans l'arène (« Attendre » ou Échap arrête le compte). Abandon, personne par personne : depuis l'arbre, avant le duel, ou dans la pause. Un bot de même niveau reprend son personnage sur-le-champ ; la fiche de qui part ne bouge plus, et l'adversaire gagne comme contre une personne.
- Bots au tournoi : « Mettre un bot » sur une place libre, ou « Compléter avec des bots ». Un bot laisse sa place à la personne qui arrive. Entre bots, on regarde le combat ou on le règle d'un clic, au hasard. Un duel contre un bot ne change aucune fiche ; le laurier du tournoi compte s'il y a au moins autant de personnes que de bots (`commun/site/commun.js`).
- Le grand final se lance après la finale du tournoi. « Revoir le grand final » le rejoue depuis la page Tournoi.

## Dessin des attaques

`commun/combat/matiere.js` calcule chaque matière pixel par pixel (eau, feu, lave, pierre, lumière, vent, âmes, nuage atomique…). Chaque image n'est calculée qu'une fois puis gardée en mémoire ; celles d'un grand mouvement se préparent pendant le gros plan. Les règles de création sont dans `CHARTE_ATTAQUES.md`. Les types de mouvements sont dans `commun/js/divins.js` : `pluie`, `tourbillon`, `onde`, `assaut`, `voltige`, `invocation`, `grenades`, `mines`, `faille`, `atomique`, `cataclysme`.

## Après une modification du code

Lancer `python3 outils/version.py` avant de publier, pour que les navigateurs ne mélangent pas anciens et nouveaux fichiers. Inutile pour `planning.txt` et `data/*.json`.

## Son
Tout est dans `univers/son.js` de chaque univers (Olympe : `Olympe/univers/son.js`), sans fichier audio. `commun/combat/son.js` n'est qu'un aiguillage. Instruments : `lyre`, `cithare`, `aulos`, `syrinx`, `salpinx`, `conque`, `choeur`, `bronze`, `crotale`, `doum`/`tek`. Bruits de la nature : objet `N`. Signatures des personnages : objet `PERSO`, relié au champ `son` des données. Volumes : `NIVEAUX`.
Le thème calme, la victoire et les enchaînements de coups jouent un arrangement de l'épitaphe de Seikilos (Ier ou IIe siècle, domaine public).

## Parcours sur ordinateur
Arena (choix de l'univers) › Olympe : Jouer, Planning ou Ressources › Jouer : 1v1 ou Tournoi. Le fil en haut à gauche ramène à chaque étape.

- **Se présenter** : avec le QR code de la fiche, affiché sur le téléphone, devant la caméra de l'ordinateur (`commun/site/identite.js`). Taper le code est un secours, éteint par défaut : icône QR code, « QR code ou code à taper ». La caméra se choisit au même endroit. La carte papier est une carte d'invocation : elle ouvre la fiche sur le téléphone. La présenter à l'arène, ou y taper son code, permet de jouer, mais une alerte rappelle que l'expérience et les trésors sont dans le QR code de la fiche.
- **Les portes** (`portes.html`, `commun/pages/page-portes.js`) : une deuxième fenêtre, seulement si un deuxième écran est branché. On y présente son QR code pendant que d'autres se battent, sans clavier ni souris : garder le QR code devant la caméra, ou le présenter une deuxième fois, fait entrer dans la file (1v1) ou dans le tournoi. Les réglages de la file apparaissent avec la roue, en bougeant la souris. Sans deuxième écran, on se présente directement à la caméra de l'arène et il n'y a pas de file.
- **Ensuite** (`commun/site/ensuite.js`) : pendant un combat, le bas de l'écran annonce le duel suivant, avec les prénoms, ou la place libre.
- **Ressources** (`ressources.html`) : outils de préparation, tout ce qui s'imprime (un aperçu par-dessus la page, `commun/site/imprimer.js` ; `?imprimer=personnages`, `tresors`, `emploi`, `commandes`, `programme` ou `cle`), classement et sondage pendant l'évènement, sauvegarde. Les fichiers à modifier s'ouvrent sur GitHub (`jeu.depot` dans `config.json`).

## Plusieurs ordinateurs
Un seul ordinateur est **l'arène officielle**, l'ordinateur central : Jouer, « En faire l'arène officielle », puis la clé de l'arène (`cle_arene.txt`). Ailleurs, on peut s'entraîner et préparer la soirée, mais rien ne change les fiches.

Tout ce qui se modifie pendant la soirée se modifie sur GitHub, et arrive sur tous les écrans ouverts en une à deux minutes, sans recharger : `planning.txt`, `tresors.txt`, `nouveaux.txt` (Ressources, « Nouveau personnage », prépare la ligne à coller), et dans `data/` les personnages, répliques, rivalités, mots et garde-robe. Une ligne mal écrite est ignorée.

## Le sceau (contre la triche)
Après un combat, l'arène officielle donne un QR code qui contient toute la progression (expérience, combats, lauriers, tournois) : signé avec sa clé (ECDSA P-256) et chiffré avec celle du joueur (AES-256). Le téléphone le garde et le rend tel quel dans « Mon QR code ». Présenté à un autre ordinateur, il y apporte le personnage au complet. Un QR code modifié, inventé ou pris à quelqu'un d'autre est refusé ; un ancien ne fait jamais reculer une fiche. Détails : `commun/site/sceau.js`.

Refaire la clé (`node outils/cle_arene.mjs Olympe ../secrets`) annule les QR codes de progression déjà donnés.

## Sans réseau
`sw.js` garde sur l'appareil les pages déjà ouvertes. Recharger sans réseau redonne la fiche, sa progression, son QR code et le dernier programme connu.

## Codes et cartes : publiés, mais sous clé
Les codes des personnages (`data/codes.json`) et les secrets des trésors (`coffre`, à la fin de chaque ligne de `tresors.txt`, avec la cachette) sont dans le dépôt sous enveloppe chiffrée (ECDH P-256 et AES-256). Tout le monde peut en fermer une, seule la clé de l'arène les ouvre. Cartes des personnages, Cartes des trésors et la liste avec les codes la demandent, même sur l'ordinateur central ; une clé donnée sert dix minutes dans l'onglet (« Tout effacer » la redemande toujours). Le portail est le même partout (`commun/site/cle.js`) : montrer la carte de la clé à la caméra, ou la taper. Cette carte s'imprime dans Ressources. Après un changement de code : `node outils/coffre.mjs Olympe ../fichier_des_codes.txt`. La clé d'Olympe est publiée dans `Olympe/cle_arene.txt`, par choix : le jeu compte sur la bonne foi de tout le monde, et la clé évite surtout d'ouvrir les codes par accident. Pour un univers qui doit rester secret, la garder hors du dépôt.

## Chargement et préchargement
- `python3 outils/version.py` après chaque modification du code. Il change `?v=N`, recopie l'écran de chargement de l'univers (`univers/chargeur.js`, ou `accueil/chargeur.js` pour la page Arena) dans chaque page avec sa feuille de style, ses polices et la liste de ses fichiers, et écrit `precache.json`.
- `sw.js` garde tout le site sur l'appareil dès la première visite (une petite lyre s'allume dans le coin) : les pages s'ouvrent ensuite sans attendre, même hors ligne. À une nouvelle version, seuls les fichiers changés sont téléchargés ; elle s'affiche à l'ouverture suivante de la page.
- Les données (`data/*.json`, `*.txt`) s'affichent depuis la copie, puis sont relues sur le réseau.

## Caméra
Les ordinateurs et l'iPad prennent la caméra avant (on se présente devant l'écran), la fiche du téléphone la caméra arrière. Une autre caméra se choisit avec l'icône QR code, en haut.

## PDF
« Télécharger le PDF » (`commun/site/pdf.js`) redessine les feuilles en A4, 300 points par pouce, sans la fenêtre d'impression. Cartes des personnages, cartes des trésors et documents.

## Questions des trésors
Les 25 objets ont chacun un trésor prêt dans `tresors.txt`. On change une question dans Ressources, « Trésors et sondage », sans changer la carte imprimée. Pour en ajouter beaucoup : `node outils/tresors.mjs Olympe questions.json`.

## Ordinateur central
Le classement, les réponses du sondage et les portes sont réservés à l'arène officielle (celle où la clé de l'arène a été donnée) : ailleurs, ils seraient vides ou faux (`reserve()` dans `commun/site/officielle.js`). Partout, sans clé : le planning, l'entraînement (1v1 et tournoi, sans effet sur les fiches) et la préparation (cartes, documents, trésors, nouveau personnage). Un univers sans `data/sceau.json` a tout d'ouvert.

## Trésors, garde-robe et sondage
Un trésor est un QR code caché ou donné pendant la soirée (`…/Olympe/?x=SECRET`). Le téléphone montre l'objet trouvé, pose sa question, puis l'équipe. « Mon QR code » porte ensuite les trésors, les réponses et la tenue choisie jusqu'à l'arène, qui les vérifie, les retient et les ajoute au sceau.

- `data/garderobe.json` : les objets. Six types : `tenue` (couleurs), `arme` (coups simples seulement), `effet`, `familier`, `potion` (bue toute seule, une fois par combat), `dialogue`. Un seul objet porté par type. Le `code` de deux caractères ne se réutilise jamais.
- `tresors.txt` : un trésor par ligne, objet, question, réponses, empreinte du secret. Préparé par Ressources, « Trésors et sondage » : on y crée, on copie les lignes pour GitHub, on imprime les cartes (recto seul, 63 × 88 mm, neuf par page A4 : la récompense posée sur le cadre du QR code, la cachette sous la carte, hors découpe ; dessin dans `commun/site/carte-tresor.js`), on enregistre les secrets. Une ligne recollée remplace l'ancienne. `bonnes` vide = sondage, toutes les réponses gagnent.
- `gages.txt` : un gage par ligne (160 caractères au plus). La Corne d'abondance en tire un au hasard ; d'autres jeux pourront s'en servir. Se prépare dans Ressources, « Gages ». Les anciennes lignes `{"gage": …}` de `tresors.txt` restent lues.
- Les réponses se lisent seulement sur l'arène officielle : Ressources, ou le bouton « Réponses du sondage » de l'écran des portes (sans dire lesquelles sont justes). Ce bouton s'actionne au survol, sans clic, pour que le clavier reste à la fenêtre de jeu ; si on clique quand même, les portes renvoient les touches à l'arène, y compris celles tenues enfoncées (`commun/site/reponses.js`).
- Dessins : `commun/combat/familiers.js` (Lilou et Lola), `commun/combat/parure.js` (effets, potions), `Olympe/univers/armes.js`. Logique : `commun/site/tresors.js`.

## Créer avec une IA (personnages et trésors)
Ressources, « Nouveau personnage » et « Trésors et sondage », onglet « Avec une IA » : quelques champs deviennent un prompt, à donner à une IA avec le skill du jeu (bouton « Télécharger le skill »). On recolle sa réponse dans la page, qui la vérifie (valeurs connues, budget de stats, fourchettes de dégâts, codes libres) et montre le personnage. Le personnage part en une ligne dans `nouveaux.txt` (son code secret est préparé par la page) ; les trésors, Cornes et gages rejoignent la liste de l'onglet Créer ; les objets nouveaux se collent dans `data/garderobe.json`.
Les skills sont dans `Olympe/skills/` (`olympe-personnage.skill`, `olympe-tresor.skill`). `outils/skills.py` les refait depuis les données et le code, à chaque `python3 outils/version.py` : modèles dans `outils/skills/<nom>/SKILL.md`, listes et chiffres recalculés dans `references/`.

## Planning de la soirée
Modifier `Olympe/planning.txt` directement sur GitHub (crayon, puis « Commit changes »). Une ligne par événement : `21:00 - Tournoi`. Les téléphones relisent le fichier toutes les 20 secondes ; GitHub met en général une à deux minutes à le publier.

## Codes et récompenses
- Les codes ne sont **jamais en clair** dans le dépôt : `personnages.json` n'en contient que l'empreinte (PBKDF2). Ne pas publier le fichier des codes.
- Changer un code : `nouveau.html`, « Changer le code d'un personnage », puis coller la nouvelle empreinte.
- En fin de combat, chaque joueur a son QR code, signé (HMAC) avec une clé tirée de son code. Un autre personnage ne peut pas l'utiliser, et toute modification le rend invalide. Une ancienne récompense ne peut pas faire reculer une fiche.
- Limite d'un site statique : un joueur qui sait programmer peut fabriquer une fausse récompense pour lui-même, sur son propre téléphone. L'ordinateur de l'arène reste la référence.

L'ordinateur de l'arène garde la progression de tout le monde. Exporter, importer, effacer : page Ressources, Sauvegarde.

## Licences
Polices Caesar Dressing et Jersey 20 (SIL Open Font License). QR codes : `qrcode-generator` de Kazuhiko Arase (MIT). Lecture : `jsQR` de Cosmo Wolfe (Apache 2.0), dans `commun/lib/jsqr.mjs`. Dessins et sons générés par le code.

## Réglages et verrouillage

Réglages : `commun/site/reglages.js` (son, musique, commandes, effets, écran d'attente, cadenas) avec les icônes de `commun/site/icones.js`.

Mode verrouillé : le cadenas ouvre `verrou.html`, qui affiche la page dans un cadre et garde le plein écran d'une page à l'autre. Quatre chiffres pour entrer, les mêmes pour sortir, avec le cadenas en haut à droite. Code oublié : « Code oublié ? », puis la clé de l'arène.

## Dialogues

`data/rivalites.json` : les duels qui ont une histoire (titre, une réplique par personnage, un petit atout pour chacun). `data/repliques.json` : la voix de chaque personnage, en entrant, en gagnant et en perdant, plus les scènes « miroir » (même personnage en face) et « dore » (une légende face à son modèle).
