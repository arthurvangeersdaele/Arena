// Page arène : saisie des codes, claviers et manettes, déroulé du combat, résultats.
import { mot, base, init, D, $, el, entete, champCode, etat, niveau, stats, STATS, rivalite, miroir, voix, finCombat, resultatMatch, tournoiCompte, estBot, aQuitte, remplace, tournoi, qr, teinte, telephone, nbSpeciaux, lieuDe, prenom } from '../site/commun.js?v=594';
import { U } from '../combat/univers.js?v=594';
import { ciel } from '../site/ciel.js?v=594';
import { Combat, Ordi, regleDecor } from '../combat/moteur.js?v=594';
import { anime } from '../combat/sprites.js?v=594';
import * as son from '../combat/son.js?v=594';
import { surveille, enVeille } from '../site/attente.js?v=594';
import { reglages, commandes, effetsDoux, touche } from '../site/reglages.js?v=594';
import * as MN from '../site/manettes.js?v=594';
import { icone } from '../site/icones.js?v=594';
import { deuxFois } from '../site/arbre.js?v=594';
import { bandeau } from '../site/ensuite.js?v=594';
import { guichet, saisieCode } from '../site/identite.js?v=594';
import { lienGain, officielle, prepare as prepareSceau } from '../site/sceau.js?v=594';
import { guette, portesOuvertes } from '../site/portes.js?v=594';
import { dessineArtefact } from '../combat/artefacts.js?v=594';
import { finale } from '../site/finale.js?v=594';
import { ecouteHonte } from '../site/triche.js?v=594';
import { sentence } from '../site/tresors.js?v=594';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); }
const { DECORS } = U; await prepareSceau();
let lieu = 0, choisi = false; regleDecor(DECORS[0]);
const Q = new URLSearchParams(location.search), match = /^\d-\d$/.test(Q.get('tournoi') || '') ? Q.get('tournoi').split('-').map(Number) : null;
const ecran = Q.has('portes') && !match; if (ecran) document.body.classList.add('ecran'); await entete(match ? 'tournoi' : 'arene'); // ?portes : les portes sont ouvertes sur l'autre écran, la file décide qui combat
const sonNom = p => match && estBot(tournoi.lit(), p.id) ? el('small', { class: 'prenom' }, 'Bot') : prenom(p);
let soiree = null; // piloté par la file (voir ecran.js)
const T = D.config.touches, g = $('#c').getContext('2d'), joue = son.joue;
if (match && tournoi.lit()?.tours[match[0]]?.[match[1]]?.[2]) location.replace('tournoi.html');
// effets complets ou doux (sans secousses ni flashs) : au choix sur la page, quel que soit le réglage de l'ordinateur
let calme = effetsDoux(); addEventListener('reglages', () => calme = effetsDoux());
let rebours = 0, arrete = true, minuteur = null, retenu = false;
const source = ['gauche', 'droite'], ordi = [null, null]; let enFete = false, finManche = null, pause = false, enCombat = false, temps = 0; const cles = [null, null];

const C = new Combat(D.config, (t, d) => {
  if (t === 'combo') { majCombo(d); return; }
  if (t === 'touche') joue(C.gel > .1 ? 'lourd' : 'touche', d.p.apparence.silhouette !== 'f'); else if (t === 'attaque') joue('attaque', d.p.apparence.arme);
  else if (t === 'invoque' || t === 'entree') { if (t === 'invoque' && C.bande) joue('bandeau'); joue('perso', d.p.son); } else if (t === 'finManche') { const F = C.fatal?.grand && !C.fatal.temps; if (C.fatal?.grand) son.ambiance(null); joue(F ? 'fatal' : 'ko'); finManche?.(d); } else if (t === 'gloire') { joue('gloire'); C.dit(d, voix(d.p.id, 1), 1.9); }
  else if (t === 'impact') joue(d === 'foudre' ? 'foudre' : 'impact', d);
  else if (t === 'gorgee') joue('boit'); else if (t === 'bloque') joue('pare'); else if (['atomique', 'mine', 'mains', 'cataclysme', 'duel', 'martele', 'duelGagne', 'pare', 'esquive', 'faveur', 'menace', 'foudre', 'fissure', 'colonne', 'ambroisie', 'boit', 'familier', 'chute'].includes(t)) joue(t, typeof d === 'string' ? d : undefined);
}); C.bestiaire = D.parId; C.policeTexte = getComputedStyle(document.body).fontFamily; C.prepare();

// ---------- commandes ----------
const bas = new Set(), saisie = () => /^(INPUT|SELECT)$/.test(document.activeElement?.tagName);
const utiles = new Set(Object.values(T).flatMap(t => Object.values(t).flat()));
addEventListener('keydown', e => { if (saisie() || e.ctrlKey || e.metaKey) return; if (e.code === 'Escape' && enCombat) { metPause(!pause); return; } if (utiles.has(e.code)) { e.preventDefault(); bas.add(e.code); } });
addEventListener('keyup', e => bas.delete(e.code)); let pris = 0; // l'heure où la fenêtre des portes a reçu le clavier : les touches tenues restent alors enfoncées
addEventListener('blur', () => { if (ecran || portesOuvertes()) return void setTimeout(() => { if (!document.hasFocus() && Date.now() - pris > 900) bas.clear(); }, 400); bas.clear(); if (enCombat) metPause(true); });
guette().addEventListener('message', ({ data: m }) => { if (m.de === 'portes' && m.t === 'clavier') pris = Date.now(); });
// un clic dans la fenêtre des portes lui donne le clavier : elle nous renvoie les touches
if (!ecran) guette().addEventListener('message', ({ data: m }) => { if (m.de !== 'portes' || document.hasFocus()) return; if (m.t === 'relache') bas.clear(); else if (m.t === 'touche') { if (m.code === 'Escape') { if (m.bas && enCombat) metPause(!pause); } else if (m.bas) bas.add(m.code); else bas.delete(m.code); } });
const manettes = () => [...(navigator.getGamepads?.() || [])].filter(Boolean), start = {};
// chaque côté garde sa manette d'un match à l'autre (par son nom, l'index change souvent en Bluetooth)
const CLE_PADS = 'arene.manettes', prefs = (() => { try { return JSON.parse(localStorage.getItem(CLE_PADS)) || [null, null]; } catch { return [null, null]; } })();
const retiens = (i, p) => { prefs[i] = p ? { id: p.id, index: p.index } : null; if (p && prefs[1 - i]?.id === p.id && prefs[1 - i]?.index === p.index) prefs[1 - i] = null; try { localStorage.setItem(CLE_PADS, JSON.stringify(prefs)); } catch {} };
const padDe = i => { const f = prefs[i]; if (!f) return null; const l = manettes(); return l.find(p => p.id === f.id && p.index === f.index) || l.find(p => p.id === f.id && !source.includes(`pad${p.index}`) && !(prefs[1 - i]?.id === p.id && prefs[1 - i]?.index === p.index)) || null; };
// une manette connue mais pas encore vue par cette page (le navigateur la cache jusqu'au premier bouton) reste choisie : « pad?<côté> »
const attenduePad = i => source[i] === `pad?${i}`;
const remetPads = () => {
  [0, 1].forEach(i => { if (source[i].startsWith('ordi')) return; const p = padDe(i); if (p) { if (source[i] !== `pad${p.index}` && source[1 - i] !== `pad${p.index}`) { source[i] = `pad${p.index}`; if (prefs[i].index !== p.index) retiens(i, p); } } else if (prefs[i] && !source[i].startsWith('pad')) source[i] = `pad?${i}`; });
  // toute manette branchée est prise d'office par un côté encore au clavier
  for (const p of manettes()) { if (source.includes(`pad${p.index}`)) continue; const i = [0, 1].find(k => !source[k].startsWith('ordi') && !source[k].startsWith('pad')) ?? [0, 1].find(k => attenduePad(k) && !padDe(k)); if (i === undefined) break; source[i] = `pad${p.index}`; retiens(i, p); }
};
function commande(i, dt) {
  const s = source[i];
  if (s.startsWith('ordi')) return (ordi[i] ||= new Ordi(s.slice(5))).joue(C, C.j[i], dt);
  if (s.startsWith('pad')) {
    const p = navigator.getGamepads()[+s.slice(3)]; if (!p) return {}; const b = n => !!p.buttons[n]?.pressed, ax = v => Math.abs(v || 0) > .25 ? v : 0;
    return { x: ax(p.axes[0]) || b(15) - b(14), y: ax(p.axes[1]) || b(13) - b(12), attaque: b(0) || b(2), special: b(3) || b(5), esquive: b(1) || b(4) };
  }
  if (saisie()) return {}; const t = T[s], k = n => t[n].some(c => bas.has(c));
  return { x: k('droite') - k('gauche'), y: k('bas') - k('haut'), attaque: k('attaque'), special: k('special'), esquive: k('esquive') };
}

