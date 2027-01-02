// Aiguillage : les icônes en pixels est propre à chaque univers. Ce fichier charge univers/site/icones.js du dossier de l'univers ouvert (Olympe/univers/site/icones.js, par exemple).
const M = await import(new URL('univers/site/icones.js?v=597', new URL('.', location.href)));
export const { icone } = M;
