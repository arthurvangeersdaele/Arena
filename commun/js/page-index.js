// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from './commun.js?v=57';
await init();
(await import(telephone ? './vue-telephone.js?v=57' : './vue-ordinateur.js?v=57')).ouvre();
