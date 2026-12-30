// Les platines : un décor de l'Olympe qui danse sur ce que le micro entend. D'abord l'aperçu et les réglages, puis le spectacle en plein écran.
import { init, D, $, el, entete, telephone, prenoms } from '../site/commun.js?v=585';
import { ciel } from '../site/ciel.js?v=585';
import { guichet } from '../site/identite.js?v=585';
import { prepare, image, frappe, shader, AMBIANCES, EFFETS, LARGEUR, HAUTEUR, nouvelleScene } from '../site/musique-decor.js?v=585';
import { ecoute, micros } from '../site/oreille.js?v=585';
import { dessin as clavierDj } from '../site/clavier.js?v=585';
import { deuxEcrans } from '../site/commun.js?v=585';
import { ecrans, sur } from '../site/portes.js?v=585';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); }
// ?grand : cette fenêtre est le grand écran (deuxième écran) ; elle attend sur l'écran de chargement, puis recopie l'image des platines
if (new URLSearchParams(location.search).has('grand')) { (await import('../site/grand-ecran.js?v=585')).grandEcran(); await new Promise(() => { }); }
await entete('musique'); ciel();
const R = $('#p'), bt = (t, f, c = '') => el('button', { type: 'button', class: `bouton ${c}`, onclick(e) { this.blur(); f(e); } }, t);
const vue = el('canvas', { width: LARGEUR, height: HAUTEUR, class: 'mu-image' }), GL = (() => { try { return shader(); } catch { return null; } })(); if (GL) GL.c.className = 'mu-image cache';
const peint = el('p', { class: 'mu-peint cache' }, 'Le décor se peint…'), ecran = el('div', { class: 'mu-ecran' }, vue, GL?.c || '', peint);
const etat = el('p', { class: 'mu-etat', role: 'status' }, 'Son coupé : choisis le micro, ou l’entrée ligne branchée sur la table de mixage.'), qualite = el('p', { class: 'mu-qualite' }), niveaux = el('div', { class: 'mu-niveaux', 'aria-hidden': 'true' }, ...['b', 'm', 'a'].map(k => el('i', { class: `n-${k}` })));
let k = 'fete', S = null, oreille = null, dj = null, duo = [], compteDuo = 0, enScene = false;
const tous = () => D.modeles.filter(p => !p.legende), auHasard = () => { const l = tous(), a = l[Math.random() * l.length | 0]; let b; do b = l[Math.random() * l.length | 0]; while (b === a && l.length > 1); return [a, b]; }; duo = auHasard();
// ---------- réglages ----------
const choix = Object.entries(AMBIANCES).map(([c, a]) => el('button', { type: 'button', class: 'mu-choix', 'aria-pressed': String(c === k), onclick() { this.blur(); change(c); } }, el('b', {}, a.titre), el('small', {}, a.nom)));
// les effets : 5, 6, 7, 8 et 9 (ou un clic sur leur bouton) montent d'une force à chaque appui — faible, moyen, fort, puis éteint ; un appui long éteint l'effet ; 0 les éteint tous. Ils apparaissent et disparaissent en fondu.
const FORCES = [0, .4, .7, 1], MOTS = ['éteint', 'faible', 'moyen', 'fort'], FX = EFFETS.map(e => ({ ...e, n: 0, f: 0 })), monte = x => { x.n = (x.n + 1) % 4; majEffets(); }, eteint = x => { x.n = 0; majEffets(); }, appuis = {},
  // un appui long (plus d'une demi-seconde) éteint l'effet, quelle que soit sa force
  presse = (x, cle) => { monte(x); clearTimeout(appuis[cle]); appuis[cle] = setTimeout(() => eteint(x), 550); }, lache = cle => { clearTimeout(appuis[cle]); delete appuis[cle]; }, eteins = () => { FX.forEach(x => { x.n = 0; }); BS.veut = false; majEffets(); };
