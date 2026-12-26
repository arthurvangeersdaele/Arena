// Même adresse pour tous : le téléphone ouvre la fiche, l'ordinateur le choix du mode de jeu.
import { init, telephone } from '../site/commun.js?v=399';
await init();
(await import(telephone ? '../site/vue-telephone.js?v=399' : '../site/vue-ordinateur.js?v=399')).ouvre();
