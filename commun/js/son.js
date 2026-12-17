// Tous les sons sont synthétisés : aucun fichier audio à charger.
let cx, sortie, musique, bruitB, muet = false, amb = null;
try { muet = localStorage.getItem('arena.muet') === '1'; } catch { }
export function demarre() {
  if (cx) { if (cx.state === 'suspended') cx.resume(); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  cx = new A(); sortie = cx.createGain(); sortie.gain.value = muet ? 0 : .8;
  const comp = cx.createDynamicsCompressor(); sortie.connect(comp).connect(cx.destination);
  musique = cx.createGain(); musique.gain.value = .55; musique.connect(sortie);
  bruitB = cx.createBuffer(1, cx.sampleRate * 2, cx.sampleRate); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  attente.splice(0).forEach(f => f());
}
const attente = [];
for (const e of ['pointerdown', 'keydown']) addEventListener(e, demarre, { capture: true });
export const estMuet = () => muet;
export function coupe(v) { muet = v; try { localStorage.setItem('arena.muet', v ? '1' : '0'); } catch { } if (cx) sortie.gain.setTargetAtTime(v ? 0 : .8, cx.currentTime, .05); }

const env = (v, t, a, d, dest = sortie) => { const g = cx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(dest); return g; };
// note : fréquence f (glisse vers f2), départ dt, durée d
function note(f, dt, d, { v = .2, type = 'triangle', f2, a = .005, dest, vib = 0 } = {}) {
  const t = cx.currentTime + dt, o = cx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + a + d);
  if (vib) { const l = cx.createOscillator(), g = cx.createGain(); l.frequency.value = 6; g.gain.value = vib; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + a + d); }
  o.connect(env(v, t, a, d, dest)); o.start(t); o.stop(t + a + d + .05);
}
function souffle(dt, d, { v = .3, f = 1000, f2, q = 1, type = 'lowpass', a = .005, dest } = {}) {
  const t = cx.currentTime + dt, s = cx.createBufferSource(), b = cx.createBiquadFilter(); s.buffer = bruitB; s.loop = true;
  b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + a + d);
  s.connect(b).connect(env(v, t, a, d, dest)); s.start(t, Math.random()); s.stop(t + a + d + .05);
}
const corde = (f, dt, v = .16, d = .9, dest) => { note(f, dt, d, { v, dest }); note(f * 2, dt, d * .4, { v: v * .4, type: 'sine', dest }); souffle(dt, .02, { v: v * .5, f: 3000, dest }); };
const cor = (f, dt, d, v = .13) => { for (const k of [1, 1.005, 2]) note(f * k, dt, d, { v: k === 2 ? v * .4 : v, type: 'sawtooth', a: .05 }); };
const tambour = (dt, v = .5, f = 110) => { note(f, dt, .28, { v, type: 'sine', f2: 42 }); souffle(dt, .06, { v: v * .4, f: 900 }); };

