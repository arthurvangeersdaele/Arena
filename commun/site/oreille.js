// L'oreille de l'écran musical : le micro, découpé en ce que le spectacle sait suivre.
// Méthode classique de suivi du rythme en direct : flux spectral (ce qui monte d'une image à l'autre dans le spectre), seuil adaptatif pour repérer les attaques,
// puis autocorrélation de cette enveloppe sur 6 s pour le tempo (60 à 180 BPM, avec une préférence douce autour de 120), et une horloge de temps recalée sur les attaques.
// Énergie par bande (basses, médiums, aigus) normalisée par son propre maximum glissant : la salle peut être forte ou douce, le spectacle garde son amplitude.
// La note dominante (pic entre 80 et 1000 Hz) choisit la figure de Chladni de la cymatique.
export async function micros() { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch { return []; } }
export async function ecoute(id) {
  const flux = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(flux), an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; src.connect(an);
  const N = an.frequencyBinCount, hz = ctx.sampleRate / an.fftSize, db = new Float32Array(N), avant = new Float32Array(N), bin = f => Math.min(N - 1, Math.round(f / hz));
  const B = { b: [bin(30), bin(150)], m: [bin(150), bin(2000)], a: [bin(2000), bin(10000)] }, haut = { b: 1e-6, m: 1e-6, a: 1e-6 }, lisse = { b: 0, m: 0, a: 0 };
  const fl = [], hist = []; let periode = .5, phase = 0, temps = 0, frappe = 0, dernier = 0, derniereAttaque = -9, t = 0, prochain = 1, n1 = 3, n2 = 5, note = -1, noteDepuis = 0;
  const lin = d => Math.pow(10, d / 20);
  function tempo() { // force des attaques (racine du flux, moins sa moyenne locale), rééchantillonnée à 100 Hz sur 6 s ; autocorrélation renforcée par les multiples du temps
    const pas = .01, n = 600, x = new Float32Array(n), t0 = t - n * pas; let j = 0;
    for (let i = 0; i < n; i++) { const ti = t0 + i * pas; while (j < hist.length - 2 && hist[j + 1][0] <= ti) j++; const A = hist[j], B = hist[j + 1]; x[i] = !A ? 0 : !B || B[0] === A[0] ? Math.sqrt(A[1]) : Math.sqrt(A[1]) + (Math.sqrt(B[1]) - Math.sqrt(A[1])) * Math.max(0, Math.min(1, (ti - A[0]) / (B[0] - A[0]))); }
    const y = new Float32Array(n); let sm = 0; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - 7); k <= Math.min(n - 1, i + 7); k++) { s += x[k]; c++; } y[i] = Math.max(0, x[i] - s / c); sm += y[i]; } sm /= n; for (let i = 0; i < n; i++) y[i] -= sm;
    const ac = l => { let s = 0; for (let i = l; i < n; i++) s += y[i] * y[i - l]; return s; }, A = new Map(), AC = l => l >= n ? 0 : A.get(l) ?? (A.set(l, ac(l)), A.get(l));
    let mieux = 0, best = periode; for (let l = Math.round(60 / 200 / pas); l <= Math.round(60 / 55 / pas); l++) { const bpm = 60 / (l * pas); let s = AC(l) + .5 * AC(2 * l) + .25 * AC(4 * l); s *= Math.exp(-(Math.log2(bpm / 120) ** 2) / (2 * .6 ** 2)); if (s > mieux) { mieux = s; best = l * pas; } }
    if (mieux > 0) periode += (best - periode) * .5; }
  return {
    stop() { flux.getTracks().forEach(k => k.stop()); ctx.close(); },
    get bpm() { return Math.round(60 / periode); },
    maj(dt) { t += dt; an.getFloatFrequencyData(db); const e = { b: 0, m: 0, a: 0 };
      for (const k in B) { let s = 0; for (let i = B[k][0]; i <= B[k][1]; i++) s += lin(db[i]); s /= B[k][1] - B[k][0] + 1; haut[k] = Math.max(s, haut[k] * Math.pow(.92, dt)); e[k] = Math.min(1, s / (haut[k] || 1)); const r = e[k] > lisse[k] ? .5 : .12; lisse[k] += (e[k] - lisse[k]) * Math.min(1, r * dt * 60); }
      // flux spectral, les basses comptent double : c'est là que bat la grosse caisse
      let f = 0; for (let i = bin(30); i <= bin(8000); i++) { const d = (db[i] - avant[i]) / 20; if (d > 0 && db[i] > -90) f += i < B.b[1] ? 2 * d : d; } avant.set(db); fl.push(f); if (fl.length > 60) fl.shift(); hist.push([t, f]); while (hist.length && hist[0][0] < t - 6.5) hist.shift();
      const moy = fl.reduce((a, b) => a + b, 0) / fl.length, sd = Math.sqrt(fl.reduce((a, b) => a + (b - moy) ** 2, 0) / fl.length), attaque = f > moy + 1.5 * sd && f > 2 && t - derniereAttaque > .18 && lisse.b + lisse.m > .15;
      if (attaque) { derniereAttaque = t; if (phase > .8) phase += (1 - phase) * .5; else if (phase < .2) phase *= .5; }
      if (t > prochain) { prochain = t + 1; if (hist.length > 100) tempo(); }
      const vivant = t - derniereAttaque < 3; phase += dt / periode; let temps0 = false; if (phase >= 1) { phase -= 1; if (vivant) { temps++; temps0 = true; dernier = t; } }
      frappe = Math.max(attaque ? 1 : 0, temps0 ? .9 : 0, frappe * Math.pow(.02, dt));
      // la note dominante, tenue un instant avant de changer de figure
      let pk = -1, pv = -1e9; for (let i = bin(80); i <= bin(1000); i++) if (db[i] > pv) { pv = db[i]; pk = i; } if (pk > 0 && pv > -70) { const a = db[pk - 1], b = db[pk + 1], d = .5 * (a - b) / (a - 2 * pv + b || 1), fr = (pk + d) * hz, c = ((Math.round(69 + 12 * Math.log2(fr / 440)) % 12) + 12) % 12; if (c !== note) { note = c; noteDepuis = t; } else if (t - noteDepuis > .4) { n1 = 2 + (c % 5); n2 = n1 + 1 + (c % 3) * 2; } }
      return { b: lisse.b, m: lisse.m, a: lisse.a, k: frappe, phase: vivant ? phase : .99, temps, nouveau: temps0, n1, n2, vivant }; }
  };
}
