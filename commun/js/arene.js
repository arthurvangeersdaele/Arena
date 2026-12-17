// Page arène : saisie des codes, claviers et manettes, déroulé du combat, résultats.
import { init, D, $, el, entete, champCode, etat, niveau, stats, STATS, rivalite, finCombat, resultatMatch, tournoi, qr, lienGain, teinte, telephone } from './commun.js';
import { ciel } from './ciel.js';
import { Combat, Ordi, regleDecor } from './moteur.js';
import { anime } from './sprites.js';
import * as son from './son.js';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); }
regleDecor(await import(new URL('decor.js', location.href)));
const Q = new URLSearchParams(location.search), match = /^\d-\d$/.test(Q.get('tournoi') || '') ? Q.get('tournoi').split('-').map(Number) : null;
await entete(match ? 'tournoi' : 'arene');
const T = D.config.touches, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, g = $('#c').getContext('2d'), joue = son.joue;
if (match && tournoi.lit()?.tours[match[0]]?.[match[1]]?.[2]) location.replace('tournoi.html');
const source = ['gauche', 'droite'], ordi = [null, null]; let finManche = null, pause = false, enCombat = false, temps = 0; const cles = [null, null];

const C = new Combat(D.config, (t, d) => {
  if (t === 'combo') { majCombo(d); return; }
  if (t === 'touche') joue(C.gel > .1 ? 'lourd' : 'touche', d.p.apparence.silhouette !== 'f'); else if (t === 'attaque') joue('attaque', d.p.apparence.arme);
  else if (t === 'invoque' || t === 'entree') { if (t === 'invoque' && C.bande) joue('bandeau'); joue('perso', d.p.son); } else if (t === 'finManche') { joue('ko'); finManche?.(d); }
  else if (['pare', 'esquive', 'faveur', 'menace', 'foudre', 'fissure', 'colonne', 'ambroisie', 'boit'].includes(t)) joue(t);
}); C.prepare();

