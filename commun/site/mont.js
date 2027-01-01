// Aiguillage : la montagne des tournois (terrasses, podium, plantes) sont propres à chaque univers. Ce fichier charge univers/site/mont.js du dossier de l'univers ouvert (Olympe/univers/site/mont.js, par exemple).
import { racine } from './commun.js?v=594';
const M = await import(new URL('univers/site/mont.js?v=594', racine));
export const { feuille, PLANTES, lointains, terrasse, podium, marche, premierPlan } = M;
