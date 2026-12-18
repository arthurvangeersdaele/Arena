// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from './commun.js?v=14';
await init();
(await import(telephone ? './vue-telephone.js?v=14' : './vue-ordinateur.js?v=14')).ouvre();
