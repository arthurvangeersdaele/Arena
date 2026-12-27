// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=530';
import { PJ } from './teintes.js?v=530';
import { TETES, CORPS } from './monstres.js?v=530';
import { ARMES, COIFFES } from './panoplie.js?v=530';
import { ARMES_TRESORS } from './armes.js?v=530';
import { DECORS, feux, toujoursJour } from './decors.js?v=530';
import { facade } from './facade.js?v=530';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
