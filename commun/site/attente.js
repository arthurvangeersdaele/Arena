// Aiguillage : l'écran d'attente de l'ordinateur central est propre à chaque univers. Ce fichier charge univers/site/attente.js du dossier de l'univers ouvert (Olympe/univers/site/attente.js, par exemple).
const M = await import(new URL('univers/site/attente.js?v=597', new URL('.', location.href)));
export const { enVeille, attente, surveille } = M;