// ---------- panneaux des joueurs ----------
const monstreLibre = i => D.monstres.find(m => m.id === D.config.vitrine?.adversaire && m.id !== C.j[1 - i]?.p.id) || D.monstres.find(m => m.id !== C.j[1 - i]?.p.id);
const tousP = { filter: f => [...D.monstres, ...D.modeles].filter(f), find: f => [...D.monstres, ...D.modeles].find(f), map: f => [...D.monstres, ...D.modeles].map(f) }, famille = p => p.famille || 'Autres';
const camp = [0, 1].map(i => {
  const inp = el('input', { class: 'code', maxlength: 6, spellcheck: 'false', placeholder: '••••••', 'aria-label': `Code de joueureuse ${i + 1}`, autocomplete: 'off' }), err = el('p', { class: 'erreur', role: 'alert' }), h = el('h2', { class: i ? 'b' : 'a' }, `Joueureuse ${i + 1}`), ident = el('div', { class: 'identite' }), sel = el('select', { 'aria-label': `Commandes de joueureuse ${i + 1}` }), aide = el('p', { class: 'note' });
  const adv = el('select', { class: 'adversaire', 'aria-label': `Adversaire de joueureuse ${2 - i}` }, ''), FAM = [...new Set(tousP.map(famille))], fam = el('select', { class: 'famille', 'aria-label': `Famille de l'adversaire de joueureuse ${2 - i}` }, FAM.map(t => el('option', {}, t))), remplit = p => { const t = famille(p); if (fam.value !== t || !adv.options.length) { fam.value = t; adv.replaceChildren(...tousP.filter(x => famille(x) === t).map(x => el('option', { value: x.id }, x.nom))); } adv.value = p.id; };
  fam.onchange = () => { fam.blur(); const p = tousP.find(x => famille(x) === fam.value && x.id !== C.j[1 - i]?.p.id); adv.replaceChildren(); remplit(p); place(i, p); }; remplit(D.monstres[0]);
  adv.onchange = () => { adv.blur(); if (adv.value === C.j[1 - i]?.p.id) { if (C.j[i]) adv.value = C.j[i].p.id; err.textContent = "Ce personnage est déjà dans l'arène."; return; } place(i, D.parId[adv.value]); };
  champCode(inp, r => entre(i, r)); sel.onchange = () => { attends(); if (source[1 - i] === sel.value && !sel.value.startsWith('ordi')) { source[1 - i] = source[i]; } source[i] = sel.value; ordi[i] = null; sel.blur(); if (!sel.value.startsWith('pad?')) retiens(i, sel.value.startsWith('pad') ? manettes().find(p => `pad${p.index}` === sel.value) : null); if (source[1 - i].startsWith('pad') && !attenduePad(1 - i)) retiens(1 - i, manettes().find(p => `pad${p.index}` === source[1 - i])); majSources(); if (source[i].startsWith('ordi')) { if (!C.j[i] || cles[i]) place(i, monstreLibre(i)); majSources(); } else if (C.j[i] && !cles[i]) vide(i); };
  return { inp, err, h, sel, aide, adv, remplit, ident, n: el('div', { class: `camp camp${i + 1}` }, h, el('div', { class: 'choix-perso' }, ident, el('div', { class: 'adversaires' }, fam, adv)), err, el('div', { class: 'commande' }, icone('manette'), sel), aide) };
});
const go = el('button', { class: 'bouton', type: 'button', disabled: '', onclick: () => combattre() }, 'Combattre'), info = el('p', { class: 'note' });
const cpt = el('p', { class: 'depart cache', role: 'timer' }), pose5 = el('button', { class: 'bouton discret cache', type: 'button', onclick() { this.blur(); if (rebours > 0 && !arrete) { attends(); retenu = true; } else compte(); } }, 'Attendre'), quitter = el('a', { class: `depart-sortie${match ? '' : ' cache'}`, href: 'tournoi.html' }, "Retour à l'arbre");
$('#camps').append(camp[0].n, el('div', { class: 'centre' }, el('span', { class: 'vs', 'aria-hidden': 'true' }, 'VS'), cpt, el('div', { class: 'depart-bts' }, go, pose5), info, quitter), camp[1].n);
// ---------- se présenter à la caméra ----------
// une seule caméra : le viseur se place du côté de la première place libre
const humain = i => !source[i].startsWith('ordi'), libreI = () => match || ecran ? -1 : [0, 1].findIndex(i => humain(i) && !C.j[i]);
const G = match || ecran ? null : guichet({ secours: true, lu(r) {
  dispatchEvent(new Event('pointerdown')); const i = libreI(); if (r.erreur) { if (i >= 0) camp[i].err.textContent = r.erreur; joue('tic'); return; } // réveille aussi l'écran d'attente
  const la = C.j.findIndex(j => j?.p.id === r.p.id); if (la >= 0) { if (r.neuf.length || r.maj || r.change) place(la, r.p); nouveau(la, r); return; } if (i >= 0) { entre(i, r); nouveau(i, r); }
} });
// raccourci : cinq clics rapides sur le retour caméra font entrer les derniers personnages joués par des humains (pas les bots), du plus récent au plus ancien
const CLE_DER = `${D.config.jeu.id}.arene.derniers`, derniers = () => { try { return JSON.parse(localStorage.getItem(CLE_DER)) || []; } catch { return []; } };
const retiensJoues = l => { const n = [...l, ...derniers().filter(x => !l.some(y => y.id === x.id))].slice(0, 6); try { localStorage.setItem(CLE_DER, JSON.stringify(n)); } catch { } };
if (G) { let clics = []; G.n.addEventListener('click', () => { const t = performance.now(); clics = [...clics.filter(x => t - x < 1500), t]; if (clics.length < 5) return; clics = []; const i = libreI(); if (i < 0) return; const x = derniers().find(d => D.parId[d.id] && !C.j.some(j => j?.p.id === d.id)); if (!x) { camp[i].err.textContent = 'Aucun personnage joué récemment.'; joue('tic'); return; } entre(i, { p: D.parId[x.id], cle: x.cle || null }); joue('choix'); }); }
const nouveau = (i, r) => { if (r.neuf.length && C.j[i]) { C.dit(C.j[i], `${r.neuf.at(-1).nom}, c'est à moi !`, 4); joue('laurier'); } else if (r.faux && C.j[i]) camp[i].err.textContent = "La progression de ce QR code n'est pas authentique. Elle est ignorée."; };
let pose = '';
function majIdentite() {
  const n = libreI(), code = saisieCode(), cle = JSON.stringify([n, code, C.j.map(j => j?.p.id), source]); if (cle !== pose) { pose = cle;
    camp.forEach((c, i) => {
      const j = C.j[i]; c.ident.className = 'identite' + (i === n ? ' ici' : ''); if (!humain(i)) return c.ident.replaceChildren();
      if (j) return c.ident.replaceChildren(el('p', {}, j.p.titre), match ? boutonAbandon(i, 'Abandonner') : el('button', { type: 'button', class: 'bouton discret', onclick() { this.blur(); vide(i); joue('retrait'); } }, 'Laisser la place'));
      if (i !== n) return c.ident.replaceChildren(el('p', {}, ecran ? '' : 'Ce sera ensuite à toi.')); c.ident.replaceChildren(G.n, el('div', {}, el('p', {}, el('b', {}, 'Montre ton téléphone'), 'avec le QR code de ta fiche'), code ? c.inp : ''));
    }); }
  if (G) n >= 0 && !enCombat && !$('#jeu').classList.contains('cache') ? G.allume() : G.eteint();
}
ecouteHonte(ids => { for (const id of ids) sentence(id); if (!enCombat) [0, 1].forEach(i => { if (C.j[i] && ids.includes(C.j[i].p.id)) place(i, D.parId[C.j[i].p.id]); }); }); addEventListener('identite', majIdentite); addEventListener('officielle', () => etatCentre()); addEventListener('donnees', () => { camp.forEach((c, i) => { const v = c.adv.value; c.adv.replaceChildren(); if (D.parId[v]) c.remplit(D.parId[v]); }); if (!enCombat) etatCentre(); });
// choix du décor, avec les flèches de chaque côté
const nomLieu = el('span', { role: 'status' }), vaLieu = (n, main) => { lieu = (n + DECORS.length) % DECORS.length; choisi ||= !!main; C.changeDecor(DECORS[lieu]); C.prepare(); nomLieu.textContent = DECORS[lieu].nom; if (main) joue('choix'); };
const fleche = (d, t) => { const b = el('button', { type: 'button', class: 'fleche', 'aria-label': t, onclick() { vaLieu(lieu + d, 1); this.blur(); } }); b.innerHTML = `<svg viewBox="0 0 11 17" shape-rendering="crispEdges" aria-hidden="true"${d > 0 ? ' style="transform:scaleX(-1)"' : ''}><path fill="#10203c" d="M7 0h4v17h-4v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-3h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1z"/><path fill="#ffd24a" d="M8 1h2v15h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1z"/><path fill="#e0992a" d="M2 9h8v7h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1z"/></svg>`; return b; };
$('#scene').before(fleche(-1, 'Décor précédent')); $('#scene').after(fleche(1, 'Décor suivant')); $('#scene').append(el('div', { class: 'lieux' }, nomLieu)); nomLieu.textContent = DECORS[0].nom;
// une DualSense que le navigateur n'a pas encore autorisée garde sa lumière bleue : un bouton sous le menu le propose (un clic, une seule fois par manette)
async function lumiere(c, i) {
  if (!c.lum) { c.lum = el('button', { type: 'button', class: 'bouton discret lum-pad cache', async onclick() { c.lum.disabled = true; await MN.autoriseLumieres(); await MN.eclaire(); c.lum.disabled = false; majSources(); } }); (c.sel.closest('.camp').querySelector('.note') || c.sel.parentNode).after(c.lum); }
  const pad = padSource(i), cl = MN.couleurDe(pad), etat = await MN.etatLumiere(pad), voir = etat === 'a-autoriser' && !!cl;
  if (cl) c.lum.textContent = `Allumer la manette en ${cl.nom}`; c.lum.classList.toggle('cache', !voir); c.sel.closest('.camp').querySelector('.note')?.classList.toggle('cache', voir); // le bouton prend la place de l'aide, le temps d'un clic
}
function majSources() {
  remetPads();
  const o = [['gauche', 'Clavier, touches de gauche'], ['droite', 'Clavier, touches de droite'], ...(l => { const n = MN.noms(l); return l.map((p, k) => [`pad${p.index}`, n[k]]); })(manettes()), ...[0, 1].filter(attenduePad).map(i => [`pad?${i}`, 'Manette (appuie sur un bouton)']), ['ordi-mortel', 'Ordinateur, facile'], ['ordi-heros', 'Ordinateur, moyen'], ['ordi-dieu', 'Ordinateur, difficile']];
  camp.forEach((c, i) => {
    if (!o.some(x => x[0] === source[i])) source[i] = i ? 'droite' : 'gauche';
    const o2 = source[i].startsWith('ordi'); c.n.classList.toggle('machine', o2); c.sel.replaceChildren(...(match ? o.filter(x => x[0].startsWith('ordi') === source[i].startsWith('ordi')) : o).map(([v, t]) => el('option', { value: v }, t))); c.sel.value = source[i]; const t = T[source[i]]?.libelle;
    c.aide.replaceChildren(t ? commandes(t) : source[i].startsWith('pad') ? commandes(padSource(i) ? MN.libelles(padSource(i)) : ['Stick', 'A', 'Y', 'B']) : match ? C.j[i] && aQuitte(tournoi.lit(), C.j[i].p.id) ? 'Un bot de même niveau a pris la relève.' : 'Bot du tournoi. Ce duel ne change pas les fiches.' : `${C.j[i]?.p.titre || 'Choisis qui affronter'}. L'entraînement ne change pas les fiches.`); if (o2 && C.j[i]) c.remplit(C.j[i].p);
  }); etatCentre(); MN.eclaire(); C.anneaux = [0, 1].map(i => MN.couleurDe(padSource(i))?.hex); camp.forEach((c, i) => { const ic = c.sel.parentNode.querySelector('svg'); if (ic) ic.style.color = C.anneaux[i] || ''; lumiere(c, i); });
}
// la manette d'un côté, s'il en a une de branchée
const padSource = i => /^pad\d+$/.test(source[i]) ? navigator.getGamepads?.()[+source[i].slice(3)] || null : null;
MN.surveille();
function etatCentre() {
  majIdentite();
  go.disabled = !(C.j[0] && C.j[1]); queueMicrotask(auto); const r = C.j[0] && C.j[1] && (rivalite(C.j[0].p.id, C.j[1].p.id) || miroir(C.j[0].p.id, C.j[1].p.id));
  info.textContent = go.disabled ? C.j[0] || C.j[1] ? 'En attendant, bouge et essaie tes coups.' : 'Présentez-vous à tour de rôle.' : r?.miroir ? `${r.annonce} !` : r ? `${mot('duel')} : ${r.annonce.toLowerCase()}.` : match ? 'Combat de tournoi.' : 'Tout est prêt pour le combat.'; if (!go.disabled && !officielle() && !source.some(s => s.startsWith('ordi'))) info.textContent = "Pour s'entraîner : ce n'est pas l'arène officielle.";
}
// dans l'aperçu, celleux qui viennent de se rencontrer se parlent
let salut = 0; async function salue() {
  const moi = ++salut; C.tais(); const J = C.j.slice(); if (!J[0] || !J[1] || enCombat) return; const [x, y] = J.map(j => j.p.id), r = rivalite(x, y) || miroir(x, y), l = r?.dits || (r ? [x, y].map(i => r.repliques[i] ?? r.repliques[base(i)]) : [voix(x, 0), voix(y, 0)]);
  for (const i of [0, 1]) { await new Promise(f => setTimeout(f, i ? 1500 : 900)); if (moi !== salut || enCombat || C.j[i] !== J[i] || C.mode !== 'libre') return; C.dit(J[i], l[i], 3.4); }
}
function vide(i) { C.retire(i); cles[i] = null; camp[i].inp.value = ''; camp[i].err.textContent = ''; camp[i].h.textContent = `Joueureuse ${i + 1}`; etatCentre(); }
function entre(i, r) { // r vient du code saisi : le personnage et sa clé
  MN.salue(padSource(i)); // la manette de ce côté vibre : c'est la tienne
  const c = camp[i]; c.err.textContent = !r ? 'Aucun personnage ne répond à ce code.' : C.j[1 - i]?.p.id === r.p.id ? `${r.p.nom} est déjà dans l'arène.` : ''; if (c.err.textContent) { c.inp.select(); return; }
  cles[i] = r.cle; c.inp.value = ''; c.inp.blur(); place(i, r.p);
}
const nSpe = (i, n) => source[i].startsWith('ordi') ? { mortel: 1, heros: 2, dieu: 3 }[source[i].slice(5)] : nbSpeciaux(n);
function place(i, p) { // pendant l'échauffement, seul le premier mouvement spécial est montré : les autres restent une surprise
  if (source[i].startsWith('ordi')) cles[i] = null; camp[i].err.textContent = ''; const n = niveau(etat(p.id).xp); C.place(i, p, stats(p, n), 1); if (!choisi) { const m = (C.j.find(j => j?.p.type === 'monstre') || C.j[0] || C.j[1]).p, k = DECORS.findIndex(d => d.id === lieuDe(m)); if (k >= 0 && k !== lieu) vaLieu(k); } camp[i].h.replaceChildren(p.type === 'monstre' ? p.nom : `${p.nom}, niveau ${n}`, sonNom(p) || ''); if (source[i].startsWith('ordi')) { camp[i].remplit(p); camp[i].aide.textContent = `${p.titre}. L'entraînement ne change pas les fiches.`; } etatCentre(); if (!enCombat) salue();
}
addEventListener('gamepadconnected', majSources); addEventListener('manettes', majSources); addEventListener('gamepaddisconnected', e => { if (enCombat && source.includes(`pad${e.gamepad.index}`)) metPause(true); else majSources(); });

