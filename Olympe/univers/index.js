// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=413';
import { PJ } from './teintes.js?v=413';
import { TETES, CORPS } from './monstres.js?v=413';
import { ARMES, COIFFES } from './panoplie.js?v=413';
import { ARMES_TRESORS } from './armes.js?v=413';
import { DECORS, feux, toujoursJour } from './decors.js?v=413';
import { facade } from './facade.js?v=413';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
