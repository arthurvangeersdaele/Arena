// Règles du combat. Ne touche jamais à la page : il reçoit des commandes et prévient par ev(type, données).
import { dessineArtefact } from './artefacts.js?v=588';
import { planche, prechauffe } from './sprites.js?v=588';
import * as FL from './flamme.js?v=588';
import { creeFamilier, majFamilier, dessineFamilier } from './familiers.js?v=588';
import { parure, majPotion, grosPlanPotion } from './parure.js?v=588';
import * as FX from './effets.js?v=588';
import * as DV from './speciaux.js?v=588';
import * as FT from './fatal.js?v=588';
import * as LG from './dessins/legendes.js?v=588';
import * as MS from './dessins/mises.js?v=588';
import * as LB from './dessins/labyrinthe.js?v=588';
import * as MT from './matiere.js?v=588';
// chaque jeu fournit son decor.js ; la page le transmet ici avant de créer un combat
let D, CENTRE, RAYONS, COLONNES, ARBRES, fond, colonne, arbre, L, H;
export const regleDecor = d => { D = d; ({ CENTRE, RAYONS, COLONNES, ARBRES, fond, colonne, arbre, L, H } = d); };
const APLAT = .55; // écrasement vertical de la perspective
const hasard = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / APLAT);
const ENTRAVES = ['etourdi', 'endormi', 'petrifie', 'dore'];
export const PORTEE = { lance: 46, trident: 46, epee: 35, harpe: 35, marteau: 36, massue: 38, hache: 38, caducee: 33, sceptre: 37, foudre: 36, miroir: 33, lyre: 33 };

