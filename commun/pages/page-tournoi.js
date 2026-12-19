import { init, D, $, el, entete, teinte, tournoi, creeTournoi, estBot, botLibre, regleBots, resultatMatch, champCode, telephone, prenom, niveau, etat } from '../site/commun.js?v=150';
import { arbre as dessineArbre, deuxFois } from '../site/arbre.js?v=150';
import { ciel } from '../site/ciel.js?v=150';
import { portrait } from '../combat/sprites.js?v=150';
import { joue, joueDes, demarre } from '../combat/son.js?v=150';
import { guichet, saisieCode } from '../site/identite.js?v=150';
import { canal } from '../site/portes.js?v=150';
import { surveille } from '../site/attente.js?v=150';
import { finale } from '../site/finale.js?v=150';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('tournoi'); ciel();
const R = $('#p'); R.classList.add('tournoi'); let taille = 4, fete = false, force = 'heros';
const FORCES = { mortel: 'Bots faciles', heros: 'Bots moyens', dieu: 'Bots difficiles' };
const vide = () => { while (R.children.length > 1) R.lastChild.remove(); };

let G = null, inscription = null; const quitte = () => { G?.eteint(); G = null; inscription = null; }; // une seule caméra à la fois
// les portes, si elles sont ouvertes, savent où en est le tournoi et peuvent inscrire aussi
const ch = canal(), annonce = () => ch.postMessage({ de: 'tournoi', ...(inscription ? { etape: 'inscription', ids: inscription.ids(), taille } : { etape: 'combats' }) }); setInterval(annonce, 1500);
ch.onmessage = ({ data: m }) => { if (m.de !== 'portes') return; if (m.t === 'inscrit') inscription?.ajoute({ p: D.parId[m.id], cle: m.cle, neuf: [] }); if (m.t === 'allo') annonce(); };