// ---------- affichage du combat ----------
const hud = $('#hud'), ann = $('#ann'); let B = [], horloge;
let points = [0, 0];
// l'artéfact équipé, au-dessus de la barre de vie, à côté du nom
const artHud = o => { if (!o) return ''; const c = el('canvas', { width: 40, height: 40, class: 'art-hud', title: o.nom, 'aria-label': o.nom }); dessineArtefact(c.getContext('2d'), o, 20, 21, 2.2, 0, false); return c; };
// en combat, seulement pour une manette : son icône, côté bord de l'écran à côté du nom du personnage (à gauche pour la joueureuse de gauche, à droite pour celle de droite), à la couleur de la DualSense ; son nom au survol et pour les lecteurs d'écran
const padHud = i => { const pad = padSource(i); if (!pad) return ''; const c = MN.couleurDe(pad), n = MN.noms([pad])[0], ic = icone('manette'); ic.classList.add('pad-hud'); if (c) ic.style.color = c.hex; return el('span', { class: 'pad-hud-n', title: n, role: 'img', 'aria-label': n }, ic); };
function monteHud(score) { points = score;
  B = []; horloge = el('time', {}); const cote = i => { const j = C.j[i], v = el('i'), v2 = el('i'), f = Array.from({ length: j.nSpe }, () => el('i')), b = el('div', { class: 'barre' }, v, v2), cb = el('p', { class: 'combo' }), bf = el('div', { class: 'favs', 'aria-label': `${mot('jauge').replace(/^./, c => c.toUpperCase())}, ${j.nSpe} niveau(x)` }, f.map(x => el('span', { class: 'barre fav' }, x))); B[i] = { v, v2, f, b, bf, cb }; return el('div', { class: 'cote' }, el('div', { class: 'ligne' }, el('span', { class: 'hud-nom' }, padHud(i), el('span', {}, j.p.nom, sonNom(j.p))), el('span', { class: 'etoiles' }, artHud(j.p.artefact), el('span', { 'aria-label': `${score[i]} manche(s) gagnée(s)` }, ...Array.from({ length: D.config.manches_gagnantes }, (_, k) => icone(k < score[i] ? 'etoile' : 'etoileVide'))))), b, bf, cb); };
  hud.replaceChildren(cote(0), horloge, cote(1)); hud.classList.remove('cache');
}
function majCombo(j) { const c = B[j.i]?.cb; if (!c || !enCombat) return; if (j.combo > 1) { c.textContent = `${j.combo} coups !`; c.classList.remove('bat'); void c.offsetWidth; c.classList.add('bat', 'vu'); joue('combo', j.combo); } else c.classList.remove('vu'); }
function majHud() { C.j.forEach((j, i) => { if (!j || !B[i]) return; const r = Math.max(0, j.pv / j.pvMax), b = B[i]; b.v.style.transform = b.v2.style.transform = `scaleX(${r})`; b.b.classList.toggle('bas', r < .3); b.f.forEach((f, k) => { const v = Math.max(0, Math.min(1, j.faveur / 100 - k)); f.style.transform = `scaleX(${v})`; f.parentNode.classList.toggle('plein', v >= 1); }); }); if (horloge) horloge.textContent = Math.ceil(Math.max(0, temps)); }
let jeton = 0; class Quitte extends Error { }
// avant le premier combat : chaque potion portée a son gros plan, bue ou gardée pour plus tard
const gorgees = async () => { for (const j of C.j) for (const P of [j?.p.tshirt, j?.p.potion]) if (P) { C.gorgee = { j, t: 0, fin: P.type === 'tenue' ? 2.4 : 3, P }; while (C.gorgee) await attend(50); } };
const attend = async ms => { const j = jeton; let r = ms; while (r > 0) { await new Promise(f => setTimeout(f, Math.min(50, r))); if (j !== jeton) throw new Quitte(); if (!pause) r -= 50; } };
const dit = t => ann.replaceChildren(...(t ? [el('div', { class: 'gros' }, t)] : []));
let boiteP = null;
function metPause(v) {
  if (v === pause) return; pause = v; boiteP?.remove(); boiteP = null; son.ambiance(v ? 'calme' : 'combat');
  if (v) { const r = el('button', { class: 'bouton', onclick: () => metPause(false) }, 'Reprendre'); boiteP = el('div', { class: 'boite boite-pause' }, el('h2', {}, 'Pause'), r, ...(match ? [...[0, 1].filter(humain).map(i => boutonAbandon(i, `${C.j[i].p.nom} abandonne`)), el('button', { class: 'bouton discret', onclick() { metPause(false); arrete = true; jeton++; finManche?.(null); location.assign('tournoi.html'); } }, "Retour à l'arbre, à rejouer")] : [el('button', { class: 'bouton discret', onclick() { metPause(false); jeton++; finManche?.(null); prepare(); } }, 'Abandonner le combat')]), reglages(['son', 'musique', 'manette', 'effets', ...(document.documentElement.classList.contains('verrou') ? ['cadenas'] : [])])); $('#scene').append(boiteP); r.focus(); }
}
// deux personnages qui se connaissent : chacun dit sa réplique, dans une bulle de son côté. Attaque, Entrée ou un clic passe à la suite.
async function oracle(r) {
  const J = C.j.map(j => j.p), L = r.dits || J.map(p => r.repliques[p.id] ?? r.repliques[base(p.id)]), an = [], qui = J.map((p, i) => { const c = el('canvas'); an.push(anime(c, p)); return el('div', { class: `orateur orateur-${'ab'[i]}` }, c, el('h3', {}, p.nom, sonNom(p))); });
  const bulles = L.map((t, i) => { const dit = el('span', {}), reste = el('span', { class: 'reste' }, `«\u00a0${t}\u00a0»`); return { t: `«\u00a0${t}\u00a0»`, dit, reste, n: el('p', { class: `bulle bulle${i + 1}` }, dit, reste) }; }), effet = el('p', { class: 'effet' }, r.effet);
  const o = el('div', { class: 'oracle' }, el('h2', {}, r.annonce), qui[0], el('div', { class: 'bulles' }, bulles[0].n, bulles[1].n), qui[1], effet); J.forEach((p, i) => { o.style.setProperty(`--f${i + 1}`, p.palette.fond); o.style.setProperty(`--p${i + 1}`, p.palette.principal); });
  $('#scene').append(o); joue('mystique'); let saute = false; const lache = [false, false], clic = () => saute = true, k = e => ['Enter', 'Space'].includes(e.code) && !e.repeat && clic(); o.onclick = clic; addEventListener('keydown', k);
  const pas = async (ms, fait) => { saute = false; for (let t = 0; t < ms && !saute; t += 50) { fait?.(t); if (!pause) [0, 1].forEach(i => { if (source[i].startsWith('ordi')) return; const a = commande(i, 0).attaque; if (!a) lache[i] = true; else if (lache[i]) { lache[i] = false; saute = true; } }); await attend(50); } };
  try {
    await pas(1000);
    for (const i of [0, 1]) { const b = bulles[i]; o.dataset.parle = i + 1; b.n.classList.add('vue'); joue('perso', J[i].son); an[i].joue('special'); const ecrit = n => { b.dit.textContent = b.t.slice(0, n); b.reste.textContent = b.t.slice(n); }; await pas(b.t.length * 34, t => ecrit(Math.ceil(t / 34))); ecrit(b.t.length); await pas(1300 + b.t.length * 14); }
    delete o.dataset.parle; effet.classList.add('vue'); joue('faveur'); await pas(2400);
  } finally { removeEventListener('keydown', k); an.forEach(x => x.stop()); o.remove(); }
}