export class Combat {
  constructor(config, ev = () => { }) {
    this.cfg = config; this.ev = ev; this.j = [null, null]; this.mode = 'libre'; this.t = 0; this.secousse = 0; this.bonus = {};
    this.part = []; this.ent = []; this.fant = []; this.mots = []; this.lignes = 0; this.eclat = 0; this.bande = null; this.ralenti = 0; this.orage = 0; this.ciel = 0; this.cam = { x: 320, y: 200, z: 1 }; this.scene = typeof document !== 'undefined'; this.ambro = null; this.colonnes = []; this.duel = null; this.divin = null; this.specFin = 0; this.specJ = null; this.releve();
  }
  releve() { this.colonnes = this.cfg.arene.colonnes ? COLONNES.map(([x, y]) => ({ x, y, pv: 3, t: 0 })) : []; }
  place(i, perso, st, nSpe = 1) {
    const X = perso.artefact?.bonus || {}, B = { ...this.bonus[perso.id], degats: (this.bonus[perso.id]?.degats || 1) * (X.degats || 1) }; // les bonus de l'artéfact porté
    this.j[i] = {
      i, p: perso, st, B, sp: DV.speciaux(perso), nSpe: perso.tshirt ? 1 : Math.min(nSpe, DV.speciaux(perso).length), blocs: perso.tshirt ? 1 : 0, spe: perso.special, tampon: 0, x: i ? 420 : 220, y: CENTRE[1], z: 0, dir: i ? -1 : 1, pvMax: Math.round((90 + st.vie * 7) * (X.vie || 1)), pv: Math.round((90 + st.vie * 7) * (X.vie || 1)), vit: (74 + st.vitesse * 5) * (B.vitesse || 1),
      etat: 'libre', te: 0, anim: 'repos', ta: 0, kx: 0, ky: 0, invul: 0, bouclier: 0, renfort: 0, brule: 0, charme: 0, saoul: 0, entrave: null, immunise: 0, reload: 0, reEsq: 0, faveur: 0,
      flash: 0, touche: 0, souffle: 100, combo: 0, tCombo: 0, suite: 0, tSuite: 0, bilan: { colonnes: 0, ambroisie: false, foudroye: false, final: false, parfait: false }, avant: {}
    };
    if (perso.familier) this.j[i].fam = creeFamilier(perso.familier, this.j[i]); if (this.scene) prechauffe(perso); this.ev('entree', this.j[i]); this.gerbe(this.j[i], perso.palette.eclat, 40);
  }
  retire(i) { this.j[i] = null; }
  nouvelleManche() {
    this.tm = 0; // secondes de combat de la manche : passé 25 s, les coups pèsent de plus en plus (×2 à 65 s), pour finir au K.O. plutôt qu'au compteur
    for (const j of this.j) Object.assign(j, { x: j.i ? 420 : 220, y: CENTRE[1], z: 0, dir: j.i ? -1 : 1, pv: j.pvMax, etat: 'libre', anim: 'repos', ta: 0, kx: 0, ky: 0, invul: 0, bouclier: 0, renfort: 0, brule: 0, charme: 0, saoul: 0, entrave: null, immunise: 0, reload: 0, reEsq: 0, touche: 0, flash: 0, souffle: 100, combo: 0, tCombo: 0, suite: 0, tSuite: 0, elan: null });
    for (const j of this.j) { j.tampon = 0; if (j.fam) j.fam = creeFamilier(j.p.familier, j); } this.fatal = null; this.murs = null; this.duel = this.divin = null; this.specFin = 0;
    this.ent = []; this.fant = []; this.mots = []; this.bande = null; this.ambro = null; this.orageCible = 0; this.mode = 'attente'; this.prochF = hasard(...this.cfg.arene.foudre.toutes_les); this.prochA = hasard(...this.cfg.arene.ambroisie.toutes_les);
  }
  mot(o, l, gros = 1, z = 84) { this.mots = this.mots.filter(m => Math.abs(m.x - o.x) > 90); this.mots.push({ x: o.x + hasard(-14, 14), y: o.y - z, t: 0, fin: .6, txt: FX.mots[l][Math.random() * FX.mots[l].length | 0], gros, rot: hasard(-.22, .22) }); }
  fantome(j, c, t = .28) { if (this.scene) this.fant.push({ j, n: j.anim, i: this.numero(j), x: j.x, y: j.y, z: j.z, dir: j.dir, t, fin: t, c }); }
  autre(j) { return this.j[1 - j.i]; }
  dit(j, txt, fin = 2.2) { if (txt && j) this.bulles = [...(this.bulles || []).filter(b => b.j !== j), { j, txt, t: 0, fin }]; } // bulle au-dessus de la tête
  tais() { this.bulles = []; }
  gerbe(o, c, n = 12, v = 70, z = 24) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, q = Math.random() * v; this.part.push({ x: o.x, y: o.y, z: (o.z || 0) + z, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .5, vz: hasard(10, v), g: 160, t: hasard(.3, .8), c, s: Math.random() < .4 ? 2 : 1 }); } }
  anime(j, n) { if (j.anim !== n) { j.anim = n; j.ta = 0; } }

  // ---------- dégâts ----------
  blesse(c, deg, src, o = {}) {
    if (c.etat === 'ko' || this.mode === 'attente' || this.mode === 'fini') return false;
    if (c.invul > 0 || c.renfort > 0 || c.invis > 0) { if (c.renfort > 0) this.ev('pare', c); return false; }
    if (src && !o.special && c.p.artefact?.bonus?.esquive && Math.random() < c.p.artefact.bonus.esquive) { c.invul = .25; this.gerbe(c, '#fff2b0', 12, 80); this.mot(c, 'esquive', 1.1); this.ev('esquive', c); return false; } // les sandales d'Hermès
    if (c.bouclier > 0 && src) {
      this.ev('pare', c); this.gerbe(c, c.p.palette.metal, 14);
      if (o.contact !== false && src !== c) { const b = c.bouclier; c.bouclier = 0; this.blesse(src, c.p.special.degats, c, { recul: 190, special: true, contact: false }); c.bouclier = Math.max(0, b - .6); }
      return 'pare';
    }
    let d = deg * (1 - c.st.defense * .032) / (c.B.defense || 1);
    if (src) d *= (.72 + src.st.force * .05) * (src.B.degats || 1) * (src.renfort > 0 ? src.p.special.multiplicateur : 1) * (src.elan?.force || 1); if (c.elan?.garde) d *= c.elan.garde;
    if (['petrifie', 'dore'].includes(c.entrave?.nom)) d *= .8; d *= (this.cfg.degats ?? 1) * (1 + Math.max(0, (this.tm || 0) - 25) / 40);
    if (src && src.souffle < 25 && !o.special) d *= .85;
    c.touche++; c.flash = .12; const fort = o.lourd || o.special || d > 15; c.souffle = Math.max(0, c.souffle - d * .7); if (this.mode === 'combat') c.pv -= d;
    this.gagne(c, d * .85); if (src && !o.special) this.gagne(src, d * 1.35);
    this.ev('touche', c); this.gerbe(c, '#fff3c9', fort ? 16 : 6, fort ? 130 : 70); this.gel = o.multi ? .045 : fort ? .13 : .06; this.secousse = Math.max(this.secousse, fort ? 5 : 2);
    const pc = src ? src.p : c.p; this.ent.push({ type: 'choc', t: 0, fin: fort ? .3 : .2, x: c.x - (src ? Math.sign(c.x - src.x) * 6 : 0), y: c.y + .5, z: 28 * (c.p.apparence.echelle || 1), r: o.special ? 19 : fort ? 30 : 17, g: Math.random() * 999 | 0, lourd: fort, c: o.special && src ? DV.impactDe(src.spe, src.p) : [pc.palette.eclat, pc.palette.principal], deco: true });
    for (let k = 0; k < (fort ? 7 : 3); k++) this.part.push({ x: c.x, y: c.y, z: hasard(34, 52), vx: hasard(-60, 60), vy: 0, vz: hasard(30, 90), g: 260, t: .5, c: '#c9ecff', s: 2 }); // gouttes de sueur
    if (src) { src.combo = src.tCombo > 0 ? src.combo + 1 : 1; src.tCombo = 1.5; c.combo = 0; this.ev('combo', src); } if (fort && !o.multi) { this.lignes = .3; this.eclat = .5; this.mot(c, 'lourd', 1.35); } else if (Math.random() < .4) this.mot(c, 'leger', .8);
    if (c.entrave?.nom === 'endormi') c.entrave = null;
    const dx = src ? c.x - (o.ox ?? src.x) : 0, dy = src ? c.y - (o.oy ?? src.y) : 0, n = Math.hypot(dx, dy) || 1, r = o.recul ?? 95;
    c.kx = dx / n * r; c.ky = dy / n * r * APLAT;
    if (!['special', 'saut', 'ruee', 'divin'].includes(c.etat)) {
      if (o.lourd || (o.recul ?? 0) >= 170) { c.etat = 'projete'; c.te = c.vol = (c.p.apparence.echelle || 1) > 1.2 ? .34 : .5; c.invul = c.te + .25; this.anime(c, 'projete'); } else { c.etat = 'touche'; c.te = .24; c.anim = ''; this.anime(c, 'touche'); }
    }
    if (o.effet === 'brulure') { c.brule = 2.5; c.feu = o.puissance / 2.5; }
    if (o.effet === 'charme') c.charme = o.duree;
    // saoul : les commandes s'inversent comme sous le charme, mais avec des bulles de vin au lieu des cœurs
    if (o.effet === 'saoul') { c.charme = o.duree; c.saoul = o.duree; }
    if (ENTRAVES.includes(o.effet) && !c.immunise) { c.entrave = { nom: o.effet, t: o.duree }; c.immunise = o.duree + 1.2; if (o.effet === 'dore') this.dorer(c.x, c.y, 0, 0, c); }
    if (src?.toucher > 0 && !o.special && c.pv > 0) { src.toucher = 0; c.entrave = { nom: 'dore', t: src.p.special.duree_effet || 3 }; c.immunise = c.entrave.t + 1.2; this.dorer(c.x, c.y, 0, 0, c); } // le toucher d'or : le coup qui suit change en or
    if (c.pv <= 0) this.ko(c, src, o.special);
    return true;
  }
  ko(c, src, special) {
    c.pv = 0; c.etat = 'ko'; c.entrave = null; c.charme = c.saoul = c.brule = 0; this.anime(c, 'ko'); this.mode = 'fini'; this.gel = 0; this.focus = c;
    const g = this.autre(c); g.bilan.final = !!(special && src === g); this.fatal = FT.cree(this, g, c, src, special); this.conclut(g, c);
  }
  conclut(g, c) { this.bande = this.duel = null; if (g) { if (!g.touche) g.bilan.parfait = true; g.etat = 'libre'; g.entrave = null; } this.ent = this.ent.filter(e => e.deco || e.type === 'divin'); this.ev('finManche', { gagnant: g, perdant: c }); }
  tempsEcoule() { if (this.mode !== 'combat') return; const [a, b] = this.j; this.mode = 'fini'; const ra = a.pv / a.pvMax, rb = b.pv / b.pvMax, g = ra === rb ? (a.faveur >= b.faveur ? a : b) : ra > rb ? a : b; g.bilan.final = false; this.focus = this.autre(g); this.fatal = FT.cree(this, g, this.focus, null, false, true); this.conclut(g, this.focus); }
  gagne(j, n) { const av = j.faveur; j.faveur = Math.min(100 * j.nSpe, j.faveur + n * (.62 + j.st.faveur * .055) * (j.B.faveur || 1)); if ((av / 100 | 0) < (j.faveur / 100 | 0)) this.ev('faveur', j); }
  // tout ce qui est à moins de r de (x, y) devient de l'or pendant t secondes : colonnes, familiers ; c : un personnage qui vient d'être doré
  dorer(x, y, r, t, c) { if (c) { this.gerbe(c, '#ffe27a', 30, 120); this.gerbe(c, '#fff8d8', 14, 70); this.ev('impact', 'argent'); this.mot(c, 'or', 1.3, 70); return; } for (const q of this.colonnes) if (q.pv > 0 && Math.hypot(q.x - x, (q.y - y) / APLAT) < r + 12) { q.dore = t; this.gerbe(q, '#ffe27a', 12, 60, 40); } for (const j of this.j) if (j?.fam && Math.hypot(j.fam.x - x, (j.fam.y - y) / APLAT) < r + 10) j.fam.dore = t; }
  frappeColonne(x, y, r, j) { for (const c of this.colonnes) if (c.pv > 0 && Math.hypot(c.x - x, (c.y - y) / APLAT) < r + 12) this.abime(c, j); }
  abime(c, j, n = 1) {
    if (c.pv <= 0) return; if (c.dore > 0) { this.gerbe(c, '#ffe27a', 8, 50, 30); c.t = .12; return; } c.pv -= n; c.t = .25; const Q = D.pierre || ['#ffffff', '#e4e9f1', '#b7c2d3', '#8290a8']; this.gerbe(c, Q[1], 10, 60, 30); if (c.pv > 0) { this.ev('fissure', c); return; }
    c.pv = 0; this.ev('colonne', c); this.secousse = 7; this.mot(c, 'colonne', 1.4, 60); this.trace(c.x, c.y, 40, 'sol'); for (let k = 0; k < 5; k++) this.gerbe(c, [Q[0], Q[2], Q[3]][k % 3], 12, 110, 12 * k); if (j) j.bilan.colonnes++;
    for (const v of this.j) if (v && v !== j && dist(v, c) < 46) this.blesse(v, 12, null);
  }

  trace(x, y, r, t) { if (this.img) FX.marque(this.img.traces.getContext('2d'), x, y, r, t); }
  // ---------- mouvement spécial ----------
  // lance le plus haut niveau rempli de la jauge divine
  invoque(j) {
    // le T-shirt orange de l'adversaire arrête un coup spécial par combat : la jauge est dépensée, le coup ne part pas, et un gros plan l'annonce
    const ad = this.autre(j); if (this.mode === 'combat' && ad?.blocs > 0 && ad.pv > 0) { const n = Math.min(j.nSpe, j.faveur / 100 | 0); ad.blocs--; j.faveur -= n * 100; j.tampon = 0; this.gerbe(ad, '#ff8a1e', 40, 160); this.mot(ad, 'bloque', 1.3); this.ev('bloque', ad); this.gorgee = { j: ad, t: 0, fin: 2, P: ad.p.tshirt, bloque: j }; return; }
    const n = Math.min(j.nSpe, j.faveur / 100 | 0); j.niv = n; j.spe = j.sp[n - 1]; j.faveur -= n * 100; j.tampon = 0; j.etat = 'special'; j.te = .5; j.lance = false; j.invul = .3; this.anime(j, 'special');
    if (this.mode === 'combat') { if (this.bande) { this.ouvreDuel(this.bande.j, j); return; } this.bande = { j, t: 0, fin: [.85, 1, 1.25][n - 1], nom: j.spe.nom, niv: n }; } this.ev('invoque', j);
  }
  ouvreDuel(a, b) { const [x, y] = a.i ? [b, a] : [a, b]; this.bande = null; this.ent = this.ent.filter(e => e.deco && e.type !== 'divin'); this.duel = { j: [x, y], t: 0, pos: .5 + (x.niv - y.niv) * .06, av: [true, true], noms: [x.spe.nom, y.spe.nom], coups: [0, 0] }; this.ev('duel'); }
  majDuel(dt, cmd) {
    const d = this.duel; d.t += dt; this.t += dt; if (d.vainqueur) { if (d.t > d.sortie) { const g = d.vainqueur, p = this.autre(g); this.duel = null; Object.assign(g, { etat: 'special', te: .23, lance: false, invul: .4 }); p.etat = 'libre'; p.invul = 0; p.entrave = { nom: 'etourdi', t: 1.1 }; p.immunise = 0; this.eclat = 1; this.secousse = 8; this.ev('finDuel', g); } return; }
    if (d.t < DV.DUEL.intro) { d.j.forEach((j, i) => d.av[i] = !!cmd[j.i]?.special); return; } // on martèle la touche du coup spécial
    d.j.forEach((j, i) => { const k = !!cmd[j.i]?.special; if (k && !d.av[i]) { d.pos += (i ? -1 : 1) * .021; d.coups[i]++; this.ev('martele', j); } d.av[i] = k; });
    if (d.pos > .98 || d.pos < .02 || d.t > DV.DUEL.fin) { d.vainqueur = d.j[d.pos === .5 ? Math.random() * 2 | 0 : d.pos > .5 ? 0 : 1]; d.pos = d.vainqueur === d.j[0] ? .94 : .06; d.sortie = d.t + .9; this.ev('duelGagne', d.vainqueur); }
  }
  special(j) {
    const s = j.spe, n0 = j.niv || 1; this.specJ = j;
    if (n0 > 1 || s.type === 'grenades') { this.gerbe(j, j.p.palette.eclat, 40, 140); this.specFin = this.t + DV.lance(this, j, s); return; } this.specFin = this.t + (s.delai || .4) + .35;
    const a = this.autre(j), duEffet = s.duree_effet ?? s.duree, col = j.p.palette, o = { effet: s.effet, duree: duEffet, puissance: s.puissance, recul: s.recul, special: true };
    const vers = a ? Math.atan2((a.y - j.y) / APLAT, a.x - j.x) : j.dir > 0 ? 0 : Math.PI; const E = e => (this.ent.push({ t: 0, y: 999, ...e, j }), e);
    this.gerbe(j, col.eclat, 24, 100);
    if (s.type === 'zone' || s.type === 'saut') {
      const saut = s.type === 'saut', soi = s.cible === 'soi', z = { x: soi || !a ? j.x : a.x, y: soi || !a ? j.y : a.y }; if (!a && !soi) { z.x = j.x + j.dir * 80; }
      if (saut) { j.etat = 'saut'; j.te = s.delai; j.dep = { x: j.x, y: j.y }; j.arr = z; j.duree = s.delai; j.invul = s.delai; }
      E({ ...z, type: 'cible', fin: s.delai, r: s.rayon, c: col.principal, maj(e) { if (saut && a && e.t < e.fin * .6) { e.x += (a.x - e.x) * .06; e.y += (a.y - e.y) * .06; j.arr = e; } }, apres: e => {
        this.secousse = 8; this.eclat = .7; this.lignes = .25; this.mot(e, s.visuel === 'foudre' ? 'foudre' : 'sol', 1.5, 78); if (s.visuel !== 'notes') this.trace(e.x, e.y, s.rayon * .7, ['foudre', 'lave', 'mains'].includes(s.visuel) ? 'brule' : 'sol'); this.ent.push({ type: 'boum', t: 0, fin: { foudre: .8, lave: 1.1, sol: .95, mains: 1.25, notes: 1.1, pegase: .8, objet: 1.05, serres: .85, sablier: 1.15 }[s.visuel] || .6, x: e.x, y: e.y, r: s.rayon, v: s.visuel, j, deco: true }); this.ev('impact', s.visuel);
        if (a && dist(a, e) < s.rayon + 6) { if (this.blesse(a, s.degats, j, { ...o, ox: e.x, oy: e.y, contact: false }) === true && s.soin) j.pv = Math.min(j.pvMax, j.pv + s.soin); }
        this.frappeColonne(e.x, e.y, s.rayon * .8, j);
      } });
    } else if (s.type === 'projectile') for (let k = 0; k < s.nombre; k++) {
      const an = vers + (s.nombre > 1 ? (k / (s.nombre - 1) - .5) * s.eventail * Math.PI / 180 : 0); this.tir(j, an, { vit: s.vitesse, deg: s.degats, r: s.taille, v: s.visuel, S: s, m: j.p.matiere, o, perce: s.perce, guide: s.guide, fin: s.guide ? 2.4 : 1.8 });
    } else if (s.type === 'rayon') {
      E({ type: 'rayon', x: j.x, y: j.y, an: vers, por: s.portee, lar: s.largeur, v: s.visuel, fin: s.duree, deco: true, maj: e => {
        if (e.fait || !a) return; const dx = a.x - e.x, dy = (a.y - e.y) / APLAT, u = dx * Math.cos(vers) + dy * Math.sin(vers), w = Math.abs(-dx * Math.sin(vers) + dy * Math.cos(vers));
        if (u > 0 && u < s.portee && w < s.largeur * (['meduse', 'gorgone'].includes(s.visuel) ? .35 + u / s.portee : 1) + a.p.hitbox.largeur / 2) { e.fait = true; this.blesse(a, s.degats, j, { ...o, contact: false }); }
      } });
      for (const c of this.colonnes) { const dx = c.x - j.x, dy = (c.y - j.y) / APLAT, u = dx * Math.cos(vers) + dy * Math.sin(vers); if (u > 0 && u < s.portee && Math.abs(-dx * Math.sin(vers) + dy * Math.cos(vers)) < s.largeur + 8) this.abime(c, j); }
    } else if (s.type === 'ruee') { j.etat = 'ruee'; j.te = s.duree; j.invul = s.duree; j.an = vers; j.fait = false; j.opt = o; }
    else if (s.type === 'bouclier') j.bouclier = s.duree;
    else if (s.type === 'renfort') j.renfort = s.duree;
    else if (s.type === 'toucher') { j.toucher = s.duree; this.gerbe(j, '#ffe27a', 30, 90); }
    else if (s.type === 'teleport' && a) { const x0 = j.x, y0 = j.y; this.gerbe(j, '#ffffff', 30, 120); j.x = a.x - a.dir * 26; j.y = a.y; this.contient(j); j.dir = a.x > j.x ? 1 : -1; this.gerbe(j, col.eclat, 30, 120); this.anime(j, 'attaque'); for (let k = 0; k < 6; k++) this.fantome({ ...j, x: x0 + (j.x - x0) * k / 6, y: y0 + (j.y - y0) * k / 6 }, '#dff0ff', .25 + k * .07); for (const [x, y, d] of [[x0, y0, .7], [j.x, j.y, .9]]) this.ent.push({ type: 'divin', forme: 'eclat', x, y, t: 0, fin: d, r: 26, k: .8, E: DV.ELEM.vent, el: 'vent', j, g: x | 0, deco: true }); if (dist(j, a) < 60) this.blesse(a, s.degats, j, o); }
  }
  // petite grenade qui éclate, boule de feu qui explose
  eclos(e) { const el = { grenade: 'jus', flamme: 'feu', venin: 'venin', coeur: 'rose' }[e.v]; if (el && this.scene) this.ent.push(e.v === 'grenade' ? { type: 'divin', forme: 'jus', x: e.x, y: e.y, t: 0, fin: .42, r: e.gros ? 17 : 12, k: e.gros ? .7 : .45, E: DV.ELEM.jus, el, j: e.j, g: Math.random() * 999 | 0, deco: true } : { type: 'divin', forme: 'eclat', x: e.x, y: e.y, t: 0, fin: .6, r: 24, k: .9, E: el === 'rose' ? DV.ELEM.rose : DV.ELEM.feu, el, j: e.j, g: Math.random() * 999 | 0, deco: true }); }
  tir(j, an, o) { this.ent.push({ type: 'tir', t: 0, j, x: j.x + Math.cos(an) * 18, y: j.y + Math.sin(an) * 10, an, ...o, deja: false }); }

  // ---------- avance d'un pas ----------
  maj(dt, cmd = []) {
    if (this.mode === 'combat' && !this.bande && !this.duel) this.tm = (this.tm || 0) + dt;
    if (this.duel) { this.majDuel(dt, cmd); return; }
    if (this.gorgee) { const b = this.gorgee; b.t += dt; if (!b.bu && b.t > b.fin * .3 && b.P.quand !== 'bas') { b.bu = true; this.ev('gorgee', b.j); } if (b.t >= b.fin) this.gorgee = null; this.t += dt; return; }
    if (this.bande) { // gros plan : le temps s'arrête, mais l'adversaire peut répondre avec son propre mouvement
      const b = this.bande, a = this.autre(b.j), k = a && cmd[a.i]; if (a) { const S = k?.special && !a.avant.special; a.avant = { ...a.avant, special: k?.special }; if (S && b.t < .7 && a.faveur >= 100 && !a.entrave && ['libre', 'attaque', 'touche', 'esquive'].includes(a.etat)) { this.invoque(a); return; } }
      b.t += dt; if (b.t >= b.fin) this.bande = null; this.t += dt; return;
    }
    const reel = dt; if (this.fatal) dt = FT.avance(this, this.fatal, dt);
    if (this.ralenti > 0) { this.ralenti -= dt; dt *= .35; }
    this.t += dt; this.secousse = Math.max(0, this.secousse - dt * 16); this.lignes = Math.max(0, this.lignes - dt); this.eclat = Math.max(0, this.eclat - dt * 5); this.ciel = Math.max(0, this.ciel - dt * 3); this.orage += ((this.orageCible || 0) - this.orage) * Math.min(1, dt * .9);
    if (this.bulles?.length) { for (const b of this.bulles) b.t += reel; this.bulles = this.bulles.filter(b => b.t < b.fin && this.j.includes(b.j)); }
    for (const m of this.mots) m.t += dt; this.mots = this.mots.filter(m => m.t < m.fin); for (const f of this.fant) f.t -= dt; this.fant = this.fant.filter(f => f.t > 0); this.camera(reel);
    for (const p of this.part) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= (p.g || 0) * dt; if (p.z < 0) { p.z = 0; p.vz *= -.4; p.vx *= .6; } }
    this.part = this.part.filter(p => p.t > 0); if (this.part.length > 500) this.part.splice(0, this.part.length - 500);
    if (this.gel > 0) { this.gel -= dt; return; }
    // chacun son tour d'agir le premier, une image sur deux : sinon le joueur de gauche frappe toujours avant l'autre quand les deux attaquent ensemble
    for (const i of (this.tour = !this.tour) ? [0, 1] : [1, 0]) { const j = this.j[i]; if (!j) continue; this.majJ(j, dt, cmd[i] || {}); if (j.fam) { if (j.fam.dore > 0) j.fam.dore -= dt; else majFamilier(this, j, dt); } }
    const [a, b] = this.j;
    if (a && b && a.etat !== 'ko' && b.etat !== 'ko' && !a.z && !b.z) { const d = dist(a, b), m = 17; if (d < m) { const dx = (a.x - b.x) / (d || 1) || (a.i ? 1 : -1), q = (m - d) / 2; a.x += dx * q; b.x -= dx * q; this.contient(a); this.contient(b); } }
    for (const e of this.ent) this.majE(e, dt);
    this.ent = this.ent.filter(e => !e.mort); for (const c of this.colonnes) { c.t = Math.max(0, c.t - dt); if (c.dore > 0) c.dore -= dt; }
    if (this.murs) { const m = this.murs; m.t += dt; if (this.mode !== 'combat' && m.t < m.fin - .5) m.t = m.fin - .5; if (m.t > m.fin) this.murs = null; }
    if (this.mode === 'combat') this.vivante(dt);
  }
  camera(dt) {
    const [a, b] = this.j, c = this.cam; let x = 320, y = 190, z = 1; const F = this.fatal && FT.vise(this.fatal); if (F && this.fatal.etape === 0) return;
    if (F) [x, y, z] = F; else if (this.divin) { z = 1; y = 170; }
    else if (a && b) { const d = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y) * 2.2); x = (a.x + b.x) / 2; y = (a.y + b.y) / 2 - 34; z = borne(1.86 - d / 340, 1.06, 1.58); if (D.nuit?.()) y -= 12; } else if (a || b) { const j = a || b; x = 320 + (j.x - 320) * .5; y = j.y - 30; z = 1.2; }
    const v = Math.min(1, dt * (z > c.z ? 2.6 : 4)); c.x += (x - c.x) * v; c.y += (y - c.y) * v; c.z += (z - c.z) * v;
  }
  contient(j) {
    const dx = (j.x - CENTRE[0]) / RAYONS[0], dy = (j.y - CENTRE[1]) / RAYONS[1], q = Math.hypot(dx, dy); if (q > 1) { j.x = CENTRE[0] + dx / q * RAYONS[0]; j.y = CENTRE[1] + dy / q * RAYONS[1]; }
    if (j.y < 142) j.y = 142;
    if (!j.z) for (const c of this.colonnes) { const d = dist(j, c), m = c.pv > 0 ? 20 : 0; if (d < m) { const ux = (j.x - c.x) / (d || 1), uy = (j.y - c.y) / APLAT / (d || 1); j.x = c.x + ux * m; j.y = c.y + uy * m * APLAT; } } if (this.murs) LB.retient(this.murs, j);
  }
  majJ(j, dt, k) {
    const a = this.autre(j); j.ta += dt;
    for (const n of ['invul', 'bouclier', 'renfort', 'toucher', 'invis', 'charme', 'saoul', 'immunise', 'reload', 'reEsq', 'flash', 'tCombo', 'tSuite', 'tampon']) j[n] = Math.max(0, j[n] - dt);
    j.x += j.kx * dt; j.y += j.ky * dt; const f = Math.exp(-7 * dt); j.kx *= f; j.ky *= f;
    const pr = n => k[n] && !j.avant[n], A = pr('attaque'), S = pr('special'), Q = pr('esquive'); j.avant = { attaque: k.attaque, special: k.special, esquive: k.esquive };
    if (!j.tCombo && j.combo) { j.combo = 0; this.ev('combo', j); }
    const use = j.pv / j.pvMax, las = j.souffle < 28 || (this.mode === 'combat' && use < .3); j.las = las;
    if (this.mode === 'combat' && las && Math.random() < .1) this.part.push({ x: j.x + hasard(-9, 9), y: j.y + 1, z: hasard(38, 50), vx: hasard(-12, 12), vy: 0, vz: 24, g: 170, t: .6, c: '#bfe8ff', s: 2 });
    if (j.etat === 'ko' || this.mode === 'fini') { this.contient(j); return; }
    if (this.mode === 'attente') { this.anime(j, 'repos'); return; }
    majPotion(this, j); if (j.elan && (j.elan.t -= dt) <= 0) j.elan = null; if (j.elan && Math.random() < .4) this.part.push({ x: j.x + hasard(-10, 10), y: j.y + 1, z: hasard(0, 50), vx: 0, vy: 0, vz: 34, t: .4, c: j.elan.c, s: 2 });
    if (j.brule > 0) { j.brule -= dt; if (this.mode === 'combat') { j.pv -= j.feu * dt; if (j.pv <= 0) { this.ko(j, a, true); return; } } if (Math.random() < .5) this.part.push({ x: j.x + hasard(-7, 7), y: j.y + 1, z: hasard(0, 40), vx: 0, vy: 0, vz: 40, t: .4, c: Math.random() < .5 ? '#c8601e' : '#ebaa4c', s: 2 }); }
    if (this.mode === 'libre') j.faveur = Math.min(100 * j.nSpe, j.faveur + 30 * dt); else this.gagne(j, .9 * dt);
    if (j.renfort > 0 && Math.random() < .5) this.part.push({ x: j.x + hasard(-10, 10), y: j.y + 1, z: hasard(0, 50), vx: 0, vy: 0, vz: 30, t: .4, c: '#ffe27a', s: 1 });
    const X = j.p.artefact?.bonus; if (X && this.mode === 'combat' && a && a.etat !== 'ko') { // les artéfacts qui agissent tout seuls
      if (X.clone && (j.reflet = (j.reflet ?? X.clone) - dt) <= 0) { j.reflet = X.clone; const d = a.x > j.x ? -1 : 1; const sp = this.bestiaire?.spartoi; this.fant.push({ j: sp ? { p: sp } : j, n: 'attaque', i: 2, x: a.x + d * 22, y: a.y, z: 0, dir: -d, t: .6, fin: .6, c: '#e2c48a' }); this.gerbe({ x: a.x + d * 22, y: a.y }, '#9a7448', 22, 90); this.blesse(a, 6, j, { recul: 70, ox: a.x + d * 22, oy: a.y }); this.mot(a, 'sparte', 1.1); }
      if (X.invisible && (j.ombre = (j.ombre ?? X.invisible) - dt) <= 0) { j.ombre = X.invisible; j.invis = 2.2; this.gerbe(j, '#b07cf0', 26, 90); }
    }
    if (j.entrave) { j.entrave.t -= dt; if (j.entrave.nom === 'dore') j.ta -= dt; else this.anime(j, 'etourdi'); if (j.entrave.t <= 0) { j.entrave = null; j.etat = 'libre'; } this.contient(j); return; }
    let mx = (k.x || 0), my = (k.y || 0); const n = Math.hypot(mx, my); if (n > 1) { mx /= n; my /= n; } if (j.charme > 0) { mx = -mx; my = -my; }
    j.te -= dt;
    j.souffle = Math.min(100, j.souffle + (j.etat !== 'libre' ? 4 : mx || my ? 15 : 27) * dt);
    if (j.etat === 'projete') { const u = 1 - Math.max(0, j.te) / j.vol; j.z = Math.sin(u * Math.PI) * 24; if (j.te <= 0) { j.z = 0; j.etat = 'libre'; this.gerbe(j, '#cdbb9f', 14, 70, 2); this.secousse = Math.max(this.secousse, 2); } this.contient(j); return; }
    if (j.etat === 'saut') { const u = 1 - Math.max(0, j.te) / j.duree; j.x = j.dep.x + (j.arr.x - j.dep.x) * u; j.y = j.dep.y + (j.arr.y - j.dep.y) * u; j.z = Math.sin(u * Math.PI) * 95; if (j.te <= 0) { j.z = 0; j.etat = 'libre'; } this.contient(j); return; }
    if (j.etat === 'ruee') {
      const s = j.spe; j.x += Math.cos(j.an) * s.vitesse * dt; j.y += Math.sin(j.an) * s.vitesse * APLAT * dt; this.anime(j, 'attaque'); if (j.ta > .2) j.ta = .2; if ((this.t * 40 | 0) % 2) { this.fantome(j, j.p.palette.eclat); if (this.scene) this.ent.push({ type: 'divin', forme: s.visuel === 'feu' ? 'trainee' : 'poudre', x: j.x, y: j.y, t: 0, fin: s.visuel === 'feu' ? .9 : .55, g: Math.random() * 99, j, E: DV.ELEM.feu, el: 'feu', deco: true }); }
      this.gerbe(j, s.visuel === 'feu' ? (Math.random() < .5 ? '#c8601e' : '#ebaa4c') : '#cdbb9f', 4, 40, 8);
      if (!j.fait && a && dist(j, a) < 30) { j.fait = true; this.blesse(a, s.degats, j, j.opt); } const nb = this.colonnes.filter(c => c.pv > 0 && dist(j, c) < 24); if (nb.length && !j.col) { j.col = true; this.abime(nb[0], j, 3); }
      if (j.te <= 0) { j.etat = 'libre'; j.col = false; } this.contient(j); return;
    }
    if (j.etat === 'divin') { if (j.te <= 0) j.etat = 'libre'; return; }
    if (j.etat === 'special') { if (!j.lance && j.te <= .22) { j.lance = true; this.ev('special', j); this.special(j); if (j.etat !== 'special') return; } if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    if (j.etat === 'attaque') {
      const jet = j.p.apparence.jet, lourd = j.suite === 3, frappe = j.p.apparence.frappe, ec = j.p.apparence.echelle || 1;
      if (!j.lance && j.te <= (lourd ? .24 : .2)) {
        j.lance = true; const arc = frappe === 'arc' || !!jet, m = { x: j.x + j.dir * 22 * ec, y: j.y }, W = j.p.coup || {}, por = ((W.portee || PORTEE[j.p.apparence.arme] || 35) + (lourd ? 8 : 0)) * (frappe === 'morsure' ? 1.5 : 1 + (ec - 1) * .8);
        // traînée de l'arme : l'attaque se lit même de loin
        if (!jet) this.ent.push({ type: 'lame', t: 0, fin: lourd ? .26 : .17, j, deco: true, forme: arc ? 'arc' : frappe === 'estoc' && !lourd ? 'estoc' : 'taille', r: por * (lourd ? 1.12 : .92), a0: j.suite === 2 ? -10 : lourd ? 215 : 165, a1: j.suite === 2 ? 150 : lourd ? 5 : 20, z: 27 * ec, x: j.x, y: j.y + .4, c: [j.p.palette.eclat, j.p.palette.principal] });
        if (arc) this.tir(j, a ? Math.atan2((a.y - j.y) / APLAT, a.x - j.x) : j.dir > 0 ? 0 : Math.PI, { vit: lourd ? 380 : 300, deg: (lourd ? 5 : 3.4) * (W.degats || 1), r: lourd ? 5 : 3, v: jet || 'trait', gros: lourd, o: { recul: lourd ? 130 : 60 }, fin: .5 });
        else if (a && !(this.murs && LB.separe(this.murs, j, a)) && Math.abs(a.y - j.y) < (j.p.hitbox.profondeur + a.p.hitbox.profondeur) / 2 + 8 && (a.x - j.x) * j.dir > -8 && (a.x - j.x) * j.dir < por + a.p.hitbox.largeur / 2 && a.z < 30) this.blesse(a, (lourd ? 12.5 : 7.6) * (W.degats || 1), j, { lourd, recul: (lourd ? 210 : 70) * (W.recul || 1), ...(lourd && W.effet ? { effet: W.effet, duree: W.duree || .5, puissance: W.puissance || 5 } : {}) });
        if (!arc) this.frappeColonne(m.x, m.y, 14 * ec, lourd ? j : j); if (lourd && !arc) { this.secousse = Math.max(this.secousse, 3); this.gerbe(m, '#cdbb9f', 10, 80, 2); }
      }
      if (lourd && j.te > .1) { j.x += j.dir * 70 * dt; if ((this.t * 40 | 0) % 2) this.fantome(j, j.p.palette.eclat, .2); }
      j.x += mx * j.vit * .3 * dt; j.y += my * j.vit * .3 * APLAT * dt; if (j.te <= 0) { j.etat = 'libre'; if (lourd) { j.suite = 0; j.reload = .28; } } this.contient(j); return;
    }
    if (j.etat === 'esquive') { if ((this.t * 50 | 0) % 2) this.fantome(j, j.p.palette.eclat, .24); j.x += j.ex * 290 * dt; j.y += j.ey * 290 * APLAT * dt; if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    if (j.etat === 'touche') { if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    // libre
    if (a && a.etat !== 'ko') j.dir = a.x >= j.x ? 1 : -1; else if (mx) j.dir = Math.sign(mx);
    const occupe = this.t < this.specFin && this.specJ !== j; if (S && j.faveur >= 100 && occupe) j.tampon = 3; // le mouvement adverse est en cours : le mien partira juste après
    if ((S || j.tampon > 0) && j.faveur >= 100 && !occupe) { this.invoque(j); return; }
    if (A && !j.reload) { j.suite = j.tSuite > 0 ? j.suite % 3 + 1 : 1; j.tSuite = .85; j.souffle = Math.max(0, j.souffle - (j.suite === 3 ? 13 : 7)); j.etat = 'attaque'; j.te = j.suite === 3 ? .44 : .34; j.reload = (j.p.apparence.arme === 'arc' || j.p.apparence.jet ? .72 : .46) - j.st.vitesse * .006 + (j.p.coup?.delai || 0); j.lance = false; j.anim = ''; this.anime(j, j.suite === 3 ? 'lourd' : 'attaque'); this.ev('attaque', j); return; }
    if (Q && !j.reEsq) { j.souffle = Math.max(0, j.souffle - 15); j.etat = 'esquive'; j.te = .24; j.reEsq = .95; j.invul = .26; const q = Math.hypot(mx, my); j.ex = q ? mx / q : -j.dir; j.ey = q ? my / q : 0; this.anime(j, 'esquive'); this.ev('esquive', j); this.gerbe(j, '#e4e9f1', 6, 40, 4); return; }
    const v = j.vit * (las ? .88 : 1) * (j.elan?.vitesse || 1); j.x += mx * v * dt; j.y += my * v * APLAT * dt; this.contient(j); this.anime(j, n > .15 ? (las ? 'boite' : 'marche') : las ? 'fatigue' : 'repos');
  }
  majE(e, dt) {
    e.t += dt;
    if (e.type === 'lame') { e.x = e.j.x; e.y = e.j.y + .4; }
    if (e.type === 'tir') {
      const a = e.j && this.autre(e.j);
      if (e.guide && a) { const v = Math.atan2((a.y - e.y) / APLAT, a.x - e.x); let q = v - e.an; q = Math.atan2(Math.sin(q), Math.cos(q)); e.an += borne(q, -2.2 * dt, 2.2 * dt); }
      e.x += Math.cos(e.an) * e.vit * dt; e.y += Math.sin(e.an) * e.vit * APLAT * dt;
      if (Math.random() < .5 && e.v !== 'trait' && e.v !== 'grenade') this.part.push({ x: e.x, y: e.y, z: 20 + hasard(-e.r, e.r), vx: 0, vy: 0, vz: 0, t: .35, c: e.j.p.palette.eclat, s: 1 });
      if (a && !e.deja && dist(a, e) < e.r + a.p.hitbox.largeur / 2 && a.z < 30) {
        const r = this.blesse(a, e.deg, e.j, { ...e.o, ox: e.x - Math.cos(e.an) * 20, oy: e.y - Math.sin(e.an) * 10, contact: false });
        if (r === 'pare') { e.j = a; e.an += Math.PI; e.t = 0; return; } if (r) { e.deja = true; if (!e.perce) e.mort = true; this.eclos(e); }
      }
      if (this.murs && LB.arrete(this.murs, e)) { e.mort = true; this.eclos(e); return; }
      for (const c of this.colonnes) if (c.pv > 0 && !e.col && dist(c, e) < e.r + 10) { e.col = true; if (e.v !== 'trait') this.abime(c, e.j); if (!e.perce) e.mort = true; this.eclos(e); }
      if (e.t > e.fin && e.v === 'grenade') this.eclos(e); if (e.t > e.fin || e.x < -30 || e.x > L + 30) e.mort = true; return;
    }
    e.maj?.(e, dt); if (e.t >= e.fin) { e.mort = true; if (e.apres && this.mode !== 'fini') e.apres(e); }
  }
  vivante(dt) {
    if (this.orage > .5 && Math.random() < dt * .5) this.ciel = .8;
    const F = this.cfg.arene.foudre, B = this.cfg.arene.ambroisie;
    if (F.actif && (this.prochF -= dt * (1 + this.orage * 1.6)) < 0) {
      this.prochF = hasard(...F.toutes_les); const v = this.j[Math.random() * 2 | 0], x = Math.random() < .6 ? v.x + hasard(-40, 40) : hasard(120, 520), z = { x, y: borne(v.y + hasard(-40, 40), 150, 310) }; this.ev('menace');
      this.ent.push({ type: 'cible', ...z, t: 0, fin: 1.1, r: F.rayon, c: '#58a9ea', danger: true, apres: e => {
        this.ev('foudre'); this.secousse = 8; this.eclat = .8; this.ciel = 1; this.mot(e, 'foudre', 1.5, 78); this.trace(e.x, e.y, F.rayon, 'brule'); for (let k = 0; k < 4; k++) this.gerbe(e, ['#ffffff', '#c3ccd8', '#ebd9ae', '#4d4234'][k], 9, 150, 4); this.ent.push({ type: 'boum', v: 'foudre', x: e.x, y: e.y, r: F.rayon, t: 0, fin: .9, deco: true }); this.frappeColonne(e.x, e.y, F.rayon, null);
        for (const j of this.j) if (dist(j, e) < F.rayon + 5 && this.blesse(j, F.degats, null) === true) j.bilan.foudroye = true;
      } });
    }
    if (B.actif && !this.ambro && (this.prochA -= dt) < 0) { const a = Math.random() * 6.28; this.ambro = { x: CENTRE[0] + Math.cos(a) * 130, y: CENTRE[1] + Math.sin(a) * 55, t: 0 }; this.ev('ambroisie'); }
    if (this.ambro) { this.ambro.t += dt; for (const j of this.j) if (this.ambro && this.ambro.t > .4 && j.etat !== 'ko' && dist(j, this.ambro) < 20) { j.pv = Math.min(j.pvMax, j.pv + B.soin); j.bilan.ambroisie = true; this.gerbe(j, '#ffd24a', 30, 80); this.ambro = null; this.prochA = hasard(...B.toutes_les); this.ev('boit', j); } }
  }

  // ---------- affichage ----------
  changeDecor(d) { regleDecor(d); this.img = (this.images ||= {})[d.id]; if (this.img) this.img.traces.getContext('2d').clearRect(0, 0, L, H); this.releve(); this.eclat = .6; }
  prepare() {
    if (this.img) return; const t = () => { const c = document.createElement('canvas'); c.width = L; c.height = H; return c; };
    this.img = { fond: fond(), col: [0, 1, 2, 3].map(colonne), arb: ARBRES.map(([r, s, x, y]) => ({ x, y, r, c: arbre(r, s) })), traces: t(), buf: t() }; (this.images ||= {})[D.id || '-'] = this.img; this.police = getComputedStyle(document.documentElement).getPropertyValue('--police-titre') || 'serif';
  }
  numero(j) { const a = planche(j.p)[j.anim || 'repos'], n = a.images.length; return ['ko', 'attaque', 'lourd', 'special', 'esquive', 'touche', 'projete'].includes(j.anim) ? Math.min(n - 1, j.ta * a.fps | 0) : (j.ta * a.fps | 0) % n; }
  dessine(sortie, calme) {
    this.prepare(); const T = this.t, I = this.img, g = I.buf.getContext('2d'), V = this.divin, sombre = V ? Math.min(1, V.t * 2.6, Math.max(0, V.fin - V.t) * 3) : 0, O = Math.max(this.orage, sombre * .72), NUIT = sombre > .05 ? DV.nuit(V) : '#141a4c', A = 1; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0);
    // 1. lointain, terrain, marques, ombres de nuages
    D.lointain(g, A * T, O, calme ? 0 : this.ciel, this.cam); g.drawImage(I.fond, 0, 0); g.drawImage(I.traces, 0, 0); D.anime?.(g, A * T, O);
    if (O > .02) { g.fillStyle = sombre ? DV.nuit(V, .5 * O) : `rgba(16,22,66,${.46 * O})`; g.fillRect(0, 88, L, H); if (this.ciel > .3 && !calme) { g.fillStyle = `rgba(150,190,255,${.16 * this.ciel})`; g.fillRect(0, 88, L, H); } }
    
    // la scène divine (le géant et sa mise en scène) se tient au milieu de l'arène : le décor du fond passe derrière elle, le reste devant
    const fond = this.divin ? DV.horizon(this.divin) : -Infinity, derriere = [];
    const dCol = c => { ombre(g, c.x - 8, c.y + 2, 18); g.drawImage(c.dore > 0 ? FX.dore(I.col[3 - c.pv]) : I.col[3 - c.pv], Math.round(c.x - 23 + (c.t ? Math.sin(T * 90) * 2 : 0)), Math.round(c.y - 86)); if (O > .02) { g.globalAlpha = O; g.drawImage(FX.teinte(I.col[3 - c.pv], NUIT, .42), Math.round(c.x - 23 + (c.t ? Math.sin(T * 90) * 2 : 0)), Math.round(c.y - 86)); g.globalAlpha = 1; }}, dArb = a => { balance(g, a, A * T, O); if (O > .02) { g.globalAlpha = O; balance(g, { ...a, c: FX.teinte(a.c, NUIT, .5) }, A * T, O); g.globalAlpha = 1; }};
    if (this.divin) { for (const o of [...this.colonnes, ...I.arb]) if (o.y < fond) derriere.push(o); derriere.sort((a, b) => a.y - b.y).forEach(o => this.colonnes.includes(o) ? dCol(o) : dArb(o)); DV.fondDivin(g, this.divin, T); }
    for (const e of this.ent) if (e.type === 'cible') { cible(g, e, T); if (e.danger || e.j?.spe.visuel === 'foudre') FX.arcs(g, e.x, e.y, e.r * .9, T, e.t / e.fin, 5); }
    for (const f of this.fant) { const p = planche(f.j.p), m = p[f.n || 'repos'].images[f.i]; if (!m) continue; g.save(); g.globalAlpha = .55 * f.t / f.fin; g.translate(Math.round(f.x), Math.round(f.y - f.z)); g.scale(f.dir, 1); g.drawImage(FX.teinte(m, f.c), -p.ox, -p.oy); g.restore(); }
    // 2. tout ce qui a un volume, du plus loin au plus proche
    const z = []; if (this.murs) LB.dessine(this.murs, z, g, T);
    for (const c of this.colonnes) if (!derriere.includes(c)) z.push([c.y, () => dCol(c)]);
    for (const a of I.arb) if (!derriere.includes(a)) z.push([a.y, () => dArb(a)]);
    for (const j of this.j) if (j) { z.push([j.y, () => this.dessineJ(g, j, T)]); if (j.fam) z.push([Math.max(j.fam.y, j.y + .5), () => { const F = j.fam; ombre(g, F.x, F.y - 1, 10); dessineFamilier(g, F.f, F.n, F.t, F.x, F.y - F.z, F.dir, 1, F.dore > 0 ? FX.dore : null); if (F.dore > 0) FX.reflets(g, F.x, F.y - F.z, 30, T); }]); }
    if (this.ambro) z.push([this.ambro.y, () => ambroisie(g, this.ambro, T)]);
    for (const e of this.ent) if (e.type === 'divin') z.push([DV.profondeur(e), () => DV.dessine(g, e, T)]); else if (e.type !== 'cible') z.push([e.type === 'boum' ? e.y + 1 : e.type === 'choc' || e.type === 'lame' ? e.y + 8 : e.type === 'rayon' ? e.y + 2 : e.y, () => EFFETS[e.type](g, e, T)]);
    z.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    for (const e of this.ent) if (e.type === 'cible' && e.danger) FX.nuee(g, e.x, e.t / e.fin, T);
    for (const p of this.part) { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y - p.z | 0, p.s, p.s); }
    if (this.orage > .05 && !calme && !D.sansPluie) { g.fillStyle = 'rgba(190,215,255,.5)'; for (let k = 0; k < 130 * this.orage; k++) { const y = (k * 71 + T * 620) % 380 - 10, x = (k * 137 - T * 170 + y * -.28) % 660; g.fillRect(x < 0 ? x + 660 : x, y, 1, 6); } }
    // 3. caméra, premier plan, surimpressions
    const W = sortie.canvas.width, Hs = sortie.canvas.height, k = W / L, C = this.cam, w = L / C.z, h = H / C.z, s = calme ? 0 : this.secousse; let cx = borne(C.x - w / 2, 0, L - w), cy = borne(C.y - h / 2, 0, H - h); if (s > .5) { cx = borne(cx + hasard(-1, 1) * s * .55, 0, L - w); cy = borne(cy + hasard(-1, 1) * s * .55, 0, H - h); if (C.z < 1.02) sortie.translate(hasard(-1, 1) * s, hasard(-1, 1) * s); }
    sortie.imageSmoothingEnabled = false; sortie.drawImage(I.buf, cx, cy, w, h, 0, 0, W, Hs); sortie.setTransform(1, 0, 0, 1, 0, 0);
    const ecran = (x, y) => [(x - cx) * C.z * k, (y - cy) * C.z * k]; D.premierPlan?.(sortie, (C.x - 320) / 320, A * T, O, C.z);
    const a = this.j[0], b = this.j[1]; if (this.lignes > 0 && !calme) { const f = this.focus && this.mode === 'fini' ? this.focus : a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a; if (f) FX.lignesVitesse(sortie, ...ecran(f.x, f.y - 28), Math.min(1, this.lignes * 4), T, this.mode === 'fini' ? '#ffffff' : 'rgba(11,16,36,.82)'); }
    if (this.eclat > 0 && !calme) { sortie.fillStyle = `rgba(255,250,232,${this.eclat * .3})`; sortie.fillRect(0, 0, W, Hs); }
    if (this.fatal) FT.dessine(sortie, this, this.fatal, calme, ecran, C.z * k, this.police);
    for (const m of this.mots) { const u = m.t / m.fin, q = (u < .15 ? 1.7 - u * 4.6 : 1 + u * .12) * m.gros; sortie.save(); sortie.translate(...ecran(m.x, m.y - u * 10)); sortie.rotate(m.rot); sortie.scale(q, q); sortie.globalAlpha = u > .75 ? (1 - u) * 4 : 1; sortie.font = `38px ${this.police}`; sortie.textAlign = 'center'; FX.ecrit(sortie, m.txt, 0, 0, 38); sortie.restore(); }
    if (this.bulles?.length && !this.bande && !this.duel && !(this.fatal && this.fatal.etape < 3)) { const l = this.bulles.map(b => { const p = planche(b.j.p), [x, y] = ecran(b.j.x, b.j.y - b.j.z - (b.j.p.hitbox.hauteur + 16) * (p.k || 1)); return { ...b, x, y }; }); FX.bulles(sortie, l, this.policeTexte || this.police, this.mode === 'libre'); }
    if (this.gorgee) grosPlanPotion(sortie, this.gorgee, planche(this.gorgee.j.p), this.police);
    if (this.bande) { DV.prepare(this, this.bande); const p = planche(this.bande.j.p), im = p.special.images; FX.bandeau(sortie, this.bande, im[0], p, this.police); }
    if (this.duel) DV.dessineDuel(sortie, this.duel, T, this.police, this.aides);
  }
  dessineJ(g, j, T) {
    const r = j.pv / j.pvMax, p = planche(j.p, this.mode === 'libre' ? 0 : r < .33 ? 2 : r < .67 ? 1 : 0), im = p[j.anim || 'repos'].images[this.numero(j)], ec = p.k, ko = j.etat === 'ko';
    ombre(g, j.x, j.y, (j.p.hitbox.largeur * .75 + 1) * (1 - j.z * .004));
    if (!ko) anneau(g, j.x, j.y, j.p.hitbox.largeur * .85 + 2, j.p.hitbox.largeur * .34 + 1, this.anneaux?.[j.i] || (j.i ? '#ff8a4a' : '#5cc4ff'));
    if (j.faveur >= 100 && !ko) { // aura : flammes qui montent autour du corps
      const c = [j.p.palette.principal, j.p.palette.eclat, '#ffffff']; const nf = 12 + 14 * (j.faveur / 100 | 0); for (let k = 0; k < nf; k++) { const u = (T * 1.5 + k * .0385 * 7) % 1, b = k * 2.4, q = (13 + 5 * ec) * (1 - u * .45); g.fillStyle = c[k % 3]; g.fillRect(j.x + Math.cos(b) * q | 0, j.y + Math.sin(b) * 5 - u * 58 * ec | 0, 2, 5 * (1 - u) + 1 | 0); }
    }
    if (j.invul > 0 && j.etat === 'libre' && (T * 20 | 0) % 2) return;
    if (j.p.legende && j.etat !== 'ko') { MT.lueur(g, j.x, j.y - 24 - j.z, 46, 'rgb(246,208,106)', .42 + .1 * Math.sin(T * 3)); for (let i = 0; i < 7; i++) { const u = (T * .55 + i / 7) % 1, a = i * 2.4 + T; g.globalAlpha = (1 - u) * .95; g.fillStyle = i % 2 ? '#fdeeb4' : '#f0b93a'; g.fillRect(j.x + Math.cos(a) * 17 | 0, j.y - j.z - u * 58 | 0, 2, 2); } g.globalAlpha = 1; }
    if (j.p.artefact && j.p.apparence.forme && !ko && !(j.invis > 0)) { const a = T * 1.6 + j.i * 3, z = .5 * (j.p.apparence.echelle || 1); dessineArtefact(g, j.p.artefact, j.x + Math.cos(a) * 19, j.y - j.z - 40 + Math.sin(a) * 6, z, T, false); }
    if (j.renfort > 0) MT.aura(g, j.x, j.y, 17, 70, T, MT.P.or, Math.min(1, j.renfort * 2));
    if (j.toucher > 0) { const k = Math.min(1, j.toucher * 2), X = j.x + j.dir * 11, Y = j.y - j.z - 30; MT.lueur(g, X, Y, 16 + Math.sin(T * 9) * 3, 'rgb(255,214,90)', .8 * k); for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.1; g.globalAlpha = k; g.fillStyle = i ? '#ffe27a' : '#fffbe8'; g.fillRect(X + Math.cos(a) * 8 | 0, Y + Math.sin(a) * 6 | 0, 2, 2); } g.globalAlpha = 1; } // la main qui brille, prête à dorer
    if (j.entrave?.nom === 'dore') FX.reflets(g, j.x, j.y - j.z, 56 * (j.p.apparence.echelle || 1), T); if (j.etat === 'saut' && j.spe.visuel === 'pegase') MT.pegase(g, j.x, j.y - j.z + 20, j.dir, T); if (j.etat === 'ruee' && j.spe.visuel === 'taureau' && this.bestiaire?.minotaure) { const q = planche(this.bestiaire.minotaure); MT.lueur(g, j.x, j.y - 40, 80, 'rgb(130,200,180)', .7); MT.statue(g, q.attaque.images[2], q.ox, q.oy, j.x - j.dir * 6, j.y, 1.15, j.dir, MT.P[j.p.matiere + 'S'] || MT.P.ames, T, { a: .85, bas: .25 }); } if (j.etat === 'ruee' && j.spe.visuel === 'feu') MT.boule(g, j.x + j.dir * 8, j.y - 26, 15, Math.cos(j.an), Math.sin(j.an) * APLAT, T, MT.P[j.p.matiere] || MT.P.feu, 2);
    const eff = j.p.effet && !ko ? { H: 60 * ec, dir: j.dir, va: Math.hypot(j.kx, j.ky) > 20 || ['marche', 'boite', 'esquive'].includes(j.anim) } : null; if (eff) parure(g, j.p.effet, j.x, j.y - j.z, T, { ...eff, couche: 0 });
    const tr = j.flash > 0 ? hasard(-2, 2) : j.entrave?.nom === 'etourdi' ? Math.sin(T * 40) * .6 : 0; g.save(); g.translate(Math.round(j.x + tr), Math.round(j.y - j.z)); g.scale(j.dir, 1); if (j.invis > 0) g.globalAlpha = .16 + .1 * Math.sin(T * 20);
    const halo = j.faveur >= 100 && !ko ? FX.teinte(im, j.p.palette.eclat) : null; if (halo) for (const [a, b] of [[1, 0], [-1, 0], [0, -1]]) g.drawImage(halo, -p.ox + a, -p.oy + b);
    g.drawImage(j.flash > .05 ? FX.teinte(im, '#ffffff', .92) : j.flash > 0 ? FX.teinte(im, '#e0403a', .5) : j.entrave?.nom === 'petrifie' ? FX.teinte(im, '#a9a39a', .78) : j.entrave?.nom === 'dore' ? FX.dore(im) : j.renfort > 0 ? FX.teinte(im, '#ffd24a', .32) : im, -p.ox, -p.oy); g.restore(); if (im.feu && !(j.invis > 0) && j.entrave?.nom !== 'petrifie') FL.flamme(g, Math.round(j.x + tr) + j.dir * (im.feu[0] - p.ox), Math.round(j.y - j.z) + im.feu[1] - p.oy, T, ec, j.i + 1);
    if (eff) parure(g, j.p.effet, j.x, j.y - j.z, T, { ...eff, couche: 1 });
    if (j.las && !ko && this.mode === 'combat') { const u = T * 1.4 % 1; g.fillStyle = `rgba(255,255,255,${.8 - u * .8})`; const x = j.x + j.dir * (14 * ec + u * 12), y = j.y - 36 * ec - u * 5; g.fillRect(x | 0, y | 0, 4, 3); g.fillRect(x + 2 | 0, y - 2 | 0, 3, 3); } // souffle court
    const ty = j.y - j.z - 66 * ec;
    if (j.bouclier > 0) MT.egide(g, j.x, j.y - 27, 34, T, Math.min(1, j.bouclier * 3));
    if (j.entrave) { const e = j.entrave.nom; if (e === 'etourdi') for (let k = 0; k < 4; k++) { const b = T * 5 + k * 1.57; etoile(g, j.x + Math.cos(b) * 13, ty + Math.sin(b) * 4, '#ffd24a'); } if (e === 'endormi') for (let k = 0; k < 3; k++) { const u = (T * .7 + k * .33) % 1; zed(g, j.x + 6 + u * 12, ty + 4 - u * 16, '#f3e6ff'); } }
    if (j.saoul > 0) for (let k = 0; k < 4; k++) { const u = (T * .9 + k * .25) % 1, x = j.x + Math.sin(T * 3 + k * 1.7) * 9 + (k - 1.5) * 4, y = ty + 6 - u * 18, r = 1 + (k % 2); g.globalAlpha = 1 - u * .7; g.fillStyle = '#7d1f3a'; g.fillRect(x - r - 1 | 0, y - r | 0, r * 2 + 2, r * 2); g.fillRect(x - r | 0, y - r - 1 | 0, r * 2, r * 2 + 2); g.fillStyle = '#e88aa8'; g.fillRect(x - r | 0, y - r | 0, r * 2, r * 2); g.fillStyle = '#fff2f6'; g.fillRect(x - r | 0, y - r | 0, 1, 1); g.globalAlpha = 1; }
    else if (j.charme > 0) for (let k = 0; k < 2; k++) coeur(g, j.x + Math.cos(T * 4 + k * 3.1) * 12, ty + Math.sin(T * 8 + k) * 2, 3, '#ff7faa');
  }
}
// le vent : chaque tranche de feuillage se décale un peu
function balance(g, a, T, O) { const c = a.c, n = 7; for (let y = 0; y < c.height; y += n) { const h = Math.max(0, 1 - y / c.height), d = Math.round(Math.sin(T * (1.3 + O * 2.4) + y * .05 + a.x) * h * (1.6 + O * 3)); g.drawImage(c, 0, y, c.width, Math.min(n, c.height - y), a.x - (c.width >> 1) + d, a.y - c.height + 3 + y, c.width, Math.min(n, c.height - y)); } }

