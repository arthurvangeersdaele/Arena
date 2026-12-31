// Se présenter aux portes : la fenêtre du deuxième écran. On montre son QR code, la fiche se met à jour, et on entre dans la file si on le souhaite.
// Rien ici ne demande le clavier : deux personnes s'en servent peut-être pour se battre.
import { mot, init, D, $, el, entete, etat, niveau, telephone, prenom, tournoi, deuxEcrans, surEcrans } from '../site/commun.js?v=590';
import { U } from '../combat/univers.js?v=590';
import { parure } from '../combat/parure.js?v=590';
import { dessineFamilier } from '../combat/familiers.js?v=590';
import { boucle } from '../combat/boucle.js?v=590';
import { FACADE } from '../site/facade.js?v=590';
import { ciel } from '../site/ciel.js?v=590';
import { minois, planche } from '../combat/sprites.js?v=590';
import { reserve } from '../site/officielle.js?v=590';
import { canal } from '../site/portes.js?v=590';
import { guichet } from '../site/identite.js?v=590';
import { icone } from '../site/icones.js?v=590';
import { seuil } from '../site/seuil.js?v=590';
import { installe, demande, verrouille } from '../site/verrou.js?v=590';
import { prepare, centrale } from '../site/sceau.js?v=590';
import { reponsesEnBarres, survol } from '../site/reponses.js?v=590';
import * as son from '../combat/son.js?v=590';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await reserve(); ciel(); document.body.classList.add('portes'); document.body.dataset.fenetre = 'portes';
const CLE = `${D.config.jeu.id}.file`, R = { victoires_max: 3, duree_combat: 240, appel: 90, scan: 40, ...D.config.soiree }, ch = canal(), dis = (t, x = {}) => ch.postMessage({ de: 'portes', t, ...x });
const VIDE = { file: [], courant: [], auto: true, reste: false, tours: [], serie: null, debut: 0 };
let S = lit(), E = { etape: null }, T = { vu: 0 }, vu = 0, page = 0, prets = new Set(), envoi = 0, fini = false, mode = new URLSearchParams(location.search).get('mode') === 'tournoi' ? 'tournoi' : '1v1', avis = '', motFin = 0;
function lit() { try { return { ...VIDE, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { return { ...VIDE }; } }
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { } dis('file', { ids: S.file.map(x => x.id) }); dessine(); };
addEventListener('storage', e => { if (e.key === CLE) S = lit(); dessine(); });
const relie = () => Date.now() - vu < 3500, P = x => D.parId[x.id ?? x], note = t => { avis = t; motFin = Date.now() + 9000; }, regleMode = m => { if (m !== mode) { mode = m; ferme(); } };
const tete = minois;

// ---------- la file ----------
let videArme = 0; // vider la file : un premier clic arme le bouton rouge, un second dans les 3 secondes vide la file
const moyenne = () => { const l = S.tours.slice(-8); return (l.reduce((a, b) => a + b, 0) + (R.duree_combat + R.appel / 3 + R.scan) * 2) / (l.length + 2); };
// secondes avant d'être appelé, pour la place i (0 = premier). Un tour compte tout : l'appel, le combat et le temps des QR codes. Quand celleux qui gagnent restent, une seule place se libère par tour.
const attente = i => { const la = S.courant.length, reste = !la ? 0 : E.etape === 'resultat' ? Math.max(5, E.reste || 0) : Math.max(20, moyenne() - (Date.now() - S.debut) / 1000), tours = !S.reste ? i >> 1 : la ? i : Math.max(0, i - 1); return reste + tours * moyenne(); };
const enMots = s => s < 45 ? "c'est bientôt à toi" : `environ ${Math.max(1, Math.round(s / 60))} min`;
const place = i => i === 0 ? '1re place' : `${i + 1}e place`;
const devant = i => i ? `${i} personne${i > 1 ? 's' : ''} devant toi, ${enMots(attente(i))}` : `personne devant toi, ${enMots(attente(0))}`;
const retire = i => { S.file.splice(i, 1); garde(); }, monte = i => { if (i) { [S.file[i - 1], S.file[i]] = [S.file[i], S.file[i - 1]]; garde(); } };
function duel(a, b) { if (!relie() || E.etape !== 'libre') return; envoi = Date.now(); dis('duel', { a, b }); }
function avance(force) { if ((S.auto || force || verrouille()) && S.file.length > 1 && relie() && E.etape === 'libre' && Date.now() - envoi > 1500) duel(S.file[0], S.file[1]); }
const monstre = () => { const m = D.monstres[Math.random() * D.monstres.length | 0]; duel(S.file[0], { id: m.id, ordi: true }); };
ch.onmessage = ({ data: m }) => {
  if (m.de === 'tournoi') { T = { ...m, vu: Date.now() }; regleMode('tournoi'); dessine(); return; }
  if (m.de !== 'ecran') return; regleMode('1v1'); const neuf = !relie(); vu = Date.now(); if (neuf && m.t !== 'parti') dis('file', { ids: S.file.map(x => x.id) });
  if (m.t === 'parti') { vu = 0; dessine(); return; }
  if (m.etape) { const av = E.etape; E = m; if (m.etape === 'appel' && m.ids.some(i => !S.courant.some(x => x.id === i))) { prets.clear(); S.courant = m.ids.map(i => S.file.find(x => x.id === i) || { id: i, ordi: P(i).type === 'monstre' }); S.file = S.file.filter(x => !m.ids.includes(x.id)); S.debut = Date.now(); garde(); } else if (m.etape === 'libre' && S.courant.length && m.t !== 'vie') { if (fini) S.tours = [...S.tours, Math.min(900, (Date.now() - S.debut) / 1000)].slice(-12); S.courant = []; garde(); } if (m.etape === 'libre') fini = false; }
  if (m.t === 'pret') prets.add(m.id);
  if (m.t === 'absent') { const c = S.courant, la = c.filter(x => !m.ids.includes(x.id) && !x.ordi), non = c.filter(x => m.ids.includes(x.id)).map(x => ({ ...x, abs: (x.abs || 0) + 1 })); S.courant = []; S.file.unshift(...la); for (const x of non) if (x.abs < 2) S.file.splice(Math.min(S.file.length, la.length + 2), 0, x); note(non.map(x => `${P(x).nom} ${x.abs < 2 ? 'ne répond pas et passe un tour' : 'sort de la file'}`).join('. ') + '.'); garde(); }
  if (m.t === 'annule') { const l = S.courant.filter(x => !x.ordi); S.courant = []; if (verrouille()) S.file.push(...l); else { S.file.unshift(...l); S.auto = false; } garde(); }
  if (m.t === 'fini') { fini = true; const g = S.courant.find(x => x.id === m.gagnant); S.serie = g && S.serie?.id === g.id ? { id: g.id, n: S.serie.n + 1 } : g ? { id: g.id, n: 1 } : null; if (S.reste && g && !g.ordi && S.serie.n < R.victoires_max && S.file.length) S.file.unshift({ ...g, abs: 0 }); garde(); }
  dessine(); if (E.etape === 'libre') setTimeout(avance, 1200);
};
// les claviers des joueurs marchent aussi quand c'est cette fenêtre qui est active
const utiles = new Set(Object.values(D.config.touches).flatMap(t => Object.values(t).flat())); utiles.add('Escape');
for (const [t, b] of [['keydown', true], ['keyup', false]]) addEventListener(t, e => { if (document.querySelector('.vr-boite,.vr-voile') || b && (e.ctrlKey || e.metaKey) || !utiles.has(e.code)) return; e.preventDefault(); if (!e.repeat) dis('touche', { code: e.code, bas: b }); }); addEventListener('blur', () => dis('relache')); addEventListener('focus', () => dis('clavier'));

// ---------- quelqu'un se présente ----------
// V : la personne devant les portes. « propose » attend sa décision, « fait » et « info » se referment seuls.
let V = null; const TIENT = 2600;
const prochain = id => { const t = tournoi.lit(); if (!t) return null; for (const ms of t.tours) for (const m of ms) if (!m[2] && m.slice(0, 2).includes(id)) return { adv: m.slice(0, 2).find(x => x && x !== id) }; return t.cles[id] ? {} : null; };
function accueille(r) {
  montreSondage(false);
  const p = r.p, i = S.file.findIndex(x => x.id === p.id); V = { p, cle: r.cle, neuf: r.neuf, maj: r.maj || r.change, faux: r.faux, etat: 'info', fin: Date.now() + 8000, jauge: 0 };
  if (mode === 'tournoi') {
    const ins = Date.now() - T.vu < 4000 && T.etape === 'inscription', m = prochain(p.id);
    if (ins && T.ids.includes(p.id)) V.texte = 'Ta place au tournoi est réservée.'; else if (ins && T.ids.length < T.taille) { V.etat = 'propose'; V.question = 'Garde ton QR code devant la caméra pour entrer dans le tournoi'; V.bouton = 'Entrer dans le tournoi'; V.detail = `${T.taille - T.ids.length} place${T.taille - T.ids.length > 1 ? 's' : ''} libre${T.taille - T.ids.length > 1 ? 's' : ''}.`; }
    else V.texte = m ? m.adv ? `Ton prochain combat : contre ${P(m.adv).nom}.` : m.adv === undefined && Object.keys(m).length === 0 ? 'Ton tournoi est terminé.' : 'Ton prochain combat attend son adversaire.' : 'Le tournoi est complet. Reviens pour les combats libres !';
  } else if (S.courant.some(x => x.id === p.id)) V.texte = "C'est à toi : rejoins l'arène !";
  else if (i >= 0) { V.texte = `Tu es déjà dans la file : ${place(i)}, ${enMots(attente(i))}.`; V.sortie = true; }
  else { V.etat = 'propose'; V.question = 'Garde ton QR code devant la caméra pour entrer dans la file'; V.bouton = 'Entrer dans la file'; V.detail = `${devant(S.file.length)[0].toUpperCase()}${devant(S.file.length).slice(1)}.`; }
  if (V.etat === 'propose') V.fin = Date.now() + 14000; son.joue('perso', p.son); porte.ouvre(p); dessine();
}
function entre() {
  if (V?.etat !== 'propose') return; const { p, cle } = V; V.etat = 'fait'; V.fin = Date.now() + 7000; V.jauge = 1;
  if (mode === 'tournoi') { dis('inscrit', { id: p.id, cle }); V.texte = 'Ta place au tournoi est réservée. Bonne chance !'; }
  else { S.file.push({ id: p.id, cle, abs: 0 }); const n = S.file.length - 1, adv = n % 2 ? P(S.file[n - 1]) : null; V.texte = `${place(n)} dans la file, ${enMots(attente(n))}.${adv ? ` Contre ${adv.nom} !` : ''}`; garde(); }
  son.joue('laurier'); porte.joue('victoire'); dessine(); setTimeout(() => avance(), 2500);
}
function ferme() { if (!V) return; V = null; porte.ferme(); dessine(); }
const G = guichet({
  lu(r) { if (r.erreur) { if (V?.etat === 'propose') return; V = { erreur: r.erreur, fin: Date.now() + 5000 }; porte.ferme(); son.joue('tic'); dessine(); return; } if (V?.p?.id === r.p.id && V.etat === 'propose') return entre(); if (V?.p?.id === r.p.id && !r.neuf.length && !r.maj && !r.change) { V.fin = Date.now() + 6000; return; } accueille(r); },
  tient(ms, r) { if (!V?.p || V.p.id !== r.p.id) return; V.fin = Math.max(V.fin, Date.now() + 4000); if (V.etat === 'propose') { V.jauge = Math.max(0, Math.min(1, (ms - 500) / TIENT)); jauge(); if (V.jauge >= 1) entre(); } },
  parti() { if (V?.etat === 'propose') { V.jauge = 0; jauge(); } }
});
setInterval(() => { if (V && Date.now() > V.fin) ferme(); }, 250);
const jauge = () => { const i = $('.po-jauge i'); if (i) i.style.width = `${(V?.jauge || 0) * 100}%`; };

// ---------- les portes du temple ----------
const porte = (() => {
  const F = U.facade || FACADE, { L, TOIT, H, X0, X1, Y0, Y1 } = F, c = el('canvas', { width: L, height: H, class: 'po-dessin', 'aria-hidden': 'true' }), g = c.getContext('2d'), fond = el('canvas', { width: L, height: H }), calme = matchMedia('(prefers-reduced-motion: reduce)').matches; let o = 0, vise = 0, p = null, anim = 'repos', t0 = 0, av = 0;
  const r = (q, x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); };
  F.devant(fond.getContext('2d')); const battant = el('canvas', { width: 84, height: 152 }); F.battant(battant.getContext('2d'));
  function dessin(t) {
    if (t - av < (o !== vise || p ? 30 : 400)) return; const dt = Math.min(.1, (t - av) / 1000); av = t; o = calme ? vise : o < vise ? Math.min(vise, o + dt * 1.5) : Math.max(vise, o - dt * 1.8); if (!o && !vise) p = null;
    const u = o * o * (3 - 2 * o); g.clearRect(0, 0, L, H); g.save(); g.translate(0, TOIT); g.beginPath(); g.rect(X0, Y0, X1 - X0, Y1 - Y0); g.clip();
    const B = ['#3a1d10', '#8a4a16', '#d98e1f', '#ffc15a', '#ffe9a8']; B.forEach((k, i) => r(g, X0 + i * 9, Y0 + i * 13, X1 - X0 - i * 18, Y1 - Y0, k));
    if (p) { const Q = planche(p), a = Q[anim], n = calme ? 0 : Math.max(0, Math.floor((t - t0) / 1000 * a.fps)); if (anim !== 'repos' && n > a.images.length * 2) anim = 'repos'; const m = a.images[n % a.images.length], z = 1.7 / Math.max(1, (p.apparence.echelle || 1)); r(g, 144 - 34, 180, 68, 5, 'rgba(60,24,8,.4)'); g.imageSmoothingEnabled = false; const T = t / 1000, H = 60 * Q.k; if (p.effet) parure(g, p.effet, 144, 183, T, { H, z, couche: 0 }); g.drawImage(m, Math.round(144 - Q.ox * z), Math.round(183 - Q.oy * z), m.width * z, m.height * z); if (p.effet) parure(g, p.effet, 144, 183, T, { H, z, couche: 1 }); if (p.familier) dessineFamilier(g, p.familier, 'debout', T, 100, 187, 1, z); }
    const d = Math.round(u * 74); g.drawImage(battant, X0 - d, Y0); g.save(); g.translate(X1 + d, Y0); g.scale(-1, 1); g.drawImage(battant, 0, 0); g.restore(); g.restore(); g.drawImage(fond, 0, 0);
  } boucle(dessin);
  return { c, ouvre(q) { p = q; anim = 'special'; t0 = performance.now(); if (!vise) son.joue('colonne'); vise = 1; }, ferme() { vise = 0; }, joue(n) { anim = n; t0 = performance.now(); } };
})();

