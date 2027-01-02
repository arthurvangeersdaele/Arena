// Aiguillage : la façade des portes par défaut est propre à chaque univers. Ce fichier charge univers/site/facade.js du dossier de l'univers ouvert (Olympe/univers/site/facade.js, par exemple).
const M = await import(new URL('univers/site/facade.js?v=597', new URL('.', location.href)));
export const { FACADE } = M;