const PAR_TOUCHE = [...FX].sort((a, b) => a.touche - b.touche), btsEffet = PAR_TOUCHE.map(x => el('button', { type: 'button', class: 'mu-effet', disabled: !GL && !x.plan, onpointerdown(e) { e.preventDefault(); presse(x, 'b' + x.touche); }, onpointerup() { this.blur(); lache('b' + x.touche); }, onpointerleave() { lache('b' + x.touche); }, onpointercancel() { lache('b' + x.touche); }, onclick(e) { this.blur(); if (e.detail === 0) monte(x); } }, el('kbd', {}, String(x.touche)), el('span', {}, x.titre), el('i', { 'aria-hidden': 'true' })));
const majEffets = () => PAR_TOUCHE.forEach((x, i) => { const b = btsEffet[i]; b.dataset.force = x.n; b.title = `${x.long} : ${MOTS[x.n]} (touche ${x.touche})`; b.setAttribute('aria-label', b.title); b.querySelector('i').replaceChildren(...[0, 1, 2].map(k => el('b', { class: k < x.n ? 'on' : '' }))); });
let attendDj = false, noir = 0, noirVoulu = false, etaitSilence = false, show = true, force = null, cible = false, X = { refrain: 0, montee: 0, drop: 0, flash: 0, dropNeuf: false }, dernierDrop = -9;
const etatShow = el('small', { class: 'mu-etat' }), btShow = el('button', { type: 'button', role: 'switch', class: 'mu-switch', onclick() { this.blur(); basculeShow(); } }, el('span', {}, 'Refrains et drops'), el('i', { 'aria-hidden': 'true' })), basculeShow = () => regleShow(!show), regleShow = v => { show = v; btShow.setAttribute('aria-checked', String(show)); }; btShow.setAttribute('aria-checked', 'true');
const liste = el('select', { 'aria-label': 'Micro', class: 'cache', async onchange() { liste.blur(); await branche(liste.value); } }), btMicro = bt('Écouter', () => branche());
async function branche(id) { try { oreille?.stop(); oreille = await ecoute(id); majLance(); etat.textContent = 'Le son arrive.'; btMicro.classList.add('cache'); const l = await micros(); liste.replaceChildren(...l.map((d, i) => el('option', { value: d.deviceId }, d.label || `Micro ${i + 1}`))); if (id) liste.value = id; liste.classList.toggle('cache', l.length < 2); } catch { etat.textContent = "Le micro est refusé ou absent. Autorise-le dans le navigateur, puis réessaie."; } }
const nomDj = el('p', { class: 'mu-dj' }, 'Platines libres.'), libere = bt('Libérer les platines', () => { dj = null; majDj(); }, 'discret cache'), majDj = () => { nomDj.textContent = dj ? `Aux platines : ${prenoms.de(dj.id) || dj.nom}` : 'Platines libres.'; libere.classList.toggle('cache', !dj); nomDj.closest('.mu-cam')?.classList.toggle('pris', !!dj); };
const G = guichet({ lu(r) { if (r?.p) { dj = r.p; majDj(); } } });
// tant que le son n'est pas écouté, le bouton propose d'abord d'écouter l'ambiance ; un deuxième clic lance le spectacle
const lance = bt('Écouter l’ambiance', async () => { if (!oreille) { await branche(); majLance(); return; } scene(true); }, 'mu-lance');
function majLance() { majGrand(); }
// ---------- le grand écran (deuxième écran) ----------
let deux = false, vuGrand = 0; const grandLa = () => Date.now() - vuGrand < 3000;
new BroadcastChannel(`${D.config.jeu.id}.platines`).onmessage = ({ data: m }) => { if (m?.de === 'grand') vuGrand = m.t === 'parti' ? 0 : Date.now(); };
window.__platines = { get scene() { return deux && enScene; }, image: vue }; // ce que le grand écran recopie
setInterval(() => { try { if (window.opener && window.opener !== window && !window.opener.closed) window.opener.__source = window; } catch { } }, 1000); // si c'est le grand écran qui nous a ouverts
const ouvreGrand = bt('Ouvrir le grand écran', async () => { const E = await ecrans(); open('musique.html?grand=1', `${D.config.jeu.id}-grand`, `popup,${sur(E ? (E.ici === E.grand ? E.petit : E.grand) : null)}`); }, 'discret'), etatGrand = el('p', { class: 'mu-etat' });
const majGrand = () => { const la = grandLa(); ouvreGrand.classList.toggle('cache', la || !deuxEcrans()); etatGrand.textContent = la ? 'Grand écran prêt : le spectacle s’y lancera.' : deuxEcrans() ? 'Deuxième écran branché : ouvre le grand écran pour y lancer le spectacle.' : ''; lance.textContent = !oreille ? 'Écouter l’ambiance' : la ? 'Lancer sur le grand écran' : 'Lancer le spectacle'; if (deux && !la) scene(false); };
setInterval(majGrand, 1000);
// le tableau de bord du petit écran, pendant le spectacle : les raccourcis du clavier, et ce qui est allumé
const voyants = el('ul', { class: 'mu-voyants' }), arrete = bt('Arrêter le spectacle', () => scene(false), 'discret');
const clavier = el('div', { class: 'mu-clavier-in' }, ...clavierDj()), cadreClavier = el('div', { class: 'mu-clavier' }, clavier), tableau = el('section', { class: 'panneau mu-tableau' }, el('header', {}, el('h2', {}, 'Sur le grand écran'), arrete), voyants, cadreClavier);
// le clavier prend toute la place qui reste, sans déborder
const ajuste = () => { if (!deux) return; clavier.style.zoom = 1; const k = Math.min(1.4, cadreClavier.clientWidth / clavier.scrollWidth, cadreClavier.clientHeight / clavier.scrollHeight); clavier.style.zoom = Math.max(.4, k).toFixed(3); }; addEventListener('resize', ajuste);
const voyant = (on, t, d) => el('li', { class: on ? 'on' : '' }, el('b', {}, t), el('span', {}, d));
function majTableau() { if (!deux) return; voyants.replaceChildren(
  voyant(true, 'Ambiance', AMBIANCES[k]?.titre || ''),
  voyant(!noirVoulu, noirVoulu ? 'Au noir' : 'Lumière', attendDj ? 'En attente du DJ : espace pour lancer' : noirVoulu ? 'Espace pour rallumer' : 'Espace pour le fondu au noir'),
  voyant(show, 'Refrains et drops', show ? (force === null ? (cible ? 'refrain détecté' : 'automatiques') : force ? 'refrain forcé (R)' : 'refrain coupé (R)') : 'coupés (4)'),
  voyant(BS.veut, 'Barre de son', BS.veut ? 'allumée (0)' : 'éteinte (0)'),
  voyant(FX.some(x => x.n), 'Effets', FX.filter(x => x.n).map(x => `${x.titre} ${MOTS[x.n]}`).join(', ') || 'aucun (5 à 9)'),
  voyant(!!dj, 'DJ', dj ? prenoms.de(dj.id) || dj.nom : 'platines libres'),
  voyant(!!oreille, 'Son', oreille ? etat.textContent : 'son coupé')); }