// ---------- commandes ----------
const bas = new Set(), saisie = () => /^(INPUT|SELECT)$/.test(document.activeElement?.tagName);
const utiles = new Set(Object.values(T).flatMap(t => Object.values(t).flat()));
addEventListener('keydown', e => { if (saisie() || e.ctrlKey || e.metaKey) return; if (e.code === 'Escape' && enCombat) { metPause(!pause); return; } if (utiles.has(e.code)) { e.preventDefault(); bas.add(e.code); } });
addEventListener('keyup', e => bas.delete(e.code)); addEventListener('blur', () => { bas.clear(); if (enCombat) metPause(true); });
const manettes = () => [...(navigator.getGamepads?.() || [])].filter(Boolean), start = {};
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
const monstreLibre = i => D.monstres.find(m => m.id === 'minotaure' && m.id !== C.j[1 - i]?.p.id) || D.monstres.find(m => m.id !== C.j[1 - i]?.p.id);
const camp = [0, 1].map(i => {
  const inp = el('input', { class: 'code', maxlength: 6, spellcheck: 'false', placeholder: '••••••', 'aria-label': `Code du joueur ${i + 1}`, autocomplete: 'off' }), err = el('p', { class: 'erreur', role: 'alert' }), h = el('h2', { class: i ? 'b' : 'a' }, `Joueur ${i + 1}`), sel = el('select', { 'aria-label': `Commandes du joueur ${i + 1}` }), aide = el('p', { class: 'note' });
  const adv = el('select', { class: 'adversaire', 'aria-label': `Adversaire du joueur ${2 - i}` }, [['Monstres', D.monstres], ['Dieux et demi-dieux', D.personnages]].map(([t, l]) => { const g = el('optgroup', { label: t }); g.append(...l.map(p => el('option', { value: p.id }, p.nom))); return g; }));
  adv.onchange = () => { adv.blur(); if (adv.value === C.j[1 - i]?.p.id) { adv.value = C.j[i]?.p.id; err.textContent = "Ce personnage est déjà dans l'arène."; return; } place(i, D.parId[adv.value]); };
  champCode(inp, r => entre(i, r)); sel.onchange = () => { if (source[1 - i] === sel.value && !sel.value.startsWith('ordi')) { source[1 - i] = source[i]; } source[i] = sel.value; ordi[i] = null; sel.blur(); majSources(); if (source[i].startsWith('ordi')) { if (!C.j[i] || cles[i]) place(i, monstreLibre(i)); majSources(); } else if (C.j[i] && !cles[i]) vide(i); };
  return { inp, err, h, sel, aide, adv, n: el('div', { class: `camp camp${i + 1}` }, h, el('div', { class: 'choix-perso' }, inp, adv), err, sel, aide) };
});
const go = el('button', { class: 'bouton', type: 'button', disabled: '', onclick: () => combattre() }, 'Combattre'), info = el('p', { class: 'note' });
$('#camps').append(camp[0].n, el('div', { class: 'centre' }, el('span', { class: 'vs', 'aria-hidden': 'true' }, 'VS'), go, info), camp[1].n);
function majSources() {
  const o = [['gauche', 'Clavier, touches de gauche'], ['droite', 'Clavier, touches de droite'], ...manettes().map(p => [`pad${p.index}`, `Manette ${p.index + 1}`]), ['ordi-mortel', 'Ordinateur, facile'], ['ordi-heros', 'Ordinateur, moyen'], ['ordi-dieu', 'Ordinateur, difficile']];
  camp.forEach((c, i) => {
    if (!o.some(x => x[0] === source[i])) source[i] = i ? 'droite' : 'gauche';
    const o2 = source[i].startsWith('ordi'); c.n.classList.toggle('machine', o2); c.sel.replaceChildren(...(match ? o.filter(x => !x[0].startsWith('ordi')) : o).map(([v, t]) => el('option', { value: v }, t))); c.sel.value = source[i]; const t = T[source[i]]?.libelle;
    c.aide.textContent = t ? `Bouger : ${t[0]}. Attaque : ${t[1]}. Spécial : ${t[2]}. Esquive : ${t[3]}.` : source[i].startsWith('pad') ? 'Attaque : A. Spécial : Y. Esquive : B. Pause : Start.' : `${C.j[i]?.p.titre || 'Choisis un adversaire'}. L'entraînement ne change pas les fiches.`; c.inp.disabled = !!match; if (o2 && C.j[i]) c.adv.value = C.j[i].p.id;
  }); etatCentre();
}
function etatCentre() {
  go.disabled = !(C.j[0] && C.j[1]); const r = C.j[0] && C.j[1] && rivalite(C.j[0].p.id, C.j[1].p.id);
  info.textContent = go.disabled ? 'Dès que ton code est entré, tu peux bouger et essayer tes coups.' : r ? `Duel mythologique : ${r.annonce.toLowerCase()}.` : match ? 'Combat de tournoi.' : 'Les deux combattants sont prêts.';
}
function vide(i) { C.retire(i); cles[i] = null; camp[i].inp.value = ''; camp[i].inp.placeholder = '••••••'; camp[i].h.textContent = `Joueur ${i + 1}`; etatCentre(); }
function entre(i, r) { // r vient du code saisi : le personnage et sa clé
  const c = camp[i]; c.err.textContent = !r ? 'Aucun personnage ne répond à ce code.' : C.j[1 - i]?.p.id === r.p.id ? `${r.p.nom} est déjà dans l'arène.` : ''; if (c.err.textContent) { c.inp.select(); return; }
  cles[i] = r.cle; c.inp.value = ''; c.inp.placeholder = r.p.nom; c.inp.blur(); place(i, r.p); if (i === 0 && !C.j[1] && !source[1].startsWith('ordi')) camp[1].inp.focus();
}
function place(i, p) {
  if (source[i].startsWith('ordi')) cles[i] = null; camp[i].err.textContent = ''; const n = niveau(etat(p.id).xp); C.place(i, p, stats(p, n)); camp[i].h.textContent = p.type === 'monstre' ? p.nom : `${p.nom}, niveau ${n}`; if (source[i].startsWith('ordi')) { camp[i].adv.value = p.id; camp[i].aide.textContent = `${p.titre}. L'entraînement ne change pas les fiches.`; } etatCentre();
}
addEventListener('gamepadconnected', majSources); addEventListener('gamepaddisconnected', e => { if (enCombat && source.includes(`pad${e.gamepad.index}`)) metPause(true); else majSources(); });