// pas d'histoire commune : chacun lance quand même sa phrase. Attaque passe à la suite.
async function defis() {
  const lache = [false, false]; let passe = false; for (const i of [0, 1]) { C.dit(C.j[i], voix(C.j[i].p.id, 0), i ? 1.9 : 3.3); joue('perso', C.j[i].p.son); for (let t = 0; t < (i ? 1900 : 1400) && !passe; t += 50) { [0, 1].forEach(k => { if (source[k].startsWith('ordi')) return; const a = commande(k, 0).attaque; if (!a) lache[k] = true; else if (lache[k]) passe = true; }); await attend(50); } } C.tais();
}

// pause entre deux manches : chacun souffle, et on repart plus tôt si les deux joueurs appuient sur Attaque
async function entracte(score, g) {
  C.mode = 'pause'; son.ambiance('calme'); const auto = source.every(s => s.startsWith('ordi')), duree = auto ? 3 : D.config.pause_manches, pret = source.map(s => !auto && s.startsWith('ordi')), lache = [false, false], an = [], reste = el('b', { class: 'compte' }), n = score[0] + score[1] + 1;
  const cote = i => { const j = C.j[i], cv = el('canvas'), e = el('p', { class: 'pret' }); an.push(() => anime(cv, j.p, i === g ? 'victoire' : 'etourdi')); return { e, n: el('div', { class: 'coin' }, cv, el('h2', {}, j.p.nom), sonNom(j.p), el('p', { class: 'parole' }, `« ${voix(j.p.id, i === g ? 1 : 2)} »`), el('p', { class: 'etoiles', 'aria-label': `${score[i]} manche(s) gagnée(s)` }, ...Array.from({ length: D.config.manches_gagnantes }, (_, k) => icone(k < score[i] ? 'etoile' : 'etoileVide'))), e) }; }, K = [cote(0), cote(1)];
  const o = el('div', { class: 'entracte' }, K[0].n, el('div', { class: 'milieu' }, el('h2', {}, score[0] === score[1] ? 'Égalité' : 'On souffle'), el('p', {}, n === 2 * D.config.manches_gagnantes - 1 ? 'Manche décisive dans' : `Manche ${n} dans`), reste, el('p', {}, 'secondes')), K[1].n); $('#scene').append(o); const film = an.map(f => f());
  const maj = () => K.forEach((k, i) => { if (auto || pret[i]) k.e.textContent = auto ? 'Ordinateur' : 'Prêt·e !'; else { const pad = padSource(i), T2 = D.config.touches; k.e.replaceChildren(pad ? touche(MN.boutons(pad).bas, MN.modele(pad).fam) : source[i].startsWith('ordi') ? 'Ordinateur' : touche(T2[source[i]].libelle[1]), ' : je suis prêt·e'); } k.e.classList.toggle('oui', pret[i]); }); maj();
  try { for (let ms = duree * 1000; ms > 0 && !pret.every(Boolean); ms -= 50) { const s = Math.ceil(ms / 1000); if (reste.textContent !== String(s)) { reste.textContent = s; if (s <= 3) joue('tic'); } if (!pause && !auto) [0, 1].forEach(i => { if (pret[i]) return; const a = commande(i, 0).attaque; if (!a) lache[i] = true; else if (lache[i] && ms < duree * 1000 - 600) { pret[i] = true; joue('choix'); maj(); } }); await attend(50); } if (pret.every(Boolean)) await attend(450); } finally { film.forEach(x => x.stop()); o.remove(); }
  son.ambiance('combat');
}