setInterval(majTableau, 250);
R.append(el('h1', {}, 'Platines'), el('div', { class: 'mu-grille' },
  el('section', { class: 'panneau mu-reglages' },
    el('h2', {}, 'Ambiance'), el('div', { class: 'mu-choix-l' }, ...choix), el('div', { class: 'mu-effets' }, ...btsEffet), el('div', { class: 'mu-switchs' }, btShow),
    el('h2', {}, 'Son'), el('div', { class: 'mu-micro' }, btMicro, liste, niveaux), etat, qualite, etatGrand, ouvreGrand,
    el('h2', {}, 'DJ'), el('div', { class: 'mu-cam' }, G.n, el('div', {}, el('p', {}, 'Montre ton QR code à la caméra pour passer aux platines.'), nomDj, libere))),
  ecran, tableau));
ecran.append(lance);
G.allume();
// ---------- spectacle ----------
const PRETS = {}, pret = c => PRETS[c] ||= new Promise(r => setTimeout(r, 30)).then(() => prepare(c)); let fondu = null;
async function change(c, doux) { if (c === k && S) return; k = c; choix.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(AMBIANCES)[i] === c))); const deja = !!S; if (!PRETS[c]) peint.classList.toggle('cache', deja && doux);
  const n = await pret(c); peint.classList.add('cache'); if (k !== c) return; if (deja && doux) fondu = { S: n, a: 0 }; else { S = n; fondu = null; } }
