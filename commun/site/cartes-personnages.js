// Aiguillage : les cartes imprimées des personnages est propre à chaque univers. Ce fichier charge univers/site/cartes-personnages.js du dossier de l'univers ouvert (Olympe/univers/site/cartes-personnages.js, par exemple).
const M = await import(new URL('univers/site/cartes-personnages.js?v=597', new URL('.', location.href)));
export const { planche9 } = M;
