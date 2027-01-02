---
name: arena-nouvel-univers
description: Créer un nouvel univers Arena (après Olympe) en transposant tout le déroulé d'Olympe dans un autre univers graphique et un autre lexique. À lire en premier dès qu'un nouvel univers est demandé.
---

# Créer un nouvel univers Arena

Olympe est le modèle. On garde toute la mécanique, et on change l'habillage, le lexique et les créatures. Toujours à partir de références (images).

## Ce qui ne change pas

- L'infrastructure commune (`commun/`) :
  - arène 1v1, manches, jauge à 1-3 niveaux ;
  - portes et file d'attente, tournoi, scoreboard, planning, ressources, platines ;
  - trésors, gages, cartes imprimables, manettes, grand écran, atelier IA (skills).
- Chaque créature garde 1 à 3 attaques spéciales, débloquées par niveau (`config.niveaux_speciaux`). Les types de coups existants sont dans `commun/combat/speciaux.js` et les dessins disponibles dans `commun/combat/dessins/`. Une nouvelle mécanique n'est possible que si elle passe par le moteur commun, de façon additive, sans changer Olympe.
- Ne rien toucher dans `Olympe/` : ni `jeu.id`, ni l'ordre ou les `id` des personnages, ni les empreintes, les codes ou la clé.

## Ce qui reste commun (ne pas modifier pour un univers)

- Le moteur de combat (`commun/combat/`) : règles, sprites, attaques, matières, effets, familiers, artefacts, décor paramétrable, réserve `dessins/`. Seuls ajouts permis : de nouvelles options, de nouveaux types, sous de nouveaux noms.
- La structure du site (`commun/site/`, `commun/pages/`) : navigation, fiche téléphone, caméra et QR, portes et file, tournoi, scoreboard, planning, trésors, gages, sceau, coffre, verrou, manettes, réglages, impressions PDF, atelier IA.
- `commun/site/textes.js` : ajouter une clé, jamais changer la valeur par défaut d'une clé existante (Olympe ne la remplace pas forcément).
- `commun/lib/`, `outils/`, `sw.js`, `index.html` et `jeux.json` (on ajoute une entrée, sans toucher aux autres).

## Ce qui appartient à l'univers (à refaire)