// au clavier, pendant le spectacle comme dans l'aperçu : 1, 2, 3 passent en fondu à une autre ambiance ; 5 à 9 montent la force d'un effet, 0 les éteint ; 4 coupe ou rallume les refrains et drops automatiques
// la scène : on part d'un liquide vide. Flèche du haut : le parvis émerge, puis les danseurs apparaissent (immobiles), puis ils dansent ; flèche du bas : l'inverse, un pas à la fois.
// En mode automatique (refrains et drops automatiques), la scène monte d'elle-même quand la musique commence et redescend quand elle s'arrête.
const SC = nouvelleScene(); let pasAuto = 0, sensAuto = 0, musiquePrec = false;
const niveau = n => { SC.niveau = Math.max(0, Math.min(3, n)); };
addEventListener('keydown', e => { if (e.code === 'ArrowUp' || e.code === 'ArrowDown') { if (e.target.closest?.('input,select,textarea')) return; e.preventDefault(); if (e.repeat) return; sensAuto = 0; niveau(SC.niveau + (e.code === 'ArrowUp' ? 1 : -1)); } });
addEventListener('keydown', e => { const n = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1, Digit3: 2, Numpad3: 2 }[e.code]; if (n !== undefined) { e.preventDefault(); change(Object.keys(AMBIANCES)[n], true); } else if ((e.code === 'Enter' || e.code === 'NumpadEnter') && !e.target.closest?.('button, a, input, select, textarea')) { e.preventDefault(); eteins(); } else if (e.code === 'Digit0' || e.code === 'Numpad0') { e.preventDefault(); if (!e.repeat) BS.veut = !BS.veut; }
  else if (/^(Digit|Numpad)[5-9]$/.test(e.code)) { e.preventDefault(); if (e.repeat) return; const x = FX.find(y => y.touche === +e.code.slice(-1)); if (GL || x.plan) presse(x, e.code); }
  else if (e.code === 'Digit4' || e.code === 'Numpad4') { e.preventDefault(); if (e.repeat) return; basculeShow(); clearTimeout(appuis[e.code]); appuis[e.code] = setTimeout(() => regleShow(false), 550); } // un appui long sur 4 coupe les refrains et drops automatiques, quel que soit leur état
  else if (e.code === 'KeyR') { e.preventDefault(); force = force === null ? !(X.refrain > .5) : null; } // R : forcer le refrain (ou le couper) ; R encore : retour à l'automatique
  else if (e.code === 'Space') { e.preventDefault(); noirVoulu = !noirVoulu; attendDj = false; } // espace : fondu au noir, seul reste le 2027 ; encore : retour
  else if (e.code === 'KeyD') { e.preventDefault(); if (!e.repeat) lanceDrop(true); } }); // D : le drop part tout de suite, sans attendre
