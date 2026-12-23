// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=316';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=316' : '../site/vue-ordinateur.js?v=316')).ouvre();
