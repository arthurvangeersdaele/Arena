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