// un petit contrôleur MIDI branché en USB (pads ou clavier) : ses notes successives font R, D, espace, 1, 2, 3, comme le clavier
let midiPret = false; const midi = () => { if (midiPret || !navigator.requestMIDIAccess) return; midiPret = true; navigator.requestMIDIAccess().then(m => { const lu = e => { const [st, n, v] = e.data; if ((st & 0xf0) === 0x90 && v > 0) dispatchEvent(new KeyboardEvent('keydown', { code: ['KeyR', 'KeyD', 'Space', 'Digit1', 'Digit2', 'Digit3'][n % 6] })); }, relie = () => m.inputs.forEach(i => { i.onmidimessage = lu; }); relie(); m.onstatechange = relie; }).catch(() => { }); };
const Z = { lx: .5, la: 9, ls: 0, quand: -9, veut: false };
const lanceDrop = (main = false) => { if (!main && t - dernierDrop < 4) return; dernierDrop = t; Z.veut = true; X.drop = 1; X.flash = 1; X.dropNeuf = true; };
function scene(oui) { if (oui && !enScene) { attendDj = true; noirVoulu = true; noir = 1; midi(); } enScene = oui; // le spectacle s'ouvre sur le 2027 dans le noir : le DJ lance avec espace
  // un grand écran ouvert : le spectacle part là-bas, cet écran devient le tableau de bord (raccourcis et état des fonctions)
  if (oui && grandLa()) { deux = true; document.body.classList.add('mu-deux'); majTableau(); requestAnimationFrame(ajuste); return; }
  if (!oui && deux) { deux = false; document.body.classList.remove('mu-deux'); return; }
  document.body.classList.toggle('mu-scene', oui); if (oui) document.documentElement.requestFullscreen?.().catch(() => { }); else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { }); }
addEventListener('keydown', e => { if (e.code === 'Escape' && enScene) scene(false); });
addEventListener('keyup', e => lache(e.code));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && enScene && !deux) scene(false); });
ecran.addEventListener('dblclick', () => scene(!enScene));
const CY = { n1: 3, n2: 5 };
// la barre de son (touche 0) : 20 bandes de fréquence, de 45 Hz à 14 kHz en échelle logarithmique, entre les colonnes du temple ; monte tout de suite, retombe vite, apparaît et s'efface en fondu
const BS = { veut: false, f: 0, v: new Float32Array(20), pic: new Float32Array(20), plafond: -40 };
function barreSon(dt, u) {
  BS.f += ((BS.veut ? 1 : 0) - BS.f) * (1 - Math.exp(-dt * 4)); if (BS.f < .002 && !BS.veut) { BS.f = 0; return null; }
  const n = BS.v.length, db = oreille?.spectre, hz = oreille?.hzParCase || 23.4; let haut = -200;
  const brut = Array.from({ length: n }, (_, i) => { if (!db) return Math.max(0, (i < 6 ? u.b : i < 14 ? u.m : u.a) * (.7 + .3 * Math.sin(t * 3 + i))); const f0 = 45 * (14000 / 45) ** (i / n), f1 = 45 * (14000 / 45) ** ((i + 1) / n); let m = -200; for (let k = Math.floor(f0 / hz); k <= Math.max(Math.floor(f0 / hz), Math.ceil(f1 / hz)) && k < db.length; k++) m = Math.max(m, db[k]); haut = Math.max(haut, m); return m; });
  if (db) { BS.plafond = Math.max(haut, BS.plafond - dt * 6); }
  for (let i = 0; i < n; i++) { const x = db ? Math.max(0, Math.min(1, (brut[i] - (BS.plafond - 48)) / 48)) : brut[i], v = BS.v[i]; BS.v[i] = x > v ? x : Math.max(x, v - dt * 3.2); BS.pic[i] = Math.max(BS.v[i], BS.pic[i] - dt * .8); }
  return { f: BS.f, v: BS.v, pic: BS.pic, hu: boucle.h?.hu || 0 };
}
const g = vue.getContext('2d'); let av = performance.now(), t = 0, calme = { b: 0, m: 0, a: 0, k: 0, phase: .99, temps: 0, n1: 3, n2: 5 };
// la rémanence : tout ce qui bouge laisse une traînée lumineuse qui s'efface lentement, en s'éloignant un peu du centre
const T = Object.assign(document.createElement('canvas'), { width: LARGEUR, height: HAUTEUR }), tg = T.getContext('2d');
function traine(f) { if (traine.vide !== false) { tg.clearRect(0, 0, LARGEUR, HAUTEUR); traine.vide = false; } tg.imageSmoothingEnabled = false;
  const z = .006 * (.5 + f); tg.drawImage(T, -LARGEUR * z / 2, -HAUTEUR * z / 2, LARGEUR * (1 + z), HAUTEUR * (1 + z)); tg.fillStyle = `rgba(0,0,0,${(1 - (.8 + .14 * f)).toFixed(3)})`; tg.fillRect(0, 0, LARGEUR, HAUTEUR);
  tg.globalCompositeOperation = 'lighten'; tg.drawImage(vue, 0, 0); tg.globalCompositeOperation = 'source-over';
  g.save(); g.globalAlpha = Math.min(1, f * 1.3); g.globalCompositeOperation = 'lighten'; g.drawImage(T, 0, 0); g.restore(); }
