---
name: {{univers}}-personnage
description: Crée un nouveau personnage jouable complet pour le jeu {{UNIVERS}} (arène pixel art sur les dieux grecs) à partir d'une description physique et d'un caractère : apparence dans la DA du jeu, trois coups spéciaux définis, stats auto-évaluées pour être au niveau des autres. Rend une ligne prête à coller dans nouveaux.txt. À utiliser dès qu'on demande un nouveau personnage, héros, dieu ou invité pour {{UNIVERS}} ou Arena.
---

# Nouveau personnage pour {{UNIVERS}}

Ce skill est régénéré à chaque publication du jeu : les listes de `references/` sont celles du jeu en ligne aujourd'hui.

- `references/valeurs.md` : toutes les valeurs permises (apparence, armes, coiffes, matières, objets, créatures, sons, décors) et les `id` déjà pris.
- `references/equilibrage.md` : stats de tous les personnages, fourchettes de chaque paramètre par type de coup spécial, fréquence des types par niveau.
- `references/charte.md` : la charte des attaques spéciales du jeu. Elle s'applique à chaque nouveau personnage.
- `references/exemples.json` : quatre personnages complets, à imiter pour la forme.

Lis les quatre avant d'écrire quoi que ce soit.

## Ce que tu reçois

Un prompt préparé par la page « Nouveau personnage » du site : nom, titre, type, description physique, caractère ou mythe, objet signature, couleurs, idées de coups, et deux champs imposés, `empreinte` et `coffre`. Ces deux champs viennent du code secret du joueur : recopie-les à l'identique, sans jamais les changer ni les commenter. S'il en manque un, écris `"empreinte": "A_REMPLIR"` et dis-le.

## Ce que tu rends

1. **La ligne** : un seul objet JSON sur une seule ligne, sans retour à la ligne, dans un bloc de code. C'est elle qu'on colle à la fin de `{{UNIVERS}}/nouveaux.txt` sur GitHub ; le personnage arrive sur tous les écrans en une à deux minutes.
2. **La fiche d'équilibrage** : un tableau court qui compare le nouveau personnage aux trois personnages existants les plus proches (stats, somme, type et dégâts de chaque coup), puis une phrase qui justifie l'équilibre.
3. **Ce qui demanderait du code** : seulement si tu as utilisé une valeur absente de `references/valeurs.md` (voir « Avec le dépôt »). Sinon, n'écris rien.

## La ligne : les champs

Le jeu complète la ligne avec le personnage nommé par `comme` : tout champ absent est repris de lui. Donne quand même tous les champs ci-dessous, pour que le personnage soit vraiment le tien.

```
nom, id (minuscules, chiffres et _ ; absent de la liste des id pris), comme, empreinte, coffre,
titre, type, famille, domaine, matiere, decor, cadrage (0 à 640), son,
palette { fond, principal, eclat, metal },
stats { force, defense, vitesse, vie, faveur }, croissance [ les 5 stats, dans l'ordre ],
hitbox { largeur, hauteur, profondeur },
special { … }  (niveau 1), speciaux_suivants [ { … } (niveau 2), { … } (niveau 3) ],
apparence { … }, voix [ "En entrant", "En gagnant", "En perdant" ]
```

- `comme` : le personnage existant qui se bat le plus comme le tien. Ses scènes de coups propres (fond du niveau 3, mises en scène) sont reprises : choisis-le pour que ces scènes collent à ton personnage. Tu peux aussi donner `style` (un `id` existant) pour prendre les scènes d'un autre que `comme`.
- `voix` : trois répliques courtes (60 caractères au plus) dites en entrant, en gagnant et en perdant.
- Textes en français, avec les règles du jeu : pas d'emoji, pas de point médian « · », guillemets français « », apostrophe typographique permise. Un `texte` de coup tient en une phrase et dit ce qui se passe à l'écran.

## Méthode

