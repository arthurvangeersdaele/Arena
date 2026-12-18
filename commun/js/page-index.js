// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from './commun.js?v=17';
await init();
(await import(telephone ? './vue-telephone.js?v=17' : './vue-ordinateur.js?v=17')).ouvre();
