// Orchestre de l'Olympe. Tout est synthétisé : lyre et cithare (cordes pincées simulées), aulos, syrinx, salpinx, conque,
// chœur, tympanon, crotales, bronze. Les bruits de la nature suivent le pouvoir de chacun.
// Tout est accordé sur La, pour que les signatures se fondent dans la musique.
let cx, sortie, effets, cible, envoi, musique, envoiM, salle, bruitB, muet = false, amb = null;
try { muet = localStorage.getItem('arena.muet') === '1'; } catch { }
const VOL = .85, attente = [], enAttente = [];
export function demarre() {
  // Safari met le contexte en « interrupted » (pas « suspended ») quand on quitte le navigateur : on relance tout état qui n'est pas « running », avec un son muet joué dans le geste, et on recrée un contexte fermé
  if (cx && cx.state === 'closed') cx = null;
  if (cx) { if (cx.state !== 'running') { cx.resume?.().catch(() => { }); try { const s = cx.createBufferSource(); s.buffer = cx.createBuffer(1, 1, 22050); s.connect(cx.destination); s.start(0); } catch { } } return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  cx = new A(); const sr = cx.sampleRate; cx.onstatechange = () => { if (cx.state === 'running') enAttente.splice(0).forEach(f => f()); }; sortie = cx.createGain(); sortie.gain.value = muet ? 0 : VOL;
  const comp = cx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .18; const lim = cx.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08; const fin = cx.createGain(); fin.gain.value = .86; sortie.connect(comp).connect(lim).connect(fin).connect(cx.destination); 
  musique = cx.createGain(); musique.gain.value = base(); musique.connect(sortie); envoiM = cx.createGain(); envoiM.gain.value = base(); effets = cx.createGain(); effets.gain.value = vol.effets; effets.connect(sortie);
  bruitB = cx.createBuffer(1, sr * 2, sr); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // résonance d'un temple de pierre : écho diffus de deux secondes et demie, aigus absorbés
  const r = cx.createConvolver(), b = cx.createBuffer(2, sr * 2.5, sr), g = cx.createGain(); for (let c = 0; c < 2; c++) { const q = b.getChannelData(c); let y = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length, k = .62 - t * .5; y += ((Math.random() * 2 - 1) - y) * k; q[i] = y * (1 - t) ** 3.2 * Math.min(1, i / (sr * .012)); } } r.buffer = b;
  salle = cx.createGain(); g.gain.value = .8; envoi = cx.createGain(); envoi.gain.value = vol.effets; envoi.connect(salle); cible = effets; envoiE = envoi; salle.connect(r).connect(g).connect(sortie); envoiM.connect(salle); attente.splice(0).forEach(f => f());
  // les cordes sont calculées d'avance, une par une, pour ne jamais ralentir le jeu
  const l = [...[69, 73, 76, 81, 57, 64, 85, 88, 93, 61, 74, 71, 67, 66, 72, 70, 79, 83, 97].map(m => [m, 0]), ...[45, 52, 43, 57, 50, 48, 46, 64, 69].map(m => [m, 1])], p = () => { const x = l.shift(); if (x && cx) { corde(...x); setTimeout(p, 25); } }; setTimeout(p, 400);
}
// Le navigateur ne laisse jouer le son qu'après un geste sur la page. On prépare tout dès l'arrivée (il joue tout de suite si le navigateur l'accepte), et chaque geste, retour sur l'onglet ou retour en arrière relance le son s'il s'est endormi.
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, demarre, { capture: true, passive: true });
for (const e of ['pageshow', 'focus']) addEventListener(e, () => cx && demarre()); document.addEventListener('visibilitychange', () => !document.hidden && cx && demarre());
// En changeant de page, couper le son net fait un petit craquement : on l'éteint d'abord en fondu, puis on endort le contexte. Au retour (page gardée en mémoire), il se rallume.
const eteint = () => { if (!cx || !sortie) return; const t = cx.currentTime; musique.gain.cancelScheduledValues(t); musique.gain.setValueAtTime(musique.gain.value, t); musique.gain.linearRampToValueAtTime(0, t + .25); sortie.gain.cancelScheduledValues(t); sortie.gain.setValueAtTime(sortie.gain.value, t + .2); sortie.gain.linearRampToValueAtTime(0, t + .32); setTimeout(() => cx.state === 'running' && cx.suspend?.().catch(() => { }), 380); }; // le bruit du bouton touché a le temps de sonner
addEventListener('olympe:depart', eteint); addEventListener('pagehide', eteint);
addEventListener('olympe:reste', () => rallume()); addEventListener('pageshow', e => e.persisted && rallume());
const rallume = () => { if (cx && sortie) { cx.resume?.().catch(() => { }); const t = cx.currentTime; sortie.gain.cancelScheduledValues(t); sortie.gain.setValueAtTime(0, t); sortie.gain.linearRampToValueAtTime(muet ? 0 : VOL, t + .3); musique.gain.cancelScheduledValues(t); musique.gain.linearRampToValueAtTime(base(), t + .5); } };
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } // iPhone : jouer même quand le bouton silencieux est mis
setTimeout(() => { try { demarre(); } catch { } }, 0);
export const estMuet = () => muet;
// réglages de volume gardés sur l'ordinateur : musique (avec le paysage) et combat
const vol = { musique: .5, effets: .75 }; let envoiE; try { Object.assign(vol, JSON.parse(localStorage.getItem('arena.volumes')) || {}); } catch { }
const base = () => vol.musique * (amb?.mode === 'combat' ? .34 : .62); // en combat, la musique passe nettement derrière les coups
const suitMusique = (v, t, k) => { for (const g of [musique.gain, envoiM.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(v, t, k); } };
export const volume = n => vol[n];
export function regleVolume(n, v) { vol[n] = v; try { localStorage.setItem('arena.volumes', JSON.stringify(vol)); } catch { } if (!cx) return; if (n === 'musique') suitMusique(base(), cx.currentTime, .05); else for (const g of [effets.gain, envoiE.gain]) g.setTargetAtTime(v, cx.currentTime, .05); }
export function coupe(v) { muet = v; try { localStorage.setItem('arena.muet', v ? '1' : '0'); } catch { } if (cx) sortie.gain.setTargetAtTime(v ? 0 : VOL, cx.currentTime, .05); }

// ---------- outils ----------
const hz = m => 440 * 2 ** ((m - 69) / 12), al = (a, b) => a + Math.random() * (b - a), choix = l => l[Math.random() * l.length | 0];
const T = dt => cx.currentTime + Math.max(0, dt);
// enveloppe attaque, tenue, chute ; w = part envoyée dans la résonance
function env(t, v, a, d, r, { dest = cible, w = .25, pan = 0 } = {}) {
  const g = cx.createGain(), p = g.gain; p.setValueAtTime(.0001, t); p.linearRampToValueAtTime(v, t + a); p.setValueAtTime(v, t + a + d); p.exponentialRampToValueAtTime(.0001, t + a + d + r);
  let s = g; if (pan && cx.createStereoPanner) { s = cx.createStereoPanner(); s.pan.value = pan; g.connect(s); } s.connect(dest); if (w) { const e = cx.createGain(); e.gain.value = w; s.connect(e).connect(dest === musique ? envoiM : envoi); } return g;
}
const filtre = (type, f, q = 1) => { const b = cx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
function osc(type, f, t, fin, vers) { const o = cx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); vers.forEach?.((v) => o.connect(v)) ?? o.connect(vers); o.start(t); o.stop(fin + .05); return o; }
function module(param, t, fin, f, prof, retard = 0) { const l = cx.createOscillator(), g = cx.createGain(); l.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(prof, t + retard + .12); l.connect(g).connect(param); l.start(t); l.stop(fin + .05); }
// souffle filtré : f peut glisser en plusieurs étapes [f0, f1, f2…] sur la durée
function souffle(dt, d, { v = .3, f = 1000, q = 1, type = 'bandpass', a = .01, r = .1, ...o } = {}) {
  const t = T(dt), s = cx.createBufferSource(), b = filtre(type, 1000, q), l = [].concat(f); s.buffer = bruitB; s.loop = true; b.frequency.setValueAtTime(l[0], t); l.slice(1).forEach((x, i) => b.frequency.exponentialRampToValueAtTime(x, t + (a + d + r) * (i + 1) / (l.length - 1)));
  const e = env(t, v, a, d, r, o); s.connect(b).connect(e); s.start(t, Math.random() * 1.5); s.stop(t + a + d + r + .05); return e;
}

// ---------- instruments antiques ----------
const cordes = new Map();
// corde pincée (Karplus-Strong) : une vraie vibration de corde, calculée une fois par note
function corde(m, long) {
  const k = m + (long ? 'c' : 'l'); if (cordes.has(k)) return cordes.get(k); const sr = cx.sampleRate, f = hz(m), N = sr / f, R = Math.ceil(N - .38), g = R + .38 - N, dur = long ? 2.6 : 1.9, b = cx.createBuffer(1, sr * dur, sr), d = b.getChannelData(0), z = new Float32Array(R); let y = 0;
  for (let i = 0; i < z.length; i++) { y += ((Math.random() * 2 - 1) - y) * (long ? .38 : .62); z[i] = y; } const pin = Math.max(1, R * .23 | 0); const z0 = z.slice(); for (let i = 0; i < z.length; i++) z[i] = z0[i] - z0[(i + pin) % z.length] * .7;
  const perte = .5 ** (1 / (f * (long ? .62 : .42))); let p = 0, pr = 0; for (let i = 0; i < d.length; i++) { const a = z[p], x = a * (1 - g) + z[(p + 1) % R] * g; // lecture entre deux échantillons : c'est ce qui donne la note juste
    d[i] = a; z[p] = (x * .62 + pr * .38) * perte; pr = x; p = (p + 1) % R; }
  let mx = 0; for (const x of d) mx = Math.max(mx, Math.abs(x)); const fin = sr * .08; for (let i = 0; i < d.length; i++) d[i] *= .95 / mx * Math.min(1, (d.length - i) / fin); cordes.set(k, b); return b;
}
function pince(m, dt, v, long, o = {}) { const t = T(dt), s = cx.createBufferSource(), d = o.d || (long ? 2.4 : 1.7); s.buffer = corde(m, long); const e = env(t, v, .002, d * .3, d * .7, { w: .4, ...o }), c = filtre('peaking', long ? 210 : 420, 1.1); c.gain.value = 5; s.connect(c).connect(e); s.start(t); s.stop(t + d + .1); }
const lyre = (m, dt = 0, v = .4, o) => pince(m, dt, v, false, o), cithare = (m, dt = 0, v = .45, o) => pince(m, dt, v, true, o);
const egrene = (l, dt = 0, pas = .06, v = .34, f = lyre) => l.forEach((m, i) => f(m, dt + i * pas, v * (.8 + .2 * i / l.length), { pan: -.35 + .7 * i / l.length }));
// aulos : double hautbois, deux tuyaux légèrement désaccordés
function aulos(m, dt, d, v = .16, o = {}) {
  const t = T(dt), fin = t + d + .22, e = env(t, v, .045, Math.max(.01, d - .05), .18, { w: .35, ...o }), s = cx.createGain(); for (const [f, q, g] of [[720, 1.6, 1], [1350, 3, .9], [2700, 4, .35]]) { const b = filtre('bandpass', f, q), k = cx.createGain(); k.gain.value = g; s.connect(b).connect(k).connect(e); }
  for (const c of [-5, 6]) { const a = osc('sawtooth', hz(m) * .975, t, fin, s); a.detune.value = c; a.frequency.exponentialRampToValueAtTime(hz(m), t + .06); if (o.vers) a.frequency.exponentialRampToValueAtTime(hz(o.vers), t + d); module(a.detune, t, fin, 5.4, 16, .18); } souffle(dt, d * .7, { v: v * .12, f: 2600, q: 1.2, w: .2, dest: o.dest });
}
// syrinx : flûte de Pan, beaucoup d'air, attaque soufflée
function syrinx(m, dt, d, v = .2, o = {}) {
  const t = T(dt), f = hz(m), fin = t + d + .25, e = env(t, v, .05, Math.max(.01, d - .06), .22, { w: .55, ...o }); for (const [k, g] of [[1, 1], [3, .13], [2, .05]]) { const q = cx.createGain(); q.gain.value = g; q.connect(e); const a = osc('sine', f * k, t, fin, q); module(a.detune, t, fin, 4.9, 14, .22); if (o.vers) a.frequency.exponentialRampToValueAtTime(hz(o.vers) * k, t + d); }
  souffle(dt, d, { v: v * .55, f, q: 14, a: .02, r: .15, w: .5, dest: o.dest }); souffle(dt, .03, { v: v * .35, f: f * 2.4, q: 2, a: .004, r: .05, dest: o.dest });
}
// salpinx : trompette de bronze des hérauts ; le timbre s'ouvre avec le souffle
function salpinx(m, dt, d, v = .16, o = {}) {
  const t = T(dt), f = hz(m), fin = t + d + .2, e = env(t, v, .035, Math.max(.01, d - .04), .17, { w: .5, ...o }), b = filtre('lowpass', f * 1.5, .9); b.frequency.setValueAtTime(f * 1.4, t); b.frequency.exponentialRampToValueAtTime(Math.min(9000, f * 7), t + .07); b.frequency.exponentialRampToValueAtTime(f * 3.6, t + .07 + d); b.connect(e);
  for (const c of [-7, 0, 8]) { const a = osc('sawtooth', f * .97, t, fin, b); a.detune.value = c; a.frequency.exponentialRampToValueAtTime(f, t + .05); if (d > .35) module(a.detune, t, fin, 5.2, 13, .25); }
}
// conque marine des tritons
function conque(m, dt, d, v = .3, o = {}) { const t = T(dt), f = hz(m), fin = t + d + .5, e = env(t, v, .22, Math.max(.01, d - .2), .45, { w: .7, ...o }), b = filtre('lowpass', f * 2, 1.4); b.frequency.setValueAtTime(f * 1.3, t); b.frequency.linearRampToValueAtTime(f * 4.2, t + d * .6); b.frequency.linearRampToValueAtTime(f * 1.6, t + d + .4); b.connect(e); for (const [k, g] of [[1, 1], [1.004, .7], [2.003, .3]]) { const q = cx.createGain(); q.gain.value = g; q.connect(b); const a = osc(k < 2 ? 'sawtooth' : 'triangle', f * k * .93, t, fin, q); a.frequency.exponentialRampToValueAtTime(f * k, t + .3); module(a.detune, t, fin, 4.2, 9, .4); } souffle(dt, d, { v: v * .16, f: 700, q: .8, a: .2, r: .3, w: .4, dest: o.dest }); }
// chœur divin : voyelle « a » ou « o » faite de résonances de la voix
function choeur(l, dt, d, v = .12, o = {}) {
  const t = T(dt), a = o.a ?? .28, fin = t + d + .9, e = env(t, v, a, Math.max(.01, d - a), .8, { w: .9, ...o }), F = o.voy === 'o' ? [[430, 5, 1], [820, 7, .6], [2500, 9, .1]] : [[700, 5, 1], [1130, 7, .75], [2650, 9, .22]], s = cx.createGain(); for (const [f, q, g] of F) { const b = filtre('bandpass', f, q), k = cx.createGain(); k.gain.value = g * 2.2; s.connect(b).connect(k).connect(e); }
  for (const m of l) for (const c of [-11, 2, 12]) { const q = osc('sawtooth', hz(m), t, fin, s); q.detune.value = c + al(-3, 3); module(q.detune, t, fin, al(4.4, 5.8), 17, .3); }
}
// métal frappé : partiels inharmoniques du bronze
function bronze(f, dt, d, v = .2, o = {}) { const t = T(dt); [[1, 1], [2.02, .62], [2.74, .5], [4.07, .3], [5.43, .22], [8.2, .1]].forEach(([k, g]) => { if (f * k > 15000) return; const e = env(t, v * g, .002, .004, d / k ** .55, { w: .5, ...o }); osc('sine', f * k, t, t + d / k ** .55, e); }); souffle(dt, .004, { v: v * .7, f: Math.min(9000, f * 6), q: .8, a: .001, r: .03, ...o }); }
const crotale = (m, dt, v = .1, o) => bronze(hz(m), dt, 1.1, v, o);
const sistre = (dt, v = .12, o) => [0, .035, .07, .1].forEach((t, i) => souffle(dt + t, .004, { v: v * (1 - i * .18), f: 7200 + i * 600, q: 3, a: .002, r: .05, ...o }));
// tympanon : doum (centre de la peau), tek (bord)
function doum(dt, v = .5, f = 88, o = {}) { const t = T(dt), e = env(t, v, .003, .02, .38, { w: .22, ...o }), a = osc('sine', f * 2.1, t, t + .45, e); a.frequency.exponentialRampToValueAtTime(f, t + .06); a.frequency.exponentialRampToValueAtTime(f * .82, t + .4); souffle(dt, .006, { v: v * .55, f: 520, q: .9, a: .001, r: .05, ...o }); }
function tek(dt, v = .25, o = {}) { const t = T(dt), e = env(t, v * .5, .001, .004, .09, { w: .25, ...o }); osc('triangle', 420, t, t + .1, e); souffle(dt, .004, { v, f: 2500, q: 1.1, a: .001, r: .06, w: .25, ...o }); }

// ---------- la nature et les bêtes ----------
// gorge animale : son rugueux (battement rapide) passé dans la forme d'une gueule
function gorge(dt, d, { f = 90, f2 = 60, v = .4, rug = 28, gueule = [500, 1100], a = .06, r = .25, w = .4, haleine = .5 } = {}) {
  const t = T(dt), fin = t + a + d + r, e = env(t, v, a, d, r, { w }), s = cx.createGain(), am = cx.createGain(); am.gain.value = .6; module(am.gain, t, fin, rug, .4); am.connect(e); for (const [i, g] of gueule.entries()) { const b = filtre('bandpass', g * .7, 2.4), k = cx.createGain(); k.gain.value = i ? .8 : 1.5; b.frequency.setValueAtTime(g * .6, t); b.frequency.linearRampToValueAtTime(g * 1.15, t + a + d * .35); b.frequency.linearRampToValueAtTime(g * .6, fin); s.connect(b).connect(k).connect(am); }
  for (const c of [1, 1.013, .5]) { const o = osc('sawtooth', f * c, t, fin, s); o.frequency.linearRampToValueAtTime(f * c * 1.18, t + a + d * .25); o.frequency.exponentialRampToValueAtTime(f2 * c, fin); module(o.detune, t, fin, al(9, 13), 35); } if (haleine) { const b = cx.createBufferSource(); b.buffer = bruitB; b.loop = true; const g = cx.createGain(); g.gain.value = haleine; b.connect(g).connect(s); b.start(t); b.stop(fin); }
}
const N = {
  tonnerre(dt = 0, v = .8) { souffle(dt, .03, { v: v * .6, f: [7000, 2500], q: .5, a: .002, r: .1, w: .5 }); souffle(dt + .05, .25, { v: v * 1.1, f: [420, 130, 70], q: .5, type: 'lowpass', a: .03, r: 1.7, w: .7 }); for (let i = 0; i < 6; i++) souffle(dt + .2 + i * .2 + al(0, .1), .05, { v: v * .7 * (1 - i * .13), f: [260, 90], q: .7, type: 'lowpass', a: .03, r: .35, w: .5 }); },
  vagues(dt = 0, v = .4, d = 1.6) { souffle(dt, d * .2, { v, f: [260, 900, 2600, 900], q: .5, a: d * .4, r: d * .6, w: .3 }); souffle(dt + d * .4, .1, { v: v * .45, f: [5200, 3200], q: .6, a: .15, r: d * .55, w: .3 }); },
  bulles(dt = 0, n = 10, d = .9, v = .12) { for (let i = 0; i < n; i++) { const t = T(dt + Math.random() * d), f = al(420, 1300), e = env(t, v * al(.5, 1), .004, .01, .07, { w: .35, pan: al(-.6, .6) }); osc('sine', f, t, t + .1, e).frequency.exponentialRampToValueAtTime(f * 1.9, t + .08); } },
  feu(dt = 0, d = 1.1, v = .35) { souffle(dt, d * .5, { v: v * .7, f: [300, 900, 420], q: .6, a: d * .15, r: d * .45, w: .2 }); for (let i = 0; i < 22 * d; i++) souffle(dt + Math.random() * d, .002, { v: v * al(.3, 1.1), f: al(1500, 5200), q: 3, a: .001, r: al(.01, .04), w: .15, pan: al(-.6, .6) }); },
  vent(dt = 0, d = .6, v = .4, l = [350, 1600, 500]) { souffle(dt, d * .2, { v, f: l, q: 3.2, a: d * .4, r: d * .5, w: .4 }); souffle(dt, d * .2, { v: v * .4, f: l.map(x => x * 2.1), q: 5, a: d * .4, r: d * .5, w: .4 }); },
  ailes(dt = 0, n = 3, pas = .17, v = .4) { for (let i = 0; i < n; i++) souffle(dt + i * pas, .03, { v: v * (1 - i * .1), f: [300, 1100, 380], q: .9, a: .05, r: .09, w: .2, pan: i % 2 ? .3 : -.3 }); },
  hibou(dt = 0, v = .22) { for (const [t, d] of [[0, .11], [.24, .34]]) { const x = T(dt + t), e = env(x, v, .05, d, .14, { w: .7 }), o = osc('sine', 392, x, x + d + .25, e); o.frequency.linearRampToValueAtTime(415, x + .07); o.frequency.linearRampToValueAtTime(370, x + d + .15); module(o.detune, x, x + d + .2, 7, 14); souffle(dt + t, d, { v: v * .25, f: 400, q: 8, a: .04, r: .1, w: .5 }); } },
  loup(dt = 0, d = 1.3, v = .2) { const t = T(dt), e = env(t, v, .18, d * .6, d * .45, { w: .9 }), b = filtre('bandpass', 820, 1.3); b.connect(e); for (const [ty, g] of [['triangle', 1], ['sawtooth', .22]]) { const q = cx.createGain(); q.gain.value = g; q.connect(b); const o = osc(ty, 330, t, t + d * 1.1 + .2, q); o.frequency.exponentialRampToValueAtTime(659, t + d * .28); o.frequency.setValueAtTime(659, t + d * .6); o.frequency.exponentialRampToValueAtTime(415, t + d * 1.1); module(o.detune, t, t + d * 1.1, 5.5, 22, .3); } },
  colombes(dt = 0, v = .13) { for (const t of [0, .26, .6]) { const x = T(dt + t), e = env(x, v, .05, .08, .13, { w: .5 }), o = osc('sine', 466, x, x + .3, e); o.frequency.linearRampToValueAtTime(554, x + .09); o.frequency.linearRampToValueAtTime(440, x + .25); module(o.detune, x, x + .28, 26, 60); } },
  mouettes(dt = 0, v = .07) { for (const t of [0, .28, .52]) { const x = T(dt + t), e = env(x, v, .03, .06, .13, { w: .8, pan: .4 }), b = filtre('bandpass', 2100, 2); b.connect(e); const o = osc('sawtooth', 1150, x, x + .25, b); o.frequency.linearRampToValueAtTime(1500, x + .06); o.frequency.exponentialRampToValueAtTime(920, x + .22); } },
  paon(dt = 0, v = .12) { for (const t of [0, .42]) { const x = T(dt + t), e = env(x, v, .05, .12, .2, { w: .7 }), b = filtre('bandpass', 1500, 1.6); b.connect(e); for (const k of [1, 1.01]) { const o = osc('sawtooth', 620 * k, x, x + .4, b); o.frequency.exponentialRampToValueAtTime(988 * k, x + .13); o.frequency.exponentialRampToValueAtTime(659 * k, x + .36); } } },
  grillons(dt = 0, d = 1, v = .05) { for (let t = 0; t < d; t += .31) for (let i = 0; i < 4; i++) { const x = T(dt + t + i * .036), e = env(x, v, .006, .008, .014, { w: .3, pan: -.4 }); osc('sine', 4300, x, x + .04, e); } },
  serpent(dt = 0, d = .9, v = .26) { souffle(dt, d * .5, { v, f: [4200, 6800, 5000], q: 1.6, a: d * .2, r: d * .4, w: .35 }); for (let t = 0; t < d; t += .034) souffle(dt + t, .003, { v: v * .5 * Math.sin(t / d * 3.14), f: 3600, q: 5, a: .002, r: .018, w: .2 }); },
  enclume(dt = 0, v = .3, f = 784) { bronze(f, dt, 1.3, v); bronze(f * 1.503, dt, .9, v * .5); souffle(dt, .003, { v: v * 1.2, f: 4200, q: .7, a: .001, r: .04 }); },
  epees(dt = 0, v = .16) { bronze(1318, dt, .7, v); bronze(1975, dt + .02, .5, v * .7); souffle(dt, .05, { v, f: [5200, 8200], q: 3, a: .004, r: .22, w: .5 }); },
  galop(dt = 0, n = 2, v = .34) { for (let i = 0; i < n; i++) for (const [t, k] of [[0, .7], [.085, .85], [.17, 1]]) { souffle(dt + i * .36 + t, .006, { v: v * k, f: 420, q: 1.4, a: .002, r: .05, w: .2 }); doum(dt + i * .36 + t, v * .5 * k, 105); } },
  cheval(dt = 0, v = .2) { const t = T(dt), e = env(t, v, .05, .5, .35, { w: .6 }), am = cx.createGain(), b = filtre('bandpass', 1500, 1.1), b2 = filtre('bandpass', 2700, 2); am.gain.value = .6; module(am.gain, t, t + .95, 13, .4, .1); am.connect(e); b.connect(am); b2.connect(am); for (const k of [1, 1.008]) { const o = osc('sawtooth', 760 * k, t, t + .95, b); o.connect(b2); o.frequency.linearRampToValueAtTime(1180 * k, t + .16); o.frequency.exponentialRampToValueAtTime(430 * k, t + .9); module(o.detune, t, t + .9, 13, 90, .1); } souffle(dt + .75, .15, { v: v * .9, f: 900, q: .8, a: .03, r: .2 }); },
  pierres(dt = 0, n = 7, d = .6, v = .4) { for (let i = 0; i < n; i++) { const t = dt + d * (i / n) ** 1.3; souffle(t, .02, { v: v * (1 - i / n * .6), f: [al(500, 1400), al(160, 320)], q: 1.1, a: .003, r: al(.06, .16), w: .35, pan: al(-.6, .6) }); if (i % 2) doum(t, v * .5, al(60, 100)); } },
  oiseau(dt = 0, v = .05, pan = 0) { const n = 2 + Math.random() * 4 | 0, b = al(2300, 3600); for (let i = 0; i < n; i++) { const t = T(dt + i * al(.09, .14)), e = env(t, v, .012, .02, .05, { w: .6, pan, dest: musique }), o = osc('sine', b * al(.9, 1.15), t, t + .1, e); o.frequency.exponentialRampToValueAtTime(b * al(.85, 1.35), t + .07); } }
};

// ---------- signatures : un instrument, un motif, un souffle de pouvoir ----------
const motif = ({ i = 'lyre', n = [], c, v = 'a', b = [], d = [], N: l = [] }) => { const J = { lyre: (m, t) => lyre(m, t, .4), cithare: (m, t) => cithare(m, t, .42), syrinx: (m, t) => syrinx(m, t, .2, .17), aulos: (m, t) => aulos(m, t, .2, .14), salpinx: (m, t) => salpinx(m, t, .26, .15), crotale: (m, t) => crotale(m, t, .07), conque: (m, t) => conque(m, t, .6, .26) }; for (const [m, t] of n) J[i](m, t); if (c) choeur(c, .25, 1.2, .12, { voy: v }); for (const [f, t] of b) bronze(f, t, 1.8, .24); for (const t of d) doum(t, .5, 66); for (const [k, ...a] of l) N[k](...a); };
const suite = (l, pas = .12, t0 = 0) => l.map((m, i) => [m, t0 + i * pas]);
const AIRS = {
  hestia: { i: 'lyre', n: suite([57, 64, 69, 73], .2), c: [57, 64, 69], N: [['feu', 0, 1.5, .34]] }, demeter: { i: 'aulos', n: suite([62, 66, 69, 74], .22), N: [['grillons', 0, 1.2, .05], ['vent', 0, 1, .2, [500, 1500, 600]]] }, dionysos: { i: 'aulos', n: [[69, 0], [71, .14], [72, .28], [76, .42], [72, .66], [69, .8]], d: [0, .28, .42, .66, .94], N: [['bulles', .1, 12, 1]] }, eros: { i: 'lyre', n: suite([76, 81, 85, 88], .11), N: [['colombes', .4, .1], ['ailes', 0, 3, .14, .2]] }, hecate: { i: 'cithare', n: [[45, 0], [46, .4], [51, .8]], c: [57, 58, 64], v: 'o', N: [['loup', .2, 1.2, .16], ['feu', 0, 1, .2]] },
  nyx: { i: 'syrinx', n: suite([69, 68, 64, 57], .28), c: [45, 52, 56], v: 'o', N: [['hibou', .3, .18]] }, hypnos: { i: 'lyre', n: suite([76, 74, 69, 66, 62], .26), c: [50, 57, 62], v: 'o', N: [['vent', 0, 1.4, .18, [260, 700, 300]]] }, thanatos: { i: 'cithare', n: suite([57, 53, 50, 45], .32), b: [[98, .1]], c: [45, 50], v: 'o', N: [['ailes', .2, 3, .26, .26]] }, nemesis: { i: 'salpinx', n: [[57, 0], [57, .2], [63, .4]], b: [[146, .6], [220, .62]], d: [0, .2, .4] }, nike: { i: 'salpinx', n: [[69, 0], [73, .16], [76, .32], [81, .5]], c: [69, 73, 76], N: [['ailes', 0, 4, .14, .28]] },
  iris: { i: 'crotale', n: suite([81, 83, 85, 88, 90, 93, 95], .1), c: [69, 76, 81], N: [['bulles', .2, 8, .8]] }, pan: { i: 'syrinx', n: [[74, 0], [76, .12], [79, .24], [81, .4], [79, .58], [74, .74]], N: [['grillons', 0, 1, .05], ['galop', .3, 2, .2]] }, asclepios: { i: 'lyre', n: suite([64, 69, 71, 76], .18), c: [57, 64, 69], N: [['serpent', .1, .9, .16]] }, gaia: { i: 'conque', n: [[38, 0], [45, .5]], c: [45, 52, 57], v: 'o', d: [0, .3, .6], N: [['pierres', 0, 9, 1.1, .4]] }, cronos: { i: 'cithare', n: suite([45, 44, 40, 33], .3), b: [[73, .1]], d: [0, .6, 1.2], N: [['epees', .5, .18]] },
  promethee: { i: 'salpinx', n: [[57, .1], [64, .3], [69, .5]], N: [['feu', 0, 1.6, .4], ['enclume', .5, .16]] }, atlas: { i: 'conque', n: [[36, 0], [43, .6]], d: [0, .35, .7, 1.05], b: [[82, .2]], N: [['pierres', .3, 8, .9, .4]] }, socrate: { i: 'aulos', n: [[62, 0], [64, .2], [67, .4], [73, .62]], N: [['bulles', .3, 6, .6]] }, platon: { i: 'lyre', n: suite([57, 64, 69, 76, 81], .17), c: [57, 69], b: [[220, .3]] }, aristote: { i: 'cithare', n: [[57, 0], [61, .25], [64, .5]], b: [[330, .76]], N: [['pierres', .5, 4, .4, .2]] }, diogene: { i: 'aulos', n: [[57, 0], [56, .14], [57, .28], [50, .5]], d: [0, .28, .5], N: [['pierres', .2, 5, .6, .3]] },
  pythagore: { i: 'lyre', n: suite([57, 69, 76, 81], .2), b: [[220, 0], [330, .3], [440, .6]] }, epicure: { i: 'syrinx', n: suite([69, 73, 74, 76], .16), N: [['oiseau', .1, .1], ['oiseau', .6, .1], ['grillons', 0, 1, .04]] }, heraclite: { i: 'cithare', n: [[50, 0], [57, .2], [50, .5], [58, .7]], N: [['vagues', 0, .4, 1.3], ['feu', .5, 1, .3]] }, archimede: { i: 'cithare', n: suite([57, 62, 66, 69], .1), b: [[523, .42], [784, .56]], N: [['bulles', 0, 14, .9], ['enclume', .7, .16]] }, hypatie: { i: 'crotale', n: suite([76, 81, 83, 88], .22), c: [57, 64, 71], b: [[165, .1]] },
  daidalos: { i: 'cithare', n: suite([50, 57, 56, 62], .2), N: [['enclume', .1, .16], ['enclume', .5, .2], ['pierres', .3, 6, .6, .3]] }, icare: { i: 'syrinx', n: [[69, 0], [74, .14], [78, .28], [81, .42], [86, .6], [74, .9], [62, 1.05]], N: [['ailes', 0, 4, .15, .3], ['feu', .6, .8, .26]] },
  pilier: { i: 'aulos', n: [[64, 0], [67, .16], [69, .32], [72, .5], [69, .74]], d: [0, .32, .5, .74], N: [['bulles', .1, 10, .9]] }, comique: { i: 'syrinx', n: [[72, 0], [76, .1], [79, .2], [84, .3], [79, .46], [72, .62]], N: [['tic', 0, 4, .1]] }, penseur: { i: 'lyre', n: suite([55, 62, 67, 71, 74], .2), c: [55, 62, 67], N: [['vent', 0, 1.2, .1]] }, bourre: { i: 'salpinx', n: [[60, 0], [64, .14], [67, .28], [72, .42], [67, .6]], N: [['tic', 0, 3, .12], ['bulles', .3, 6, .5]] }, dragueur: { i: 'lyre', n: suite([69, 73, 76, 81, 85], .12), c: [69, 73, 76], N: [['colombes', .3, .1]] },
  midas: { i: 'lyre', n: suite([72, 76, 79, 84, 88, 91, 96], .09), c: [72, 76, 79, 84], N: [['pierres', .5, 2, .2, .2]] },
  janus: { i: 'cithare', n: suite([57, 64, 69, 72, 76, 72, 69, 64, 57], .11), c: [57, 64, 69], N: [['pierres', .1, 3, .3, .3]] },
  or_aphrodite: { i: 'lyre', n: suite([69, 76, 81, 85, 88, 93], .1), c: [69, 73, 76, 81], N: [['colombes', .3, .1], ['vent', 0, 1.2, .2, [500, 1800, 700]]] },
  sirene: { i: 'lyre', n: suite([64, 69, 76], .3), c: [69, 73, 76, 81], N: [['vagues', 0, .3, 1.6]] }, chiron: { i: 'salpinx', n: [[57, .1], [64, .3], [69, .5]], N: [['galop', 0, 3, .34], ['cheval', .5, .12]] }, typhon: { i: 'conque', n: [[31, 0], [32, .5]], d: [0, .4, .8], N: [['tonnerre', .1, .7], ['serpent', 0, 1.3, .28], ['feu', .4, 1.2, .4]] }, nino: { i: 'salpinx', n: [[76, 0], [76, .1], [81, .2]], d: [0, .2, .4] }, salome: { i: 'cithare', n: [[45, 0], [52, .3]], N: [['enclume', .1, .3], ['enclume', .4, .34], ['feu', 0, 1, .3]] }, gaspard: { i: 'aulos', n: suite([57, 62, 66, 69], .18), N: [['feu', 0, 1.2, .26]] }
};
const PERSO = {
  tonnerre() { N.tonnerre(0, .75); salpinx(57, .1, .2); salpinx(64, .32, .2); salpinx(69, .54, .75, .18); salpinx(64, .54, .75, .1); choeur([57, 64, 69], .3, 1.1, .13); },
  plumes() { N.paon(.05); egrene([69, 73, 76, 81, 85, 88], 0, .075, .36); cithare(45, 0, .4); [88, 93, 97].forEach((m, i) => crotale(m, .5 + i * .1, .06)); },
  vague() { N.vagues(0, .5, 1.9); conque(45, .05, 1.1, .34); conque(52, .4, .9, .2); N.mouettes(.7); },
  egide() { N.hibou(0); bronze(220, .5, 1.9, .3); bronze(330, .52, 1.5, .18); salpinx(64, .62, .5, .12); salpinx(69, .62, .5, .12); },
  guerre() { [0, .17, .34, .43, .52].forEach((t, i) => doum(t, .5 + i * .07, 70)); N.epees(.08); N.epees(.36, .12); N.feu(.3, 1, .32); salpinx(57, .5, .18, .18); salpinx(58, .7, .6, .2); salpinx(52, .7, .6, .14); },
  soleil() { choeur([57, 64, 69, 73], 0, 1.3, .14, { a: .5 }); egrene([57, 64, 69, 73, 76, 81, 85], 0, .085, .42, cithare); N.grillons(.1, 1.1, .03); crotale(93, .62, .07); },
  lune() { N.loup(.1, 1.3, .15); syrinx(76, 0, .22, .17); syrinx(74, .24, .16, .15); syrinx(69, .42, .8, .18); N.grillons(0, 1.2, .045); lyre(57, 0, .3); },
  vent() { N.vent(0, .9, .34, [400, 2400, 700]); [81, 83, 85, 88, 93].forEach((m, i) => syrinx(m, i * .085, .07, .15)); syrinx(88, .46, .4, .15); N.ailes(.05, 4, .09, .24); },
  charme() { N.vagues(0, .16, 1.8); N.colombes(.5, .1); egrene([69, 76, 81, 85], 0, .13, .36); egrene([83, 81, 76], .58, .15, .32); choeur([73, 76, 81], .15, 1.2, .07); crotale(93, .95, .045); },
  forge() { souffle(0, .1, { v: .3, f: [220, 520, 240], q: .8, a: .16, r: .2 }); N.enclume(.22, .32); N.enclume(.5, .22, 880); N.enclume(.64, .34); N.feu(.1, 1.3, .36); aulos(45, .22, .95, .2); doum(.22, .5, 62); doum(.64, .6, 62); },
  lion() { gorge(0, .75, { f: 105, f2: 62, v: .62, rug: 31, gueule: [520, 1150] }); doum(.1, .6, 64); doum(.5, .7, 58); salpinx(57, .55, .16, .13); salpinx(64, .73, .6, .16); },
  meduse() { N.serpent(0, 1.2, .24); aulos(63, .05, 1, .12, { vers: 62 }); aulos(64, .05, 1, .12, { vers: 65 }); bronze(146, .1, 1.8, .12); choeur([51, 57], .2, .9, .07, { voy: 'o' }); },
  styx() { N.bulles(0, 18, 1.1); N.vagues(0, .2, 1.4); choeur([45, 52, 57], 0, 1.3, .13, { voy: 'o' }); salpinx(64, .5, .14, .14); salpinx(69, .66, .14, .15); salpinx(73, .82, .6, .17); cithare(45, 0, .45); },
  taureau() { gorge(0, .5, { f: 118, f2: 82, v: .5, rug: 19, gueule: [330, 760], haleine: .3 }); N.galop(.2, 3, .36); aulos(57, .25, .2, .15); aulos(60, .47, .2, .15); aulos(57, .69, .5, .17); },
  pegase() { N.cheval(0, .17); N.galop(0, 1, .24); N.ailes(.4, 4, .16, .36); salpinx(69, .42, .14, .12); salpinx(76, .58, .6, .15); lyre(81, .58, .34); },
  lyre() { const l = [[69, 0], [76, .17], [81, .34], [80, .56], [76, .73], [73, .9], [69, 1.12]]; l.forEach(([m, t]) => lyre(m, t, .44)); cithare(45, 0, .42); cithare(52, .56, .3); choeur([57, 61, 64], .25, 1.3, .08, { voy: 'o' }); },
  voyage() { N.vagues(0, .34, 1.8); N.vent(.1, .8, .16, [300, 1100, 420]); cithare(45, 0, .4); lyre(64, .18, .4); lyre(69, .34, .4); lyre(71, .5, .4); lyre(76, .66, .44); lyre(74, .98, .36); N.mouettes(.9, .05); cithare(52, .66, .34); },
  grenade() { N.oiseau(0, .1); syrinx(76, .05, .2, .15); syrinx(81, .28, .3, .16); egrene([69, 72, 76, 81], .1, .07, .32); souffle(.5, .03, { v: .4, f: [900, 200], q: .7, type: 'lowpass', a: .002, r: .3 }); doum(.5, .8, 50); N.bulles(.55, 8, .4, .12); choeur([57, 60, 64], .3, .9, .08); },
  hades() { choeur([33, 40, 45], 0, 1.6, .17, { voy: 'o', a: .4 }); bronze(73, 0, 2.6, .34); salpinx(45, .35, .3, .16); salpinx(46, .68, .8, .17); gorge(.2, .9, { f: 62, f2: 40, v: .4, rug: 14, gueule: [280, 640] }); N.feu(.4, 1, .24); },
  // monstres
  squelette() { for (let i = 0; i < 11; i++) { const t = i * .062 + al(0, .02), x = T(t), e = env(x, .26, .001, .004, .05, { w: .45, pan: al(-.5, .5) }); osc('triangle', hz(choix([81, 84, 86, 88, 91])), x, x + .07, e); souffle(t, .002, { v: .2, f: 2600, q: 4, a: .001, r: .03 }); } aulos(57, .15, .22, .12); aulos(58, .4, .6, .13); },
  temps() { for (let i = 0; i < 7; i++) souffle(i * .19, .002, { v: .5, f: i % 2 ? 1700 : 2300, q: 7, a: .001, r: .03, w: .25 }); bronze(110, .1, 2.6, .34); bronze(165, .12, 2, .16); choeur([45, 52, 57, 64], .3, 1.5, .14, { voy: 'o', a: .4 }); egrene([93, 88, 85, 81, 76, 73, 69], .2, .1, .16); doum(1.33, .6, 50); },
  harpie() { for (const [t, k] of [[0, 1], [.34, 1.12]]) { const x = T(t), e = env(x, .16, .03, .14, .2, { w: .6 }), b = filtre('bandpass', 2500, 1.4); b.connect(e); for (const c of [1, 1.03]) { const o = osc('sawtooth', 880 * k * c, x, x + .4, b); o.frequency.exponentialRampToValueAtTime(1760 * k * c, x + .09); o.frequency.exponentialRampToValueAtTime(990 * k * c, x + .36); module(o.detune, x, x + .4, 33, 110); } } N.ailes(.1, 5, .14, .4); N.vent(0, 1, .25, [500, 2600, 600]); },
  cyclope() { gorge(0, .9, { f: 68, f2: 44, v: .75, rug: 17, gueule: [300, 700], a: .12 }); N.pierres(.45, 6, .6, .4); doum(.1, .7, 48); doum(.6, .8, 44); },
  talos() { bronze(98, 0, 2.4, .42); bronze(147, .03, 2, .26); N.enclume(.45, .18, 587); souffle(.5, .4, { v: .28, f: [5200, 2600], q: .9, a: .05, r: .6, w: .4 }); salpinx(45, .15, 1, .17); },
  cerbere() { [[0, 150], [.2, 128], [.4, 108]].forEach(([t, f]) => gorge(t, .06, { f, f2: f * .7, v: .6, rug: 40, gueule: [700, 1500], a: .012, r: .1 })); gorge(.62, .6, { f: 74, f2: 58, v: .45, rug: 25, gueule: [420, 900] }); N.feu(.5, .9, .34); choeur([45, 46], .4, .8, .07, { voy: 'o' }); },
  hydre() { [0, .12, .22, .35, .47].forEach((t, i) => souffle(t, .12, { v: .2, f: [2600 + i * 500, 5200 + i * 400, 3000], q: 2, a: .05, r: .3, w: .4, pan: -.6 + i * .3 })); gorge(.1, .9, { f: 82, f2: 55, v: .5, rug: 22, gueule: [380, 980] }); N.bulles(.3, 12, .9, .1); aulos(45, .2, .9, .13, { vers: 46 }); }
};

// ---------- coups : chaque arme a son geste et sa matière ----------
const fend = (v, l, q = 1.6) => souffle(0, .02, { v, f: l, q, a: .03, r: .1, w: .15 });
const COUP = {
  foudre() { fend(.26, [6000, 1800]); for (let i = 0; i < 5; i++) souffle(i * .022, .002, { v: .3, f: al(3500, 7500), q: 3, a: .001, r: .016 }); }, trident: () => fend(.34, [500, 1700, 700]), lance: () => fend(.3, [900, 2900, 1300], 2.2), epee() { fend(.28, [1400, 3600, 1600], 2.4); bronze(2350, .03, .25, .025); }, harpe: () => COUP.epee(),
  massue: () => fend(.46, [240, 620, 220], 1), marteau: () => fend(.46, [260, 700, 240], 1), hache: () => fend(.42, [380, 1200, 360], 1.2), griffes: () => [0, .03, .06].forEach(t => souffle(t, .01, { v: .24, f: [2600, 1500], q: 2, a: .01, r: .05 })),
  caducee() { fend(.22, [900, 2200, 1000]); syrinx(88, 0, .05, .06); }, sceptre() { fend(.22, [700, 1900, 800]); crotale(85, .02, .045); }, miroir() { fend(.18, [1200, 2800, 1300]); crotale(93, .02, .05); }, lyre() { lyre(choix([69, 73, 76]), 0, .34, { d: .6 }); lyre(81, .03, .25, { d: .5 }); },
  bident: () => fend(.34, [400, 1500, 520]), grenade: () => fend(.24, [500, 1500, 700], 1.2),
  arc() { cithare(52, 0, .3, { d: .28, w: .15 }); souffle(.03, .02, { v: .24, f: [2200, 4800, 2600], q: 3, a: .02, r: .12 }); }
};
// Épitaphe de Seikilos, Ier ou IIe siècle : [note, durée] sur quatre vers de douze temps (arrangement)
const SEIKILOS = [[[69, 1], [76, 2], [76, 3], [73, 1], [74, 1], [76, 1], [74, 3]], [[73, 2], [74, 1], [76, 1], [74, 1], [73, 1], [71, 1], [69, 1], [71, 1], [67, 3]], [[69, 1], [73, 1], [76, 1], [74, 1], [73, 1], [74, 1], [73, 1], [69, 1], [71, 1], [67, 3]], [[69, 1], [73, 1], [71, 1], [74, 1], [76, 1], [73, 1], [69, 1], [69, 1], [69, 1], [66, 1], [64, 2]]];
const vers = (l, dt, u, f) => l.reduce((t, [m, d]) => (f(m, dt + t * u, d * u), t + d), 0) * u;
const MELODIE = SEIKILOS.flat().map(n => n[0]);
const baisse = (v, d) => { const t = cx.currentTime; suitMusique(base() * v, t, .04); for (const g of [musique.gain, envoiM.gain]) g.setTargetAtTime(base(), t + d, .4); }; // la musique s'efface devant l'événement

const SONS = {
  perso: n => { if (!PERSO[n] && !AIRS[n]) return; if (amb) baisse(.12, 1.9); PERSO[n] ? PERSO[n]() : motif(AIRS[n]); },
  attaque: a => (COUP[a] || COUP.epee)(),
  touche: grave => { doum(0, .42, grave ? 92 : 128, { w: .1 }); souffle(0, .012, { v: .36, f: [1500, 420], q: .8, a: .001, r: .07, w: .12 }); },
  lourd: () => { doum(0, .85, 58); souffle(0, .03, { v: .6, f: [2400, 240], q: .6, a: .001, r: .2, w: .35 }); bronze(110, 0, .9, .14); },
  combo: n => lyre(amb?.mode === 'combat' ? [69, 72, 74, 76, 79, 81, 84, 86, 88][Math.min(n - 2, 8)] : MELODIE[(n - 2) % MELODIE.length] + 12, .02, .2, { d: .45, w: .12 }), // gamme montante, dans le mode de la musique de combat
  familier: t => t === 'leche' ? (N.bulles(0, 5, .3, .1), egrene([76, 81, 85], .05, .08, .24)) : [0, .17].forEach(x => gorge(x, .07, { f: 430, f2: 270, v: .42, rug: 34, gueule: [900, 1900] })),
  tresor: () => { egrene([69, 73, 76, 81, 85, 88], 0, .08, .34); crotale(97, .5, .06); choeur([69, 73, 76, 81], .35, 1.3, .12, { a: .3 }); },
  pare: () => { bronze(587, 0, 1.2, .24); bronze(880, 0, .8, .12); },
  esquive: () => N.vent(0, .28, .26, [500, 1900, 800]),
  faveur: () => { egrene([69, 73, 76, 81], 0, .07, .3); crotale(93, .28, .05); choeur([69, 76], .1, .5, .045); },
  ko: () => { doum(0, .95, 50); bronze(82, .02, 2.6, .36); souffle(.02, .1, { v: .5, f: [900, 120], q: .6, type: 'lowpass', a: .005, r: .7, w: .6 }); aulos(64, .25, .9, .14, { vers: 57 }); },
  fatal: () => { souffle(0, .04, { v: .8, f: [6000, 300], q: .7, a: .001, r: .5, w: .6 }); doum(0, 1, 36); doum(.04, 1, 52); bronze(73, .02, 4, .42); bronze(587, 0, 1.4, .16); choeur([45, 46, 52], .1, 1.6, .12, { voy: 'o', a: .5 }); [.7, .9, 1.35, 1.55].forEach((t, i) => doum(t, i % 2 ? .4 : .65, 40)); N.vent(.6, 1.3, .2, [1200, 500, 160]); },
  chute: () => { doum(0, 1, 32); doum(.07, .7, 44); N.pierres(0, 7, .4, .4); souffle(0, .12, { v: .5, f: [700, 90], q: .6, type: 'lowpass', a: .005, r: .6, w: .6 }); doum(.26, .4, 40); },
  gloire: () => { doum(0, .8, 54); bronze(110, 0, 2.4, .28); choeur([57, 64, 69, 73], 0, 1.5, .13, { a: .25 }); egrene([69, 73, 76, 81, 85], .1, .07, .28); },
  bandeau: () => { if (amb) baisse(.1, 1.8); souffle(0, .05, { v: .34, f: [400, 5200], q: 1.4, a: .22, r: .08, w: .4 }); doum(.27, .9, 56); bronze(1175, .27, 1.6, .09); },
  menace: () => { souffle(0, .5, { v: .3, f: [90, 190, 120], q: .8, type: 'lowpass', a: .4, r: .4, w: .5 }); choeur([45, 51], 0, .7, .05, { voy: 'o', a: .4 }); for (let i = 0; i < 9; i++) souffle(.35 + i * .07, .002, { v: .05 + i * .015, f: al(3500, 7000), q: 4, a: .001, r: .015 }); },
  foudre: () => N.tonnerre(0, .95),
  orage: () => { N.tonnerre(0, .9); N.tonnerre(.9, .6); choeur([45, 52, 57, 60], .2, 2.2, .16, { a: .6 }); [0, .4, .8, 1.2, 1.4, 1.6].forEach((t, i) => doum(t, .5 + i * .08, 55)); salpinx(57, 1.6, .9, .17); salpinx(64, 1.6, .9, .12); },
  fissure: () => N.pierres(0, 3, .12, .42),
  colonne: () => { N.pierres(0, 13, .95, .6); doum(.1, .9, 44); doum(.5, .8, 40); },
  ambroisie: () => { egrene([81, 85, 88, 93], 0, .09, .24); crotale(97, .3, .05); choeur([69, 73, 76], 0, .8, .05); },
  boit: () => { N.bulles(0, 9, .45, .16); egrene([73, 76, 81, 85], .35, .07, .34); choeur([69, 73, 76], .35, .7, .09); },
  mine: t => t === 'bip' ? [0, .07].forEach(x => bronze(1760, x, .12, .12)) : tek(0, .3), mains: () => { N.pierres(0, 4, .25, .34); gorge(.05, .4, { f: 70, f2: 48, v: .4, rug: 20, gueule: [300, 700] }); },
  atomique: t => { if (t === 'sirene') { if (amb) baisse(.02, 5); const x = T(0), e = env(x, .16, .05, .7, .15, { w: .5 }), o = osc('sawtooth', 1900, x, x + .9, e); o.frequency.exponentialRampToValueAtTime(420, x + .9); return; } doum(0, 1, 30); doum(.05, 1, 44); souffle(0, .2, { v: 1, f: [3200, 400, 90], q: .4, type: 'lowpass', a: .003, r: 2.6, w: .6 }); souffle(.3, .8, { v: .6, f: [120, 70, 50], q: .6, type: 'lowpass', a: .3, r: 2, w: .5 }); choeur([33, 40], .4, 2, .12, { voy: 'o', a: .6 }); },
  impact: el => { // chaque matière a son bruit
    if (el === 'eau' || el === 'vague') { doum(0, .45, 58); souffle(0, .05, { v: .42, f: [700, 3200, 900], q: .5, a: .02, r: .5, w: .35 }); N.bulles(.1, 6, .4, .08); return; } if (el === 'feu' || el === 'lave' || el === 'flamme') { doum(0, .65, 50); N.feu(0, .6, .3); souffle(0, .04, { v: .4, f: [900, 140], q: .6, type: 'lowpass', a: .004, r: .4, w: .3 }); return; }
    if (el === 'pierre' || el === 'sol' || el === 'roc') { doum(0, .8, 46); N.pierres(0, 6, .4, .42); return; } if (el === 'ames' || el === 'enfer' || el === 'mains') { doum(0, .5, 44); N.vent(0, .6, .22, [300, 900, 260]); choeur([45, 51], 0, .5, .06, { voy: 'o', a: .08 }); return; } if (el === 'jus') { doum(0, .7, 54); souffle(0, .02, { v: .5, f: [2200, 260], q: .6, type: 'lowpass', a: .002, r: .22, w: .25 }); N.bulles(.03, 4, .18, .1); return; }
    if (['lumiere', 'soleil', 'lune', 'etoile'].includes(el)) { doum(0, .5, 60); crotale(88, 0, .07); choeur([69, 76], 0, .35, .07, { a: .03 }); return; } if (el === 'vent' || el === 'rose' || el === 'pegase') { N.vent(0, .5, .34); doum(0, .35, 70); return; } if (['fleche', 'argent', 'lance'].includes(el)) { tek(0, .5); souffle(0, .01, { v: .3, f: [5200, 1400], q: 2, a: .001, r: .09 }); doum(0, .35, 90); return; }  doum(0, .7, 52); souffle(0, .03, { v: .5, f: [1400, 160], q: .6, type: 'lowpass', a: .002, r: .35, w: .4 }); },
  cataclysme: () => { if (amb) baisse(.05, 3.2); choeur([45, 52, 57, 64], 0, 2.5, .2, { a: .5 }); choeur([69, 72, 76], .8, 1.7, .1, { a: .4 }); [0, .4, .7, .95, 1.15, 1.3].forEach((t, i) => doum(t, .5 + i * .08, 50)); salpinx(57, 1.3, 1.1, .18); salpinx(64, 1.3, 1.1, .13); bronze(82, 2.45, 2.6, .4); doum(2.45, 1, 42); },
  duel: () => { if (amb) baisse(.04, 4.5); N.epees(0, .2); bronze(147, 0, 2.2, .3); choeur([45, 46, 52], .2, 3.4, .13, { voy: 'o', a: .6 }); for (let i = 0; i < 18; i++) doum(1 + i * (.2 - i * .004), .3 + i * .025, 64); },
  martele: () => doum(0, .4, 96), duelGagne: () => { doum(0, 1, 46); bronze(220, 0, 1.8, .3); salpinx(64, .05, .12, .16); salpinx(69, .2, .6, .2); },
  tic: () => lyre(88, 0, .12, { d: .25, w: .15 }),
  compte: () => { doum(0, .75, 66); tek(.16, .14); },
  combat: () => { doum(0, .9, 56); salpinx(57, 0, .12, .16); salpinx(64, .14, .12, .16); salpinx(69, .28, .75, .2); salpinx(64, .28, .75, .12); bronze(220, .28, 1.4, .14); },
  mystique() { if (amb) baisse(.06, 6.5); choeur([45, 52, 57], 0, 3.2, .16, { voy: 'o', a: 1.1 }); choeur([69, 70, 76], 1.6, 2.6, .06, { a: 1 }); bronze(110, 0, 4.5, .26); [[69, .9], [70, 1.5], [73, 1.9], [70, 2.5], [69, 2.9]].forEach(([m, t]) => syrinx(m, t, .45, .13)); N.vent(0, 3.5, .16, [300, 900, 350]); },
  manche: () => { salpinx(64, 0, .14, .15); salpinx(69, .16, .5, .17); salpinx(73, .16, .5, .1); egrene([57, 64, 69, 73, 76], .16, .05, .3); doum(.16, .6, 66); },
  victoire() { const u = .15; vers(SEIKILOS[0], 0, u, (m, t, d) => { salpinx(m, t, d * .9, .16); salpinx(m - 5, t, d * .9, .07); lyre(m + 12, t, .22); }); choeur([57, 64, 69, 73], 9 * u, 1.3, .15); egrene([69, 73, 76, 81, 85, 88, 93], 9 * u, .06, .34); [0, 1, 3, 6, 7, 8, 9].forEach(k => doum(k * u, k === 9 ? .9 : .5, 62)); bronze(220, 9 * u, 2, .16); },
  defaite() { const u = .27; vers(SEIKILOS[3].slice(5), 0, u, (m, t, d) => aulos(m - 12, t, d * .95, .17)); choeur([45, 52], 0, 1.7, .07, { voy: 'o' }); cithare(33 + 12, 0, .4); cithare(40, 5 * u, .42); doum(5 * u, .55, 48); N.vent(.4, 1.8, .13, [300, 600, 260]); },
  laurier: () => { egrene([81, 85, 88, 93, 97], 0, .07, .3); crotale(93, .35, .07); crotale(100, .45, .05); },
  niveau: () => { egrene([57, 61, 64, 69, 73, 76, 81, 85, 88], 0, .065, .4, cithare); salpinx(69, .6, .6, .15); salpinx(73, .6, .6, .11); choeur([57, 64, 69, 73], .45, 1, .13); sistre(.6, .14); },
  choix: () => lyre(choix([69, 73, 76, 81]), 0, .34), retrait: () => { lyre(69, 0, .26); lyre(64, .08, .26); },
  // le grand final : un orchestre de cuivres, de timbales et de chœur, en La majeur
  f_ouverture: () => { if (amb) baisse(.1, 4); for (let i = 0; i < 14; i++) doum(i * .055, .14 + i * .02, 58); doum(.8, .7, 52); bronze(220, .8, 2.6, .16); salpinx(57, .8, .22, .13); salpinx(64, 1.04, .22, .14); salpinx(69, 1.28, 1.1, .16); salpinx(64, 1.28, 1.1, .1); salpinx(61, 1.28, 1.1, .07); choeur([57, 64, 69], .8, 1.8, .08, { voy: 'o', a: .5 }); },
  f_place: rang => { const h = rang === 2 ? 4 : 0; doum(0, .55, 56); salpinx(64 + h, 0, .16, .12); salpinx(69 + h, .18, .9, .14); salpinx(73 + h, .18, .9, .09); salpinx(57 + h, .18, .9, .09); choeur([57 + h, 64 + h, 69 + h], .18, 1.3, .07, { voy: 'a', a: .3 }); bronze(440 * 2 ** (h / 12), .18, 1.8, .08); },
  f_attente: () => { if (amb) baisse(.05, 4); for (let i = 0; i < 34; i++) doum(i * (.075 - i * .0007), .06 + i * .015, 54); choeur([45, 52, 57], 0, 2.2, .06, { voy: 'o', a: 1.4 }); souffle(0, 2.1, { v: .07, f: [400, 2400], q: .5, type: 'bandpass', a: 1.9, r: .2, w: .5 }); },
  f_sacre: () => { doum(0, .95, 44); doum(.02, .7, 66); bronze(330, 0, 3.4, .22); bronze(523, .03, 2.6, .12); for (const [m, v] of [[45, .12], [57, .14], [64, .12], [69, .16], [73, .12], [76, .12], [81, .08]]) salpinx(m, 0, 1.9, v); choeur([57, 64, 69, 73, 76], 0, 3.2, .2, { voy: 'a', a: .15 }); egrene([69, 73, 76, 81, 85, 88], .1, .06, .22); },
  f_fanfare: () => { const u = .2, M = [[69, 1], [69, .5], [69, .5], [74, 2], [73, 1], [74, .5], [76, .5], [81, 3]]; let t = 0; for (const [m, d] of M) { salpinx(m, t, d * u * .92, .16); salpinx(m - 4 + (m === 74 ? 1 : 0), t, d * u * .92, .09); salpinx(m - 12, t, d * u * .92, .07); t += d * u; } for (let k = 0; k < 10; k++) doum(k * u * 2, k % 4 ? .35 : .7, k % 2 ? 66 : 52); choeur([57, 62, 66], 0, u * 4, .1); choeur([57, 64, 69, 73, 76], u * 6, 2.6, .18, { voy: 'a', a: .2 }); bronze(440, u * 6, 3, .14); egrene([69, 73, 76, 81, 85, 88, 93], u * 6, .05, .2); for (let k = 0; k < 8; k++) doum(u * 6 - .5 + k * .06, .2 + k * .07, 50); },
  // la Corne d'abondance : des jeux de hasard joués par l'orchestre du jeu (lyre, cithare, bronze, timbales, salpinx)
  cr_corne: () => { egrene([69, 73, 76, 81, 85, 88, 93], 0, .045, .24); for (let i = 0; i < 9; i++) bronze(al(1900, 3400), .25 + i * al(.04, .09), .45, .045, { pan: al(-.6, .6) }); choeur([69, 76, 81], .1, 1.1, .05, { voy: 'a', a: .3 }); },
  cr_lance: () => { for (let i = 0; i < 14; i++) doum(i * (.055 - i * .0012), .1 + i * .02, 62 + i * 2); salpinx(64, .62, .12, .1); salpinx(69, .76, .4, .12); salpinx(73, .76, .4, .07); },
  cr_cran: k => { tek(0, .13); lyre([69, 73, 76, 81][k & 3] + 12, 0, .07, { d: .14, w: .05 }); },
  cr_secoue: () => { for (let i = 0; i < 6; i++) bronze(al(700, 1300), i * .05, .22, .07, { pan: al(-.3, .3) }); doum(0, .2, 90); },
  cr_brise: () => { doum(0, .55, 64); for (let i = 0; i < 14; i++) bronze(al(1300, 4200), i * al(.012, .035), .28, .05, { pan: al(-.7, .7) }); souffle(0, .25, { v: .25, f: 2400, q: .7, a: .002, r: .3 }); },
  cr_gratte: () => souffle(0, .05, { v: .1, f: al(2600, 4600), q: 1.3, a: .004, r: .05, pan: al(-.3, .3) }),
  cr_cle: () => { tek(0, .22); tek(.1, .18); bronze(1500, .18, .3, .07); souffle(.32, .55, { v: .12, f: [260, 820], q: 2.4, type: 'bandpass', a: .25, r: .2 }); doum(.85, .3, 80); },
  cr_gagne: () => { if (amb) baisse(.1, 3); for (let i = 0; i < 3; i++) egrene([69, 73, 76, 81, 85, 88].map(m => m + i * 2), i * .32, .04, .22); for (let i = 0; i < 26; i++) bronze(al(2200, 4200), .9 + i * al(.025, .07), .4, .05, { pan: al(-.8, .8) }); salpinx(69, .95, .14, .14); salpinx(73, 1.1, .14, .14); salpinx(76, 1.25, .14, .14); salpinx(81, 1.4, .9, .16); salpinx(76, 1.4, .9, .1); doum(.95, .6, 56); doum(1.4, .8, 50); choeur([69, 73, 76, 81], 1.4, 1.6, .14, { voy: 'a', a: .15 }); },
  cr_perdu: () => { cithare(57, 0, .3); cithare(56, .32, .3); cithare(55, .64, .3); cithare(54, .96, .5); doum(.96, .35, 50); lyre(64, 1.3, .12); },
  cr_gage: () => { doum(0, .4, 70); salpinx(69, 0, .12, .12); salpinx(74, .16, .12, .12); salpinx(73, .32, .5, .12); for (let i = 0; i < 6; i++) tek(.5 + i * .09, .12); bronze(880, .32, 1.2, .08); },
  petard: () => { const p = al(-.6, .6); doum(0, .45, 46); for (let i = 0; i < 9; i++) souffle(.12 + i * al(.03, .07), .003, { v: .12, f: al(2200, 5200), q: 4, a: .001, r: .04, pan: p }); },
  tirage: () => { for (let i = 0; i < 12; i++) souffle(i * .05, .003, { v: .22, f: al(1300, 2900), q: 5, a: .001, r: .03, pan: al(-.5, .5) }); salpinx(64, .65, .14, .15); salpinx(69, .81, .6, .17); doum(.81, .8, 60); },
  affiche: i => cithare([57, 61, 64, 66, 69, 73, 76, 81][i % 8], 0, .42),
  tour: () => { vers(SEIKILOS[0], 0, .17, (m, t) => lyre(m, t, .42)); cithare(45, 0, .4); cithare(52, .51, .3); salpinx(69, 1.53, .6, .1); },
  champion() { const u = .16; let t = 0; for (const k of [0, 1]) t += vers(SEIKILOS[k], t, u, (m, x, d) => { if (k && m === 67) m = 69; salpinx(m, x, d * .9, .17); salpinx(m - 5, x, d * .9, .08); lyre(m + 12, x, .24); }); choeur([57, 64, 69], 0, 1.8, .1); choeur([57, 64, 69, 73, 76], t - .5, 2.2, .18); for (let k = 0; k < 24; k++) (k % 3 ? tek : doum)(k * u, k % 3 ? .2 : .6, k % 3 ? undefined : 60); for (let k = 0; k < 10; k++) doum(t - .5 + k * .06, .25 + k * .06, 56); egrene([57, 64, 69, 73, 76, 81, 85, 88, 93], t - .4, .06, .42); bronze(110, t - .1, 3.4, .34); sistre(t - .1, .2); sistre(t + .2, .16); }
};
// peu de sons à la fois : un même son ne se répète pas aussitôt, et les petits bruits cèdent la place aux grands
const dernier = {}, recents = [], PETITS = ['attaque', 'esquive', 'combo', 'fissure', 'tic', 'touche', 'martele'], GRANDS = ['perso', 'bandeau', 'lourd', 'ko', 'fatal', 'chute', 'gloire', 'foudre', 'colonne', 'orage', 'cataclysme', 'atomique', 'duel', 'duelGagne'];
let grand = 0;
export const joue = (n, ...a) => {
  if (!cx || muet || cx.state !== 'running') return; const t = cx.currentTime, petit = PETITS.includes(n), attend = petit ? .07 : n === 'lourd' ? .12 : n === 'foudre' || n === 'impact' ? .22 : .04;
  if (t - (dernier[n] ?? -9) < attend) return; while (recents.length && t - recents[0] > .3) recents.shift(); if (petit && recents.length > 4) return; dernier[n] = t; recents.push(t); if (GRANDS.includes(n)) grand = t;
  const v = (NIVEAUX[n === 'perso' || n === 'attaque' ? a[0] : n] || 1) * (petit && t - grand < .7 ? .45 : 1), s = cx.createGain(), e = cx.createGain(); s.gain.value = v; e.gain.value = v * (amb?.mode === 'combat' ? .5 : 1); s.connect(effets); e.connect(envoiE); cible = s; envoi = e; // ramené au même volume perçu, et moins d'écho en combat
  try { SONS[n]?.(...a); } catch (x) { console.warn('son', n, x); } finally { cible = effets; envoi = envoiE; } };
// joue dès que le navigateur l'autorise (il faut un premier clic ou une touche)
export const joueDes = (n, ...a) => !cx ? attente.length < 2 && attente.push(() => joueDes(n, ...a)) : cx.state === 'running' ? joue(n, ...a) : enAttente.length < 2 && enAttente.push(() => setTimeout(() => joue(n, ...a), 60));

const NIVEAUX = {grenade: 1.2, hades: .8, atomique: .8, mine: 1, mains: .8, voyage: 1.3, impact: .8, cataclysme: .8, duel: .8, martele: 1.2, duelGagne: .8, tonnerre: 0.79, plumes: 1.93, vague: 0.77, egide: 0.92, guerre: 0.65, soleil: 0.90, lune: 1.06, vent: 1.62, charme: 1.22, forge: 1.01, lion: 0.84, meduse: 1.78, styx: 0.87, taureau: 1.29, pegase: 1.41, lyre: 1.26, squelette: 3.39, harpie: 3.13, cyclope: 0.66, talos: 0.79, cerbere: 1.82, hydre: 1.29, arc: 1.26, caducee: 5.96, epee: 5.25, griffes: 3.67, hache: 3.85, harpe: 6.76, lance: 4.27, marteau: 4.07, massue: 3.51, miroir: 3.13, sceptre: 3.85, trident: 4.27, touche: 1.70, lourd: 3.31, combo: 3.2, pare: 1.93, esquive: 2.24, faveur: 1.43, ko: 1.55, bandeau: 0.95, menace: 2.34, foudre: 3.89, orage: 0.97, fissure: 2.09, colonne: 0.84, ambroisie: 1.08, boit: 1.07, tic: 5.49, compte: 1.84, combat: 0.98, mystique: 0.87, manche: 0.92, victoire: 0.93, defaite: 1.35, laurier: 3.16, niveau: 0.92, choix: 2.34, retrait: 1.55, tirage: 1.16, affiche: 1.58, tour: 1.58, champion: 0.88};

// ---------- musique et paysage sonore ----------
const IMPRO = [64, 66, 67, 69, 71, 73, 74, 76, 78, 81]; // même mode que Seikilos
// combat en 7/8 (3 + 2 + 2), la mesure des danses grecques ; motifs de 7 croches, 0 = silence
const BASSE = [45, 45, 43, 45, 50, 48, 46, 45], MOTIFS = [[69, 0, 70, 72, 0, 70, 69], [76, 0, 74, 72, 0, 74, 0], [72, 0, 70, 69, 0, 67, 0], [69, 0, 64, 69, 0, 0, 0], [74, 0, 76, 77, 0, 76, 74], [76, 0, 79, 77, 0, 76, 0], [74, 72, 70, 72, 0, 70, 0], [69, 0, 70, 69, 0, 0, 0]];
const PAS = { calme: .25, combat: .138, douce: .3 };
// la musique douce de la vue du tournoi : une lyre qui égrène des accords, un chœur lointain, et de temps en temps la syrinx ; ni tambour ni cithare grave
const ACCORDS = [[57, 61, 64, 69], [50, 54, 57, 62], [55, 59, 62, 67], [52, 55, 59, 64], [57, 61, 64, 69], [50, 54, 57, 62], [52, 56, 59, 64], [57, 61, 64, 69]], ARPEGE = [0, 1, 2, 3, 2, 1, 2, 3, 0, 2, 3, 1, 3, 2, 1, 2];
function douce(dt, i, o) {
  const p = i % 16, k = (i / 16 | 0) % ACCORDS.length, A = ACCORDS[k], phrase = (i / 128 | 0) % 2;
  if (p === 0) { cithare(A[0] - 12, dt, .22, o); choeur([A[0], A[2]], dt, PAS.douce * 15, .045, { ...o, voy: 'o', a: 1.2 }); } if (p === 8) cithare(A[0] - 5, dt, .1, o);
  if (p % 2 === 0 || Math.random() < .35) lyre(A[ARPEGE[p]] + (p > 11 ? 12 : 0), dt, p % 4 === 0 ? .2 : .13, { ...o, pan: al(-.35, .35) });
  if (phrase && [0, 6, 10].includes(p) && Math.random() < .7) syrinx(A[[3, 2, 1][[0, 6, 10].indexOf(p)]] + 12, dt, PAS.douce * (p === 10 ? 5 : 3.5), .05, o);
  if (Math.random() < .04) N.oiseau(dt, al(.015, .03), al(-.8, .8));
  return PAS.douce;
}
function pas(dt) {
  const o = { dest: musique }, c = amb.mode === 'combat', i = amb.pas++;
  if (amb.mode === 'douce') return douce(dt, i, o);
  if (!c) {
    const p = i % 12, v = (i / 12 | 0) % 12; // 4 vers à la syrinx, 2 libres, 4 à l'aulos, 2 libres
    if (p === 0) { cithare(v % 4 === 1 || v % 4 === 2 ? 43 : 45, dt, .34, o); } if (p === 6) cithare(52, dt, .24, o); if ([3, 9].includes(p)) lyre(57, dt, .2, o); if ([4, 10].includes(p)) lyre(64, dt, .17, o); if (p === 0 || p === 7) doum(dt, .13, 80, o);
    if (p === 0 && (v < 4 || (v > 5 && v < 10))) vers(SEIKILOS[v % 6 % 4], dt, PAS.calme, (m, t, d) => v < 4 ? syrinx(m, t, d * .92, .105, o) : (aulos(m, t, d * .92, .06, o), lyre(m, t, .22, o)));
    else if ((v === 4 || v === 5 || v > 9) && Math.random() < (p % 3 ? .3 : .75)) { amb.i = Math.max(0, Math.min(9, amb.i + choix([-2, -1, -1, 1, 1, 2]))); lyre(IMPRO[amb.i], dt, .3, { ...o, pan: al(-.3, .3) }); }
    if (Math.random() < .07) N.oiseau(dt, al(.02, .045), al(-.8, .8)); if (Math.random() < .02) N.grillons(dt, .9, .014);
    return .25;
  }
  const p = i % 7, b = (i / 7 | 0) % 8, s = (i / 56 | 0) % 4, f = amb.orage ? 1 : 0, n = MOTIFS[b][p];
  if (p === 0) doum(dt, .44, 70, o); if (p === 3 || p === 5) tek(dt, .17, o); if (p === 5 && b % 2) doum(dt, .28, 92, o); if (f && [2, 4, 6].includes(p)) tek(dt, .06, o); if (b === 7 && p > 2) doum(dt, .2 + p * .05, 110 - p * 6, o);
  if (p === 0) cithare(BASSE[b], dt, .4, o); if (p === 3) cithare(BASSE[b] + 7, dt, .26, o); if (p === 5) cithare(BASSE[b] + 12, dt, .24, o);
  if (n && (s === 1 || s === 2)) { const d = (MOTIFS[b][p + 1] === 0 ? 2 : 1) * PAS.combat * .9; s === 1 ? lyre(n, dt, .34, o) : syrinx(n, dt, d, .07, o); } // un seul instrument chante à la fois
  if (s === 3 && [0, 2, 3, 5, 6].includes(p)) lyre(BASSE[b] + [24, 0, 31, 36, 0, 31, 28][p], dt, .24, o); // respiration : la lyre seule sur les tambours
  if (p === 0 && b % 4 === 0 && (s === 2 || f)) choeur([BASSE[b] + 12, BASSE[b] + 19], dt, PAS.combat * 26, .045 + f * .03, { ...o, voy: 'o', a: .5 });
  if (f) { if (p === 0) doum(dt, .34, 48, o); if (p === 0 && b === 4) { salpinx(62, dt, .25, .07, o); salpinx(69, dt + PAS.combat * 3, .5, .08, o); } if (p === 0 && Math.random() < .1) souffle(dt, .3, { v: .3, f: [160, 70], q: .6, type: 'lowpass', a: .3, r: 1.6, w: .5, dest: musique }); }
  return PAS.combat;
}
export function _avance(jusqua) { while (amb.t < jusqua) amb.t += pas(amb.t - cx.currentTime); } // séparé pour pouvoir être rendu hors ligne
export const pluie = v => { if (!amb) return; amb.orage = v > .5; amb.pluie.gain.setTargetAtTime(v * .13, cx.currentTime, .8); amb.vent.gain.setTargetAtTime(.05 + v * .12, cx.currentTime, 1); };
export function ambiance(mode) { // 'calme', 'combat' ou null
  if (!mode) { if (amb) { clearInterval(amb.id); amb.fond.gain.setTargetAtTime(0, cx.currentTime, .25); const n = amb.noeuds; setTimeout(() => n.forEach(x => x.stop()), 1200); amb = null; } return; }
  if (!cx) { attente.push(() => ambiance(mode)); return; }
  if (amb) { if (amb.mode !== mode) { amb.mode = mode; suitMusique(base(), cx.currentTime, .4); amb.fond.gain.setTargetAtTime(mode === 'combat' ? .45 : mode === 'douce' ? .5 : 1, cx.currentTime, .5); amb.pas = 0; amb.t = Math.max(amb.t, cx.currentTime + .15); } return; }
  const fond = cx.createGain(), noeuds = []; fond.connect(musique); fond.gain.setValueAtTime(0, cx.currentTime); fond.gain.linearRampToValueAtTime(mode === 'douce' ? .5 : 1, cx.currentTime + 3);
  const nappe = (type, f, q, v, lf, prof) => { const s = cx.createBufferSource(), b = filtre(type, f, q), g = cx.createGain(), l = cx.createOscillator(), k = cx.createGain(); s.buffer = bruitB; s.loop = true; g.gain.value = v; l.frequency.value = lf; k.gain.value = prof; l.connect(k).connect(b.frequency); s.connect(b).connect(g).connect(fond); s.start(); l.start(); noeuds.push(s, l); return g; };
  amb = { mode, pas: 0, i: 4, t: cx.currentTime + .25, noeuds, fond, orage: false, vent: nappe('bandpass', 480, 1.6, .05, .11, 190), eau: nappe('bandpass', 1500, .9, .018, .7, 420), pluie: nappe('highpass', 2400, .5, 0, .2, 300) };
  suitMusique(base(), cx.currentTime, .3); amb.id = setInterval(() => { if (!amb || cx.state !== 'running') return; if (amb.t < cx.currentTime) amb.t = cx.currentTime + .05; _avance(cx.currentTime + .35); }, 90);
}