// ---------- petits dessins ----------
const ombre = (g, x, y, r) => { g.fillStyle = 'rgba(24,52,60,.38)'; for (let j = -5; j <= 5; j++) { const w = Math.sqrt(1 - (j / 5.5) ** 2) * r | 0; g.fillRect(x - w | 0, y + j * .8 | 0, w * 2, 1); } };
function anneau(g, x, y, rx, ry, c, T) { g.fillStyle = c; const n = Math.ceil((rx + ry) * 3); for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (T != null && Math.sin(a * 3 + T * 8) < -.3) continue; g.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), 1, 1); } }
const etoile = (g, x, y, c) => { g.fillStyle = c; x |= 0; y |= 0; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 1, y - 1, 3, 3); };
const zed = (g, x, y, c) => { g.fillStyle = c; x |= 0; y |= 0; g.fillRect(x, y, 5, 1); g.fillRect(x + 3, y + 1, 1, 1); g.fillRect(x + 2, y + 2, 1, 1); g.fillRect(x + 1, y + 3, 1, 1); g.fillRect(x, y + 4, 5, 1); };
const coeur = (g, x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r * 1.2; j++) for (let i = -r * 1.2; i <= r * 1.2; i++) { const a = i / r, b = -j / r; if ((a * a + b * b - 1) ** 3 - a * a * b * b * b <= 0) g.fillRect(x + i | 0, y + j | 0, 1, 1); } };
function cible(g, e, T) { const u = e.t / e.fin, ry = e.r * APLAT; g.fillStyle = e.danger ? 'rgba(191,230,255,.34)' : 'rgba(255,255,255,.28)'; for (let j = -ry * u; j <= ry * u; j++) { const w = Math.sqrt(1 - (j / (ry * u + .1)) ** 2) * e.r * u | 0; g.fillRect(e.x - w | 0, e.y + j | 0, w * 2, 1); } anneau(g, e.x, e.y, e.r, ry, e.c); anneau(g, e.x, e.y, e.r + 1, ry + 1, '#ffffff', T); }
function ambroisie(g, a, T) { const x = a.x | 0, y = a.y - 8 - Math.sin(T * 3) * 2 - Math.max(0, .4 - a.t) * 200 | 0; ombre(g, x, a.y, 6); g.fillStyle = '#10203c'; g.fillRect(x - 6, y - 7, 12, 8); g.fillRect(x - 2, y, 4, 5); g.fillRect(x - 5, y + 4, 10, 3); g.fillStyle = '#f0b93a'; g.fillRect(x - 5, y - 5, 10, 5); g.fillRect(x - 1, y, 2, 5); g.fillRect(x - 4, y + 5, 8, 1); g.fillStyle = '#fff0b0'; g.fillRect(x - 5, y - 6, 10, 2); g.fillStyle = '#ff9fc4'; g.fillRect(x - 4, y - 6, 8, 1); for (let k = 0; k < 5; k++) { const u = (T * .8 + k * .2) % 1; g.fillStyle = '#ffe27a'; g.fillRect(x - 6 + k * 3, y - 8 - u * 14 | 0, 1, 1); } }
const EFFETS = {
  lame(g, e) { const u = e.t / e.fin, j = e.j, y = e.y - e.z - j.z; if (e.forme === 'taille') FX.taillade(g, e.x + j.dir * 3, y, j.dir, e, u); else if (e.forme === 'estoc') FX.estoc(g, e.x + j.dir * 8, y, j.dir, e, u); else { const x = e.x + j.dir * 18; for (let k = 0; k < 2; k++) anneau(g, x + j.dir * (u * 12 + k * 5), y, 3 + u * 7, 9 + u * 10, e.c[k]); } },
  choc(g, e) { FX.choc(g, e.x, e.y - e.z, e, e.t / e.fin); },
  tir(g, e, T) {
    const x = e.x, y = e.y - 24, P = e.j.p.palette, c = Math.cos(e.an), s = Math.sin(e.an) * APLAT; ombre(g, x, e.y, Math.min(12, e.r));
    const n = Math.hypot(c, s), an = Math.atan2(s, c);
    if (e.v === 'trait') MT.projectile(g, x + c * 8, y + s * 8, an, 'fleche', MT.P.or, T, false, e.gros ? 24 : 19);
    else if (e.v === 'fleche') { const lune = e.j.p.son === 'lune'; MT.lueur(g, x, y, 26, lune ? 'rgb(206,219,239)' : 'rgb(206,231,239)', .9); if (lune) for (let i = 0; i < 18; i++) { const b = (i / 17 - .5) * 2.6, R = 11 + i % 2; g.fillStyle = i % 3 ? '#e7edf7' : '#abbbdd'; g.fillRect(x + c / n * Math.cos(b) * R - s / n * Math.sin(b) * R | 0, y + s / n * Math.cos(b) * R + c / n * Math.sin(b) * R | 0, 2, 2); } else for (let i = 0; i < 46; i++) { const b = i * .5 - T * 30, R = 3 + i * .16; g.fillStyle = i % 3 ? '#d0deea' : '#f6f6f6'; g.fillRect(x - c / n * i - s / n * Math.sin(b) * R | 0, y - s / n * i + c / n * Math.sin(b) * R | 0, 2, 1); } MT.projectile(g, x + c * 10, y + s * 10, an, 'fleche', lune ? MT.P.argent : MT.P[e.j.p.matiere] || MT.P.or, T, true, 28); }
    else if (e.v === 'grenade') { const u = Math.min(1, e.t / e.fin); MT.grenade(g, x, y - Math.sin(u * Math.PI) * 15 + u * u * 14, e.gros ? 6.5 : 5, T * 15); }
    else if (e.v === 'roc') { for (let i = 1; i < 4; i++) MT.polyedre(g, x - c * i * 11 + Math.sin(i * 5) * 5, y - s * i * 11 + Math.cos(i * 7 + T * 4) * 5, 3.4 - i * .6, T * 7 + i, T * 6, i); MT.polyedre(g, x, y, e.r + 1, T * 8, T * 6 * Math.sign(c || 1), 3); }
    else if (e.v === 'os') { const q = T * 16, a = Math.cos(q), b = Math.sin(q); for (const [w, k, d] of [[5, '#2b251f', 0], [3, '#ada284', 0], [1, '#f7f3e4', -1]]) { g.fillStyle = k; for (let i = -9; i <= 9; i++) g.fillRect(x + a * i - w / 2 + d | 0, y + b * i - w / 2 + d | 0, w, w); for (const i of [-9, 9]) for (const m of [-2.4, 2.4]) g.fillRect(x + a * i - b * m - w / 2 + d | 0, y + b * i + a * m - w / 2 + d | 0, w + 1, w + 1); } }
    else if (e.v === 'flamme' || e.v === 'venin') MT.boule(g, x, y, e.r * .8, c, s, T, e.v === 'flamme' ? MT.P.feu : MT.P.venin, e.j.i + 3);
    else if (e.v === 'coeur') MT.coeur(g, x, y, e.r * .82, T, c / n, s / n);
    else if (e.v === 'objet') MS.vole(g, e, x, y, an, c, s, T);
    else if (e.v === 'plume') { MT.lueur(g, x, y, 18, 'rgb(120,200,183)', .6); MT.plume(g, x + c * 10, y + s * 10, an + Math.sin(T * 16 + e.an * 9) * .16, 27); for (let i = 0; i < 6; i++) { const q = (T * 2.5 + i / 6) % 1; g.fillStyle = i % 2 ? '#93d1b6' : '#e8c761'; g.fillRect(x - c * (20 + q * 26) + Math.sin(i * 9) * 5 | 0, y - s * (20 + q * 26) + Math.cos(i * 7) * 4 | 0, 1, 1); } }
    else if (e.v === 'vague') MT.vague(g, x, e.y + 5, Math.sign(c || 1), 46 * Math.min(1, .25 + e.t * 3.5), 54, T, 1, 1);
  },
  rayon(g, e, T) {
    const u = e.t / e.fin, c = Math.cos(e.an), s = Math.sin(e.an) * APLAT, y0 = e.y - 24, med = e.v === 'meduse' || e.v === 'gorgone', k = Math.sin(Math.min(1, u * 1.25 + .12) * Math.PI) ** .6, X = e.x + c * 16, Y = y0 + s * 16;
    MT.rayon(g, X, Y, c, s, e.por * Math.min(1, u * 5 + .1) - 12, e.lar * (med ? .95 : .8), k, T, med ? MT.P[e.j.p.matiere] || MT.P.venin : MT.P.soleil, med); if (e.v === 'meduse') MT.tete(g, X + c * 4, Y + 2, T, 1, MT.P[e.j.p.matiere]); else if (!med) MT.soleilBouche(g, X, Y, 9 * k + 2, T);
  },
  boum(g, e, T) {
    const u = e.t / e.fin, x = e.x, y = e.y, r = e.r, v = e.v;
    if (v === 'foudre') FX.foudre(g, e, T);
    else if (v === 'lave') { MT.flaque(g, x, y, r * Math.min(1, u * 5), T, MT.P.lave, 1, Math.min(1, (1 - u) * 3)); const l = []; for (let k = 0; k < 8; k++) { const a = k * 2.4 + 1, q = k ? r * (.35 + .5 * Math.sqrt(k / 8)) : 0; l.push([x + Math.cos(a) * q, y + Math.sin(a) * q * APLAT, k]); } l.sort((a, b) => a[1] - b[1]); for (const [X, Y, k] of l) { const w = u * 1.35 - k * .045; if (w > 0 && w < 1) MT.geyser(g, X, Y, k ? 11 : 19, k ? 46 + k % 3 * 12 : 96, w, T + k, MT.P.lave, k); } }
    else if (v === 'sol') { const M = MT.P[e.j?.p.matiere] || MT.P.pierre, l = []; for (let k = 0; k < 3; k++) { const n = [1, 6, 11][k]; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k, q = r * k * .42; l.push([x + Math.cos(a) * q, y + Math.sin(a) * q * APLAT, u * 1.5 - k * .16, k * 20 + i, a]); } } l.sort((a, b) => a[1] - b[1]); for (const [X, Y, w, n, a] of l) if (w > 0 && w < 1 && n) { const h = (26 - (n / 20 | 0) * 5 + MT.h1(n) * 12) * Math.min(1, w * 7) * (w > .6 ? (1 - w) / .4 : 1); if (h > 3) { g.save(); g.beginPath(); g.rect(0, 0, 640, Y + 1); g.clip(); MT.polyedre(g, X + Math.cos(a) * h * .2, Y - h * .4, h * .55, n, n * 2, n, M, .6, 1.6, Math.cos(a) * .5); g.restore(); } } MT.nuage(g, x, y + 3, r * 1.1, u, T, MT.P.terre, 2); MT.debris(g, x, y, r * .9, u, 4, M, 12, 1.2);  if (e.j?.p.matiere === 'nemee') { const w = Math.min(1, u / .12), q = e.j.dir; g.globalAlpha = Math.min(1, (1 - u) * 3); LG.massue(g, x - q * 8, y - 62 + w * 44 + (w < 1 ? 0 : Math.abs(Math.sin(u * 24)) * 5 * (1 - u)), q > 0 ? -1.3 + w * 1.75 : 4.44 - w * 1.75, 78); g.globalAlpha = 1; } }
    else if (v === 'objet') MS.pose(g, e, x, y, r, u, T);
    else if (v === 'serres') LG.lacere(g, x, y, r, u, T, e.j?.dir || 1);
    else if (v === 'sablier') LG.cadran(g, x, y, r, u, T);
    else if (v === 'pegase') { MT.nuage(g, x, y + 3, r * 1.3, u, T, MT.P.terre, 2); MT.nuage(g, x, y, r * 1.1, Math.min(1, u * 1.3), T, MT.P.vent, 6); for (let k = 0; k < 14; k++) { const a = k * .45, q = r * u * 1.6; g.globalAlpha = Math.min(1, (1 - u) * 3); MT.projectile(g, x + Math.cos(a) * q, y + Math.sin(a) * q * APLAT - Math.sin(u * 3) * 34 * MT.h1(k), a + u * 6, 'fleche', MT.P.argent, T, false, 10); g.globalAlpha = 1; } }
    else if (v === 'mains') { const l = []; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283 + .4, q = k % 2 ? r * .82 : r * .5; l.push([x + Math.cos(a) * q, y + Math.sin(a) * q * APLAT, k, a]); } g.fillStyle = 'rgba(8,5,13,.75)'; for (let j = -r * APLAT; j < r * APLAT; j++) { const w = Math.sqrt(1 - (j / (r * APLAT)) ** 2) * r * Math.min(1, u * 6, (1 - u) * 4); g.fillRect(x - w | 0, y + j | 0, w * 2 | 0, 1); } MT.lueur(g, x, y, r * 2, 'rgb(150,110,194)', .9 * Math.min(1, (1 - u) * 3), .6); l.sort((a, b) => a[1] - b[1]); for (const [X, Y, k, a] of l) { if (k % 3 === 0) MT.flamme(g, X * .7 + x * .3, Y + 2, 9, 40 * Math.sin(u * 3.14), T + k, MT.P.enfer, k); MT.main(g, X, Y + 3, 52 + k % 3 * 9, Math.sin(Math.min(1, u * 1.08 + .04) * 3.14) ** .45, Math.min(1, Math.max(0, u * 4 - .6)), k, k % 2 ? MT.P.osHades : MT.P.enfer, -Math.cos(a) * .42 * Math.min(1, u * 4)); } }
    else if (v === 'notes') MT.notes(g, x, y, r, u, T);
  }
};