// ---------- affichage du combat ----------
const hud = $('#hud'), ann = $('#ann'); let B = [], horloge;
function monteHud(score) {
  B = []; horloge = el('time', {}); const cote = i => { const j = C.j[i], v = el('i'), v2 = el('i'), f = el('i'), b = el('div', { class: 'barre' }, v, v2), cb = el('p', { class: 'combo' }), bf = el('div', { class: 'barre fav' }, f); B[i] = { v, v2, f, b, bf, cb }; return el('div', { class: 'cote' }, el('div', { class: 'ligne' }, el('span', {}, j.p.nom), el('span', { 'aria-label': `${score[i]} manche(s) gagnée(s)` }, '★'.repeat(score[i]) + '☆'.repeat(D.config.manches_gagnantes - score[i]))), b, bf, cb); };
  hud.replaceChildren(cote(0), horloge, cote(1)); hud.classList.remove('cache');
}
function majCombo(j) { const c = B[j.i]?.cb; if (!c || !enCombat) return; if (j.combo > 1) { c.textContent = `${j.combo} coups !`; c.classList.remove('bat'); void c.offsetWidth; c.classList.add('bat', 'vu'); joue('combo', j.combo); } else c.classList.remove('vu'); }
function majHud() { C.j.forEach((j, i) => { if (!j || !B[i]) return; const r = Math.max(0, j.pv / j.pvMax), b = B[i]; b.v.style.transform = b.v2.style.transform = `scaleX(${r})`; b.b.classList.toggle('bas', r < .3); b.f.style.transform = `scaleX(${j.faveur / 100})`; b.bf.classList.toggle('plein', j.faveur >= 100); }); if (horloge) horloge.textContent = Math.ceil(Math.max(0, temps)); }
let jeton = 0; class Quitte extends Error { }
const attend = async ms => { const j = jeton; let r = ms; while (r > 0) { await new Promise(f => setTimeout(f, Math.min(50, r))); if (j !== jeton) throw new Quitte(); if (!pause) r -= 50; } };
const dit = t => ann.replaceChildren(...(t ? [el('div', { class: 'gros' }, t)] : []));
let boiteP = null;
function metPause(v) {
  if (v === pause) return; pause = v; boiteP?.remove(); boiteP = null; son.ambiance(v ? 'calme' : 'combat');
  if (v) { const r = el('button', { class: 'bouton', onclick: () => metPause(false) }, 'Reprendre'); boiteP = el('div', { class: 'boite' }, el('h2', {}, 'Pause'), r, el('button', { class: 'bouton discret', onclick() { metPause(false); jeton++; finManche?.(null); prepare(); } }, 'Abandonner le combat')); $('#scene').append(boiteP); r.focus(); }
}
async function oracle(r) {
  const [a, b] = r.entre.map(c => D.parId[c]), cs = [el('canvas'), el('canvas')], an = cs.map((c, i) => anime(c, C.j[i].p)); let passe;
  const o = el('div', { class: 'oracle' }, cs[0], el('div', {}, el('h2', {}, r.annonce), el('p', {}, el('b', {}, a.nom), `« ${r.repliques[a.id]} »`), el('p', {}, el('b', {}, b.nom), `« ${r.repliques[b.id]} »`), el('p', {}, r.effet)), cs[1]);
  $('#scene').append(o); joue('mystique'); const fini = new Promise(f => passe = f); o.onclick = passe; const k = e => ['Enter', 'Space'].includes(e.code) && passe(); addEventListener('keydown', k);
  try { const t1 = setTimeout(() => joue('perso', a.son), 1000), t2 = setTimeout(() => joue('perso', b.son), 2700); await Promise.race([attend(7200), fini]); clearTimeout(t1); clearTimeout(t2); } finally { removeEventListener('keydown', k); an.forEach(x => x.stop()); o.remove(); }
}