// ---------- affichage ----------
const bt = (t, f, d) => el('button', { type: 'button', class: 'bouton' + (d & 1 ? ' discret' : '') + (d & 2 ? ' orga' : ''), onclick(e) { e.currentTarget.blur(); f(); } }, t);
const texte = el('div', { class: 'po-texte', role: 'status' }), suite = el('section', { class: 'panneau rg-file' }), bascule = (k, t) => el('label', { class: 'rg-opt' }, el('input', { type: 'checkbox', 'data-k': k, onchange(e) { S[k] = e.target.checked; e.target.blur(); garde(); avance(); } }), t);
const options = el('div', { class: 'rangee rg-options orga' }, bascule('auto', 'Enchaîner tout seul'), bascule('reste', `Celleux qui gagnent restent (${R.victoires_max} combats au plus)`));
$('#p').append(el('h1', {}, mot('portes_titre')), el('section', { class: 'panneau po-camera' }, el('div', { class: 'po-vue' }, G.n), el('p', {}, el('b', {}, 'Montre ton QR code'), el('span', {}, 'Celui de ta fiche, sur ton téléphone'))), el('div', { class: 'rg-droite' }, el('section', { class: 'panneau po-porte' }, porte.c, texte), suite, options));
// les réponses du sondage : à la souris seulement, sur l'ordinateur central seulement. La caméra continue, et quelqu'un qui se présente les referme.
const sondage = reponsesEnBarres({ secret: true }), acces = survol(el('button', { type: 'button', class: 'bouton discret po-sondage cache' }, 'Réponses du sondage'), () => montreSondage(!document.body.classList.contains('sondage'))); let finSondage;
function montreSondage(oui) { clearTimeout(finSondage); document.body.classList.toggle('sondage', oui); acces.textContent = oui ? 'Revenir aux portes' : 'Réponses du sondage'; if (oui) { sondage.maj(); finSondage = setTimeout(montreSondage, 60000, false); } else dessine(); }
sondage.n.addEventListener('pointermove', () => { clearTimeout(finSondage); finSondage = setTimeout(montreSondage, 60000, false); }); for (const e of ['tresors', 'storage', 'donnees']) addEventListener(e, () => document.body.classList.contains('sondage') && sondage.maj());
$('.rg-droite').append(sondage.n); $('.po-camera').append(acces); prepare().then(() => acces.classList.toggle('cache', !centrale()));
function dessine() {
  const C = S.courant, on = relie(), duo = (x, y) => el('div', { class: 'rg-duo' }, [x, y].map((q, i) => [i ? el('span', { class: 'vs' }, 'VS') : '', el('span', { class: 'rg-qui' + (prets.has(q.id ?? q) || q.ordi || E.etape !== 'appel' || mode === 'tournoi' ? ' la' : '') }, tete(P(q)), el('span', {}, P(q).nom, prenom(P(q))))]).flat());
  if (V?.p) { const p = V.p, pro = V.etat === 'propose'; texte.replaceChildren(el('h2', {}, p.nom, prenom(p)), el('p', { class: 'po-niveau' }, `${p.titre}. Niveau ${niveau(etat(p.id).xp)}.`), ...(V.faux ? [el('p', { class: 'po-neuf faux' }, "La progression de ce QR code n'est pas authentique. Elle est ignorée.")] : V.maj ? [el('p', { class: 'po-neuf' }, 'Ta fiche est à jour ici')] : []), ...(V.neuf.length ? V.neuf.map(f => el('p', { class: 'po-neuf' }, `Trésor rangé : ${f.nom}`)) : []), ...(pro ? [el('p', { class: 'po-question' }, V.question), el('div', { class: 'po-jauge' }, el('i')), el('p', {}, V.detail), el('div', { class: 'rangee' }, bt(V.bouton, entre), bt('Pas maintenant', ferme, 1))] : [el('p', { class: 'po-question' + (V.etat === 'fait' ? ' oui' : '') }, V.texte), V.sortie ? el('div', { class: 'rangee' }, bt('Quitter la file', () => { const i = S.file.findIndex(x => x.id === p.id); if (i >= 0) retire(i); ferme(); }, 1)) : ''])); jauge(); }
  else if (V?.erreur) texte.replaceChildren(el('h2', {}, 'Qui va là ?'), el('p', { class: 'po-question' }, V.erreur));
  else if (mode === 'tournoi') texte.replaceChildren(el('h2', {}, Date.now() - T.vu < 4000 && T.etape === 'inscription' ? 'Le tournoi se prépare' : tournoi.lit()?.champion ? 'Tournoi terminé' : 'Tournoi en cours'), el('p', {}, Date.now() - T.vu < 4000 && T.etape === 'inscription' ? `${T.ids.length} place${T.ids.length > 1 ? 's' : ''} prise${T.ids.length > 1 ? 's' : ''} sur ${T.taille}. Présente-toi pour entrer.` : tournoi.lit()?.champion ? 'Présente-toi pour mettre ta fiche à jour.' : 'Présente-toi pour mettre ta fiche à jour ou connaître ton prochain combat.'));
  else { const N = { appel: "On les attend dans l'arène", combat: E.pause ? 'Combat en pause' : 'En ce moment', resultat: 'Le combat vient de finir' };
    texte.replaceChildren(el('h2', {}, Date.now() < motFin ? 'On appelle la suite' : on && C.length ? N[E.etape] || "L'arène est libre" : "L'arène est libre"), ...(Date.now() < motFin ? [el('p', {}, avis)] : on && C.length > 1 ? [duo(...C), el('div', { class: 'rangee' }, E.etape === 'appel' ? [bt('Commencer', () => dis('passe'), 2), bt("Annuler l'appel", () => dis('renvoie'), 3)] : E.etape === 'combat' ? bt(E.pause ? 'Reprendre' : 'Pause', () => dis('pause'), 3) : bt('Duel suivant', () => dis('passe'), 2))] : [el('p', {}, !on ? "L'écran de l'arène ne répond pas encore." : S.file.length > 1 ? 'Le prochain duel va commencer.' : S.file.length ? `${P(S.file[0]).nom} attend quelqu'un à affronter. Toi, peut-être ?` : 'Présente-toi pour entrer dans la file.'), el('div', { class: 'rangee' }, S.file.length > 1 ? bt('Appeler le prochain duel', () => avance(1), 2) : '', S.file.length && on ? bt('Contre un monstre', monstre, 3) : '')])); }
  const par = Math.max(1, Math.floor((suite.clientHeight - (suite.querySelector('header')?.offsetHeight || 60) - 12) / ((suite.querySelector('li')?.offsetHeight || 60) + 6)));
  if (mode === 'tournoi') { const t = tournoi.lit(), l = t ? t.tours.flat().filter(m => m[0] && m[1] && !m[2]) : []; suite.replaceChildren(el('header', {}, el('h2', {}, l.length ? 'Prochains combats' : t?.champion ? `${P(t.champion).nom} gagne le tournoi` : 'En attente du tirage')), el('ol', {}, l.slice(0, par).map((m, i) => el('li', {}, el('b', {}, i + 1), el('span', { class: 'rg-qui' }, tete(P(m[0])), el('span', {}, P(m[0]).nom, prenom(P(m[0])))), el('i', {}, 'contre'), el('span', { class: 'rg-qui' }, tete(P(m[1])), el('span', {}, P(m[1]).nom, prenom(P(m[1])))), el('small', {}, i ? '' : 'à suivre'))))); return; }
  const duels = []; for (let i = 0; i < S.file.length; i += 2) duels.push(i); const nb = Math.max(1, Math.ceil(duels.length / par)); page = Math.min(page, nb - 1);
  const qui = i => { const x = S.file[i]; if (!x) return el('span', { class: 'rg-qui personne' }, 'place libre'); return el('span', { class: 'rg-qui' }, tete(P(x)), el('span', {}, P(x).nom, prenom(P(x))), el('button', { type: 'button', class: 'orga', 'aria-label': `Faire passer ${P(x).nom} devant`, disabled: i ? null : '', onclick: () => monte(i) }, icone('haut')), el('button', { type: 'button', class: 'orga', 'aria-label': `Retirer ${P(x).nom}`, onclick: () => retire(i) }, icone('croix'))); };
  const vider = S.file.length ? el('button', { type: 'button', class: 'bouton danger orga po-vider', title: 'Deux clics pour confirmer', onclick(e) { e.currentTarget.blur(); if (Date.now() < videArme) { videArme = 0; S.file = []; page = 0; garde(); } else { videArme = Date.now() + 3000; dessine(); setTimeout(() => { if (videArme && Date.now() >= videArme) { videArme = 0; dessine(); } }, 3100); } } }, Date.now() < videArme ? 'Clique encore pour vider' : 'Vider la file') : '';
  suite.replaceChildren(el('header', {}, el('h2', {}, S.file.length ? `${S.file.length} dans la file` : 'La file est vide'), vider, nb > 1 ? el('div', { class: 'feuillets' }, el('button', { type: 'button', 'aria-label': 'Page précédente', onclick() { page = (page - 1 + nb) % nb; dessine(); } }, el('span', { class: 'jalon g' })), el('span', {}, `${page + 1} sur ${nb}`), el('button', { type: 'button', 'aria-label': 'Page suivante', onclick() { page = (page + 1) % nb; dessine(); } }, el('span', { class: 'jalon d' }))) : ''), el('ol', {}, duels.slice(page * par, page * par + par).map(i => el('li', {}, el('b', {}, (i >> 1) + 1), qui(i), el('i', {}, 'contre'), qui(i + 1), el('small', {}, enMots(attente(i)).replace("c'est bientôt à toi", 'bientôt'))))));
  for (const c of options.querySelectorAll('input')) c.checked = S[c.dataset.k];
}
// outils d'organisation : cachés tant que la souris ne bouge pas
const ico = (n, t, f) => { const b = el('button', { type: 'button', class: 'ico', 'aria-label': t, 'data-t': t, onclick() { b.blur(); f(b); } }, icone(n)); return b; }, cad = ico('cadenas', "Verrouiller l'écran", () => demande()), majCad = () => { const t = verrouille() ? 'Déverrouiller' : "Verrouiller l'écran"; cad.dataset.t = t; cad.setAttribute('aria-label', t); };
document.body.append(el('div', { class: 'pg-outils reg' }, ico('orga', 'Organiser la file', b => b.setAttribute('aria-pressed', String(document.body.classList.toggle('orga-on')))), ico('plein', 'Plein écran', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { })), cad, ico('quitter', 'Fermer les portes', () => close()))); addEventListener('verrou', majCad);
let cache; const montre = () => { document.body.classList.add('souris'); clearTimeout(cache); cache = setTimeout(() => document.body.classList.remove('souris'), 3000); }; for (const t of ['pointermove', 'pointerdown']) addEventListener(t, montre);
seuil(mot('portes'), "Place cette fenêtre sur l'écran des portes, puis clique ici"); installe(); majCad();
dis('allo'); garde(); G.allume(); setInterval(() => dis('vie'), 1500); addEventListener('pagehide', () => dis('parti')); setInterval(() => { if (!document.hidden) dessine(); }, 2000); addEventListener('resize', dessine);
const veille = () => document.hidden || navigator.wakeLock?.request('screen').catch(() => { }); veille(); document.addEventListener('visibilitychange', veille);
window.portes = { vu: G.vu, etat: () => ({ S, V, mode, E, T }) };