1. **La fiche de la charte** (`references/charte.md`, « Avant de dessiner ») : mythe ou caractère, objets signature, quatre couleurs, forme dominante, caractère en un mot, débris. Écris-la pour toi, elle guide tout le reste.
2. **L'apparence** : traduis la description physique en valeurs de `references/valeurs.md`. Silhouette `m`, `f` ou `fort` ; coiffure, barbe, tenue, coiffe, bottes, ailes, cape, bouclier ; une `arme` dessinée qui ressemble le plus à l'objet signature ; `frappe` (`taille`, `estoc` ou `arc`) qui va avec l'arme. Couleurs de peau, cheveux, tissu, second, métal, cuir, aura : teintes naturelles, ni néon ni blanc pur, contraste net entre tissu et second.
3. **La palette et la matière** : `palette` reprend les quatre couleurs de la fiche ; `matiere` est la palette de ses coups, prise dans la liste. Environ 70 % principale et fond, 20 % éclat, 10 % métal.
4. **Les trois coups** (charte, « Règles ») : même histoire, mêmes couleurs, seule l'ampleur augmente.
   - Niveau 1 (`special`) : l'objet signature utilisé à la taille du personnage. Types courants : `projectile`, `zone`, `ruee`, `rayon`, `saut`, `teleport`, `bouclier`, `renfort`, `toucher`.
   - Niveau 2 : l'objet se multiplie ou piège, deux à trois personnages de large : `pluie`, `invocation`, `tourbillon`, `assaut`, `voltige`, `onde`, `grenades`, `mines`, `labyrinthe`.
   - Niveau 3 : le plus célèbre devient gigantesque : presque toujours `cataclysme` (avec `element`, `degats`, `final`, `debris`), parfois `atomique`, `faille`, `invocation` géante.
   - N'utilise que les paramètres que ce type a déjà dans `references/equilibrage.md`, avec des valeurs dans leurs fourchettes. Un `element`, un `objet`, une `creature`, un `visuel` ou un `effet` doivent exister dans les listes.
   - Deux personnages n'ont jamais le même niveau 3 : change au moins l'élément, les débris ou l'objet par rapport à tous les autres.
5. **Les stats** : cinq entiers de 1 à 10. Pars de la somme la plus fréquente (voir `equilibrage.md`), puis répartis selon le caractère : un colosse a `force` et `vie` hautes et `vitesse` basse, un messager l'inverse. La somme reste dans la fourchette du jeu ; vise la valeur la plus fréquente, un ou deux points de moins si tes coups sont dans le haut des fourchettes, un ou deux de plus s'ils sont dans le bas. `croissance` commence par sa stat la plus typique.
6. **L'auto-évaluation** : compare-toi aux trois personnages les plus proches (même type, même style de coups) dans `equilibrage.md` :
   - somme des stats à deux points au plus de la leur ;
   - pour chaque coup, dégâts dans la fourchette de son type ; un effet fort (`etourdi` long, `soin`, `perce`, `guide`) se paie par des dégâts plus bas ;
   - aucune stat à 10 sans une stat à 4 ou moins ailleurs.
   Si un point échoue, corrige puis recommence l'évaluation. Rends la fiche d'équilibrage du résultat final.
7. **La vérification** : JSON valide sur une ligne, `id` et `nom` libres, `empreinte` et `coffre` recopiés, toutes les valeurs dans les listes, trois coups présents. La page « Nouveau personnage » du site vérifie aussi la ligne et montre le personnage avant qu'on la colle.

## Avec le dépôt (seulement si tu peux modifier le code)

Si tu travailles dans le dépôt GitHub `{{DEPOT}}` et que la description demande une arme, une coiffe, un objet ou une créature qui n'existe pas :

- suis la méthode Codixel pour le pixel art : une image de référence (libre de droits), une planche d'aperçu montrée à l'utilisateur avant de toucher au jeu, ombres en paliers avec décalage de teinte, trame seulement au bord des paliers, contour dans la teinte la plus sombre, irrégularité naturelle, rien qui dépasse du cadre ;
- arme : `{{UNIVERS}}/univers/panoplie.js` (`ARMES`) ; coiffe : `COIFFES` ; objet de coup : `commun/combat/dessins/objets.js` (`OBJ`) ; scène de niveau 3 : `commun/combat/dessins/legendes.js` (`FONDS`) ; son : `{{UNIVERS}}/univers/son.js` (`PERSO`) ;
- ajoute alors le personnage à la fin de `{{UNIVERS}}/data/personnages.json` plutôt que dans `nouveaux.txt` ; ne change jamais l'ordre, les `id`, les empreintes ni les codes des autres ;
- lance `python3 outils/version.py` (il régénère aussi ce skill), vérifie qu'aucune page n'a d'erreur, puis publie.

Sans accès au dépôt, reste dans les listes : le personnage doit marcher tout de suite, sans une ligne de code.