// ---------- tournoi : départ tout seul, et abandons ----------
// Le combat choisi dans l'arbre commence après cinq secondes. Attendre, changer de commandes, Échap ou quitter la page arrête le compte.
// 1v1 : dès que les deux places sont prises, la partie part toute seule au bout de 60 s (« Attendre » suspend)
function auto() { try { if (match || enCombat) return; if (C.j[0] && C.j[1]) { if (arrete && !retenu) compte(); else montreCompte(); } else { retenu = false; if (!arrete) attends(); else montreCompte(); } } catch {} }
function montreCompte() { cpt.replaceChildren(...(arrete ? ['En attente'] : ['Début dans', el('b', { class: 'depart-n' }, String(Math.ceil(rebours / 1000))), 'secondes'])); const vu1 = !!match || (!!C.j[0] && !!C.j[1] && !enCombat); cpt.classList.toggle('cache', !vu1); pose5.classList.toggle('cache', !vu1); pose5.textContent = arrete ? 'Relancer le compte' : 'Attendre'; document.body.classList.toggle('depart-va', !arrete); }
function attends() { if (enCombat) return; arrete = true; clearInterval(minuteur); dit(); montreCompte(); }
function compte() { if (enCombat || (!match && !(C.j[0] && C.j[1]))) return; clearInterval(minuteur); retenu = false; rebours = match ? 5000 : 60000; arrete = false; let vu = 0; const pas = () => { if (arrete || enCombat) return clearInterval(minuteur); if (document.hidden || enVeille() || $('#jeu').classList.contains('cache')) return; const s = Math.ceil(rebours / 1000); if (s !== vu) { vu = s; montreCompte(); if (s <= 10) { dit(String(s)); joue('tic'); } } rebours -= 100; if (rebours <= 0) { clearInterval(minuteur); arrete = true; dit(); combattre(); } }; pas(); minuteur = setInterval(pas, 100); }
addEventListener('keydown', e => { if (e.code === 'Escape' && (match || (C.j[0] && C.j[1])) && !enCombat && !$('#jeu').classList.contains('cache')) arrete ? compte() : attends(); });
// quelqu'un abandonne : un bot de même niveau reprend son personnage, même au milieu d'un combat
const boutonAbandon = (i, t) => { const b = deuxFois(el('button', { type: 'button', class: 'bouton discret ff' }, t), 'Confirmer', () => abandonne(i)); b.addEventListener('click', () => { if (!enCombat && b.isConnected) attends(); }); return b; };
function abandonne(i) {
  const f = remplace(C.j[i].p.id); if (!f) return; source[i] = `ordi-${f}`; ordi[i] = null; cles[i] = null; joue('retrait'); pose = ''; if (!enCombat) { place(i, C.j[i].p); majSources(); return compte(); }
  C.aides[i] = { t: 'Ordinateur' }; if (!hud.classList.contains('cache')) monteHud(points); metPause(false);
}

