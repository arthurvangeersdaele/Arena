// Aiguillage : le cadre des cartes à imprimer (frise, angles, médaillons) est propre à chaque univers. Ce fichier charge univers/site/tableau.js du dossier de l'univers ouvert (Olympe/univers/site/tableau.js, par exemple).
const M = await import(new URL('univers/site/tableau.js?v=597', new URL('.', location.href)));
export const { EP, dessineCadre, imageCadre, encadre } = M;
