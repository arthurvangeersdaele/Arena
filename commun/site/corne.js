// Aiguillage : la corne d'abondance du téléphone et ses jeux dessinés est propre à chaque univers. Ce fichier charge univers/site/corne.js du dossier de l'univers ouvert (Olympe/univers/site/corne.js, par exemple).
const M = await import(new URL('univers/site/corne.js?v=597', new URL('.', location.href)));
export const { corne, coffreDe, joueCorne, _jeux } = M;
