// L'oreille de l'écran musical : le micro, découpé en ce que le spectacle sait suivre.
// Méthode classique de suivi du rythme en direct : flux spectral (ce qui monte d'une image à l'autre dans le spectre), seuil adaptatif pour repérer les attaques,
// puis autocorrélation de cette enveloppe sur 6 s pour le tempo (60 à 180 BPM, avec une préférence douce autour de 120), et une horloge de temps recalée sur les attaques.
// Énergie par bande (basses, médiums, aigus) normalisée par son propre maximum glissant : la salle peut être forte ou douce, le spectacle garde son amplitude.
// La note dominante (pic entre 80 et 1000 Hz) choisit la figure de Chladni de la cymatique.
// Les sections : énergie, part d'aigus et densité des attaques, chacune rapportée à sa propre histoire récente. Nettement au-dessus et tenu, c'est un refrain ;
// une énergie qui grimpe sans être encore au refrain, c'est une montée ; un refrain qui arrive juste après une montée (ou d'un coup), c'est un drop.
// Un timbre qui change net (moyenne des 1,5 dernières secondes loin de celle des 8 précédentes) : la musique a changé, tout se remet à zéro.
export async function micros() { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch { return []; } }
// Réglages de la détection, appris sur 18 morceaux (pop, électro, rap et chanson) : un jeu par genre, donc par ambiance
export const REGLAGES = {
  pop: { seuil: .5, tenue: .75, bas: 0, chute: 1.4, tcourt: 3.5, taus: 90, wH: .3, wD: .6, novThr: .6, novRat: 3, novHold: 1.2, chDur: 10, vInit: .08 },
  tech: { seuil: .4, tenue: 3, bas: -.2, chute: 2.5, tcourt: 3.5, taus: 90, wH: .3, wD: .6, novThr: .6, novRat: 3, novHold: .6, chDur: 10, vInit: .04 },
  hiphop: { seuil: .4, tenue: 2, bas: .2, chute: 2.5, tcourt: 2, taus: 90, wH: .6, wD: 0, novThr: .45, novRat: 3, novHold: 1.2, chDur: 6, vInit: .02 } };
