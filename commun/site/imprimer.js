// Tout ce qui s'imprime, au même endroit : un aperçu par-dessus la page Ressources, avec la clé si elle est utile, le PDF et l'impression.
import { D, el, typo, identifie } from './commun.js?v=266';
import { serrure, codesPublies, aCoffre, lit } from './coffre.js?v=266';
import { boutonPdf } from './pdf.js?v=266';
import { objetDe } from './tresors.js?v=266';
import { carteTresor } from './carte-tresor.js?v=266';
import { planche9 } from './cartes-personnages.js?v=266';
import * as F from './feuilles.js?v=266';
import { suis, heure } from './planning.js?v=266';
const doc = (k, c) => { const n = el('section', { class: `doc doc-${k}` }); n.append(...c); return n; }, neuf = l => Array.from({ length: Math.ceil(l.length / 9) }, (_, i) => l.slice(i * 9, i * 9 + 9)), bt = (t, f, c = '') => el('button', { type: 'button', class: `bouton ${c}`, onclick: f }, t);
let plan = [], codes = null, cle = null, clairs = {}, choisis = null, vue = null; suis({ maj(l) { plan = l; if (['programme', 'inscriptions'].includes(vue?.k)) vue.dessine(); }, change() { }, bientot() { } });
const prepares = () => { try { return JSON.parse(localStorage.getItem(`${D.config.jeu.id}.atelier`)) || []; } catch { return []; } };
const tresors = () => { const lot = prepares(); return [...lot, ...D.tresors.filter(t => !lot.some(x => x.empreinte === t.empreinte))].filter(t => !t.de && (t.corne || objetDe(t.objet))).map(t => t.secret || !clairs[t.empreinte] ? t : { ...t, ...clairs[t.empreinte], lieu: t.lieu || clairs[t.empreinte].lieu }); };
const persos = () => D.personnages.filter(p => !choisis || choisis.has(p.id)), pl = (n, t) => `${n} ${t}${n > 1 ? 's' : ''}`;
// pages : une fonction par vue de l'aperçu, qui rend une feuille, ou le recto et le verso. ferme : il faut encore la clé.
// la croix blanche sur rouge, comme partout ailleurs
const ferme = f => { const b = el('button', { type: 'button', class: 'bouton cr-ferme', 'aria-label': 'Fermer', title: 'Fermer', onclick: f }), v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); v.setAttribute('viewBox', '0 0 8 8'); v.setAttribute('shape-rendering', 'crispEdges'); v.setAttribute('aria-hidden', 'true'); v.innerHTML = `<path fill="#fff" d="${['.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.'].flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y + 1}h1v1h-1z` : '')).join('')}"/>`; b.append(v); return b; };
export const DOCS = {
  personnages: { nom: 'Cartes des personnages', fichier: 'cartes_personnages', recto: true, pages: () => neuf(persos()).map(l => () => planche9(l, codes || {})), ferme: () => !codes, note: () => `${pl(persos().length, 'carte')}, neuf par feuille.`, ouvre: async () => { const o = await codesPublies(); codes = Object.fromEntries(D.personnages.filter(p => o[p.empreinte]).map(p => [p.id, o[p.empreinte]])); }, options: choix },
  tresors: { nom: 'Cartes des trésors', fichier: 'cartes_tresors', pages: () => neuf(tresors()).map(l => () => [el('section', { class: 'tr-feuille' }, l.map(carteTresor))]), ferme: () => tresors().some(t => !t.secret), note: () => tresors().length ? `${pl(tresors().length, 'carte')}, à cacher ou à donner.` : 'Aucun trésor pour le moment. Ils se créent dans « Trésors et sondage ».', ouvre: () => Promise.all(tresors().filter(t => t.coffre && !t.secret).map(async t => { try { const [secret, lieu] = JSON.parse(await lit(t.coffre)); clairs[t.empreinte] = { secret, lieu }; } catch { } })) },
  commandes: { nom: 'Affiche des commandes', fichier: 'affiche_des_commandes', pages: () => [() => [doc('commandes', F.commandes())]], note: () => "À poser près de l'arène." },
  emploi: { nom: "Affiche du mode d'emploi", fichier: 'affiche_du_mode_d_emploi', pages: () => [() => [doc('emploi', F.emploi())]], note: () => "À l'entrée, ou à côté des cartes." },
  file: { nom: "Affiche de la file d'attente", fichier: 'affiche_de_la_file_d_attente', pages: () => [() => [doc('affiche', F.file())]], note: () => "À côté de l'écran des portes. La file n'existe qu'avec un deuxième écran." },
  inscriptions: { nom: 'Affiche des inscriptions au tournoi', fichier: 'affiche_des_inscriptions_au_tournoi', pages: () => [() => [doc('affiche', F.inscriptions(plan))]], note: () => { const e = F.debutTournoi(plan); return e ? `À poser à côté de la caméra. Heure lue dans planning.txt : ${heure(e.t)}, « ${e.nom} ».` : "À poser à côté de la caméra. Pas encore d'heure pour le tournoi dans planning.txt : la ligne reste à remplir à la main."; } },
  programme: { nom: 'Programme', fichier: 'programme', pages: () => [() => [doc('programme', F.programme(plan))]], note: () => 'Les horaires viennent de planning.txt.' },
  cle: { nom: "Clé de l'arène", fichier: 'cle_de_l_arene', recto: true, pages: () => [() => F.cle(cle).map(c => doc('cle', c))], ferme: () => !cle, note: () => 'Montrée à la caméra, elle ouvre tout ce qui est protégé.', ouvre: k => { cle = k.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/.{4}/g).join('-'); } }
};
// ---------- cartes des personnages : lesquelles ----------
function choix(redessine) {
  const tous = () => new Set(D.personnages.map(p => p.id)), famille = m => D.personnages.filter(p => p.id === m || p.modele === m).map(p => p.id), serie = n => D.personnages.filter(p => n ? !p.legende && (p.numero || 1) === n : p.legende).map(p => p.id); choisis ||= tous();
  const bascule = l => { const t = l.every(i => choisis.has(i)); for (const i of l) t ? choisis.delete(i) : choisis.add(i); maj(); redessine(); }, B = [], bouton = (t, l, c) => { const b = el('button', { type: 'button', class: c, onclick: () => bascule(l) }, t); B.push([b, l]); return b; };
  const maj = () => B.forEach(([b, l]) => { const n = l.filter(i => choisis.has(i)).length; b.setAttribute('aria-pressed', n === l.length ? 'true' : n ? 'mixed' : 'false'); });
  const n = el('div', { class: 'im-choix' }, el('div', { class: 'im-series' }, bouton('Tout', [...tous()], ''), [[1, '1ers codes'], [2, '2es codes'], [3, '3es codes'], [0, 'Légendes']].filter(([k]) => serie(k).length).map(([k, t]) => bouton(t, serie(k), ''))), el('div', { class: 'im-persos' }, D.modeles.filter(p => !p.legende).map(p => bouton(p.nom, famille(p.id), '')))); maj(); return n;
}
// ---------- l'aperçu ----------
export function ouvre(k, fini) {
  const o = DOCS[k]; if (!o) return; vue?.sort(); let page = 0; const note = el('p', {}), garde = el('div', { class: 'im-cle' }), feuilles = el('div', { class: 'im-feuilles' }), cadre = el('div', { class: 'im-cadre' }, feuilles), tourne = el('div', { class: 'feuillets' });
  const toutes = () => o.pages().flatMap(f => f()), remplit = h => { const l = toutes(); h.append(...l); return l; };
  const pdf = boutonPdf(o.fichier, h => { const n = el('div', { class: 'im-feuilles plates' }); h.append(n); return remplit(n); }), imp = bt('Imprimer', () => {
    document.querySelector('.im-tirage')?.remove(); const t = el('div', { class: 'im-tirage im-feuilles plates' }); remplit(t); document.body.append(t); const range = () => t.remove(); addEventListener('afterprint', range, { once: true }); requestAnimationFrame(() => print());
  }, 'discret');
  const dessine = () => {
    const P = o.pages(), nb = Math.max(1, P.length), fermee = !!o.ferme?.(); page = Math.min(page, nb - 1); feuilles.replaceChildren(...(P[page]?.() || [])); note.textContent = typo(`${o.note()} ${o.recto ? "Recto verso, « retourner sur le bord long », à l'échelle 100 %." : "Recto seul, à l'échelle 100 %."}`); pdf.disabled = imp.disabled = !P.length || fermee; garde.classList.toggle('cache', !fermee || !P.length);
    tourne.replaceChildren(...(nb > 1 ? [el('button', { type: 'button', 'aria-label': 'Feuille précédente', onclick() { page = (page + nb - 1) % nb; dessine(); } }, el('span', { class: 'jalon g' })), el('span', {}, `Feuille ${page + 1} sur ${nb}`), el('button', { type: 'button', 'aria-label': 'Feuille suivante', onclick() { page = (page + 1) % nb; dessine(); } }, el('span', { class: 'jalon d' }))] : [])); taille();
  };
  const taille = () => { const n = feuilles.children.length || 1, w = 794 * n + 20 * (n - 1), z = Math.min(1, cadre.clientWidth / w, cadre.clientHeight / 1123); feuilles.style.cssText = `width:${w}px;transform:scale(${z});margin:${(cadre.clientHeight - 1119 * z) / 2}px 0 0 ${(cadre.clientWidth - w * z) / 2}px`; };
  const sort = () => { if (vue?.n !== n) return; vue = null; removeEventListener('resize', taille); removeEventListener('donnees', dessine); n.close(); n.remove(); codes = cle = choisis = null; clairs = {}; fini?.(); }; // rien de secret ne reste ouvert derrière soi
  if (o.ouvre) garde.append(aCoffre() ? serrure("Il faut la clé de l'arène pour faire apparaître les QR codes et imprimer.", async (...a) => { await o.ouvre(a[0]); dessine(); }, { titre: o.nom }) : k === 'personnages' ? el('label', { class: 'bouton' }, 'Choisir le fichier des codes', el('input', { type: 'file', accept: '.txt', class: 'hors', async onchange(e) { const l = {}; for (const c of new Set((await e.target.files[0].text()).match(/\b[A-Z0-9]{6}\b/g) || [])) { const r = await identifie(c); if (r) l[r.p.id] = c; } if (Object.keys(l).length) codes = l; dessine(); } })) : el('p', {}, "Cet univers n'a pas de clé."));
  const n = el('dialog', { class: 'imprime', 'aria-label': o.nom, oncancel(e) { e.preventDefault(); sort(); } }, el('section', { class: 'panneau im-panneau' }, el('h2', {}, o.nom), note, garde, o.options?.(() => { page = 0; dessine(); }) || '', el('div', { class: 'rangee' }, pdf, imp, ferme(sort))), el('div', { class: 'im-vue' }, cadre, tourne));
  document.body.append(n); const h = document.querySelector('.entete')?.getBoundingClientRect().bottom || 0; n.style.top = `${Math.max(0, h)}px`; n.style.height = `calc(100dvh - ${Math.max(0, h)}px)`; n.show(); const esc = e => { if (e.key === 'Escape' && vue?.n === n) { removeEventListener('keydown', esc); sort(); } }; addEventListener('keydown', esc); vue = { k, n, sort, dessine }; dessine(); addEventListener('resize', taille); addEventListener('donnees', dessine); // le fil d'Ariane reste visible au-dessus, pour revenir en arrière
}
