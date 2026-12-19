import { init, D, $, el, entete, teinte, tournoi, creeTournoi, champCode, telephone, prenom, niveau, etat } from '../site/commun.js?v=127';
import { ciel } from '../site/ciel.js?v=127';
import { portrait, anime, planche, PX, PY } from '../combat/sprites.js?v=127';
import { joue, joueDes, demarre } from '../combat/son.js?v=127';
import { guichet, saisieCode } from '../site/identite.js?v=127';
import { canal } from '../site/portes.js?v=127';
import { surveille } from '../site/attente.js?v=127';
import { finale } from '../site/finale.js?v=127';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('tournoi'); ciel();
const R = $('#p'); R.classList.add('tournoi'); let taille = 4, fete = false;
const vide = () => { while (R.children.length > 1) R.lastChild.remove(); };
const tete = p => { const c = el('canvas', { class: 'tete-p', width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(planche(p).repos.images[0], -(PX - 10), -(PY - 58)); return c; };

let G = null, inscription = null; const quitte = () => { G?.eteint(); G = null; inscription = null; }; // une seule caméra à la fois
// les portes, si elles sont ouvertes, savent où en est le tournoi et peuvent inscrire aussi
const ch = canal(), annonce = () => ch.postMessage({ de: 'tournoi', ...(inscription ? { etape: 'inscription', ids: inscription.ids(), taille } : { etape: 'combats' }) }); setInterval(annonce, 1500);
ch.onmessage = ({ data: m }) => { if (m.de !== 'portes') return; if (m.t === 'inscrit') inscription?.ajoute({ p: D.parId[m.id], cle: m.cle, neuf: [] }); if (m.t === 'allo') annonce(); };

function selection() {
  vide(); quitte(); R.classList.remove('fini'); let inscrits = []; const grille = el('ol', { class: 'places' }), dit = el('p', { class: 'to-dit', role: 'status' }), cpt = el('p', {}), INVITE = [el('b', {}, 'Montre ton téléphone'), el('span', {}, 'avec le QR code de ta fiche, chacun·e son tour')]; let efface;
  const parle = (t, k) => { dit.className = `to-dit ${k || ''}`; dit.replaceChildren(...(t ? [].concat(t) : INVITE)); clearTimeout(efface); if (t) efface = setTimeout(() => parle(), 5000); };
  const go = el('button', { class: 'bouton', onclick() { quitte(); const t = creeTournoi(inscrits); joue('tirage'); arbre(t, true); annonce(); } }, 'Tirer au sort');
  const inp = el('input', { class: 'code', id: 'code', maxlength: 6, placeholder: '••••••', spellcheck: 'false', autocomplete: 'off' }), clavier = el('label', { class: 'to-code' }, 'ou tape ton code', inp);
  const maj = () => {
    const plein = inscrits.length >= taille; cpt.textContent = plein ? 'Tout le monde est là.' : `${inscrits.length} place${inscrits.length > 1 ? 's' : ''} prise${inscrits.length > 1 ? 's' : ''} sur ${taille}`; go.disabled = !plein; inp.disabled = plein; clavier.classList.toggle('cache', !saisieCode());
    grille.className = `places p${taille}`; grille.replaceChildren(...Array.from({ length: taille }, (_, i) => { const j = inscrits[i]; if (!j) return el('li', { class: 'libre' }, 'Place libre'); const p = D.parId[j.id], li = el('li', {}, portrait(p), el('span', {}, p.nom, prenom(p)), el('button', { type: 'button', 'aria-label': `Retirer ${p.nom}`, onclick() { inscrits = inscrits.filter(x => x !== j); joue('retrait'); maj(); } }, 'Retirer')); teinte(li, p); return li; })); annonce();
  };
  const ajoute = r => {
    if (!r || r.erreur) { joue('tic'); return parle(r?.erreur || 'Aucun personnage ne répond à ce code.', 'non'); } const forme = r.neuf.length ? el('span', {}, `Trésor rangé : ${r.neuf.map(o => o.nom).join(', ')}`) : el('span', {}, r.faux ? "Progression non authentique : ignorée." : r.maj ? 'Ta fiche est à jour.' : ''), la = inscrits.some(x => x.id === r.p.id);
    if (la) { if (r.neuf.length || r.change) maj(); return parle([el('b', {}, r.p.nom), r.neuf.length || r.maj || r.faux ? forme : el('span', {}, 'Ta place est déjà réservée.')], 'oui'); } if (inscrits.length >= taille) return parle([el('b', {}, r.p.nom), el('span', {}, 'Toutes les places sont prises.')], 'non');
    inscrits.push({ id: r.p.id, cle: r.cle }); joue('perso', r.p.son); maj(); parle([el('b', {}, `Bienvenue, ${r.p.nom}`), forme], 'oui'); if (inscrits.length >= taille) go.focus();
  };
  champCode(inp, r => { inp.value = ''; ajoute(r && { ...r, neuf: [] }); }); addEventListener('identite', maj); G = guichet({ secours: true, lu(r) { dispatchEvent(new Event('pointerdown')); ajoute(r); } }); window.tournoi = { vu: t => G.vu(t) }; inscription = { ids: () => inscrits.map(x => x.id), ajoute };
  R.append(el('div', { class: 'to-inscription' }, el('section', { class: 'panneau po-camera' }, el('div', { class: 'po-vue' }, G.n), dit, clavier), el('section', { class: 'panneau to-places' },
    el('div', { class: 'choix', role: 'radiogroup', 'aria-label': 'Nombre de places' }, [4, 8, 16].map(n => el('label', {}, el('input', { type: 'radio', name: 'n', value: n, checked: n === taille ? '' : null, onchange() { taille = n; inscrits = inscrits.slice(0, n); joue('tic'); maj(); } }), el('span', {}, `${n} places`)))), grille, el('div', { class: 'rangee' }, go, cpt)))); parle(); maj(); G.allume();
}
// pendant le tournoi : une fiche gagne un trésor, son personnage le reçoit ici
function rafraichit() {
  const dit = el('p', { role: 'status' }, 'Présente le QR code de ta fiche, sur ton téléphone.'), g = guichet({ lu(r) { dit.textContent = r.erreur || (r.neuf.length ? `${r.p.nom} : ${r.neuf.map(f => f.nom).join(', ')} dans la garde-robe.` : r.faux ? `${r.p.nom} : la progression de ce QR code n'est pas authentique. Elle est ignorée.` : r.maj ? `${r.p.nom} : niveau ${niveau(etat(r.p.id).xp)}, fiche mise à jour.` : `${r.p.nom} est à jour.`); joue(r.erreur ? 'tic' : 'laurier'); } });
  const f = () => { g.eteint(); d.close(); d.remove(); const t = tournoi.lit(); if (t) arbre(t); }, d = el('dialog', { class: 'panneau to-fiche', oncancel: f }, el('h2', {}, 'Mettre une fiche à jour'), g.n, dit, el('button', { class: 'bouton', onclick: f }, 'Fermer')); document.body.append(d); d.showModal(); g.allume();
}
function arbre(t, neuf) {
  vide(); quitte(); R.classList.toggle('fini', !!t.champion); const NOMS = ['Finale', 'Demi-finales', 'Quarts de finale', 'Huitièmes de finale'];
  if (t.champion) { const p = D.parId[t.champion], c = el('canvas'), s = el('section', { class: 'panneau champion' }, c, el('h2', {}, `${p.nom} gagne le tournoi`, prenom(p)), el('p', {}, 'Le laurier du tournoi est sur sa fiche.'), el('button', { class: 'bouton', async onclick() { demarre(); fete = true; await finale(t, matchMedia('(prefers-reduced-motion: reduce)').matches).finally(() => fete = false); } }, 'Revoir le grand final')); teinte(s, p); R.append(s); anime(c, p, 'victoire'); }
  const a = el('div', { class: 'arbre', tabindex: 0, 'aria-label': 'Arbre du tournoi' }); let d = 0;
  t.tours.forEach((ms, r) => a.append(el('section', { class: 'tour' }, el('h3', {}, NOMS[t.tours.length - 1 - r]), el('ol', {}, ms.map((m, i) => {
    const li = el('div', { class: 'match' + (m[0] && m[1] && !m[2] ? ' pret' : '') }, [0, 1].map(k => m[k] ? el('span', { class: m[2] ? (m[2] === m[k] ? 'gagne' : 'perdu') : '' }, tete(D.parId[m[k]]), el('span', { class: 'noms' }, D.parId[m[k]].nom, prenom(D.parId[m[k]]))) : el('span', { class: 'note' }, 'À déterminer')), m[0] && m[1] && !m[2] ? el('a', { class: 'bouton', href: `arene.html?tournoi=${r}-${i}` }, 'Lancer ce combat') : null);
    if (neuf && r === 0) { li.classList.add('attend'); setTimeout(() => { li.classList.remove('attend'); li.classList.add('arrive'); joue('affiche', i); }, 900 + i * 260); } return el('li', {}, li); })))));
  R.append(el('section', { class: 'panneau arbre-cadre' + (t.tours.length > 3 ? ' seize' : '') }, a, el('div', { class: 'rangee' }, t.champion ? '' : el('button', { class: 'bouton discret', onclick: rafraichit }, 'Mettre une fiche à jour'), el('button', { class: 'bouton discret', onclick() { if (t.champion || confirm('Abandonner ce tournoi ? Les lauriers déjà gagnés restent sur les fiches.')) { tournoi.ecrit(null); selection(); } } }, t.champion ? 'Nouveau tournoi' : 'Abandonner ce tournoi'))));
}
surveille({ occupe: () => fete }); const t = tournoi.lit();
if (t) { arbre(t); const r = new URLSearchParams(location.search).has('retour'); if (r) joueDes(t.champion ? 'champion' : 'tour'); } else selection();
