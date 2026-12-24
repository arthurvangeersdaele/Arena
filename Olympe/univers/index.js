// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=376';
import { PJ } from './teintes.js?v=376';
import { TETES, CORPS } from './monstres.js?v=376';
import { ARMES, COIFFES } from './panoplie.js?v=376';
import { ARMES_TRESORS } from './armes.js?v=376';
import { DECORS, feux, toujoursJour } from './decors.js?v=376';
import { facade } from './facade.js?v=376';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