// ---------- déroulé ----------
// au tournoi : le duel qui suivra celui-ci, s'il est déjà connu
const annonce = bandeau(), suivants = () => { const t = tournoi.lit(); for (const [r, l] of (t?.tours || []).entries()) for (const [i, m] of l.entries()) if (m[0] && m[1] && !m[2] && !(r === match[0] && i === match[1])) return m.slice(0, 2).map(id => ({ ...D.parId[id], bot: estBot(t, id) })); return []; };
async function combattre() {
  if (enCombat || !C.j[0] || !C.j[1]) return; attends(); son.demarre(); enCombat = true; const J = ++jeton, codes = C.j.map(j => j.p.id), r = rivalite(...codes), mir = miroir(...codes), score = [0, 0];
  salut++; C.tais(); document.activeElement?.blur(); document.body.classList.add('combat'); G?.eteint(); $('#res').classList.add('cache'); $('#jeu').classList.remove('cache'); if (C.img) C.img.traces.getContext('2d').clearRect(0, 0, 640, 360); ordi[0] = ordi[1] = null;
  retiensJoues([1, 0].filter(i => humain(i) && C.j[i]).map(i => ({ id: C.j[i].p.id, cle: cles[i] || null }))); C.aides = source.map((s, i) => { if (s.startsWith('ordi')) return { t: 'Ordinateur' }; const pad = s.startsWith('pad') ? padSource(i) : null; if (!pad) return s.startsWith('pad') ? { t: 'Bouton Y', k: 'Y', forme: 'lettre', couleur: '#ffc531' } : { t: `Touche ${T[s].libelle[2]}`, k: T[s].libelle[2], forme: 'touche' }; const k = MN.boutons(pad).haut, fam = MN.modele(pad).fam; return { t: `Bouton ${k}`, k, forme: fam === 'ps' ? 'ps' : 'lettre', couleur: MN.FACES[fam]?.[k] || '#ffffff' }; }); /* l'aide du duel : la touche du coup spécial, à marteler, dessinée comme sur la manette ou le clavier */ C.bonus = r ? Object.fromEntries(codes.map(c => [c, r.bonus[base(c)] || {}])) : {}; C.releve(); codes.forEach((c, i) => { const p = D.parId[c]; const ev = C.ev; C.ev = () => { }; { const n = niveau(etat(c).xp); C.place(i, p, stats(p, n), nSpe(i, n)); } C.ev = ev; });
  if (match) { const [x, y] = suivants(); x && annonce.montre(x, y, ''); }
  try {
    C.nouvelleManche(); son.ambiance('combat'); if (r || mir) await oracle(r || mir); else await defis(); await gorgees(); let dernier;
    while (Math.max(...score) < D.config.manches_gagnantes) {
      C.nouvelleManche(); C.enjeu = score.map(n => n === D.config.manches_gagnantes - 1); son.pluie(0); temps = D.config.duree_manche; monteHud(score); dit(score[0] + score[1] === 2 * D.config.manches_gagnantes - 2 ? 'Manche décisive' : `Manche ${score[0] + score[1] + 1}`); joue('compte'); await attend(650); joue('compte'); await attend(650);
      dit('Combattez !'); joue('combat'); C.mode = 'combat'; const fin = new Promise(f => finManche = f); setTimeout(() => dit(), 700);
      const d = await fin; finManche = null; if (!d || J !== jeton) return; dernier = d; score[d.gagnant.i]++; dit(); while (C.fatal && !C.fatal.fini) await attend(50); if (Math.max(...score) >= D.config.manches_gagnantes) break;
      monteHud(score); dit(`${d.gagnant.p.nom} gagne la manche`); joue('manche'); await attend(1500); dit(); await entracte(score, d.gagnant.i);
    }
    const g = dernier.gagnant.i; let bilans = null, champion = null;
    const t = match && tournoi.lit(), absent = i => !!t && aQuitte(t, codes[i]); if (officielle() && [0, 1].some(humain) && [0, 1].every(i => humain(i) || absent(i))) bilans = finCombat(C.j.map((j, i) => ({ id: j.p.id, absent: absent(i), gagne: i === g, pv: j.pv / j.pvMax, ...j.bilan })), !!r); if (match) champion = resultatMatch(...match, codes[g], officielle() && tournoiCompte(tournoi.lit()));
    if (champion) { enCombat = false; C.mode = 'libre'; enFete = true; bas.clear(); await finale(tournoi.lit(), calme, 'Voir les récompenses').finally(() => enFete = false); } await resultats(g, bilans, champion);
  } catch (e) { if (!(e instanceof Quitte)) throw e; }
}
function prepare() { // retour à l'échauffement
  enCombat = false; pause = false; finManche = null; C.fatal = null; C.mode = 'libre'; C.orageCible = 0; son.pluie(0); if (C.img) C.img.traces.getContext('2d').clearRect(0, 0, 640, 360); C.ent = []; C.ambro = null; C.bonus = {}; C.releve(); dit(); hud.classList.add('cache'); document.body.classList.remove('combat'); $('#res').classList.add('cache'); $('#jeu').classList.remove('cache'); son.ambiance('calme');
  C.j.forEach((j, i) => j && C.place(i, j.p, stats(j.p, niveau(etat(j.p.id).xp)), 1)); majSources(); retenu = false; queueMicrotask(auto);
}
// rien ne défile : si un bilan est très long, son texte rétrécit jusqu'à tenir dans sa place
const ajuste = () => { for (const t of document.querySelectorAll('#res .textes')) for (let k = 1.2; k > .5; k -= .05) { t.style.fontSize = `${k}rem`; if (t.scrollHeight <= t.clientHeight + 1) break; } }; addEventListener('resize', ajuste);
async function resultats(g, bil, champ) { annonce.cache();
  enCombat = false; C.fatal = null; C.mode = 'libre'; son.ambiance(null); document.body.classList.remove('combat'); const liens = await Promise.all(C.j.map((j, i) => bil && cles[i] ? lienGain(j.p.id, cles[i]) : null)); $('#jeu').classList.add('cache'); const R = $('#res'); R.classList.remove('cache'); scrollTo(0, 0);
  const perd = !bil && source[g].startsWith('ordi') && !source[1 - g].startsWith('ordi'), p = C.j[g].p, anims = [];
  const bloc = i => {
    const j = C.j[i], b = bil?.[i], gg = i === g, cv = el('canvas'), fin = champ && gg ? champ : b, s = el('section', { class: 'panneau' }); teinte(s, j.p); anims.push(() => anime(cv, j.p, gg ? 'victoire' : 'etourdi'));
    s.append(el('div', { class: 'haut' }, cv, el('div', {}, el('h2', {}, j.p.nom, sonNom(j.p)), el('p', {}, gg ? 'Victoire' : 'Défaite'), el('p', { class: 'parole' }, `« ${voix(j.p.id, gg ? 1 : 2)} »`), b && b.gain + (champ && gg ? champ.gain : 0) ? el('p', { class: 'gain' }, `+${b.gain + (champ && gg ? champ.gain : 0)} points d'expérience`) : null)));
    if (b) {
      const l = [], a = stats(j.p, b.avant), z = stats(j.p, fin.apres); if (fin.apres > b.avant) l.push(`Niveau ${fin.apres} atteint : ${Object.keys(STATS).filter(k => z[k] > a[k]).map(k => `${STATS[k]} +${z[k] - a[k]}`).join(', ')}`);
      const liste = (un, des, t) => t.length && l.push(`${t.length > 1 ? des : un} : ${t.join(', ')}`); liste('Nouveau mouvement spécial', 'Nouveaux mouvements spéciaux', C.j[i].sp.slice(nbSpeciaux(b.avant), nbSpeciaux(fin.apres)).map(x => x.nom));
      liste(mot('laurier_neuf'), mot('lauriers_neufs'), [...b.neufs, ...(champ && gg ? champ.neufs : [])].map(n => n.nom)); const t = el('div', { class: 'textes' }, l.length ? el('ul', {}, l.map(t => el('li', {}, t))) : ''); if (!b.ok) t.append(el('p', { class: 'erreur' }, 'Ce navigateur bloque la sauvegarde. Scanne le QR code pour ne pas la perdre.'));
      if (liens[i]) t.append(el('p', {}, `${j.p.nom}, ouvre le scanner de ta fiche et vise ce code. Il ne fonctionne que pour toi.`)); s.append(el('div', { class: 'recompense' }, liens[i] ? qr(liens[i], `QR code de ${j.p.nom}`) : '', t));
    } return s;
  };
  soiree?.resultat(g, !!bil); const x = bloc(g), y = bloc(1 - g); y.classList.add('attend');
  const suite = ecran ? [] : match ? [el('a', { class: 'bouton', href: 'tournoi.html?retour=1' }, 'Retour au tournoi')] : [el('button', { class: 'bouton', onclick() { prepare(); combattre(); } }, 'Revanche'), el('button', { class: 'bouton discret', onclick: () => { [0, 1].forEach(k => { if (source[k].startsWith('ordi')) source[k] = k ? 'droite' : 'gauche'; vide(k); }); prepare(); } }, 'Duel suivant')];
  R.classList.toggle('sans-gain', !bil); R.replaceChildren(el('h1', {}, champ ? `${p.nom} remporte le tournoi !` : perd ? `${C.j[1 - g].p.nom} a perdu` : `${p.nom} l'emporte`), el('div', { class: 'deux' }, x, y), bil ? '' : el('p', { class: 'panneau note-entr' }, match && source.some(s => s.startsWith('ordi')) ? 'Un bot se battait : les fiches ne changent pas.' : source.some(s => s.startsWith('ordi')) ? "C'était un entraînement : les fiches ne changent pas." : "Cet ordinateur n'est pas l'arène officielle : les fiches ne changent pas."), el('div', { class: 'rangee' }, suite)); ajuste(); anims.forEach(f => f());
  if (!champ) joue(perd ? 'defaite' : 'victoire'); const d = champ ? 1200 : 2700, j0 = jeton;
  setTimeout(() => { y.classList.remove('attend'); y.classList.add('arrive'); if (j0 === jeton && !perd) joue('defaite'); }, d);
  if (bil?.some(b => b.neufs.length)) setTimeout(() => j0 === jeton && joue('laurier'), d + 2200); if (bil?.some(b => b.apres > b.avant)) setTimeout(() => j0 === jeton && joue('niveau'), d + 3100);
}