// signature de chaque personnage : jouée à l'apparition et au mouvement spécial
const PERSO = {
  tonnerre() { souffle(0, .09, { v: .7, f: 6000, type: 'highpass' }); souffle(.05, 1.3, { v: .8, f: 700, f2: 60 }); note(70, .05, .9, { v: .4, type: 'sine', f2: 30 }); },
  plumes() { [523, 659, 784, 988, 1319].forEach((f, i) => { note(f, i * .05, .22, { v: .12, type: 'sine', vib: 12 }); souffle(i * .05, .1, { v: .12, f: 4000, type: 'bandpass' }); }); },
  vague() { souffle(0, 1.2, { v: .55, f: 250, f2: 1800, a: .35 }); souffle(.45, 1, { v: .35, f: 5000, f2: 600, type: 'bandpass' }); note(90, 0, .9, { v: .25, type: 'sine', f2: 45 }); },
  egide() { for (const f of [880, 1318, 1975, 2793]) note(f, 0, 1.1, { v: .09, type: 'sine' }); souffle(0, .05, { v: .4, f: 5000, type: 'highpass' }); cor(220, .05, .5, .07); },
  guerre() { tambour(0, .6); tambour(.12, .6, 90); souffle(.1, .7, { v: .45, f: 900, f2: 250, q: 3, type: 'bandpass' }); note(98, .1, .6, { v: .16, type: 'sawtooth', f2: 65 }); },
  soleil() { [440, 554, 659, 880].forEach((f, i) => note(f, i * .04, .9, { v: .11, type: 'triangle', a: .08 })); note(1760, .1, .7, { v: .06, type: 'sine', vib: 25 }); },
  lune() { [0, .07, .14].forEach((t, i) => { souffle(t, .13, { v: .35, f: 5000, f2: 900, type: 'bandpass', q: 4 }); note(1175 + i * 220, t, .5, { v: .07, type: 'sine' }); }); },
  vent() { souffle(0, .3, { v: .5, f: 600, f2: 6000, type: 'bandpass', q: 3 }); souffle(.26, .2, { v: .5, f: 6000, f2: 500, type: 'bandpass', q: 3 }); note(1568, .26, .2, { v: .1, type: 'square', f2: 2350 }); },
  charme() { [784, 988, 1175, 1568].forEach((f, i) => note(f, i * .09, .5, { v: .12, type: 'sine', vib: 8 })); note(392, 0, .8, { v: .1, type: 'triangle' }); },
  forge() { for (const t of [0, .2]) { note(1245, t, .5, { v: .13, type: 'square' }); note(2093, t, .35, { v: .08, type: 'sine' }); } souffle(.35, .9, { v: .6, f: 500, f2: 120 }); },
  lion() { note(150, 0, .8, { v: .3, type: 'sawtooth', f2: 62, a: .06, vib: 14 }); souffle(0, .8, { v: .4, f: 700, f2: 250, q: 2, type: 'bandpass', a: .06 }); tambour(.36, .8, 80); },
  meduse() { souffle(0, .9, { v: .3, f: 7000, f2: 3500, type: 'bandpass', q: 5, a: .08 }); note(311, .1, .8, { v: .1, type: 'sawtooth', f2: 293, vib: 18 }); note(440, .1, .8, { v: .08, type: 'sawtooth', f2: 415, vib: 18 }); },
  styx() { note(110, 0, 1, { v: .25, type: 'sine', f2: 220 }); cor(330, .12, .7, .08); cor(494, .24, .7, .08); souffle(0, .5, { v: .2, f: 400, f2: 1600 }); },
  taureau() { note(105, 0, .5, { v: .3, type: 'sawtooth', f2: 78, a: .08 }); for (let i = 0; i < 5; i++) tambour(.1 + i * .09, .4, 95); },
  pegase() { [0, .16, .32].forEach(t => souffle(t, .13, { v: .4, f: 700, f2: 1800, a: .05 })); note(880, .08, .5, { v: .1, type: 'sawtooth', f2: 1320, vib: 45 }); },
  squelette() { for (let i = 0; i < 8; i++) { note(900 + Math.random() * 900, i * .055, .05, { v: .16, type: 'square' }); souffle(i * .055, .04, { v: .25, f: 3000, type: 'bandpass', q: 5 }); } },
  harpie() { note(1250, 0, .5, { v: .16, type: 'sawtooth', f2: 2300, vib: 70 }); note(1870, .12, .4, { v: .1, type: 'sawtooth', f2: 1100, vib: 90 }); souffle(0, .5, { v: .3, f: 900, f2: 3000, type: 'bandpass', q: 2 }); },
  cyclope() { note(88, 0, 1.1, { v: .34, type: 'sawtooth', f2: 48, a: .08, vib: 9 }); souffle(0, 1, { v: .5, f: 420, f2: 150, q: 2, a: .08 }); tambour(.5, .9, 60); },
  talos() { [196, 294, 415, 587].forEach(f => note(f, 0, 1.6, { v: .1, type: 'square', f2: f * .985 })); tambour(0, .9, 70); souffle(.2, .9, { v: .3, f: 5000, f2: 800, type: 'bandpass', q: 3 }); },
  cerbere() { [0, .17, .34].forEach((t, i) => { note(210 - i * 35, t, .13, { v: .3, type: 'sawtooth', f2: 90 }); souffle(t, .14, { v: .45, f: 900, f2: 350, type: 'bandpass', q: 2 }); }); note(70, .5, .8, { v: .25, type: 'sawtooth', f2: 55, vib: 16 }); },
  hydre() { [0, .1, .19, .3, .38].forEach((t, i) => souffle(t, .5, { v: .26, f: 3200 + i * 700, f2: 1500, type: 'bandpass', q: 5, a: .05 })); note(130, .1, .9, { v: .26, type: 'sawtooth', f2: 70, vib: 12 }); },
  lyre() { [392, 466, 587, 698, 880, 1175].forEach((f, i) => corde(f, i * .075, .17, 1.2)); }
};
const COUP = { // bruit d'attaque selon l'arme
  foudre: () => souffle(0, .12, { v: .3, f: 5000, f2: 900, type: 'highpass' }), arc() { note(330, 0, .1, { v: .15, f2: 150 }); souffle(0, .1, { v: .2, f: 4000, type: 'bandpass' }); },
  massue: () => souffle(0, .2, { v: .4, f: 500, f2: 180 }), marteau: () => souffle(0, .2, { v: .4, f: 600, f2: 160 }), lyre: () => corde(587, 0, .14, .4),
  sceptre: () => note(660, 0, .16, { v: .12, type: 'sine', f2: 990 }), miroir: () => note(1320, 0, .16, { v: .1, type: 'sine', f2: 1760 })
};
const SONS = {
  perso: n => PERSO[n]?.(),
  attaque: a => (COUP[a] || (() => souffle(0, .13, { v: .28, f: 2500, f2: 700, type: 'bandpass', q: 2 })))(),
  touche: grave => { souffle(0, .09, { v: .5, f: 1800, f2: 300 }); note(grave ? 130 : 260, 0, .14, { v: .22, type: 'square', f2: grave ? 70 : 150 }); },
  pare: () => { note(1760, 0, .3, { v: .15, type: 'square' }); note(2637, 0, .25, { v: .1, type: 'sine' }); },
  // gros plan du mouvement spécial, pluie d'orage, enchaînement
  bandeau: () => { souffle(0, .3, { v: .5, f: 500, f2: 6000, type: 'bandpass', q: 2 }); souffle(.26, .7, { v: .4, f: 7000, type: 'highpass' }); tambour(.26, 1, 150); cor(330, .26, .45, .09); cor(494, .26, .45, .09); },
  orage: () => { SONS.foudre(); cor(98, .1, 1.6, .12); cor(147, .3, 1.6, .1); [0, .25, .5, .75].forEach(t => tambour(t, .5 + t * .4, 80)); },
  lourd: () => { tambour(0, .9, 160); souffle(0, .18, { v: .7, f: 2600, f2: 200 }); },
  combo: n => note(440 * 2 ** (Math.min(n, 12) / 12), 0, .12, { v: .1, type: 'square' }),
  esquive: () => souffle(0, .18, { v: .22, f: 900, f2: 2800, type: 'bandpass', q: 2 }),
  faveur: () => [659, 880, 1319].forEach((f, i) => corde(f, i * .06, .12, .6)),
  ko: () => { tambour(0, .8, 120); note(330, .05, 1, { v: .2, type: 'sawtooth', f2: 55 }); souffle(.1, .7, { v: .4, f: 600, f2: 90 }); },
  // arène vivante
  menace: () => { souffle(0, .9, { v: .22, f: 120, f2: 500, a: .5 }); note(55, 0, .9, { v: .2, type: 'sine', a: .4 }); },
  foudre: () => { souffle(0, .07, { v: .8, f: 5000, type: 'highpass' }); souffle(.03, 1.1, { v: .7, f: 900, f2: 70 }); },
  fissure: () => { souffle(0, .15, { v: .5, f: 1200, f2: 300 }); note(180, 0, .1, { v: .15, type: 'square', f2: 90 }); },
  colonne: () => { for (let i = 0; i < 6; i++) souffle(i * .08, .22, { v: .5, f: 900 - i * 110, f2: 120 }); tambour(.3, .8, 70); },
  ambroisie: () => [1047, 1319, 1568, 2093].forEach((f, i) => note(f, i * .08, .6, { v: .08, type: 'sine' })),
  boit: () => { [300, 380, 480].forEach((f, i) => note(f, i * .1, .08, { v: .2, type: 'sine', f2: f * 1.5 })); [784, 988, 1175].forEach((f, i) => corde(f, .32 + i * .06, .1, .6)); },
  // déroulé
  tic: () => note(880, 0, .06, { v: .1, type: 'square' }),
  compte: () => tambour(0, .7), combat: () => { tambour(0, .9, 140); cor(220, 0, .5); cor(330, 0, .5); },
  mystique() { [110, 165, 220, 277].forEach((f, i) => note(f, i * .12, 3, { v: .1, type: 'sawtooth', a: .9 })); souffle(0, 3, { v: .18, f: 300, f2: 1800, a: 1.2 }); [1109, 880, 1319].forEach((f, i) => note(f, .8 + i * .4, 1.6, { v: .05, type: 'sine', vib: 8 })); },
  manche: () => { cor(294, 0, .25); cor(440, .2, .5); },
  victoire() { [[294, 0, .18], [294, .2, .12], [294, .34, .12], [392, .48, .4], [370, .9, .16], [392, 1.08, .16], [587, 1.26, 1]].forEach(([f, t, d]) => { cor(f, t, d); cor(f * 1.5, t, d, .06); }); [.48, 1.26].forEach(t => tambour(t, .7)); [784, 988, 1175, 1568].forEach((f, i) => corde(f, 1.4 + i * .09, .12, 1.2)); },
  defaite() { [[440, 0], [392, .3], [349, .6], [294, .95], [220, 1.4]].forEach(([f, t]) => note(f, t, .7, { v: .15, type: 'triangle', a: .04, vib: 4 })); tambour(1.4, .6, 70); },
  laurier: () => [1175, 1480, 1760, 2349].forEach((f, i) => corde(f, i * .07, .12, .9)),
  niveau: () => [392, 494, 587, 784, 988].forEach((f, i) => { cor(f, i * .09, .2, .08); }),
  // tournoi
  choix: () => corde(659, 0, .14, .3), retrait: () => corde(440, 0, .12, .25),
  tirage: () => { for (let i = 0; i < 9; i++) souffle(i * .055, .04, { v: .25, f: 2500 + Math.random() * 2000, type: 'bandpass', q: 4 }); cor(392, .55, .5); cor(587, .55, .5); },
  affiche: i => corde([392, 440, 523, 587, 659, 784, 880, 1047][i % 8], 0, .12, .5),
  tour: () => { cor(294, 0, .2); cor(294, .25, .1); cor(440, .38, .6); tambour(.38, .6); },
  champion() { SONS.victoire(); [[587, 2.2, .3], [740, 2.5, .3], [880, 2.8, 1.4]].forEach(([f, t, d]) => { cor(f, t, d, .1); cor(f / 2, t, d, .1); }); for (let i = 0; i < 12; i++) tambour(2.2 + i * .1, .25 + i * .03); for (let i = 0; i < 10; i++) corde(1175 * [1, 1.26, 1.5][i % 3], 2.9 + i * .09, .08, .8); }
};
export const joue = (n, ...a) => { if (!cx || muet || cx.state !== 'running') return; try { SONS[n]?.(...a); } catch (e) { console.warn('son', n, e); } };
// joue dès que le navigateur l'autorise (il faut un premier clic ou une touche)
export const joueDes = (n, ...a) => cx ? joue(n, ...a) : attente.length < 2 && attente.push(() => setTimeout(() => joue(n, ...a), 60));

