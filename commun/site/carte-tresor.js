// Aiguillage : les cartes imprimées des trésors (coffre, corne) est propre à chaque univers. Ce fichier charge univers/site/carte-tresor.js du dossier de l'univers ouvert (Olympe/univers/site/carte-tresor.js, par exemple).
const M = await import(new URL('univers/site/carte-tresor.js?v=597', new URL('.', location.href)));
export const { dessin, dessineCle, carteTresor, dosTresor, carteDon, dosDon } = M;
