import { mot, init, D, $, el, entete, teinte, tournoi, creeTournoi, estBot, botLibre, regleBots, remplace, enCourse, champCode, telephone, prenom, niveau, etat, croixFermer } from '../site/commun.js?v=597';
import { arbre as dessineArbre, deuxFois } from '../site/arbre.js?v=597';
import { ciel } from '../site/ciel.js?v=597';
import { ecouteHonte } from '../site/triche.js?v=597';
import { portrait } from '../combat/sprites.js?v=597';
import { joue, joueDes, demarre, ambiance } from '../combat/son.js?v=597';
import { guichet, saisieCode } from '../site/identite.js?v=597';
import { canal } from '../site/portes.js?v=597';
import { surveille } from '../site/attente.js?v=597';
import { finale } from '../site/finale.js?v=597';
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
const douce = () => matchMedia('(prefers-reduced-motion: reduce)').matches, va = (r, i, x = '') => { const h = `arene.html?tournoi=${r}-${i}${x}`; demarre(); joue('affiche'); window.pars ? window.pars(h) : location.assign(h); };
let dessin = null;
ambiance('douce'); // la musique douce du tournoi, pendant toute la soirée sur cette page
function arbre(t, neuf) {
  dessin?.stop(); vide(); quitte(); const fete1 = async t => { demarre(); fete = true; ambiance(null); await finale(t, douce()).finally(() => { fete = false; ambiance('douce'); }); };
  dessin = dessineArbre(t, { neuf, lance: va, pose: i => joue('affiche', i), revoir: () => fete1(t) });
  const l = t.tours.flat(), suivant = l.find(m => m[0] && m[1] && !m[2]), nom = id => D.parId[id].nom;
  R.append(el('section', { class: 'ar-cadre' }, dessin.n, el('div', { class: 'rangee ar-bas' }, el('p', {}, suivant ? ['À suivre : ', el('b', {}, `${nom(suivant[0])} contre ${nom(suivant[1])}`)] : ''), t.champion || !enCourse(t).length ? '' : el('button', { class: 'bouton discret', onclick: quiAbandonne }, "Quelqu'un abandonne"), l.some(m => m[0] && m[1] && !m[2] && estBot(t, m[0]) && estBot(t, m[1])) ? el('button', { class: 'bouton discret', title: 'Le hasard décide, sans jouer ces combats', async onclick() { demarre(); const n = regleBots(true); if (n.champion) await fete1(n); arbre(n); joueDes(n.champion ? 'champion' : 'tour'); } }, 'Régler les combats de bots') : '',
    t.champion ? el('button', { class: 'bouton', onclick() { tournoi.ecrit(null); dessin.stop(); selection(); } }, 'Nouveau tournoi') : deuxFois(el('button', { class: 'bouton discret', title: `Les ${mot('recompenses')} déjà gagnés restent sur les fiches` }, 'Annuler le tournoi'), 'Vraiment annuler ?', () => { tournoi.ecrit(null); dessin.stop(); selection(); }))));
}
// quelqu'un ne vient pas, ou arrête : un bot de même niveau reprend son personnage, là où il en est
function quiAbandonne() {
  const ferme = () => { d.close(); d.remove(); }, l = enCourse(tournoi.lit()), d = el('dialog', { class: 'panneau to-fiche ar-abandon', oncancel: ferme }, el('h2', {}, 'Qui abandonne ?'), el('p', {}, 'Un bot de même niveau joue son personnage à sa place.'), el('div', { class: l.length > 4 ? 'serre' : '' }, l.map(id => { const p = D.parId[id], mot = el('span', {}, 'Abandonne'), b = el('button', { type: 'button' }, portrait(p), el('b', {}, p.nom), prenom(p), mot); let t; b.onclick = () => { if (b.classList.contains('arme')) { clearTimeout(t); ferme(); remplace(id); joue('retrait'); return arbre(tournoi.lit()); } for (const x of d.querySelectorAll('.arme')) { x.classList.remove('arme'); x.lastChild.textContent = 'Abandonne'; } b.classList.add('arme'); mot.textContent = 'Confirmer'; joue('tic'); }; return b; })), croixFermer(ferme)); document.body.append(d); d.showModal();
}
surveille({ occupe: () => fete }); const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();

ecouteHonte();
