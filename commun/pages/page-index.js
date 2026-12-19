// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=89';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=89' : '../site/vue-ordinateur.js?v=89')).ouvre();