export async function ecoute(id) { let P = REGLAGES.pop;
  const flux = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(flux), an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; src.connect(an);
  const N = an.frequencyBinCount, hz = ctx.sampleRate / an.fftSize, db = new Float32Array(N), avant = new Float32Array(N), bin = f => Math.min(N - 1, Math.round(f / hz));
  const B = { b: [bin(30), bin(150)], m: [bin(150), bin(2000)], a: [bin(2000), bin(10000)] }, haut = { b: 1e-6, m: 1e-6, a: 1e-6 }, lisse = { b: 0, m: 0, a: 0 };
  const fl = [], hist = []; let pic = 0, stPret = false, novM = null, novT = 0, attaques = [], tc = [], tl = [], st = {}, changement = false, dernierChangement = -9, debut = 0, hautE = -99, calmeDepuis = 0, silence = false, court = null, long = null, histE = [], refrain = false, coups = [], refCoup = 0, sansPouls = 0, battement = false, depuis = 0, montee = 0, drop = false, avantMontee = 0, periode = .5, phase = 0, temps = 0, frappe = 0, dernier = 0, derniereAttaque = -9, t = 0, prochain = 1, n1 = 3, n2 = 5, note = -1, noteDepuis = 0;
  const onde = new Float32Array(an.fftSize), Q = { rms: [], calme: [], sature: 0, vus: 0, basses: [] }; let bassesOk = true; const lin = d => Math.pow(10, d / 20), TB = Array.from({ length: 13 }, (_, q) => Math.max(1, bin(40 * Math.pow(250, q / 12))));
  function tempo() { // force des attaques (racine du flux, moins sa moyenne locale), rééchantillonnée à 100 Hz sur 6 s ; autocorrélation renforcée par les multiples du temps
    const pas = .01, n = 600, x = new Float32Array(n), t0 = t - n * pas; let j = 0;
    for (let i = 0; i < n; i++) { const ti = t0 + i * pas; while (j < hist.length - 2 && hist[j + 1][0] <= ti) j++; const A = hist[j], B = hist[j + 1]; x[i] = !A ? 0 : !B || B[0] === A[0] ? Math.sqrt(A[1]) : Math.sqrt(A[1]) + (Math.sqrt(B[1]) - Math.sqrt(A[1])) * Math.max(0, Math.min(1, (ti - A[0]) / (B[0] - A[0]))); }
    const y = new Float32Array(n); let sm = 0; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - 7); k <= Math.min(n - 1, i + 7); k++) { s += x[k]; c++; } y[i] = Math.max(0, x[i] - s / c); sm += y[i]; } sm /= n; for (let i = 0; i < n; i++) y[i] -= sm;
    const ac = l => { let s = 0; for (let i = l; i < n; i++) s += y[i] * y[i - l]; return s; }, A = new Map(), AC = l => l >= n ? 0 : A.get(l) ?? (A.set(l, ac(l)), A.get(l));
    let mieux = 0, best = periode; for (let l = Math.round(60 / 200 / pas); l <= Math.round(60 / 55 / pas); l++) { const bpm = 60 / (l * pas); let s = AC(l) + .5 * AC(2 * l) + .25 * AC(4 * l); s *= Math.exp(-(Math.log2(bpm / 120) ** 2) / (2 * .6 ** 2)); if (s > mieux) { mieux = s; best = l * pas; } }
    if (mieux > 0) periode += (best - periode) * .5; }
  return {
    stop() { flux.getTracks().forEach(k => k.stop()); ctx.close(); },
    regle(nom) { P = REGLAGES[nom] || REGLAGES.pop; },
    get bpm() { return Math.round(60 / periode); },
    // la qualité du micro, mesurée sur ce qu'il entend : réglages du navigateur, niveau, saturation, bruit de fond, dynamique, et s'il capte les basses
    qualite() { const r = flux.getAudioTracks()[0]?.getSettings?.() || {}, n = Q.rms.length; if (n < 180) return { verdict: 'mesure', texte: 'Analyse du micro en cours…' };
      const tri = [...Q.rms].sort((a, b) => a - b), pc = p => tri[Math.min(n - 1, Math.floor(p * n))], fond = pc(.1), haut = pc(.95), dyn = haut - fond, sat = Q.sature / Q.vus, basses = Q.basses.length ? Q.basses.reduce((a, b) => a + b, 0) / Q.basses.length : 0;
      const pb = []; let note = 3;
      if (r.autoGainControl || r.noiseSuppression || r.echoCancellation) { pb.push('le navigateur retouche le son'); note--; }
      if (sat > .002) { pb.push('le son sature : éloigne le micro des enceintes'); note -= 2; }
      if (haut < -42) { pb.push('le son arrive trop faible : rapproche l’ordinateur des enceintes'.replace('’', "'")); note--; }
      const calme = Q.calme.length > 60 ? [...Q.calme].sort((a, b) => a - b)[Q.calme.length >> 1] : null; if (calme != null && calme > -50) { pb.push('beaucoup de bruit de fond'); note--; } // le bruit de fond se mesure dans les silences, pas pendant la musique
      if (basses < -16) { pb.push('basses mal captées (micro de portable)'); note--; }
      bassesOk = basses >= -16; const verdict = note >= 3 ? 'bon' : note >= 1 ? 'correct' : 'faible';
      return { verdict, texte: `Micro ${verdict}${pb.length ? ' : ' + pb.join(', ') : ''}.`, mesures: { taux: r.sampleRate || ctx.sampleRate, niveau: Math.round(haut), fond: calme == null ? null : Math.round(calme), dynamique: Math.round(dyn), saturation: +(sat * 100).toFixed(2), basses: Math.round(basses) } }; },
    maj(dt) { t += dt; an.getFloatFrequencyData(db); an.getFloatTimeDomainData(onde);
      { let s2 = 0, sat = 0; for (let i = 0; i < onde.length; i++) { const v = onde[i]; s2 += v * v; if (Math.abs(v) > .985) sat++; } const dB = 10 * Math.log10(s2 / onde.length + 1e-12); Q.rms.push(dB); if (Q.rms.length > 1800) Q.rms.shift(); Q.sature += sat; Q.vus += onde.length; if (Q.vus > 48000 * 30) { Q.sature /= 2; Q.vus /= 2; } } const e = { b: 0, m: 0, a: 0 }, brut = {};
      for (const k in B) { let s = 0; for (let i = B[k][0]; i <= B[k][1]; i++) s += lin(db[i]); s /= B[k][1] - B[k][0] + 1; brut[k] = s; haut[k] = Math.max(s, haut[k] * Math.pow(.92, dt)); e[k] = Math.min(1, s / (haut[k] || 1)); const r = e[k] > lisse[k] ? .5 : .12; lisse[k] += (e[k] - lisse[k]) * Math.min(1, r * dt * 60); }
      if (brut.m > 1e-5) { Q.basses.push(20 * Math.log10((brut.b + 1e-9) / brut.m)); if (Q.basses.length > 1800) Q.basses.shift(); }
      // flux spectral, les basses comptent double : c'est là que bat la grosse caisse (sauf si le micro les capte mal : elle se lit alors dans les médiums)
      let f = 0; for (let i = bin(30); i <= bin(8000); i++) { const d = (db[i] - avant[i]) / 20; if (d > 0 && db[i] > -90) f += i < B.b[1] ? (bassesOk ? 2 : 1) * d : d; } avant.set(db); fl.push(f); if (fl.length > 60) fl.shift(); hist.push([t, f]); while (hist.length && hist[0][0] < t - 6.5) hist.shift();
      const moy = fl.reduce((a, b) => a + b, 0) / fl.length, sd = Math.sqrt(fl.reduce((a, b) => a + (b - moy) ** 2, 0) / fl.length), attaque = f > moy + 1.5 * sd && f > 2 && t - derniereAttaque > .18 && lisse.b + lisse.m > .15;
      if (attaque && f > 1.15 * moy) { coups.push([t, f]); while (coups[0][0] < t - 90) coups.shift(); if (coups.length > 4) { const h = coups.map(c => c[1]).sort((a, b) => a - b); refCoup = h[Math.floor(h.length * .8)]; } }
      if (attaque) { derniereAttaque = t; if (phase > .8) phase += (1 - phase) * .5; else if (phase < .2) phase *= .5; }
      if (t > prochain) { prochain = t + 1; if (hist.length > 100) tempo(); }
      const vivant = t - derniereAttaque < 3; phase += dt / periode;
      // le beat : des coups presque aussi forts que la grosse caisse entendue ces 90 dernières secondes ; trois en 3 s le lancent, aucun en 2 s l'arrête (une voix, une nappe ou un bruit n'en donnent pas)
      { let n3 = 0, n2 = 0; for (const [tc0, fc] of coups) if (fc > .3 * refCoup) { if (tc0 > t - 3) n3++; if (tc0 > t - 2) n2++; } battement = !silence && n2 >= 1 && (battement || n3 >= 3); } sansPouls = battement ? 0 : sansPouls + dt;
      let temps0 = false; if (phase >= 1) { phase -= 1; if (battement) { temps++; temps0 = true; dernier = t; } }
      frappe = Math.max(attaque && battement ? 1 : 0, temps0 ? .9 : 0, frappe * Math.pow(.02, dt));
      // la note dominante, tenue un instant avant de changer de figure
      let pk = -1, pv = -1e9; for (let i = bin(80); i <= bin(1000); i++) if (db[i] > pv) { pv = db[i]; pk = i; } if (pk > 0 && pv > -70) { const a = db[pk - 1], b = db[pk + 1], d = .5 * (a - b) / (a - 2 * pv + b || 1), fr = (pk + d) * hz, c = ((Math.round(69 + 12 * Math.log2(fr / 440)) % 12) + 12) % 12; if (c !== note) { note = c; noteDepuis = t; } else if (t - noteDepuis > .4) { n1 = 2 + (c % 5); n2 = n1 + 1 + (c % 3) * 2; } }
      // sections : trois mesures comparées à leur propre histoire récente (score z) — énergie, part d'aigus, densité des attaques — et le timbre, pour sentir quand la musique change net
      const E = Math.log10(brut.b + brut.m + brut.a + 1e-9), Hr = Math.log10((brut.a + 1e-9) / (brut.b + brut.m + 1e-9)); if (attaque) attaques.push(t); while (attaques.length && attaques[0] < t - 4) attaques.shift(); const Dn = attaques.length / 4;
      hautE = Math.max(E, hautE - dt * .02); // le niveau habituel de la salle, qui oublie lentement
      if (E < hautE - 1.2) { if (!calmeDepuis) calmeDepuis = t; if (t - calmeDepuis > 2.5) silence = true; } else { calmeDepuis = 0; if (E > hautE - .9) { if (silence) { debut = t; refrain = false; depuis = 0; } silence = false; } } // le silence : 24 dB sous ce niveau pendant 2,5 s
      if (silence) { Q.calme.push(Q.rms[Q.rms.length - 1]); if (Q.calme.length > 600) Q.calme.shift(); }
      // le timbre en 12 bandes : sa moyenne des 1,5 dernières secondes contre celle des 8 précédentes ; un écart net, c'est un changement de musique
      for (let q = 0; q < 12; q++) { let s = 0; for (let i = TB[q]; i < TB[q + 1]; i++) s += lin(db[i]); const v = Math.log10(s / (TB[q + 1] - TB[q]) + 1e-9); tc[q] = tc[q] == null ? v : tc[q] + (v - tc[q]) * Math.min(1, dt / 1.5); tl[q] = tl[q] == null ? v : tl[q] + (v - tl[q]) * Math.min(1, dt / 8); }
      let mc = 0, ml = 0; for (let q = 0; q < 12; q++) { mc += tc[q] / 12; ml += tl[q] / 12; } let nov = 0; for (let q = 0; q < 12; q++) nov += Math.abs((tc[q] - mc) - (tl[q] - ml)); nov /= 12; // la forme du spectre seulement : un refrain plus fort n'est pas un changement de musique
      changement = false; novM = novM == null ? nov : novM + (nov - novM) * Math.min(1, dt / 20);
      novT = nov > P.novThr && nov > P.novRat * novM ? novT + dt : 0; // un vrai changement : trois fois l'écart habituel du morceau, tenu 0,6 s
      if (novT > P.novHold && t - dernierChangement > 8 && t > 10) { changement = true; dernierChangement = t; debut = t; refrain = false; depuis = 0; montee = 0; avantMontee = 0; prochain = t + .5; }
      // les statistiques glissantes : vite au début d'un morceau (10 s), puis sur une minute et demie
      const chauffe = t - debut < P.chDur; if (chauffe) stPret = false; else if (!stPret) { stPret = true; for (const k2 in st) { st[k2].v = Math.min(st[k2].v, P.vInit); st[k2].m = st[k2].der ?? st[k2].m; } } // fin de la mise en route : on garde la moyenne, on oublie l'écart gonflé par le démarrage
      const tau = chauffe ? 3 : P.taus, z = (k2, v) => { const o = st[k2] ||= { m: v, v: .01 }; o.der = v; o.m += (v - o.m) * Math.min(1, dt / tau); o.v += ((v - o.m) ** 2 - o.v) * Math.min(1, dt / tau); return (v - o.m) / Math.sqrt(o.v + 1e-4); };
      court = court == null ? E : court + (E - court) * Math.min(1, dt / P.tcourt); const zE = z('E', court), zH = z('H', Hr), zD = z('D', Dn), score = zE + P.wH * zH + P.wD * zD;
      histE.push([t, zE]); while (histE.length && histE[0][0] < t - 4) histE.shift(); const pente = zE - histE[0][1]; drop = false;
      if (!refrain) { if (score > P.seuil && !chauffe && battement) { if (!depuis) depuis = t; if (t - depuis > P.tenue) { refrain = true; pic = zE; depuis = 0; drop = avantMontee > .4 || pente > 1.4; } } else depuis = 0; montee += ((pente > .6 && zE > -.3 ? 1 : 0) - montee) * Math.min(1, dt / 1.2); avantMontee = Math.max(montee, avantMontee * Math.pow(.5, dt / 4)); }
      else { pic = Math.max(pic, zE); montee += (0 - montee) * Math.min(1, dt / .5); if (zE < -1 || score < P.bas || zE < pic - P.chute) { if (!depuis) depuis = t; if (zE < -1 || t - depuis > 2.5) { refrain = false; depuis = 0; } } else depuis = 0; } // une chute nette d'énergie coupe tout de suite
      // plus de beat : le refrain retombe, la scène se calme
      if (sansPouls > .5) { refrain = false; montee = 0; drop = false; depuis = 0; }
      return { silence, section: { refrain, montee, drop, changement }, b: lisse.b, m: lisse.m, a: lisse.a, k: frappe, phase: battement ? phase : .99, temps, nouveau: temps0, n1, n2, vivant: battement }; }
  };
}
