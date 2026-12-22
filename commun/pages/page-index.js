// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=278';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=278' : '../site/vue-ordinateur.js?v=278')).ouvre();
