// Aiguillage : les îlots et le monument du ciel des tournois sont propres à chaque univers. Ce fichier charge univers/site/ilots.js du dossier de l'univers ouvert (Olympe/univers/site/ilots.js, par exemple).
const M = await import(new URL('univers/site/ilots.js?v=597', new URL('.', location.href)));
export const { OR, nuee, ilot, temple } = M;
