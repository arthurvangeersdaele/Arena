// Les réponses du sondage, en barres. Deux endroits : la page Ressources de l'ordinateur central, et les portes, où tout se fait à la souris.
import { D, el } from './commun.js?v=404';
import { objetDe, reponses, juste } from './tresors.js?v=404';
const jour = () => { const d = new Date(); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join(''); };
// Un bouton qui marche aussi sans clic : la souris s'arrête dessus, il se remplit, il agit. Un clic donnerait le clavier à cette fenêtre, un survol non.
export function survol(b, f, ms = 900) {
  let t = 0, loin = true; const stop = () => { clearTimeout(t); t = 0; b.classList.remove('arme'); }, agit = () => { stop(); loin = false; f(); };
  b.tabIndex = -1; b.classList.add('survol'); b.style.setProperty('--ms', `${ms}ms`); b.addEventListener('mousedown', e => e.preventDefault()); b.addEventListener('click', () => { b.blur(); agit(); });
  b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || t || !loin || b.disabled) return; b.classList.add('arme'); t = setTimeout(agit, ms); }); b.addEventListener('pointerleave', () => { stop(); loin = true; }); return b;
}
// secret : sans dire quelles réponses sont justes, parce que les invité·es regardent l'écran des portes
export function reponsesEnBarres({ exporter, secret } = {}) {
  let page = 0; const cartes = el('div', { class: 'tr-cartes' }), compte = el('span', {}), tourne = k => () => { page += k; maj(); }, n = el('div', { class: 'tr-bilan' });
  const bt = (t, nom, f) => { const b = el('button', { type: 'button', 'aria-label': nom }, t); if (secret) survol(b, f); else b.onclick = f; return b; }, fl = el('div', { class: 'feuillets' }, bt(el('span', { class: 'jalon g' }), 'Page précédente', tourne(-1)), compte, bt(el('span', { class: 'jalon d' }), 'Page suivante', tourne(1)));
  const tri = () => { const R = reponses(); return D.tresors.filter(t => t.question && t.reponses).map(t => ({ t, r: Object.values(R[t.i] || {}) })).sort((a, b) => b.r.length - a.r.length); }, combien = ({ t, r }) => t.reponses.map((_, i) => r.filter(x => x.includes(String(i))).length);
  const csv = () => el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + ['Question;Objet;Réponse;Nombre', ...tri().flatMap(x => { const c = combien(x); return x.t.reponses.map((q, i) => [x.t.question, objetDe(x.t.objet).nom, q, c[i]].map(v => `"${String(v).replaceAll('"', '""')}"`).join(';')); })].join('\r\n')], { type: 'text/csv' })), download: `${jour()}_reponses_${D.config.jeu.id}.csv` }).click();
  const pied = el('div', { class: 'tr-pied' }, fl, el('span', {}, secret ? 'Les réponses arrivent quand les fiches se présentent aux portes.' : "Les réponses arrivent quand les fiches se présentent à l'arène. Elles sont dans la mémoire de cet ordinateur."), exporter ? el('button', { type: 'button', class: 'bouton discret', onclick: csv }, 'Exporter en tableau') : ''); n.append(cartes, pied);
  function maj() {
    const l = tri(), nb = Math.max(1, Math.ceil(l.length / 4)); page = (page + nb) % nb; fl.classList.toggle('cache', nb < 2); compte.textContent = `${page + 1} sur ${nb}`; cartes.classList.toggle('seule', !l.length);
    if (!l.length) return cartes.replaceChildren(el('section', { class: 'panneau' }, el('h2', {}, 'Aucun trésor en ligne'), el('p', {}, 'Crée les trésors et publie-les : leurs réponses arriveront ici.')));
    cartes.replaceChildren(...l.slice(page * 4, page * 4 + 4).map(x => { const { t, r } = x, c = combien(x), m = Math.max(1, ...c), ok = r.filter(y => juste(t, y)).length; return el('section', { class: 'panneau' }, el('h3', {}, t.question), el('p', {}, `${secret ? '' : `${objetDe(t.objet).nom}. `}${r.length ? `${r.length} réponse${r.length > 1 ? 's' : ''}` : 'Pas encore de réponse'}${!secret && t.bonnes.length && r.length ? `, ${ok} juste${ok > 1 ? 's' : ''} du premier coup` : ''}.`), el('dl', {}, t.reponses.map((q, i) => el('div', { class: !secret && t.bonnes.includes(i) ? 'bonne' : '' }, el('dt', {}, q), el('dd', {}, el('i', { style: `width:${c[i] / m * 100}%` }), el('b', {}, String(c[i]))))))); }));
  } return { n, maj };
}
