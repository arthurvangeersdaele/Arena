// Aiguillage : les décors peints des platines et leurs ambiances sont propres à chaque univers. Ce fichier charge univers/site/musique-decor.js du dossier de l'univers ouvert (Olympe/univers/site/musique-decor.js, par exemple).
import { racine } from './commun.js?v=594';
const M = await import(new URL('univers/site/musique-decor.js?v=594', racine));
export const { LARGEUR, HAUTEUR, shader, EFFETS, AMBIANCES, prepare, image, frappe, SCENE_PLEINE, nouvelleScene } = M;
