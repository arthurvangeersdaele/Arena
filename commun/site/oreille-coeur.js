// Le cœur de l'oreille, sans navigateur : il reçoit à chaque image le spectre (en dB, comme un AnalyserNode) et la forme d'onde,
// et rend ce que le spectacle suit. Le même code tourne dans la page et dans les essais hors ligne.
// Méthode classique de suivi du rythme en direct : flux spectral (ce qui monte d'une image à l'autre dans le spectre), seuil adaptatif pour repérer les attaques,
// puis autocorrélation de cette enveloppe sur 6 s pour le tempo (60 à 180 BPM, avec une préférence douce autour de 120), et une horloge de temps recalée sur les attaques.
// Énergie par bande (basses, médiums, aigus) normalisée par son propre maximum glissant : la salle peut être forte ou douce, le spectacle garde son amplitude.
// La note dominante (pic entre 80 et 1000 Hz) choisit la figure de Chladni de la cymatique.
// Les sections : énergie, part d'aigus et densité des attaques, chacune rapportée à sa propre histoire récente. Nettement au-dessus et tenu, c'est un refrain ;
// une énergie qui grimpe sans être encore au refrain, c'est une montée ; un refrain qui arrive juste après une montée (ou d'un coup), c'est un drop.
// Un timbre qui change net (moyenne des 1,5 dernières secondes loin de celle des 8 précédentes) : la musique a changé, tout se remet à zéro.
export const REGLAGES = {
  pop: { seuil: .5, tenue: .75, bas: 0, chute: 1.4, tcourt: 3.5, taus: 90, wH: .3, wD: .6, novThr: .6, novRat: 3, novHold: 1.2, chDur: 10, vInit: .08 },
  tech: { seuil: .4, tenue: 3, bas: -.2, chute: 2.5, tcourt: 3.5, taus: 90, wH: .3, wD: .6, novThr: .6, novRat: 3, novHold: .6, chDur: 10, vInit: .04 },
  hiphop: { seuil: .4, tenue: 2, bas: .2, chute: 2.5, tcourt: 2, taus: 90, wH: .6, wD: 0, novThr: .45, novRat: 3, novHold: 1.2, chDur: 6, vInit: .02 } };
