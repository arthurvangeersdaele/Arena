// Cet univers, branché sur le moteur commun. La liste de tout ce qu'on peut fournir est dans commun/combat/univers.js.
import { branche } from '../../commun/combat/univers.js?v=283';
import { PJ } from './teintes.js?v=283';
import { DECORS } from './decors.js?v=283';
branche({
  PJ, DECORS,
  // TETES, CORPS, ARMES, COIFFES : pièces de dessin en plus. Exemples : Olympe/univers/monstres.js et panoplie.js.
  // facade : le dessin des portes. Exemple : Olympe/univers/facade.js. Sans elle, un portail de pierre simple.
});