| Quoi | Où |
|---|---|
| Nom, réglages chiffrés, `jeu.id` (définitif une fois en ligne) | `data/config.json` |
| Couleurs, polices, cadres | `data/theme.json` |
| Feuille de style, fichiers des polices | `css/style.css`, `fonts/` (au départ, copies de celles d'Olympe) |
| Écran de chargement | `univers/chargeur.js` (au départ, copie de celui d'Olympe) |
| Musique et bruitages | `univers/son.js` |
| Tous les mots visibles (jauge, récompenses, cris, affiches, doublons…) | `data/textes.json`. La liste complète et les valeurs neutres par défaut sont dans `commun/site/textes.js` |
| Créatures, répliques, rivalités, succès, monstres, garde-robe | `data/*.json` |
| Couleurs d'attaque, décors de combat, pièces de dessin, façade des portes | `univers/*.js`, branchés par `univers/index.js` (voir `commun/combat/univers.js`) |
| Images générées du site : ciel des pages, icônes, écran d'attente, accueil sur ordinateur, façade des portes, montagne et monument des tournois, grand final, affiches et verso de la clé, décors des platines, cadre des cartes, cartes des personnages et des trésors, corne d'abondance | `univers/site/ciel.js`, `icones.js`, `attente.js`, `vue-ordinateur.js`, `facade.js`, `mont.js`, `ilots.js`, `finale.js`, `affiche.js`, `musique-decor.js`, `tableau.js`, `cartes-personnages.js`, `carte-tresor.js`, `corne.js`. Garder les mêmes noms exportés : `commun/` n'en contient que des aiguillages |
| Montagne au loin pendant le chargement (facultative) | `img/mont.png` |
| Carte d'accueil | `apercu.png` et l'entrée dans `jeux.json` |
| Programme, nouveaux personnages, trésors, gages | `planning.txt`, `nouveaux.txt`, `tresors.txt`, `gages.txt` |

Un univers créé par `outils/nouvel_univers.py` part de `modele/`. Ses fichiers `univers/site/*.js` et `univers/son.js` reprennent d'abord ceux d'Olympe (une ligne `export * from`), et ses `css/`, `fonts/` et `univers/chargeur.js` sont des copies d'Olympe : tout est à refaire en priorité, dans le dossier de l'univers. On ne modifie jamais un fichier d'`Olympe/` pour un autre univers.

## Déroulé (une validation de l'utilisateur à chaque étape)

1. **Brief.** Thème et ton, public et occasion, références jointes, palette imposée, nombre de créatures et de familles, mots à bannir ou à imposer. Si le brief manque, poser les questions avant de commencer.
2. **Création du dossier.**
   ```
   python3 outils/nouvel_univers.py Dossier "Nom" "Phrase d'accueil" --sortie ../secrets
   ```
   Les codes et la clé restent hors du dépôt. Les remettre à l'utilisateur à part, nommés `AAMMJJ_…`.
3. **Références.** Chercher des images sous licence ouverte (skill image-deep-research) en plus de celles de l'utilisateur. Faire une planche d'ambiance et la montrer. Ne jamais reproduire une image protégée ou filigranée : s'en inspirer.
4. **Charte.** Palette, polices (licence vérifiée, fichiers dans `fonts/` de l'univers), feuille de style `css/style.css` de l'univers, motif de bordure, icônes, style pixel (taille, contours, ombrage en bandes, trame aux bords des bandes). Montrer une maquette de l'arène et d'une fiche.
5. **Lexique.** Table Olympe → nouvel univers pour tous les mots visibles :
   - dieux, jauge divine, lauriers, terrasses, mont, portes, trésors, gages ;
   - cris d'arène et messages de doublon.
   Les écrire dans `data/textes.json` et vérifier avec `grep` qu'aucun mot d'Olympe ne reste dans les pages de l'univers.
6. **Bestiaire.** Pour chaque créature :
   - nom, famille, titre, domaine, stats ;
   - 3 spéciaux (types existants) ;
   - répliques et rivalités.
   Le présenter en tableau avant d'écrire du code. Premier lot : 8 à 12 créatures. Les suivantes viendront par l'atelier IA.
7. **Sprites** (skill codixel). Pour chaque créature :
   - une référence, un aperçu avant d'écrire dans le jeu ;
   - silhouette lisible à 1×, vérification des bords.
   Les nouvelles options d'apparence vont dans `commun/combat/sprites.js`, de façon additive seulement. Vérifier qu'Olympe ne bouge pas.
8. **Dessins du site** dans `univers/site/` : montagne des tournois, monument, affiches (file, tournoi, soin, privé, accès PMR, toilettes non genrées, bar, accès réservé), verso de la clé, décors des platines, cadre des cartes. Puis `img/mont.png` et `apercu.png`. Même méthode : référence, aperçu, validation.
9. **Décors de combat, familiers, artefacts, monstres, musique des platines** : même méthode.
10. **Intégration.**
    - `node outils/codes.mjs Dossier ../secrets` pour les codes des créatures ;
    - `node outils/coffre.mjs` ;
    - `python3 outils/version.py`, qui régénère les skills de l'atelier IA.
11. **Impressions.** Cartes 63×88 mm, plus petit texte 3,5 mm au moins, cadre de l'univers, QR, affiches, règles, clé de l'arène.
12. **Vérification.** Toutes les pages sans erreur, téléphone sans défilement, combat test avec manettes, scan des secrets (codes et clé du magasin absents du dépôt). Puis publication : commit, push, suivi du déploiement.

## Règles permanentes

- Interface en français sauf demande contraire.
- Aucun émoji, aucun « · » hors écriture inclusive.
- Boutons de fermeture rouges avec une croix blanche.
- Aucun prénom de personne réelle sur GitHub.
- Fichiers livrés nommés `AAMMJJ_nom`.
- Toujours publier après validation.
- Dans le code, ne jamais placer un commentaire `//` au milieu d'une ligne qui continue : utiliser `/* */` ou le mettre en toute fin de ligne.

## Reste propre à Olympe dans le moteur (à surveiller)

- `commun/combat/decor.js` et `scene.js` : le moteur de décor sait dessiner temple, colonnes et nuages. C'est un catalogue, que chaque univers choisit ou non dans `univers/decors.js`.
- Événements d'arène nommés à la grecque (foudre, colonnes, ambroisie) : réglables ou désactivables dans `config.arene`. Leurs cris visibles passent par `data/textes.json`.
- Noms internes (sons `laurier`, niveaux de bots `mortel`, `heros`, `dieu`) : invisibles, à laisser.
