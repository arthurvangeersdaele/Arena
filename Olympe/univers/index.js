// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=95';
import { PJ } from './teintes.js?v=95';
import { TETES, CORPS } from './monstres.js?v=95';
import { ARMES, COIFFES } from './panoplie.js?v=95';
import { ARMES_TRESORS } from './armes.js?v=95';
import { DECORS, feux, toujoursJour } from './decors.js?v=95';
import { facade } from './facade.js?v=95';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
