// Ce qu'un univers apporte au moteur commun. Son fichier univers/index.js appelle branche({...}) ; tout est facultatif.
//   PJ        couleurs d'attaque de chaque personnage : { id: [fond, principale, éclat, métal] }
//   TETES, CORPS, ARMES, COIFFES   pièces de dessin en plus, nommées dans « apparence »
//   DECORS    liste des arènes (la première sert par défaut), feux, toujoursJour
//   facade    dessin des portes : { L, TOIT, H, X0, X1, Y0, Y1, devant(g), battant(g) }
export const U = { PJ: {}, TETES: {}, CORPS: {}, ARMES: {}, COIFFES: {}, DECORS: [], feux() { }, toujoursJour() { }, facade: null, pret: false };
const attente = [];
// un module du moteur complète ses tables dès que l'univers est connu
export const quand = f => { attente.push(f); if (U.pret) f(U); };
export function branche(o) { Object.assign(U, o); U.pret = true; for (const f of attente) f(U); }
