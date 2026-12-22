// L'univers Olympe, branché sur le moteur commun. Voir commun/combat/univers.js pour la liste de ce qu'on peut fournir.
import { branche } from '../../commun/combat/univers.js?v=272';
import { PJ } from './teintes.js?v=272';
import { TETES, CORPS } from './monstres.js?v=272';
import { ARMES, COIFFES } from './panoplie.js?v=272';
import { ARMES_TRESORS } from './armes.js?v=272';
import { DECORS, feux, toujoursJour } from './decors.js?v=272';
import { facade } from './facade.js?v=272';
branche({ PJ, TETES, CORPS, ARMES: { ...ARMES, ...ARMES_TRESORS }, COIFFES, DECORS, feux, toujoursJour, facade });
