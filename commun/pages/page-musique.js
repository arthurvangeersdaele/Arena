// L'écran musical : un décor de l'Olympe qui danse sur ce que le micro entend. D'abord l'aperçu et les réglages, puis le spectacle en plein écran.
import { init, D, $, el, entete, telephone, prenoms } from '../site/commun.js?v=331';
import { ciel } from '../site/ciel.js?v=331';
import { guichet } from '../site/identite.js?v=331';
import { prepare, image, frappe, shader, AMBIANCES, LARGEUR, HAUTEUR } from '../site/musique-decor.js?v=331';
import { ecoute, micros } from '../site/oreille.js?v=331';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('musique'); ciel();
const R = $('#p'), bt = (t, f, c = '') => el('button', { type: 'button', class: `bouton ${c}`, onclick(e) { this.blur(); f(e); } }, t);
const vue = el('canvas', { width: LARGEUR, height: HAUTEUR, class: 'mu-image' }), GL = (() => { try { return shader(); } catch { return null; } })(); if (GL) GL.c.className = 'mu-image cache';
const peint = el('p', { class: 'mu-peint cache' }, 'Le décor se peint…'), ecran = el('div', { class: 'mu-ecran' }, vue, GL?.c || '', peint);
const etat = el('p', { class: 'mu-etat', role: 'status' }, 'Son coupé : choisis le micro, ou l’entrée ligne branchée sur la table de mixage.'), qualite = el('p', { class: 'mu-qualite' }), niveaux = el('div', { class: 'mu-niveaux', 'aria-hidden': 'true' }, ...['b', 'm', 'a'].map(k => el('i', { class: `n-${k}` })));
let k = 'fete', S = null, effet = false, oreille = null, dj = null, duo = [], compteDuo = 0, enScene = false;
const tous = () => D.modeles.filter(p => !p.legende), auHasard = () => { const l = tous(), a = l[Math.random() * l.length | 0]; let b; do b = l[Math.random() * l.length | 0]; while (b === a && l.length > 1); return [a, b]; }; duo = auHasard();
// ---------- réglages ----------
const choix = Object.entries(AMBIANCES).map(([c, a]) => el('button', { type: 'button', class: 'mu-choix', 'aria-pressed': String(c === k), onclick() { this.blur(); change(c); } }, el('b', {}, a.titre), el('small', {}, a.nom)));
const nomEffet = el('span', {}), btEffet = el('button', { type: 'button', role: 'switch', class: 'mu-switch', onclick() { this.blur(); bascule(); } }, nomEffet, el('i', { 'aria-hidden': 'true' })), bascule = () => { effet = !effet; majEffet(); }, majEffet = () => { nomEffet.textContent = AMBIANCES[k].effetNom; btEffet.setAttribute('aria-checked', String(effet)); vue.classList.toggle('cache', effet && !!GL); GL?.c.classList.toggle('cache', !effet); }; if (!GL) btEffet.disabled = true;
let attendDj = false, noir = 0, noirVoulu = false, etaitSilence = false, show = true, force = null, cible = false, X = { refrain: 0, montee: 0, drop: 0, flash: 0, dropNeuf: false }, dernierDrop = -9;
const etatShow = el('small', { class: 'mu-etat' }), btShow = el('button', { type: 'button', role: 'switch', class: 'mu-switch', onclick() { this.blur(); basculeShow(); } }, el('span', {}, 'Refrains et drops'), el('i', { 'aria-hidden': 'true' })), basculeShow = () => { show = !show; btShow.setAttribute('aria-checked', String(show)); }; btShow.setAttribute('aria-checked', 'true');
const liste = el('select', { 'aria-label': 'Micro', class: 'cache', async onchange() { liste.blur(); await branche(liste.value); } }), btMicro = bt('Écouter', () => branche());
async function branche(id) { try { oreille?.stop(); oreille = await ecoute(id); etat.textContent = 'Le son arrive.'; btMicro.classList.add('cache'); const l = await micros(); liste.replaceChildren(...l.map((d, i) => el('option', { value: d.deviceId }, d.label || `Micro ${i + 1}`))); if (id) liste.value = id; liste.classList.toggle('cache', l.length < 2); } catch { etat.textContent = "Le micro est refusé ou absent. Autorise-le dans le navigateur, puis réessaie."; } }
const nomDj = el('p', { class: 'mu-dj' }, 'Platines libres.'), libere = bt('Libérer les platines', () => { dj = null; majDj(); }, 'discret cache'), majDj = () => { nomDj.textContent = dj ? `Aux platines : ${prenoms.de(dj.id) || dj.nom}` : 'Platines libres.'; libere.classList.toggle('cache', !dj); };
const G = guichet({ lu(r) { if (r?.p) { dj = r.p; majDj(); } } });
const lance = bt('Lancer le spectacle', () => scene(true), 'mu-lance');
R.append(el('h1', {}, 'Écran musical'), el('div', { class: 'mu-grille' },
  el('section', { class: 'panneau mu-reglages' },
    el('h2', {}, 'Ambiance'), el('div', { class: 'mu-choix-l' }, ...choix), el('div', { class: 'mu-switchs' }, btEffet, btShow),
    el('h2', {}, 'Son'), el('div', { class: 'mu-micro' }, btMicro, liste, niveaux), etat, qualite,
    el('h2', {}, 'DJ'), el('div', { class: 'mu-cam' }, G.n, el('div', {}, el('p', {}, 'Montre ton QR code à la caméra pour passer aux platines.'), nomDj, libere))),
  ecran));
