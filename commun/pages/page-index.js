// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=474';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=474' : '../site/vue-ordinateur.js?v=474')).ouvre();
