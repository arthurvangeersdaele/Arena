import { init, D, $, el, entete, teinte, tournoi, creeTournoi, estBot, botLibre, regleBots, champCode, telephone, prenom, niveau, etat } from '../site/commun.js?v=143';
import { ciel } from '../site/ciel.js?v=143';
import { portrait, anime, minois } from '../combat/sprites.js?v=143';
import { joue, joueDes, demarre } from '../combat/son.js?v=143';
import { guichet, saisieCode } from '../site/identite.js?v=143';
import { canal } from '../site/portes.js?v=143';
import { surveille } from '../site/attente.js?v=143';
import { finale } from '../site/finale.js?v=143';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('tournoi'); ciel();
const R = $('#p'); R.classList.add('tournoi'); let taille = 4, fete = false, force = 'heros';
const FORCES = { mortel: 'Bots faciles', heros: 'Bots moyens', dieu: 'Bots difficiles' };
const vide = () => { while (R.children.length > 1) R.lastChild.remove(); };
const tete = p => { const c = minois(p); c.classList.add('tete-p'); return c; };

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
function arbre(t, neuf) {
  vide(); quitte(); R.classList.toggle('fini', !!t.champion); const NOMS = ['Finale', 'Demi-finales', 'Quarts de finale', 'Huitièmes de finale'];
  if (t.champion) { const p = D.parId[t.champion], c = el('canvas'), s = el('section', { class: 'panneau champion' }, c, el('h2', {}, `${p.nom} gagne le tournoi`, prenom(p)), el('p', {}, t.laurier === false ? estBot(t, t.champion) ? "C'est un bot : il n'a pas de fiche." : "Tournoi d'essai : les fiches n'ont pas changé." : 'Le laurier du tournoi est sur sa fiche.'), el('button', { class: 'bouton', async onclick() { demarre(); fete = true; await finale(t, matchMedia('(prefers-reduced-motion: reduce)').matches).finally(() => fete = false); } }, 'Revoir le grand final')); teinte(s, p); R.append(s); anime(c, p, 'victoire'); }
  const a = el('div', { class: 'arbre', tabindex: 0, 'aria-label': 'Arbre du tournoi' }); let d = 0;
  const deBots = m => m[0] && m[1] && !m[2] && estBot(t, m[0]) && estBot(t, m[1]);
  t.tours.forEach((ms, r) => a.append(el('section', { class: 'tour' }, el('h3', {}, NOMS[t.tours.length - 1 - r]), el('ol', {}, ms.map((m, i) => {
    const li = el('div', { class: 'match' + (m[0] && m[1] && !m[2] ? ' pret' : '') }, [0, 1].map(k => m[k] ? el('span', { class: m[2] ? (m[2] === m[k] ? 'gagne' : 'perdu') : '' }, tete(D.parId[m[k]]), el('span', { class: 'noms' }, D.parId[m[k]].nom, estBot(t, m[k]) ? el('small', { class: 'prenom' }, 'Bot') : prenom(D.parId[m[k]]))) : el('span', { class: 'note' }, 'À déterminer')), m[0] && m[1] && !m[2] ? el('a', { class: 'bouton', href: `arene.html?tournoi=${r}-${i}` }, deBots(m) ? 'Regarder' : 'Lancer ce combat') : null);
    if (neuf && r === 0) { li.classList.add('attend'); setTimeout(() => { li.classList.remove('attend'); li.classList.add('arrive'); joue('affiche', i); }, 900 + i * 260); } return el('li', {}, li); })))));
  R.append(el('section', { class: 'panneau arbre-cadre' + (t.tours.length > 3 ? ' seize' : '') }, a, el('div', { class: 'rangee' }, t.champion ? '' : el('button', { class: 'bouton discret', onclick: rafraichit }, 'Mettre une fiche à jour'), t.tours.flat().some(deBots) ? el('button', { class: 'bouton', title: 'Le hasard décide, sans jouer ces combats', async onclick() { demarre(); const n = regleBots(true); if (n.champion) { fete = true; await finale(n, matchMedia('(prefers-reduced-motion: reduce)').matches).finally(() => fete = false); } arbre(n); joueDes(n.champion ? 'champion' : 'tour'); } }, 'Régler les combats de bots') : '', el('button', { class: 'bouton discret', onclick() { if (t.champion || confirm('Abandonner ce tournoi ? Les lauriers déjà gagnés restent sur les fiches.')) { tournoi.ecrit(null); selection(); } } }, t.champion ? 'Nouveau tournoi' : 'Abandonner ce tournoi'))));
}
surveille({ occupe: () => fete }); const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();