// la grille et la mémoire : ressemblance d'une mesure à une mesure déjà entendue (memo), marge du refrain deviné, saut d'énergie qui ouvre une section
const COMMUN = { memo: .84, saut: .7, pOn: .75, pOff: .6, pDev: .85, nMin: 16, tenueM: 0 };
const regl = nom => ({ ...COMMUN, ...(REGLAGES[nom] || REGLAGES.pop) });
// profils d'humeur de Krumhansl : le poids de chaque note dans une tonalité majeure ou mineure
const KMAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KMIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), norme = v => { let s = 0; for (const x of v) s += x * x; s = Math.sqrt(s) || 1; return v.map(x => x / s); }, scal = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s; };
const correl = (a, b, k) => { let ma = 0, mb = 0; for (let i = 0; i < 12; i++) { ma += a[i] / 12; mb += b[i] / 12; } let n = 0, da = 0, d2 = 0; for (let i = 0; i < 12; i++) { const x = a[(i + k) % 12] - ma, y = b[i] - mb; n += x * y; da += x * x; d2 += y * y; } return n / Math.sqrt(da * d2 + 1e-12); };
export function coeur(sr, fftSize = 2048) { let P = regl('pop');
  const N = fftSize / 2, hz = sr / fftSize, avant = new Float32Array(N), bin = f => Math.min(N - 1, Math.round(f / hz));
  const B = { b: [bin(30), bin(150)], m: [bin(150), bin(2000)], a: [bin(2000), bin(10000)] }, haut = { b: 1e-6, m: 1e-6, a: 1e-6 }, lisse = { b: 0, m: 0, a: 0 };
  const fl = [], hist = []; let pic = 0, stPret = false, novM = null, novT = 0, attaques = [], tc = [], tl = [], st = {}, changement = false, dernierChangement = -9, debut = 0, hautE = -99, calmeDepuis = 0, silence = false, court = null, long = null, histE = [], refrain = false, coups = [], refCoup = 0, sansPouls = 0, battement = false, depuis = 0, montee = 0, drop = false, avantMontee = 0, periode = .5, phase = 0, temps = 0, frappe = 0, dernier = 0, derniereAttaque = -9, t = 0, prochain = 1, n1 = 3, n2 = 5, note = -1, noteDepuis = 0;
  const Q = { rms: [], calme: [], sature: 0, vus: 0, basses: [] }; let bassesOk = true; const lin = d => Math.pow(10, d / 20), TB = Array.from({ length: 13 }, (_, q) => Math.max(1, bin(40 * Math.pow(250, q / 12))));
  // la note de chaque case du spectre (150 Hz à 4 kHz), pour le chroma : l'harmonie, octaves confondues
  const PC = new Int8Array(N).fill(-1); for (let i = bin(150); i <= bin(4000); i++) PC[i] = ((Math.round(69 + 12 * Math.log2(i * hz / 440)) % 12) + 12) % 12;
  const chF = new Float64Array(12), tv = new Float64Array(12), chL = new Float64Array(12), barC = new Float64Array(12), barT = new Float64Array(12), accent = [0, 0, 0, 0];
  const chS = new Float64Array(12), chM = new Float64Array(12); let accords = 0, dernierAccord = -9, teinte = 0, tension = 0, accordNeuf = false, sourceNom = null, bascule = -99, barE = 0, barR = 0, barZ = 0, barN = 0, bars = [], fbMax = 0, origine = 0, refZ = 0, valence = 0, arousal = .4, centM = null, centV = .05, source = '?', prochainH = 0, prochainS = 30;
  // la fin d'une mesure : on la résume (harmonie, timbre, énergie) et on décide de la section en la comparant à tout ce que le morceau a déjà joué
  function finMesure(chauffe) { if (barN < 8) { barN = 0; barC.fill(0); barT.fill(0); barE = barR = barZ = 0; return; }
    let mt = 0; for (let q = 0; q < 12; q++) mt += barT[q] / barN / 12;
    const cur = { c: norme(Array.from(barC)), tb: norme(Array.from(barT, v => v / barN - mt)), E: barR / barN, z: barZ / barN, ref: false };
    barN = 0; barC.fill(0); barT.fill(0); barE = barR = barZ = 0; bars.push(cur); const i = bars.length - 1; if (bars.length > 400) { bars.shift(); origine--; return; }
    const sim = (a, b) => .5 * scal(a.c, b.c) + .5 * scal(a.tb, b.tb);
    let best = -1, bj = -1; for (let j = 0; j <= i - 8; j++) { const s = j > 0 ? (sim(cur, bars[j]) + sim(bars[i - 1], bars[j - 1])) / 2 : sim(cur, bars[j]); if (s > best) { best = s; bj = j; } }
    const saut = i > 0 ? cur.z - bars[i - 1].z : 0, net = Math.abs(saut) > P.saut; if (net) origine = i; // un saut d'énergie ouvre une phrase : les décisions suivantes se calent dessus
    // le rang de la mesure parmi toutes celles du morceau : un refrain est plus fort que la plupart de ce qui a été joué avant lui
    let sous = 0; for (const m of bars) if (m.E < cur.E) sous++; const p = cur.p = sous / bars.length, appris = bars.length >= P.nMin;
    const echo = bj >= 0 && best > P.memo, ancien = echo ? bars[bj] : null; let veut = refrain;
    if (!refrain) {
      if (echo && ancien.ref && p > P.pOff - .1) veut = true; // un refrain déjà entendu revient : on le reconnaît dès sa première mesure
      else if (appris && echo && p >= P.pOn && ancien.p >= P.pOn) { veut = true; for (let j = bj; j >= 0 && bars[j].p >= P.pOn; j--) bars[j].ref = true; } // une section forte qui se répète : c'était déjà un refrain
      else if (battement && appris && p >= P.pDev && bars[i - 1].p >= P.pOn) veut = true; } // le premier refrain, deviné : il faut d'abord avoir entendu une trentaine de secondes du morceau
    else if (appris && ((p < P.pOff && bars[i - 1].p < P.pOn) || (echo && !ancien.ref && p < P.pOn))) veut = false; // l'énergie retombe, ou un couplet déjà entendu revient
    if (veut !== refrain && i - bascule >= P.tenueM && ((i - origine) % 4 === 0 || net || (veut && echo && ancien.ref))) { refrain = veut; bascule = i; if (refrain) { drop = avantMontee > .4 || saut > P.saut; refZ = cur.z; } }
    if (refrain) refZ += (cur.z - refZ) * .3; cur.ref = refrain; }
  function tempo() { // force des attaques (racine du flux, moins sa moyenne locale), rééchantillonnée à 100 Hz sur 6 s ; autocorrélation renforcée par les multiples du temps
    const pas = .01, n = 600, x = new Float32Array(n), t0 = t - n * pas; let j = 0;
    for (let i = 0; i < n; i++) { const ti = t0 + i * pas; while (j < hist.length - 2 && hist[j + 1][0] <= ti) j++; const A = hist[j], B = hist[j + 1]; x[i] = !A ? 0 : !B || B[0] === A[0] ? Math.sqrt(A[1]) : Math.sqrt(A[1]) + (Math.sqrt(B[1]) - Math.sqrt(A[1])) * Math.max(0, Math.min(1, (ti - A[0]) / (B[0] - A[0]))); }
    const y = new Float32Array(n); let sm = 0; for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - 7); k <= Math.min(n - 1, i + 7); k++) { s += x[k]; c++; } y[i] = Math.max(0, x[i] - s / c); sm += y[i]; } sm /= n; for (let i = 0; i < n; i++) y[i] -= sm;
    const ac = l => { let s = 0; for (let i = l; i < n; i++) s += y[i] * y[i - l]; return s; }, A = new Map(), AC = l => l >= n ? 0 : A.get(l) ?? (A.set(l, ac(l)), A.get(l));
    let mieux = 0, best = periode; for (let l = Math.round(60 / 200 / pas); l <= Math.round(60 / 55 / pas); l++) { const bpm = 60 / (l * pas); let s = AC(l) + .5 * AC(2 * l) + .25 * AC(4 * l); s *= Math.exp(-(Math.log2(bpm / 120) ** 2) / (2 * .6 ** 2)); if (s > mieux) { mieux = s; best = l * pas; } }
    if (mieux > 0) periode += (best - periode) * .5; }
  return {
    regle(nom) { P = regl(nom); },
    ajuste(o) { Object.assign(P, o); },
    get source() { return source; },
    indique(nom) { const n = (nom || '').toLowerCase(); sourceNom = /line|ligne|usb audio|stereo mix|mixage|cable|interface|focusrite|behringer|scarlett|in \d/.test(n) ? 'ligne' : /micro|mic|array|réseau|webcam|headset|casque/.test(n) ? 'micro' : null; if (sourceNom) source = sourceNom; },
    get bpm() { return Math.round(60 / periode); },
    // la qualité du micro, mesurée sur ce qu'il entend : réglages du navigateur, niveau, saturation, bruit de fond, dynamique, et s'il capte les basses
    qualite(r = {}) { const n = Q.rms.length; if (n < 180) return { verdict: 'mesure', texte: 'Analyse du micro en cours…' };
      const tri = [...Q.rms].sort((a, b) => a - b), pc = p => tri[Math.min(n - 1, Math.floor(p * n))], fond = pc(.1), haut = pc(.95), dyn = haut - fond, sat = Q.sature / Q.vus, basses = Q.basses.length ? Q.basses.reduce((a, b) => a + b, 0) / Q.basses.length : 0;
      const pb = []; let note = 3;
      if (r.autoGainControl || r.noiseSuppression || r.echoCancellation) { pb.push('le navigateur retouche le son'); note--; }
      if (sat > .002) { pb.push('le son sature : éloigne le micro des enceintes'); note -= 2; }
      if (haut < -42) { pb.push('le son arrive trop faible : rapproche l’ordinateur des enceintes'.replace('’', "'")); note--; }
      const calme = Q.calme.length > 60 ? [...Q.calme].sort((a, b) => a - b)[Q.calme.length >> 1] : null; if (calme != null && calme > -50) { pb.push('beaucoup de bruit de fond'); note--; } // le bruit de fond se mesure dans les silences, pas pendant la musique
      if (basses < -16) { pb.push('basses mal captées (micro de portable)'); note--; }
      bassesOk = basses >= -16; const verdict = note >= 3 ? 'bon' : note >= 1 ? 'correct' : 'faible';
      return { verdict, texte: `Micro ${verdict}${pb.length ? ' : ' + pb.join(', ') : ''}.`, mesures: { taux: r.sampleRate || sr, niveau: Math.round(haut), fond: calme == null ? null : Math.round(calme), dynamique: Math.round(dyn), saturation: +(sat * 100).toFixed(2), basses: Math.round(basses) } }; },
    pas(dt, db, onde) { t += dt;
      { let s2 = 0, sat = 0; for (let i = 0; i < onde.length; i++) { const v = onde[i]; s2 += v * v; if (Math.abs(v) > .985) sat++; } const dB = 10 * Math.log10(s2 / onde.length + 1e-12); Q.rms.push(dB); if (Q.rms.length > 1800) Q.rms.shift(); Q.sature += sat; Q.vus += onde.length; if (Q.vus > 48000 * 30) { Q.sature /= 2; Q.vus /= 2; } } const e = { b: 0, m: 0, a: 0 }, brut = {};
      for (const k in B) { let s = 0; for (let i = B[k][0]; i <= B[k][1]; i++) s += lin(db[i]); s /= B[k][1] - B[k][0] + 1; brut[k] = s; haut[k] = Math.max(s, haut[k] * Math.pow(.92, dt)); e[k] = Math.min(1, s / (haut[k] || 1)); const r = e[k] > lisse[k] ? .5 : .12; lisse[k] += (e[k] - lisse[k]) * Math.min(1, r * dt * 60); }
      if (brut.m > 1e-5) { Q.basses.push(20 * Math.log10((brut.b + 1e-9) / brut.m)); if (Q.basses.length > 1800) Q.basses.shift(); }
      // flux spectral, les basses comptent double : c'est là que bat la grosse caisse (sauf si le micro les capte mal : elle se lit alors dans les médiums)
      let f = 0; for (let i = bin(30); i <= bin(8000); i++) { const d = (db[i] - avant[i]) / 20; if (d > 0 && db[i] > -90) f += i < B.b[1] ? (bassesOk ? 2 : 1) * d : d; } { let fb = 0; for (let i = bin(30); i < B.b[1]; i++) { const d = (db[i] - avant[i]) / 20; if (d > 0 && db[i] > -90) fb += d; } fbMax = Math.max(fb, fbMax * Math.pow(.02, dt)); } avant.set(db); fl.push(f); if (fl.length > 60) fl.shift(); hist.push([t, f]); while (hist.length && hist[0][0] < t - 6.5) hist.shift();
      const moy = fl.reduce((a, b) => a + b, 0) / fl.length, sd = Math.sqrt(fl.reduce((a, b) => a + (b - moy) ** 2, 0) / fl.length), attaque = f > moy + 1.5 * sd && f > 2 && t - derniereAttaque > .18 && lisse.b + lisse.m > .15;
      if (attaque && f > 1.15 * moy) { coups.push([t, f]); while (coups[0][0] < t - 90) coups.shift(); if (coups.length > 4) { const h = coups.map(c => c[1]).sort((a, b) => a - b); refCoup = h[Math.floor(h.length * .8)]; } }
      if (attaque) { derniereAttaque = t; if (phase > .8) phase += (1 - phase) * .5; else if (phase < .2) phase *= .5; }
      if (t > prochain) { prochain = t + 1; if (hist.length > 100) tempo(); }
      const vivant = t - derniereAttaque < 3; phase += dt / periode;
      // le beat : des coups presque aussi forts que la grosse caisse entendue ces 90 dernières secondes ; trois en 3 s le lancent, aucun en 2 s l'arrête (une voix, une nappe ou un bruit n'en donnent pas)
      // au micro, des coups plus nets avant de danser : voix et foule en donnent aussi
      { const mic = source === 'micro', K = mic ? .38 : .3; let n3 = 0, n2 = 0; for (const [tc0, fc] of coups) if (fc > K * refCoup) { if (tc0 > t - 3) n3++; if (tc0 > t - 2) n2++; } battement = !silence && n2 >= 1 && (battement || n3 >= (mic ? 4 : 3)); } sansPouls = battement ? 0 : sansPouls + dt;
      let temps0 = false; if (phase >= 1) { phase -= 1; if (battement) { temps++; temps0 = true; dernier = t; } }
      frappe = Math.max(attaque && battement ? 1 : 0, temps0 ? .9 : 0, frappe * Math.pow(.02, dt));
      // la note dominante, tenue un instant avant de changer de figure
      let pk = -1, pv = -1e9; for (let i = bin(80); i <= bin(1000); i++) if (db[i] > pv) { pv = db[i]; pk = i; } if (pk > 0 && pv > -70) { const a = db[pk - 1], b = db[pk + 1], d = .5 * (a - b) / (a - 2 * pv + b || 1), fr = (pk + d) * hz, c = ((Math.round(69 + 12 * Math.log2(fr / 440)) % 12) + 12) % 12; if (c !== note) { note = c; noteDepuis = t; } }
      // sections : trois mesures comparées à leur propre histoire récente (score z) — énergie, part d'aigus, densité des attaques — et le timbre, pour sentir quand la musique change net
      const E = Math.log10(brut.b + brut.m + brut.a + 1e-9), Hr = Math.log10((brut.a + 1e-9) / (brut.b + brut.m + 1e-9)); if (attaque) attaques.push(t); while (attaques.length && attaques[0] < t - 4) attaques.shift(); const Dn = attaques.length / 4;
      hautE = Math.max(E, hautE - dt * .02); // le niveau habituel de la salle, qui oublie lentement
      if (E < hautE - 1.2) { if (!calmeDepuis) calmeDepuis = t; if (t - calmeDepuis > 2.5) silence = true; } else { calmeDepuis = 0; if (E > hautE - .9) { if (silence) { debut = t; refrain = false; depuis = 0; bars = []; origine = 0; } silence = false; } } // le silence : 24 dB sous ce niveau pendant 2,5 s
      if (silence) { Q.calme.push(Q.rms[Q.rms.length - 1]); if (Q.calme.length > 600) Q.calme.shift(); }
      // le timbre en 12 bandes : sa moyenne des 1,5 dernières secondes contre celle des 8 précédentes ; un écart net, c'est un changement de musique
      for (let q = 0; q < 12; q++) { let s = 0; for (let i = TB[q]; i < TB[q + 1]; i++) s += lin(db[i]); const v = Math.log10(s / (TB[q + 1] - TB[q]) + 1e-9); tv[q] = v; tc[q] = tc[q] == null ? v : tc[q] + (v - tc[q]) * Math.min(1, dt / 1.5); tl[q] = tl[q] == null ? v : tl[q] + (v - tl[q]) * Math.min(1, dt / 8); }
      let mc = 0, ml = 0; for (let q = 0; q < 12; q++) { mc += tc[q] / 12; ml += tl[q] / 12; } let nov = 0; for (let q = 0; q < 12; q++) nov += Math.abs((tc[q] - mc) - (tl[q] - ml)); nov /= 12; // la forme du spectre seulement : un refrain plus fort n'est pas un changement de musique
      changement = false; novM = novM == null ? nov : novM + (nov - novM) * Math.min(1, dt / 20);
      novT = nov > P.novThr && nov > P.novRat * novM ? novT + dt : 0; // un vrai changement : trois fois l'écart habituel du morceau, tenu 0,6 s
      if (novT > P.novHold && t - dernierChangement > 8 && t > 10) { changement = true; dernierChangement = t; debut = t; refrain = false; depuis = 0; montee = 0; avantMontee = 0; prochain = t + .5; bars = []; origine = 0; }
      // les statistiques glissantes : vite au début d'un morceau (10 s), puis sur une minute et demie
      const chauffe = t - debut < P.chDur; if (chauffe) stPret = false; else if (!stPret) { stPret = true; for (const k2 in st) { st[k2].v = Math.min(st[k2].v, P.vInit); st[k2].m = st[k2].der ?? st[k2].m; } } // fin de la mise en route : on garde la moyenne, on oublie l'écart gonflé par le démarrage
      const tau = chauffe ? 3 : P.taus, z = (k2, v) => { const o = st[k2] ||= { m: v, v: .01 }; o.der = v; o.m += (v - o.m) * Math.min(1, dt / tau); o.v += ((v - o.m) ** 2 - o.v) * Math.min(1, dt / tau); return (v - o.m) / Math.sqrt(o.v + 1e-4); };
      court = court == null ? E : court + (E - court) * Math.min(1, dt / P.tcourt); const zE = z('E', court), zH = z('H', Hr), zD = z('D', Dn), score = zE + P.wH * zH + P.wD * zD;
      histE.push([t, zE]); while (histE.length && histE[0][0] < t - 4) histE.shift(); const pente = zE - histE[0][1]; drop = false;
      montee += ((!refrain && pente > .6 && zE > -.3 ? 1 : 0) - montee) * Math.min(1, dt / (refrain ? .5 : 1.2)); if (!refrain) avantMontee = Math.max(montee, avantMontee * Math.pow(.5, dt / 4));
      if (refrain && zE < -1) { refrain = false; bascule = bars.length; } // une chute nette d'énergie (un break) coupe tout de suite, sans attendre la fin de la mesure
      // ce que la mesure en cours a joué : harmonie, timbre, énergie
      { let sc = 0; chF.fill(0); for (let i = bin(150); i <= bin(4000); i++) { const v = lin(db[i]); chF[PC[i]] += v; sc += v; } sc = sc || 1; for (let q = 0; q < 12; q++) { chF[q] /= sc; barC[q] += chF[q]; barT[q] += tv[q]; chL[q] += (chF[q] - chL[q]) * Math.min(1, dt / 20); chS[q] += (chF[q] - chS[q]) * Math.min(1, dt / .25); chM[q] += (chF[q] - chM[q]) * Math.min(1, dt / 2); } barE += court; barR += E; barZ += score; barN++; }
      // l'harmonie : l'accord des derniers instants (un quart de seconde) comparé à celui des deux dernières secondes ; quand ils divergent, l'accord vient de changer
      accordNeuf = false; if (!silence) { let ms = 0, mm = 0; for (let q = 0; q < 12; q++) { ms += chS[q] / 12; mm += chM[q] / 12; } let n = 0, ds = 0, dm = 0, p1 = 0, p2 = 1; for (let q = 0; q < 12; q++) { const x = chS[q] - ms, y = chM[q] - mm; n += x * y; ds += x * x; dm += y * y; if (chS[q] > chS[p1]) { p2 = p1; p1 = q; } else if (q !== p1 && chS[q] > chS[p2]) p2 = q; }
        const ecart = 1 - n / Math.sqrt(ds * dm + 1e-12), tri = Array.from(chS).sort((x, y) => y - x); tension += ((1 - (tri[0] + tri[1] + tri[2]) / (tri.reduce((x, y) => x + y, 0) || 1)) - tension) * Math.min(1, dt / .5); // la tension : l'énergie répartie sur beaucoup de notes, plutôt que sur un accord clair
        if (ecart > .3 && t - dernierAccord > .35) { dernierAccord = t; accords++; accordNeuf = true; teinte = ((p1 * 7) % 12) / 12; n1 = 2 + (p1 % 5); n2 = n1 + 1 + (((p2 - p1 + 12) % 12) % 4); } } // la couleur suit le cercle des quintes : deux accords voisins ont des teintes voisines
      // le premier temps de la mesure : celui où la grosse caisse frappe le plus fort, en moyenne sur les mesures passées
      if (temps0) { const k = temps % 4; accent[k] = accent[k] * .9 + fbMax; fbMax = 0; let dk = 0; for (let q = 1; q < 4; q++) if (accent[q] > accent[dk]) dk = q; if (k === dk) finMesure(chauffe); }
      // l'humeur, lissée sur une vingtaine de secondes : l'intensité (attaques, tempo, niveau) et la couleur (majeur ou mineur, brillance)
      if (t > prochainH && !silence) { prochainH = t + .25; let cs = 0, cw = 0; for (let i = bin(100); i <= bin(8000); i++) { const v = lin(db[i]); cs += v * i * hz; cw += v; } const cent = Math.log2((cs / (cw || 1)) + 1);
        if (centM == null) centM = cent; centM += (cent - centM) * .25 / 60; centV += ((cent - centM) ** 2 - centV) * .25 / 60; const brille = cl((cent - centM) / Math.sqrt(centV + 1e-4) / 2, -1, 1);
        let maj = -1, mineur = -1; for (let k = 0; k < 12; k++) { maj = Math.max(maj, correl(chL, KMAJ, k)); mineur = Math.max(mineur, correl(chL, KMIN, k)); }
        const vC = cl(.65 * cl((maj - mineur) * 5, -1, 1) + .35 * brille, -1, 1), aC = cl(.45 * cl((Dn - .5) / 3) + .35 * cl((60 / periode - 75) / 75) + .2 * cl((E - hautE + 1.2) / 1.2)) * (battement ? 1 : .5);
        valence += (vC - valence) * .25 / 15; arousal += (aC - arousal) * .25 / 15; }
      // la source : un micro de salle capte mal les basses ; une entrée ligne les rend entières
      // (avec une marge, pour ne pas hésiter d'une mesure à l'autre)
      if (t > prochainS && Q.basses.length > 600) { prochainS = t + 5; const bm = Q.basses.reduce((x, y) => x + y, 0) / Q.basses.length; if (!sourceNom) source = bm < -19 ? 'micro' : bm > -13 ? 'ligne' : source === '?' ? (bm < -16 ? 'micro' : 'ligne') : source; bassesOk = bm >= -16; } // le nom du branchement fait foi ; sinon, la façon dont les basses arrivent
      // plus de beat : le refrain retombe, la scène se calme
      if (sansPouls > .5) { refrain = false; montee = 0; drop = false; depuis = 0; }
      return { silence, section: { refrain, montee, drop, changement }, b: lisse.b, m: lisse.m, a: lisse.a, k: frappe, phase: battement ? phase : .99, temps, nouveau: temps0, n1, n2, vivant: battement, mesure: bars.length, humeur: { valence, arousal }, harmonie: { teinte, tension, accords, nouveau: accordNeuf }, source }; }
  };
}