function boucle(m) { const dt = Math.min(.1, (m - av) / 1000); av = m; t += dt; requestAnimationFrame(boucle); if (!S) return;
  oreille?.regle(AMBIANCES[k]?.genre);
  const u = oreille ? oreille.maj(dt) : (calme.phase = .99, calme); if (u.nouveau) { if (u.temps % 4 === 0) frappe(S); if (++compteDuo >= 32) { compteDuo = 0; duo = auHasard(); } }
  if (oreille && (u.temps % 4 === 0 || !qualite.textContent) && (boucle.q = (boucle.q || 0) + dt) > 1) { boucle.q = 0; const q = oreille.qualite(); qualite.textContent = q.texte; qualite.dataset.verdict = q.verdict; qualite.title = q.mesures ? `Niveau ${q.mesures.niveau} dB, bruit de fond ${q.mesures.fond ?? '?'} dB, dynamique ${q.mesures.dynamique} dB, saturation ${q.mesures.saturation} %, basses ${q.mesures.basses} dB, ${q.mesures.taux} Hz` : ''; }
  if (oreille) { niveaux.children[0].style.setProperty('--n', u.b); niveaux.children[1].style.setProperty('--n', u.m); niveaux.children[2].style.setProperty('--n', u.a); if (u.vivant) { const h = u.humeur || {}, src = oreille.source === 'ligne' ? 'L’entrée ligne' : oreille.source === 'micro' ? 'Le micro de salle' : 'Le son', hum = h.arousal == null ? '' : ` Humeur ${h.valence > .2 ? 'joyeuse' : h.valence < -.2 ? 'sombre' : 'neutre'}, ${h.arousal > .6 ? 'intense' : h.arousal < .35 ? 'calme' : 'modérée'}.`; etat.textContent = `${src} écoute : ${oreille.bpm} BPM. ${etatShow.textContent}${hum}`; } }
  // sections : la cible change sur un début de mesure, la lumière suit en douceur ; un seul éclair de drop toutes les 4 s au plus
  const sec = u.section || {}, auto = !!sec.refrain; // la musique change net : le spectacle retombe tout de suite
  if (sec.changement && force === null) { cible = false; X.montee = 0; }
  // l'oreille décide déjà en début de mesure, calée sur les phrases du morceau
  if (force === null) cible = auto; if (force !== null) cible = force; if (sec.drop && show) lanceDrop();
  // R et D marchent toujours, même sans la détection automatique
  const vis = force !== null ? force : show ? cible : false; X.refrain += ((vis ? 1 : 0) - X.refrain) * Math.min(1, dt / (vis ? .5 : u.vivant === false ? .5 : 2)); X.montee += ((show ? sec.montee || 0 : 0) - X.montee) * Math.min(1, dt / .8); X.drop *= Math.pow(.05, dt); X.flash *= Math.pow(.02, dt);
  etatShow.textContent = show ? `Refrain ${force === null ? (cible ? 'détecté' : 'automatique') : force ? 'forcé (R)' : 'coupé (R)'}.` : '';
  // le silence (refrains et drops activés) fait le même fondu au noir, et la musique qui revient le défait
  { const musique = !!(oreille && u.vivant !== false && !u.silence); if (show && musique !== musiquePrec) { sensAuto = musique ? 1 : -1; pasAuto = musique ? .2 : 1.2; } musiquePrec = musique;
    if (sensAuto) { pasAuto -= dt; if (pasAuto <= 0) { const n = SC.niveau + sensAuto; if (n < 0 || n > 3) sensAuto = 0; else { niveau(n); pasAuto = sensAuto > 0 ? [0, 2.6, 1.8, 0][SC.niveau] || 1.5 : [0, 2.4, 1.2, .9][SC.niveau] || 1; } } } }
  const sil = !!(oreille && show && u.silence); if (sil !== etaitSilence) { etaitSilence = sil; if (!attendDj) noirVoulu = sil; }
  noir += ((noirVoulu ? 1 : 0) - noir) * Math.min(1, dt / .9); if (Math.abs(noir - (noirVoulu ? 1 : 0)) < .002) noir = noirVoulu ? 1 : 0;
  const barre = barreSon(dt, u), djNom = dj ? prenoms.de(dj.id) || '' : '';
  image(S, g, { ...u, t, dt, sec: X, noir, barre }, { duo, dj, djNom, scene: SC }); X.dropNeuf = false;
  if (fondu) { fondu.a = Math.min(1, fondu.a + dt / 1.6); const c2 = fondu.c ||= Object.assign(document.createElement('canvas'), { width: LARGEUR, height: HAUTEUR }); image(fondu.S, c2.getContext('2d'), { ...u, t, dt: 0, sec: X, noir, barre }, { duo, dj, djNom, scene: SC }); g.globalAlpha = fondu.a * fondu.a * (3 - 2 * fondu.a); g.drawImage(c2, 0, 0); g.globalAlpha = 1; if (fondu.a >= 1) { S = fondu.S; fondu = null; } }
  // l'harmonie pour les effets : la teinte glisse vers celle du nouvel accord, un éclat à chaque changement
  const H = boucle.h ||= { hu: 0, hc: 0, sd: 0 }, ha = u.harmonie; if (ha?.nouveau) { H.hc = 1; H.sd++; } H.hc *= Math.pow(.08, dt); if (ha) { let d = ha.teinte - H.hu; d -= Math.round(d); H.hu = (H.hu + d * Math.min(1, dt / .6) + 1) % 1; }
  // les effets montent et descendent en fondu vers leur force ; chacun repasse sur l'image laissée par le précédent
  for (const x of FX) x.f += (FORCES[x.n] - x.f) * Math.min(1, dt / .8);
  // les éclairs : toujours sur un drop ; sinon, sur le contretemps (là où frappe la caisse claire), d'autant plus souvent que l'effet est fort et que le refrain est là ; jamais plus de deux par seconde
  { const z = FX[0]; Z.la += dt / .35; if (z.n && t - Z.quand > .5 && (Z.veut || (u.nouveau && u.temps % 2 === 1 && Math.random() < [0, .15, .35, .7][z.n] * (cible ? 1.5 : 1)))) { Z.quand = t; Z.la = 0; Z.ls = Math.random() * 100; Z.lx = .12 + Math.random() * .76; } Z.veut = false; }
  // les figures de la cymatique glissent d'une note à l'autre (environ une seconde) au lieu de sauter
  { const r = 1 - Math.exp(-dt * 2.2); CY.n1 += ((u.n1 ?? 3) - CY.n1) * r; CY.n2 += ((u.n2 ?? 5) - CY.n2) * r; }
  if (noir < .99) { const q = 1 - noir; for (const x of FX) if (x.f > .01) { if (x.plan) traine(x.f * q); else if (GL) g.drawImage(GL.passe(vue, x.nom, { ...u, n1: CY.n1, n2: CY.n2, b: u.b * q, m: u.m * q, a: u.a * q, k: u.k * q, t, f: x.f * q, hu: H.hu, hc: H.hc * q, te: ha?.tension || 0, sd: H.sd, lx: Z.lx, la: Z.la, ls: Z.ls }), 0, 0); } else if (x.plan) traine.vide = true; } }
majEffets(); k = null; await change('fete'); requestAnimationFrame(boucle); for (const c of Object.keys(AMBIANCES)) await pret(c); // les deux autres se peignent d'avance, pour des fondus sans attente
