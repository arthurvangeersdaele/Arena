// Aiguillage : le grand final du tournoi (podium, champion, couronne) est propre à chaque univers. Ce fichier charge univers/site/finale.js du dossier de l'univers ouvert (Olympe/univers/site/finale.js, par exemple).
const M = await import(new URL('univers/site/finale.js?v=597', new URL('.', location.href)));
export const { finale } = M;
