# Charte des attaques spéciales

Validée le 18 décembre 2026. À suivre pour chaque nouveau personnage.

**Principe : même histoire, mêmes couleurs, même trait ; seule l'ampleur augmente.** En cachant le lanceur, on doit deviner qui attaque.

## Avant de dessiner
Remplir la fiche : mythe, objets signature (un ou plusieurs, réellement attribués par le mythe), quatre couleurs (fond, principale, éclat, métal), forme dominante (rond, pointu, anguleux, fluide), caractère en un mot, débris.

## Règles
- Chaque attaque montre un objet signature. Il peut changer d'un niveau à l'autre ; les couleurs et le trait ne changent pas.
- Niveau 1 : l'objet est utilisé, à la taille du personnage. Niveau 2 : il se multiplie ou piège, deux à trois personnages de large. Niveau 3 : l'objet le plus célèbre devient gigantesque, le ciel s'assombrit et l'arène reste visible.
- Environ 70 % de principale et de fond, 20 % d'éclat, 10 % de métal. Teintes naturelles, ni néon ni blanc pur.
- Contour d'encre dans la teinte la plus sombre, quatre à six tons, un reflet net, mouvement de dessin animé.
- Deux personnages n'ont jamais le même niveau 3.
- Spectres et créatures : translucides, aux couleurs de celui qui les appelle. Ils surgissent, se battent quelques secondes, puis s'évaporent.

## Dans le code
- `matiere` dans `personnages.json` désigne la palette du personnage (`P` dans `commun/combat/matiere.js`, version translucide avec le suffixe `S`).
- `FORMES` dans `commun/combat/speciaux.js` dit ce qui tombe du ciel ; `OBJETS` le dessine en vol, la branche `eclat` à l'impact.
- `commun/combat/dessins/legendes.js` dessine les objets signature ; `FONDS` contient l'arrière-plan de niveau 3 de chaque personnage.

## Contrôle avant publication
Planche des trois niveaux approuvée, lisible dans les cinq arènes, combats fluides et équilibrés, aucune ressemblance avec un autre personnage.

## Méthode de lumière (d'après le style des vidéos BLIK)
Ce qui rend ces images belles, et la règle qu'on en tire pour chaque coup spécial :
1. **Un seul grain de pixel.** Tout est dessiné à la taille où il s'affiche. On n'agrandit jamais un petit sprite : un géant se redessine à grande échelle (`echelle`), il garde le même grain que l'arène.
2. **Une lumière qui vient de quelque part.** La scène est sombre, mais une source (le feu, la statue, l'objet signature) éclaire le sol autour d'elle. Pas de nuit grise plaquée : l'ombre prend la teinte la plus sombre de l'élément (`nuit`), et une flaque de lumière de l'élément s'étale au sol (`lumiere`).
3. **Des paliers, pas des dégradés.** Lumière et ombre avancent par 3 ou 4 paliers tramés (matrice de Bayer 2 x 2), comme un pixel artiste les peindrait.
4. **Des volumes pleins.** Objets et géants sont opaques, avec un contour dans la teinte la plus sombre de leur matière (jamais noir pur) et un liseré clair du côté de la lumière. Les transparences sont réservées à la fumée et aux fantômes.
5. **Posé sur le sol.** Chaque volume a son ombre de contact, aplatie selon la perspective de l'arène (`APLAT`).
6. **Une seule chose à regarder.** Une forme principale grande et lisible, peu de particules autour, des onomatopées qui ne mangent pas l'image.
7. **Le geste avant l'effet.** Anticipation, impact, retombée : l'objet a un poids, une trajectoire, une ombre (modèles : les grenades de Perséphone, la vague de Poséidon).