// ---------- ambiance : vent, eau, cigales, lyre et tambour ----------
const GAMME = [147, 156, 185, 196, 220, 233, 262, 294, 311, 370, 392, 440]; // ré phrygien dominant
export const pluie = v => { if (amb?.pluie) amb.pluie.gain.setTargetAtTime(v * .16, cx.currentTime, .8); };
export function ambiance(mode) { // 'calme', 'combat', 'fin' ou null
  if (!mode) { if (amb) { clearInterval(amb.id); amb.noeuds.forEach(n => n.stop()); amb = null; } return; }
  if (amb) { amb.mode = mode; return; }
  if (!cx) { attente.push(() => ambiance(mode)); return; }
  const boucle = (f, type, v, lf, lp) => {
    const s = cx.createBufferSource(), b = cx.createBiquadFilter(), g = cx.createGain(), l = cx.createOscillator(), lg = cx.createGain();
    s.buffer = bruitB; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = 1.5; g.gain.value = v; l.frequency.value = lf; lg.gain.value = lp;
    l.connect(lg).connect(g.gain); s.connect(b).connect(g).connect(musique); s.start(); l.start(); return [s, l];
  };
  amb = { mode, pas: 0, t: cx.currentTime + .1, i: 5, noeuds: [...boucle(380, 'lowpass', .10, .09, .06), ...boucle(1500, 'bandpass', .02, .37, .012), ...boucle(5200, 'bandpass', .008, 11, .008)] };
  { const [s, l] = boucle(2600, 'bandpass', 0, .2, 0), g = cx.createGain(), b = cx.createBiquadFilter(); s.disconnect(); b.type = 'highpass'; b.frequency.value = 1200; g.gain.value = 0; s.connect(b).connect(g).connect(musique); amb.pluie = g; amb.noeuds.push(s, l); }
  amb.id = setInterval(() => {
    if (cx.state !== 'running') return;
    if (amb.t < cx.currentTime) amb.t = cx.currentTime + .05;
    while (amb.t < cx.currentTime + .3) {
      const dt = amb.t - cx.currentTime, c = amb.mode === 'combat', p = amb.pas % 16, dest = musique;
      if (c ? [0, 3, 4, 6, 8, 10, 11, 14].includes(p) || Math.random() < .12 : p % 4 === 0 && Math.random() < .75 || Math.random() < .08) {
        amb.i = Math.max(0, Math.min(11, amb.i + Math.round(Math.random() * 4 - 2))); corde(GAMME[amb.i], dt, c ? .13 : .1, c ? .5 : 1.4, dest);
      }
      if (p === 0) note(73.5, dt, c ? 1.4 : 2.6, { v: .12, type: 'triangle', dest, a: .02 });
      if (c) { if ([0, 6, 8, 14].includes(p)) note(105, dt, .22, { v: .4, type: 'sine', f2: 45, dest }); if ([4, 12, 15].includes(p)) souffle(dt, .06, { v: .16, f: 2600, type: 'bandpass', dest }); }
      amb.t += c ? .145 : .21; amb.pas++;
    }
  }, 90);
}
