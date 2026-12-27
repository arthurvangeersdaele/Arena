// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=439';
import { PJ } from './teintes.js?v=439';
import { TETES, CORPS } from './monstres.js?v=439';
import { ARMES, COIFFES } from './panoplie.js?v=439';
import { ARMES_TRESORS } from './armes.js?v=439';
import { DECORS, feux, toujoursJour } from './decors.js?v=439';
import { facade } from './facade.js?v=439';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
