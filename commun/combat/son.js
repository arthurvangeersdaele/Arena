// Aiguillage : la musique et les bruitages sont propres à chaque univers. Ce fichier charge univers/son.js du dossier de l'univers ouvert (Olympe/univers/son.js, par exemple).
const M = await import(new URL('univers/son.js?v=597', new URL('.', location.href)));
export const { demarre, estMuet, volume, regleVolume, coupe, joue, joueDes, _avance, pluie, ambiance } = M;
