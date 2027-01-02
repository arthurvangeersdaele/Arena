// Aiguillage : le ciel en pixels derrière les pages est propre à chaque univers. Ce fichier charge univers/site/ciel.js du dossier de l'univers ouvert (Olympe/univers/site/ciel.js, par exemple).
const M = await import(new URL('univers/site/ciel.js?v=597', new URL('.', location.href)));
export const { ciel } = M;
