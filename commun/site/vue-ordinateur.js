// Aiguillage : l'accueil sur ordinateur et ses vignettes dessinées est propre à chaque univers. Ce fichier charge univers/site/vue-ordinateur.js du dossier de l'univers ouvert (Olympe/univers/site/vue-ordinateur.js, par exemple).
const M = await import(new URL('univers/site/vue-ordinateur.js?v=597', new URL('.', location.href)));
export const { ouvre } = M;