// ---------- déroulé ----------
async function combattre() {
  if (enCombat || !C.j[0] || !C.j[1]) return; son.demarre(); enCombat = true; const J = ++jeton, codes = C.j.map(j => j.p.id), r = rivalite(...codes), score = [0, 0], sansOrdi = !source.some(s => s.startsWith('ordi'));
  document.activeElement?.blur(); document.body.classList.add('combat'); $('#res').classList.add('cache'); $('#jeu').classList.remove('cache'); if (C.img) C.img.traces.getContext('2d').clearRect(0, 0, 640, 360); ordi[0] = ordi[1] = null;
  C.bonus = r ? r.bonus : {}; C.releve(); codes.forEach((c, i) => { const p = D.parId[c]; const ev = C.ev; C.ev = () => { }; C.place(i, p, stats(p, niveau(etat(c).xp))); C.ev = ev; });
  try {
    C.nouvelleManche(); son.ambiance('combat'); if (r) await oracle(r); let dernier;
    while (Math.max(...score) < D.config.manches_gagnantes) {
      C.nouvelleManche(); son.pluie(0); temps = D.config.duree_manche; monteHud(score); dit(score[0] + score[1] === 2 * D.config.manches_gagnantes - 2 ? 'Manche décisive' : `Manche ${score[0] + score[1] + 1}`); joue('compte'); await attend(650); joue('compte'); await attend(650);
      dit('Combattez !'); joue('combat'); C.mode = 'combat'; const fin = new Promise(f => finManche = f); setTimeout(() => dit(), 700);
      const d = await fin; finManche = null; if (!d || J !== jeton) return; dernier = d; score[d.gagnant.i]++; await attend(500); monteHud(score); dit(`${d.gagnant.p.nom} gagne la manche`); joue('manche'); await attend(1900); dit();
    }
    const g = dernier.gagnant.i; let bilans = null, champion = null;
    if (sansOrdi) { bilans = finCombat(C.j.map((j, i) => ({ id: j.p.id, gagne: i === g, pv: j.pv / j.pvMax, ...j.bilan })), !!r); if (match) champion = resultatMatch(...match, codes[g]); }
    await attend(300); await resultats(g, bilans, champion);
  } catch (e) { if (!(e instanceof Quitte)) throw e; }
}
function prepare() { // retour à l'échauffement
  enCombat = false; pause = false; finManche = null; C.mode = 'libre'; C.orageCible = 0; son.pluie(0); if (C.img) C.img.traces.getContext('2d').clearRect(0, 0, 640, 360); C.ent = []; C.ambro = null; C.bonus = {}; C.releve(); dit(); hud.classList.add('cache'); document.body.classList.remove('combat'); $('#res').classList.add('cache'); $('#jeu').classList.remove('cache'); son.ambiance('calme');
  C.j.forEach((j, i) => j && C.place(i, j.p, stats(j.p, niveau(etat(j.p.id).xp)))); majSources();
}
async function resultats(g, bil, champ) {
  enCombat = false; C.mode = 'libre'; son.ambiance(null); document.body.classList.remove('combat'); const liens = await Promise.all(C.j.map((j, i) => bil && cles[i] ? lienGain(j.p.id, cles[i]) : null)); $('#jeu').classList.add('cache'); const R = $('#res'); R.classList.remove('cache'); scrollTo(0, 0);
  const perd = !bil && source[g].startsWith('ordi') && !source[1 - g].startsWith('ordi'), p = C.j[g].p, anims = [];
  const bloc = i => {
    const j = C.j[i], b = bil?.[i], gg = i === g, cv = el('canvas'), fin = champ && gg ? champ : b, s = el('section', { class: 'panneau' }); teinte(s, j.p); anims.push(() => anime(cv, j.p, gg ? 'victoire' : 'etourdi'));
    s.append(el('div', { class: 'haut' }, cv, el('div', {}, el('h2', {}, j.p.nom), el('p', {}, gg ? 'Victoire' : 'Défaite'), b ? el('p', { class: 'gain' }, `+${b.gain + (champ && gg ? champ.gain : 0)} points d'expérience`) : null)));
    if (b) {
      const l = [], a = stats(j.p, b.avant), z = stats(j.p, fin.apres); if (fin.apres > b.avant) l.push(`Niveau ${fin.apres} atteint : ${Object.keys(STATS).filter(k => z[k] > a[k]).map(k => `${STATS[k]} +${z[k] - a[k]}`).join(', ')}`);
      for (const n of [...b.neufs, ...(champ && gg ? champ.neufs : [])]) l.push(`Nouveau laurier : ${n.nom}`); if (l.length) s.append(el('ul', {}, l.map(t => el('li', {}, t)))); if (!b.ok) s.append(el('p', { class: 'erreur' }, 'Ce navigateur bloque la sauvegarde. Scanne le QR code pour ne pas la perdre.'));
      if (liens[i]) s.append(el('div', { class: 'recompense' }, qr(liens[i], `QR code de ${j.p.nom}`), el('p', {}, `${j.p.nom}, scanne ce code avec ton téléphone pour mettre ta fiche à jour. Il ne fonctionne que pour toi.`)));
    } return s;
  };
  const x = bloc(g), y = bloc(1 - g); y.classList.add('attend');
  const suite = match ? [el('a', { class: 'bouton', href: 'tournoi.html?retour=1' }, 'Retour au tournoi')] : [el('button', { class: 'bouton', onclick() { prepare(); combattre(); } }, 'Revanche'), el('button', { class: 'bouton discret', onclick: () => { [0, 1].forEach(k => { if (source[k].startsWith('ordi')) source[k] = k ? 'droite' : 'gauche'; vide(k); }); prepare(); camp[0].inp.focus(); } }, 'Nouveau duel')];
  R.replaceChildren(el('h1', {}, champ ? `${p.nom} est champion !` : perd ? `${C.j[1 - g].p.nom} est vaincu` : `${p.nom} l'emporte`), el('div', { class: 'deux' }, x, y), bil ? '' : el('p', { class: 'panneau' }, "C'était un entraînement : les fiches ne changent pas."), el('div', { class: 'rangee' }, suite)); anims.forEach(f => f());
  joue(champ ? 'champion' : perd ? 'defaite' : 'victoire'); const d = champ ? 4300 : 2700, j0 = jeton;
  setTimeout(() => { y.classList.remove('attend'); y.classList.add('arrive'); if (j0 === jeton && !perd) joue('defaite'); }, d);
  if (bil?.some(b => b.neufs.length)) setTimeout(() => j0 === jeton && joue('laurier'), d + 2200); if (bil?.some(b => b.apres > b.avant)) setTimeout(() => j0 === jeton && joue('niveau'), d + 3100);
}

