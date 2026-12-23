// L'écran musical : un décor de l'Olympe qui danse sur ce que le micro entend. D'abord l'aperçu et les réglages, puis le spectacle en plein écran.
import { init, D, $, el, entete, telephone, prenoms } from '../site/commun.js?v=293';
import { ciel } from '../site/ciel.js?v=293';
import { guichet } from '../site/identite.js?v=293';
import { prepare, image, frappe, shader, AMBIANCES, LARGEUR, HAUTEUR } from '../site/musique-decor.js?v=293';
import { ecoute, micros } from '../site/oreille.js?v=293';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('musique'); ciel();
const R = $('#p'), bt = (t, f, c = '') => el('button', { type: 'button', class: `bouton ${c}`, onclick(e) { this.blur(); f(e); } }, t);
const vue = el('canvas', { width: LARGEUR, height: HAUTEUR, class: 'mu-image' }), GL = (() => { try { return shader(); } catch { return null; } })(); if (GL) GL.c.className = 'mu-image cache';
const peint = el('p', { class: 'mu-peint cache' }, 'Le décor se peint…'), ecran = el('div', { class: 'mu-ecran' }, vue, GL?.c || '', peint);
const etat = el('p', { class: 'mu-etat', role: 'status' }, 'Micro coupé : le décor attend la musique.'), niveaux = el('div', { class: 'mu-niveaux', 'aria-hidden': 'true' }, ...['b', 'm', 'a'].map(k => el('i', { class: `n-${k}` })));
let k = 'fete', S = null, effet = false, oreille = null, dj = null, duo = [], compteDuo = 0, enScene = false;
const tous = () => D.modeles.filter(p => !p.legende), auHasard = () => { const l = tous(), a = l[Math.random() * l.length | 0]; let b; do b = l[Math.random() * l.length | 0]; while (b === a && l.length > 1); return [a, b]; }; duo = auHasard();
// ---------- réglages ----------
const choix = Object.entries(AMBIANCES).map(([c, a]) => el('button', { type: 'button', class: 'mu-choix', 'aria-pressed': String(c === k), onclick() { this.blur(); change(c); } }, el('b', {}, a.titre), el('small', {}, a.nom)));
const btEffet = bt('', () => { effet = !effet; majEffet(); }), majEffet = () => { btEffet.textContent = `${AMBIANCES[k].effetNom} : ${effet ? 'activé' : 'coupé'}`; btEffet.setAttribute('aria-pressed', String(effet)); vue.classList.toggle('cache', effet && !!GL); GL?.c.classList.toggle('cache', !effet); }; if (!GL) btEffet.disabled = true;
const liste = el('select', { 'aria-label': 'Micro', class: 'cache', async onchange() { liste.blur(); await branche(liste.value); } }), btMicro = bt('Écouter le micro', () => branche());
async function branche(id) { try { oreille?.stop(); oreille = await ecoute(id); etat.textContent = 'Le micro écoute.'; btMicro.classList.add('cache'); const l = await micros(); liste.replaceChildren(...l.map((d, i) => el('option', { value: d.deviceId }, d.label || `Micro ${i + 1}`))); if (id) liste.value = id; liste.classList.toggle('cache', l.length < 2); } catch { etat.textContent = "Le micro est refusé ou absent. Autorise-le dans le navigateur, puis réessaie."; } }
const nomDj = el('p', { class: 'mu-dj' }, 'Platines libres.'), libere = bt('Libérer les platines', () => { dj = null; majDj(); }, 'discret cache'), majDj = () => { nomDj.textContent = dj ? `Aux platines : ${prenoms.de(dj.id) || dj.nom}` : 'Platines libres.'; libere.classList.toggle('cache', !dj); };
const G = guichet({ lu(r) { if (r?.p) { dj = r.p; majDj(); } } });
const lance = bt('Lancer le spectacle', () => scene(true), 'mu-lance');
R.append(el('h1', {}, 'Écran musical'), el('div', { class: 'mu-grille' },
  el('section', { class: 'panneau mu-reglages' },
    el('h2', {}, 'Ambiance'), el('div', { class: 'mu-choix-l' }, ...choix), btEffet,
    el('h2', {}, 'Micro'), el('div', { class: 'mu-micro' }, btMicro, liste, niveaux), etat,
    el('h2', {}, 'DJ'), el('div', { class: 'mu-cam' }, G.n, el('div', {}, el('p', {}, 'Montre ton QR code à la caméra pour passer aux platines.'), nomDj, libere))),
  ecran));
ecran.append(lance);
G.allume();
// ---------- spectacle ----------
async function change(c) { k = c; choix.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(AMBIANCES)[i] === c))); majEffet(); peint.classList.remove('cache'); await new Promise(r => setTimeout(r, 30)); S = await prepare(c); peint.classList.add('cache'); }
function scene(oui) { enScene = oui; document.body.classList.toggle('mu-scene', oui); if (oui) document.documentElement.requestFullscreen?.().catch(() => { }); else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { }); }
addEventListener('keydown', e => { if (e.code === 'Escape' && enScene) scene(false); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && enScene) scene(false); });
ecran.addEventListener('dblclick', () => scene(!enScene));
const g = vue.getContext('2d'); let av = performance.now(), t = 0, calme = { b: 0, m: 0, a: 0, k: 0, phase: .99, temps: 0, n1: 3, n2: 5 };
function boucle(m) { const dt = Math.min(.1, (m - av) / 1000); av = m; t += dt; requestAnimationFrame(boucle); if (!S) return;
  const u = oreille ? oreille.maj(dt) : (calme.phase = .99, calme); if (u.nouveau) { if (u.temps % 4 === 0) frappe(S); if (++compteDuo >= 32) { compteDuo = 0; duo = auHasard(); } }
  if (oreille) { niveaux.children[0].style.setProperty('--n', u.b); niveaux.children[1].style.setProperty('--n', u.m); niveaux.children[2].style.setProperty('--n', u.a); if (u.vivant) etat.textContent = `Le micro écoute : ${oreille.bpm} BPM.`; }
  image(S, g, { ...u, t, dt }, { duo, dj }); if (effet && GL) GL.passe(vue, AMBIANCES[k].effet, { ...u, t }); }
majEffet(); await change(k); requestAnimationFrame(boucle);