function selection() {
  vide(); quitte(); R.classList.remove('fini'); let inscrits = []; const grille = el('ol', { class: 'places' }), dit = el('p', { class: 'to-dit', role: 'status' }), cpt = el('p', {}), INVITE = [el('b', {}, 'Montre ton téléphone'), el('span', {}, 'avec le QR code de ta fiche, chacun·e son tour')]; let efface;
  const parle = (t, k) => { dit.className = `to-dit ${k || ''}`; dit.replaceChildren(...(t ? [].concat(t) : INVITE)); clearTimeout(efface); if (t) efface = setTimeout(() => parle(), 5000); };
  const gens = () => inscrits.filter(x => !x.bot), bot = () => { const id = botLibre(inscrits.map(x => x.id)); if (id) inscrits.push({ id, bot: force }); };
  const go = el('button', { class: 'bouton', onclick() { quitte(); const t = creeTournoi(inscrits); joue('tirage'); arbre(t, true); annonce(); } }, 'Tirer au sort');
  const inp = el('input', { class: 'code', id: 'code', maxlength: 6, placeholder: '••••••', spellcheck: 'false', autocomplete: 'off' }), clavier = el('label', { class: 'to-code' }, 'ou tape ton code', inp);
  const maj = () => {
    const plein = inscrits.length >= taille, nb = inscrits.length - gens().length; complete.classList.toggle('cache', plein); combien.classList.toggle('cache', !nb); for (const x of inscrits) if (x.bot) x.bot = force; cpt.textContent = plein ? nb ? `${nb} bot${nb > 1 ? 's' : ''} : ils laissent leur place si quelqu'un arrive.` : 'Tout le monde est là.' : `${inscrits.length} place${inscrits.length > 1 ? 's' : ''} prise${inscrits.length > 1 ? 's' : ''} sur ${taille}`; go.disabled = !plein; inp.disabled = gens().length >= taille; clavier.classList.toggle('cache', !saisieCode());
    grille.className = `places p${taille}`; grille.replaceChildren(...Array.from({ length: taille }, (_, i) => { const j = inscrits[i]; if (!j) return el('li', { class: 'libre' }, el('span', {}, 'Place libre'), el('button', { type: 'button', onclick() { bot(); joue('choix'); maj(); } }, 'Mettre un bot')); const p = D.parId[j.id], li = el('li', {}, portrait(p), el('span', {}, p.nom, j.bot ? el('small', { class: 'prenom' }, 'Bot') : prenom(p)), el('button', { type: 'button', 'aria-label': `Retirer ${p.nom}`, onclick() { inscrits = inscrits.filter(x => x !== j); joue('retrait'); maj(); } }, 'Retirer')); teinte(li, p); if (j.bot) li.classList.add('bot'); return li; })); annonce();
  };
  const ajoute = r => {
    if (!r || r.erreur) { joue('tic'); return parle(r?.erreur || 'Aucun personnage ne répond à ce code.', 'non'); } const forme = r.neuf.length ? el('span', {}, `Trésor rangé : ${r.neuf.map(o => o.nom).join(', ')}`) : el('span', {}, r.faux ? "Progression non authentique : ignorée." : r.maj ? 'Ta fiche est à jour.' : ''), la = gens().some(x => x.id === r.p.id);
    if (la) { if (r.neuf.length || r.change) maj(); return parle([el('b', {}, r.p.nom), r.neuf.length || r.maj || r.faux ? forme : el('span', {}, 'Ta place est déjà réservée.')], 'oui'); } if (gens().length >= taille) return parle([el('b', {}, r.p.nom), el('span', {}, 'Toutes les places sont prises.')], 'non');
    const i = inscrits.findIndex(x => x.id === r.p.id), k = i >= 0 ? i : inscrits.length >= taille ? inscrits.findLastIndex(x => x.bot) : -1; if (k >= 0) inscrits.splice(k, 1); // un bot laisse sa place
    inscrits.push({ id: r.p.id, cle: r.cle }); joue('perso', r.p.son); maj(); parle([el('b', {}, `Bienvenue, ${r.p.nom}`), forme], 'oui'); if (inscrits.length >= taille) go.focus();
  };
  champCode(inp, r => { inp.value = ''; ajoute(r && { ...r, neuf: [] }); }); addEventListener('identite', maj); G = guichet({ secours: true, lu(r) { dispatchEvent(new Event('pointerdown')); ajoute(r); } }); window.tournoi = { vu: t => G.vu(t) }; inscription = { ids: () => gens().map(x => x.id), ajoute };
  const combien = el('select', { 'aria-label': 'Force des bots', onchange() { force = combien.value; combien.blur(); maj(); } }, Object.entries(FORCES).map(([v, t]) => el('option', { value: v }, t))), complete = el('button', { type: 'button', class: 'bouton discret', onclick() { complete.blur(); while (inscrits.length < taille) { const n = inscrits.length; bot(); if (inscrits.length === n) break; } joue('choix'); maj(); } }, 'Compléter avec des bots'); combien.value = force;
  R.append(el('div', { class: 'to-inscription' }, el('section', { class: 'panneau po-camera' }, el('div', { class: 'po-vue' }, G.n), dit, clavier), el('section', { class: 'panneau to-places' },
    el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Nombre de places' }, [4, 8, 16].map(n => el('label', {}, el('input', { type: 'radio', name: 'n', value: n, checked: n === taille ? '' : null, onchange() { taille = n; inscrits = [...gens(), ...inscrits.filter(x => x.bot)].slice(0, n); joue('tic'); maj(); } }), el('span', {}, `${n} places`)))), grille, el('div', { class: 'rangee' }, go, complete, combien, cpt)))); parle(); maj(); G.allume();
}
// pendant le tournoi : une fiche gagne un trésor, son personnage le reçoit ici
function rafraichit() {
  const dit = el('p', { role: 'status' }, 'Présente le QR code de ta fiche, sur ton téléphone.'), g = guichet({ lu(r) { dit.textContent = r.erreur || (r.neuf.length ? `${r.p.nom} : ${r.neuf.map(f => f.nom).join(', ')} dans la garde-robe.` : r.faux ? `${r.p.nom} : la progression de ce QR code n'est pas authentique. Elle est ignorée.` : r.maj ? `${r.p.nom} : niveau ${niveau(etat(r.p.id).xp)}, fiche mise à jour.` : `${r.p.nom} est à jour.`); joue(r.erreur ? 'tic' : 'laurier'); } });
  const f = () => { g.eteint(); d.close(); d.remove(); const t = tournoi.lit(); if (t) arbre(t); }, d = el('dialog', { class: 'panneau to-fiche', oncancel: f }, el('h2', {}, 'Mettre une fiche à jour'), g.n, dit, el('button', { class: 'bouton', onclick: f }, 'Fermer')); document.body.append(d); d.showModal(); g.allume();
}
const douce = () => matchMedia('(prefers-reduced-motion: reduce)').matches, va = (r, i, x = '') => { const h = `arene.html?tournoi=${r}-${i}${x}`; demarre(); joue('affiche'); window.pars ? window.pars(h) : location.assign(h); };
let dessin = null;
function arbre(t, neuf) {
  dessin?.stop(); vide(); quitte(); const fete1 = async t => { demarre(); fete = true; await finale(t, douce()).finally(() => fete = false); };
  dessin = dessineArbre(t, { neuf, lance: va, pose: i => joue('affiche', i), revoir: () => fete1(t), forfait: (r, i) => quiAbandonne(t, r, i) });
  const l = t.tours.flat(), suivant = l.find(m => m[0] && m[1] && !m[2]), nom = id => D.parId[id].nom;
  R.append(el('section', { class: 'ar-cadre' }, dessin.n, el('div', { class: 'rangee ar-bas' }, el('p', {}, suivant ? ['À suivre : ', el('b', {}, `${nom(suivant[0])} contre ${nom(suivant[1])}`)] : ''), t.champion ? '' : el('button', { class: 'bouton discret', onclick: rafraichit }, 'Mettre une fiche à jour'), l.some(m => m[0] && m[1] && !m[2] && estBot(t, m[0]) && estBot(t, m[1])) ? el('button', { class: 'bouton discret', title: 'Le hasard décide, sans jouer ces combats', async onclick() { demarre(); const n = regleBots(true); if (n.champion) await fete1(n); arbre(n); joueDes(n.champion ? 'champion' : 'tour'); } }, 'Régler les combats de bots') : '',
    t.champion ? el('button', { class: 'bouton', onclick() { tournoi.ecrit(null); dessin.stop(); selection(); } }, 'Nouveau tournoi') : deuxFois(el('button', { class: 'bouton discret', title: 'Les lauriers déjà gagnés restent sur les fiches' }, 'Abandonner le tournoi'), 'Tout arrêter ?', () => { tournoi.ecrit(null); dessin.stop(); selection(); }))));
}
// quelqu'un ne vient pas, ou renonce : l'autre passe. Pour la finale, l'arène prend le relais, avec le grand final et les QR codes.
function quiAbandonne(t, r, i) {
  const m = t.tours[r][i], ferme = () => { d.close(); d.remove(); }, d = el('dialog', { class: 'panneau to-fiche ar-abandon', oncancel: ferme }, el('h2', {}, 'Qui déclare forfait ?'), el('div', {}, [0, 1].map(k => el('button', { type: 'button', onclick() { ferme(); if (r === t.tours.length - 1) return va(r, i, `&forfait=${k}`); resultatMatch(r, i, m[1 - k], false, true); joue('retrait'); arbre(tournoi.lit()); } }, portrait(D.parId[m[k]]), el('b', {}, D.parId[m[k]].nom), estBot(t, m[k]) ? el('small', { class: 'prenom' }, 'Bot') : prenom(D.parId[m[k]])))), el('p', {}, "L'autre passe au tour suivant, sans gagner d'expérience."), el('button', { class: 'bouton discret', onclick: ferme }, 'Annuler')); document.body.append(d); d.showModal();
}
surveille({ occupe: () => fete }); const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();