// ---------- ordinateur ----------
export const FORCE_ORDI = { mortel: { reac: .42, erreur: .5, esq: .15 }, heros: { reac: .24, erreur: .22, esq: .5 }, dieu: { reac: .12, erreur: .06, esq: .85 } };
export class Ordi {
  // avant le combat : on se jauge et on se tourne autour, sans jamais frapper
  jauge(c, j, a, dt) {
    const T = c.t, n = T / 5.5 | 0, u = T % 5.5, sens = Math.sin(n * 2.4 + 1) > 0 ? 1 : -1, d = dist(a, j) || 1, dx = (a.x - j.x) / d, dy = (a.y - j.y) / APLAT / d, mx = (a.x + j.x) / 2, my = (a.y + j.y) / 2; let r = 112, v = u < 3.9 ? .5 : 0; // marche, puis s'arrête et fixe l'autre
    if (u > 4.3 && u < 4.75 && n % 2 === j.i) r = 84; else if (u > 4.4 && u < 4.9 && n % 2 !== j.i && n % 3 === 0) r = 128; // l'un feint, l'autre recule parfois
    const e = borne((d - r) / 26, -1, 1) * (Math.abs(d - r) > 9 ? .8 : 0); let x = -dy * sens * v + dx * e, y = dx * sens * v + dy * e;
    x += borne((CENTRE[0] - mx) / 90, -.3, .3) * (v ? 1 : 0); y += borne((CENTRE[1] - my) / 40, -.3, .3) * (v ? 1 : 0); const l = Math.hypot(x, y); return l < .16 ? {} : l > .75 ? { x: x / l * .75, y: y / l * .75 } : { x, y };
  }
  constructor(n = 'heros') { this.n = FORCE_ORDI[n] || FORCE_ORDI.heros; this.t = 0; this.k = {}; this.cote = 1; }
  joue(c, j, dt) {
    const a = c.autre(j); if (!a) return {};
    if (c.duel) { this.m = (this.m || 0) + dt; const p = .5 / (4.2 + (1 - this.n.reac) * 4.6); return { special: this.m % (p * 2) < p }; } // martèle plus ou moins vite
    if (c.bande) { if (c.bande !== this.vu) { this.vu = c.bande; this.rep = c.bande.j !== j && j.faveur >= 100 && Math.random() < this.n.esq * .8 ? .3 : -1; } return { special: this.rep > 0 && c.bande.t > this.rep }; }
    if (c.mode === 'libre') return this.jauge(c, j, a, dt);
    this.k = { ...this.k, attaque: false, special: false, esquive: false }; if ((this.t -= dt) > 0) return this.k;
    const N = this.n; this.t = N.reac * hasard(.7, 1.3); const k = this.k = { x: 0, y: 0 }, arc = j.p.apparence.arme === 'arc' || !!j.p.apparence.jet, por = arc ? 150 : (j.p.coup?.portee || PORTEE[j.p.apparence.arme] || 35) + 2, dx = a.x - j.x, dy = a.y - j.y, d = dist(a, j);
    // danger proche : on s'écarte
    const peril = c.ent.find(e => (e.type === 'cible' && e.j !== j && dist(j, e) < e.r + 12) || (e.forme === 'mine' && e.j !== j && dist(j, e) < 34 && Math.random() < .5) || (e.type === 'tir' && e.j !== j && dist(j, e) < 70));
    if (peril && Math.random() < N.esq) { const tir = peril.type === 'tir'; k.x = tir ? 0 : Math.sign(j.x - peril.x || 1); k.y = tir ? (j.y > CENTRE[1] ? -1 : 1) : Math.sign(j.y - peril.y); k.esquive = tir || peril.fin - peril.t < .4; return k; }
    if (Math.random() < N.erreur) { k.x = Math.sign(dx) * (Math.random() < .5 ? 1 : 0); k.y = hasard(-1, 1); return k; }
    this.vise ||= 1 + Math.random() * j.nSpe | 0; const nv = Math.min(j.nSpe, j.faveur / 100 | 0), s = j.sp[Math.max(0, nv - 1)];
    if (nv >= this.vise || (nv && j.pv < j.pvMax * .3)) { const p = { pluie: 320, tourbillon: 200, onde: 150, assaut: 260, voltige: 260, invocation: 300, cataclysme: 999, labyrinthe: 999, grenades: 230, mines: 999, atomique: 999, faille: 250, zone: s.cible === 'soi' ? s.rayon * .8 : 999, projectile: 190, rayon: s.portee * .8, ruee: 120, bouclier: 60, renfort: 120, teleport: 260, saut: 260, toucher: 110, dorure: s.rayon * .85 }[s.type]; if (d < p && !a.invul) { k.special = true; this.vise = 0; return k; } }
    if (c.ambro && j.pv < j.pvMax * .7 && dist(j, c.ambro) < 170) { k.x = Math.sign(c.ambro.x - j.x); k.y = borne((c.ambro.y - j.y) / 10, -1, 1); return k; }
    if (c.murs && c.murs.j !== j && LB.separe(c.murs, j, a)) { const v = LB.chemin(c.murs, j, a); if (v) { const n = Math.hypot(v.x, v.y) || 1; k.x = v.x / n; k.y = v.y / n; this.t = Math.min(this.t, .1); return k; } }
    if (a.renfort > 0 || a.bouclier > 0) { k.x = -Math.sign(dx); k.y = this.cote; return k; }
    if (Math.random() < .1) this.cote *= -1;
    const aligne = Math.abs(dy) < 13;
    if (a.etat === 'attaque' && d < por + 10 && Math.random() < N.esq * .55) { k.esquive = true; k.x = -Math.sign(dx); k.y = this.cote; return k; }
    if (arc) { if (d < 70) { k.x = -Math.sign(dx); k.y = this.cote * .8; } else if (d > por) k.x = Math.sign(dx); else k.y = this.cote * .5; k.attaque = d < por + 30 && Math.random() < .8; return k; }
    if (Math.abs(dx) < por && aligne) { k.attaque = Math.random() < .85; k.x = Math.random() < .25 ? -Math.sign(dx) : 0; return k; }
    k.x = Math.abs(dx) > por - 6 ? Math.sign(dx) : 0; k.y = borne(dy / 8, -1, 1) + (d > 90 ? this.cote * .4 : 0); return k;
  }
}