// ---------- boucle ----------
let av = performance.now(), reste = 0, tp = 0; const PAS = 1 / 60;
function tour(t) {
  requestAnimationFrame(tour); reste += Math.min(.1, (t - av) / 1000); av = t;
  for (const p of manettes()) { const s = !!p.buttons[9]?.pressed; if (s && !start[p.index] && enCombat) metPause(!pause); start[p.index] = s; if (!enCombat && p.buttons.some(b => b.pressed) && !source.includes(`pad${p.index}`)) { const v = [0, 1].find(k => prefs[k]?.id === p.id && !source[k].startsWith('ordi') && !source[k].startsWith('pad')), i = v ?? source.findIndex(x => !x.startsWith('pad') && !x.startsWith('ordi')); if (i >= 0) { source[i] = `pad${p.index}`; retiens(i, p); majSources(); } } }
  if (pause || $('#jeu').classList.contains('cache')) { reste = 0; return; }
  if (enVeille() || C.mode === 'pause') reste = 0;
  while (reste >= PAS) { reste -= PAS; C.maj(PAS, C.j.map((j, i) => j && !enFete ? commande(i, PAS) : {})); if (C.mode === 'combat' && !C.bande && !C.duel && !(C.ralenti > 0)) { const a = Math.ceil(temps); temps -= PAS; if (!C.orageCible && temps < D.config.arene.orage_sous) { C.orageCible = 1; joue('orage'); son.pluie(1); dit(mot('orage_cri')); setTimeout(() => C.mode === 'combat' && dit(), 1500); } if (temps < 10 && Math.ceil(temps) < a) joue('tic'); if (temps <= 0) C.tempsEcoule(); } }
  C.dessine(g, calme); if (enCombat) majHud(); $('#scene').classList.toggle('en-duel', !!C.duel || !!C.fatal?.grand); $('#scene').classList.toggle('parle', !!C.bulles?.length); // pendant un duel de puissance, rien ne passe devant la consigne
}
// l'écran d'attente ne coupe ni un combat ni le grand final, et laisse le temps de scanner les QR codes
if (!ecran) surveille({ occupe: () => enCombat || enFete, delai: () => $('#res').classList.contains('cache') ? D.config.attente_apres : D.config.attente_apres * 2 });
ciel(); majSources(); son.ambiance('calme');
if (match) { document.body.classList.add('tournoi-match'); const t = tournoi.lit(), m = t?.tours[match[0]]?.[match[1]]; if (!m?.[0] || !m[1]) location.replace('tournoi.html'); else { [0, 1].forEach(i => { if (t.bots?.[m[i]]) source[i] = `ordi-${t.bots[m[i]]}`; else if (t.bots?.[m[1 - i]]) source[i] = 'gauche'; }); majSources(); [0, 1].forEach(i => { place(i, D.parId[m[i]]); cles[i] = !t.bots?.[m[i]] && t.cles[m[i]] || null; }); majSources(); compte(); } }
requestAnimationFrame(tour);
if (ecran) soiree = (await import('../site/ecran.js?v=594')).ouvre({ C, source, cles, ordi, place, vide, combattre, prepare, metPause, commande, T, majSources, enPause: () => pause, enCombat: () => enCombat, touche(code, b) { if (code === 'Escape') { if (b && enCombat) metPause(!pause); } else if (b) bas.add(code); else bas.delete(code); }, relache: () => document.hasFocus() || bas.clear() });
if (ecran) { let t; const montre = () => { document.body.classList.add('souris'); clearTimeout(t); t = setTimeout(() => document.body.classList.remove('souris'), 3000); }; for (const x of ['pointermove', 'pointerdown']) addEventListener(x, montre); } // la barre du haut ne se montre qu'avec la souris
window.arena = { C, source, combattre, commande, lu: G?.vu }; // pratique pour régler le jeu depuis la console
