// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=76';
import { PJ } from './teintes.js?v=76';
import { TETES, CORPS } from './monstres.js?v=76';
import { ARMES, COIFFES } from './panoplie.js?v=76';
import { DECORS, feux, toujoursJour } from './decors.js?v=76';
import { facade } from './facade.js?v=76';
branche({ PJ, TETES, CORPS, ARMES, COIFFES, DECORS, feux, toujoursJour, facade });
