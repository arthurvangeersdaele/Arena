// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=550';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=550' : '../site/vue-ordinateur.js?v=550')).ouvre();
