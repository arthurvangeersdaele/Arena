// Les gages : un par ligne dans gages.txt. La Corne d'abondance en tire un au hasard ; d'autres jeux pourront s'en servir.
// Le brouillon reste sur cet ordinateur jusqu'à ce qu'on le colle sur GitHub (Ressources, « Gages »).
import { D } from './commun.js?v=585';
const cle = () => `${D.config.jeu.id}.atelier.gages`;
export const propre = t => String(t).split(/\r?\n/).map(x => x.trim().slice(0, 160)).filter(x => x && !x.startsWith('#'));
export const brouillon = () => { try { return localStorage.getItem(cle()) ?? D.gages.join('\n'); } catch { return D.gages.join('\n'); } };
export const garde = t => { try { localStorage.setItem(cle(), t); } catch { } dispatchEvent(new Event('gages')); };
// ajoute des gages au brouillon ; renvoie ceux qui étaient vraiment nouveaux
export function ajoute(l) { const a = propre(brouillon()), n = l.map(x => String(x).trim().slice(0, 160)).filter(x => x && !a.includes(x)); if (n.length) garde([...a, ...n].join('\n')); return n; }
export const enAttente = () => { const a = propre(brouillon()), e = D.gages; return a.length !== e.length || a.some((x, i) => x !== e[i]); };
export const fichier = l => "# Les gages : une action courte et drôle à faire devant tout le monde. Un gage par ligne, 160 caractères au plus.\n# La Corne d'abondance en tire un au hasard ; d'autres jeux pourront s'en servir. Se modifie sur le site : Ressources, « Gages ».\n" + l.join('\n') + '\n';
