// Aiguillage : les îlots et le monument du ciel des tournois sont propres à chaque univers. Ce fichier charge univers/site/ilots.js du dossier de l'univers ouvert (Olympe/univers/site/ilots.js, par exemple).
import { racine } from './commun.js?v=594';
const M = await import(new URL('univers/site/ilots.js?v=594', racine));
export const { OR, nuee, ilot, temple } = M;