// ---------- boucle ----------
let av = performance.now(), reste = 0, tp = 0; const PAS = 1 / 60;
function tour(t) {
  requestAnimationFrame(tour); reste += Math.min(.1, (t - av) / 1000); av = t;
  for (const p of manettes()) { const s = !!p.buttons[9]?.pressed; if (s && !start[p.index] && enCombat) metPause(!pause); start[p.index] = s; if (!enCombat && p.buttons.some(b => b.pressed) && !source.includes(`pad${p.index}`)) { const i = source.findIndex(x => !x.startsWith('pad') && !x.startsWith('ordi')); if (i >= 0) { source[i] = `pad${p.index}`; majSources(); } } }
  if (pause || $('#jeu').classList.contains('cache')) { reste = 0; return; }
  while (reste >= PAS) { reste -= PAS; C.maj(PAS, C.j.map((j, i) => j ? commande(i, PAS) : {})); if (C.mode === 'combat' && !C.bande && !(C.ralenti > 0)) { const a = Math.ceil(temps); temps -= PAS; if (!C.orageCible && temps < D.config.arene.orage_sous) { C.orageCible = 1; joue('orage'); son.pluie(1); dit("L'orage de Zeus !"); setTimeout(() => C.mode === 'combat' && dit(), 1500); } if (temps < 10 && Math.ceil(temps) < a) joue('tic'); if (temps <= 0) C.tempsEcoule(); } }
  C.dessine(g, calme); if (enCombat) majHud();
}
ciel(); majSources(); son.ambiance('calme');
if (match) { const t = tournoi.lit(), m = t?.tours[match[0]]?.[match[1]]; if (!m?.[0] || !m[1]) location.replace('tournoi.html'); else [0, 1].forEach(i => { cles[i] = t.cles[m[i]]; place(i, D.parId[m[i]]); }); }
if (!match) camp[0].inp.focus(); requestAnimationFrame(tour);
window.arena = { C, source, combattre }; // pratique pour régler le jeu depuis la console
