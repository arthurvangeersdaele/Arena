// Aiguillage : les scènes peintes des affiches imprimables sont propres à chaque univers (avec le verso de la carte de la clé). Ce fichier charge univers/site/affiche.js du dossier de l'univers ouvert (Olympe/univers/site/affiche.js, par exemple).
import { racine } from './commun.js?v=594';
const M = await import(new URL('univers/site/affiche.js?v=594', racine));
export const { dessins, artFile, artTournoi, artSoin, artPrive, artAcces, artToilettes, artBar, artReserve, dosCle } = M;