ecran.append(lance);
G.allume();
// ---------- spectacle ----------
const PRETS = {}, pret = c => PRETS[c] ||= new Promise(r => setTimeout(r, 30)).then(() => prepare(c)); let fondu = null;
async function change(c, doux) { if (c === k && S) return; k = c; choix.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(AMBIANCES)[i] === c))); majEffet(); const deja = !!S; if (!PRETS[c]) peint.classList.toggle('cache', deja && doux);
  const n = await pret(c); peint.classList.add('cache'); if (k !== c) return; if (deja && doux) fondu = { S: n, a: 0 }; else { S = n; fondu = null; } }
// au clavier, pendant le spectacle comme dans l'aperçu : 1, 2, 3 passent en fondu à une autre ambiance, 0 coupe ou rallume l'effet
addEventListener('keydown', e => { const n = { Digit1: 0, Numpad1: 0, Digit2: 1, Numpad2: 1, Digit3: 2, Numpad3: 2 }[e.code]; if (n !== undefined) { e.preventDefault(); change(Object.keys(AMBIANCES)[n], true); } else if (e.code === 'Digit0' || e.code === 'Numpad0') { e.preventDefault(); if (GL) bascule(); }
  else if (e.code === 'Digit9' || e.code === 'Numpad9') { e.preventDefault(); basculeShow(); }
  else if (e.code === 'KeyR') { e.preventDefault(); force = force === null ? !(X.refrain > .5) : null; } // R : forcer le refrain (ou le couper) ; R encore : retour à l'automatique
  else if (e.code === 'Space') { e.preventDefault(); noirVoulu = !noirVoulu; attendDj = false; } // espace : fondu au noir, seul reste le 2027 ; encore : retour
  else if (e.code === 'KeyD') { e.preventDefault(); lanceDrop(); } });
// un petit contrôleur MIDI branché en USB (pads ou clavier) : ses notes successives font R, D, espace, 1, 2, 3, comme le clavier
let midiPret = false; const midi = () => { if (midiPret || !navigator.requestMIDIAccess) return; midiPret = true; navigator.requestMIDIAccess().then(m => { const lu = e => { const [st, n, v] = e.data; if ((st & 0xf0) === 0x90 && v > 0) dispatchEvent(new KeyboardEvent('keydown', { code: ['KeyR', 'KeyD', 'Space', 'Digit1', 'Digit2', 'Digit3'][n % 6] })); }, relie = () => m.inputs.forEach(i => { i.onmidimessage = lu; }); relie(); m.onstatechange = relie; }).catch(() => { }); };
const lanceDrop = () => { if (t - dernierDrop < 4) return; dernierDrop = t; X.drop = 1; X.flash = 1; X.dropNeuf = true; };
function scene(oui) { if (oui && !enScene) { attendDj = true; noirVoulu = true; noir = 1; midi(); } enScene = oui; // le spectacle s'ouvre sur le 2027 dans le noir : le DJ lance avec espace
  document.body.classList.toggle('mu-scene', oui); if (oui) document.documentElement.requestFullscreen?.().catch(() => { }); else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => { }); }
addEventListener('keydown', e => { if (e.code === 'Escape' && enScene) scene(false); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && enScene) scene(false); });
ecran.addEventListener('dblclick', () => scene(!enScene));
const g = vue.getContext('2d'); let av = performance.now(), t = 0, calme = { b: 0, m: 0, a: 0, k: 0, phase: .99, temps: 0, n1: 3, n2: 5 };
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
  const sil = !!(oreille && show && u.silence); if (sil !== etaitSilence) { etaitSilence = sil; if (!attendDj) noirVoulu = sil; }
  noir += ((noirVoulu ? 1 : 0) - noir) * Math.min(1, dt / .9); if (Math.abs(noir - (noirVoulu ? 1 : 0)) < .002) noir = noirVoulu ? 1 : 0;
  image(S, g, { ...u, t, dt, sec: X, noir }, { duo, dj }); X.dropNeuf = false;
  if (fondu) { fondu.a = Math.min(1, fondu.a + dt / 1.6); const c2 = fondu.c ||= Object.assign(document.createElement('canvas'), { width: LARGEUR, height: HAUTEUR }); image(fondu.S, c2.getContext('2d'), { ...u, t, dt: 0, sec: X, noir }, { duo, dj }); g.globalAlpha = fondu.a * fondu.a * (3 - 2 * fondu.a); g.drawImage(c2, 0, 0); g.globalAlpha = 1; if (fondu.a >= 1) { S = fondu.S; fondu = null; } }
  const avecEffet = effet && GL && noir < .99; vue.classList.toggle('cache', !!avecEffet); GL?.c.classList.toggle('cache', !avecEffet);
  if (avecEffet) { const q = 1 - noir; GL.passe(vue, AMBIANCES[k].effet, { ...u, b: u.b * q, m: u.m * q, a: u.a * q, k: u.k * q, t }); } }
majEffet(); k = null; await change('fete'); requestAnimationFrame(boucle); for (const c of Object.keys(AMBIANCES)) await pret(c); // les deux autres se peignent d'avance, pour des fondus sans attente
