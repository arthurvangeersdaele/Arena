// Règles du combat. Ne touche jamais à la page : il reçoit des commandes et prévient par ev(type, données).
import { planche, PX, PY } from './sprites.js';
// chaque jeu fournit son decor.js ; la page le transmet ici avant de créer un combat
let D, CENTRE, RAYONS, COLONNES, ARBRES, fond, colonne, arbre, L, H;
export const regleDecor = d => { D = d; ({ CENTRE, RAYONS, COLONNES, ARBRES, fond, colonne, arbre, L, H } = d); };
const APLAT = .55; // écrasement vertical de la perspective
const hasard = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / APLAT);
const ENTRAVES = ['etourdi', 'endormi', 'petrifie'];
export const PORTEE = { lance: 46, trident: 46, epee: 35, harpe: 35, marteau: 36, massue: 38, caducee: 33, sceptre: 37, foudre: 36, miroir: 33, lyre: 33 };

export class Combat {
  constructor(config, ev = () => { }) {
    this.cfg = config; this.ev = ev; this.j = [null, null]; this.mode = 'libre'; this.t = 0; this.secousse = 0; this.bonus = {};
    this.part = []; this.ent = []; this.ambro = null; this.colonnes = []; this.releve();
  }
  releve() { this.colonnes = this.cfg.arene.colonnes ? COLONNES.map(([x, y]) => ({ x, y, pv: 3, t: 0 })) : []; }
  place(i, perso, st) {
    const B = this.bonus[perso.code] || {};
    this.j[i] = {
      i, p: perso, st, B, x: i ? 420 : 220, y: CENTRE[1], z: 0, dir: i ? -1 : 1, pvMax: 90 + st.vie * 7, pv: 90 + st.vie * 7, vit: (74 + st.vitesse * 5) * (B.vitesse || 1),
      etat: 'libre', te: 0, anim: 'repos', ta: 0, kx: 0, ky: 0, invul: 0, bouclier: 0, renfort: 0, brule: 0, charme: 0, entrave: null, immunise: 0, reload: 0, reEsq: 0, faveur: 0,
      flash: 0, touche: 0, bilan: { colonnes: 0, ambroisie: false, foudroye: false, final: false, parfait: false }, avant: {}
    };
    this.ev('entree', this.j[i]); this.gerbe(this.j[i], perso.palette.eclat, 40);
  }
  retire(i) { this.j[i] = null; }
  nouvelleManche() {
    for (const j of this.j) Object.assign(j, { x: j.i ? 420 : 220, y: CENTRE[1], z: 0, dir: j.i ? -1 : 1, pv: j.pvMax, etat: 'libre', anim: 'repos', ta: 0, kx: 0, ky: 0, invul: 0, bouclier: 0, renfort: 0, brule: 0, charme: 0, entrave: null, immunise: 0, reload: 0, reEsq: 0, touche: 0, flash: 0 });
    this.ent = []; this.ambro = null; this.mode = 'attente'; this.prochF = hasard(...this.cfg.arene.foudre.toutes_les); this.prochA = hasard(...this.cfg.arene.ambroisie.toutes_les);
  }
  autre(j) { return this.j[1 - j.i]; }
  gerbe(o, c, n = 12, v = 70, z = 24) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, q = Math.random() * v; this.part.push({ x: o.x, y: o.y, z: (o.z || 0) + z, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .5, vz: hasard(10, v), g: 160, t: hasard(.3, .8), c, s: Math.random() < .4 ? 2 : 1 }); } }
  anime(j, n) { if (j.anim !== n) { j.anim = n; j.ta = 0; } }

  // ---------- dégâts ----------
  blesse(c, deg, src, o = {}) {
    if (c.etat === 'ko' || this.mode === 'attente' || this.mode === 'fini') return false;
    if (c.invul > 0 || c.renfort > 0) { if (c.renfort > 0) this.ev('pare', c); return false; }
    if (c.bouclier > 0 && src) {
      this.ev('pare', c); this.gerbe(c, c.p.palette.metal, 14);
      if (o.contact !== false && src !== c) { const b = c.bouclier; c.bouclier = 0; this.blesse(src, c.p.special.degats, c, { recul: 190, special: true, contact: false }); c.bouclier = Math.max(0, b - .6); }
      return 'pare';
    }
    let d = deg * (1 - c.st.defense * .032) / (c.B.defense || 1);
    if (src) d *= (.72 + src.st.force * .05) * (src.B.degats || 1) * (src.renfort > 0 ? src.p.special.multiplicateur : 1);
    if (c.entrave?.nom === 'petrifie') d *= .8;
    c.touche++; c.flash = .12; if (this.mode === 'combat') c.pv -= d;
    this.gagne(c, d * .85); if (src && !o.special) this.gagne(src, d * 1.35);
    this.ev('touche', c); this.gerbe(c, '#fff3c9', 5, 60); this.gel = .045; this.secousse = Math.max(this.secousse, Math.min(4, d * .16));
    if (c.entrave?.nom === 'endormi') c.entrave = null;
    const dx = src ? c.x - (o.ox ?? src.x) : 0, dy = src ? c.y - (o.oy ?? src.y) : 0, n = Math.hypot(dx, dy) || 1, r = o.recul ?? 95;
    c.kx = dx / n * r; c.ky = dy / n * r * APLAT;
    if (c.etat !== 'special' && c.etat !== 'saut' && c.etat !== 'ruee') { c.etat = 'touche'; c.te = .2; this.anime(c, 'touche'); }
    if (o.effet === 'brulure') { c.brule = 2.5; c.feu = o.puissance / 2.5; }
    if (o.effet === 'charme') c.charme = o.duree;
    if (ENTRAVES.includes(o.effet) && !c.immunise) { c.entrave = { nom: o.effet, t: o.duree }; c.immunise = o.duree + 1.2; }
    if (c.pv <= 0) this.ko(c, src, o.special);
    return true;
  }
  ko(c, src, special) {
    c.pv = 0; c.etat = 'ko'; c.entrave = null; c.charme = c.brule = 0; this.anime(c, 'ko'); this.mode = 'fini'; this.secousse = 6; this.gel = .18;
    const g = this.autre(c); g.bilan.final = !!(special && src === g); this.conclut(g, c);
  }
  conclut(g, c) { if (g) { if (!g.touche) g.bilan.parfait = true; g.etat = 'libre'; g.entrave = null; this.anime(g, 'victoire'); } this.ent = this.ent.filter(e => e.deco); this.ev('finManche', { gagnant: g, perdant: c }); }
  tempsEcoule() { if (this.mode !== 'combat') return; const [a, b] = this.j; this.mode = 'fini'; const ra = a.pv / a.pvMax, rb = b.pv / b.pvMax, g = ra === rb ? (a.faveur >= b.faveur ? a : b) : ra > rb ? a : b; g.bilan.final = false; this.conclut(g, this.autre(g)); }
  gagne(j, n) { const av = j.faveur; j.faveur = Math.min(100, j.faveur + n * (.62 + j.st.faveur * .055) * (j.B.faveur || 1)); if (av < 100 && j.faveur >= 100) this.ev('faveur', j); }
  frappeColonne(x, y, r, j) { for (const c of this.colonnes) if (c.pv > 0 && Math.hypot(c.x - x, (c.y - y) / APLAT) < r + 12) this.abime(c, j); }
  abime(c, j, n = 1) {
    if (c.pv <= 0) return; c.pv -= n; c.t = .25; this.gerbe(c, '#e4e9f1', 10, 60, 30); if (c.pv > 0) { this.ev('fissure', c); return; }
    c.pv = 0; this.ev('colonne', c); this.secousse = 5; for (let k = 0; k < 5; k++) this.gerbe(c, ['#ffffff', '#b7c2d3', '#8290a8'][k % 3], 12, 110, 12 * k); if (j) j.bilan.colonnes++;
    for (const v of this.j) if (v && v !== j && dist(v, c) < 46) this.blesse(v, 12, null);
  }

  // ---------- mouvement spécial ----------
  special(j) {
    const s = j.p.special, a = this.autre(j), duEffet = s.duree_effet ?? s.duree, col = j.p.palette, o = { effet: s.effet, duree: duEffet, puissance: s.puissance, recul: s.recul, special: true };
    const vers = a ? Math.atan2((a.y - j.y) / APLAT, a.x - j.x) : j.dir > 0 ? 0 : Math.PI; const E = e => (this.ent.push({ t: 0, y: 999, ...e, j }), e);
    this.gerbe(j, col.eclat, 24, 100);
    if (s.type === 'zone' || s.type === 'saut') {
      const saut = s.type === 'saut', soi = s.cible === 'soi', z = { x: soi || !a ? j.x : a.x, y: soi || !a ? j.y : a.y }; if (!a && !soi) { z.x = j.x + j.dir * 80; }
      if (saut) { j.etat = 'saut'; j.te = s.delai; j.dep = { x: j.x, y: j.y }; j.arr = z; j.duree = s.delai; j.invul = s.delai; }
      E({ ...z, type: 'cible', fin: s.delai, r: s.rayon, c: col.principal, maj(e) { if (saut && a && e.t < e.fin * .6) { e.x += (a.x - e.x) * .06; e.y += (a.y - e.y) * .06; j.arr = e; } }, apres: e => {
        this.secousse = 5; this.ent.push({ type: 'boum', t: 0, fin: .6, x: e.x, y: e.y, r: s.rayon, v: s.visuel, j, deco: true }); this.ev('impact', s.visuel);
        if (a && dist(a, e) < s.rayon + 6) { if (this.blesse(a, s.degats, j, { ...o, ox: e.x, oy: e.y, contact: false }) === true && s.soin) j.pv = Math.min(j.pvMax, j.pv + s.soin); }
        this.frappeColonne(e.x, e.y, s.rayon * .8, j);
      } });
    } else if (s.type === 'projectile') for (let k = 0; k < s.nombre; k++) {
      const an = vers + (s.nombre > 1 ? (k / (s.nombre - 1) - .5) * s.eventail * Math.PI / 180 : 0); this.tir(j, an, { vit: s.vitesse, deg: s.degats, r: s.taille, v: s.visuel, o, perce: s.perce, guide: s.guide, fin: s.guide ? 2.4 : 1.8 });
    } else if (s.type === 'rayon') {
      E({ type: 'rayon', x: j.x, y: j.y, an: vers, por: s.portee, lar: s.largeur, v: s.visuel, fin: s.duree, deco: true, maj: e => {
        if (e.fait || !a) return; const dx = a.x - e.x, dy = (a.y - e.y) / APLAT, u = dx * Math.cos(vers) + dy * Math.sin(vers), w = Math.abs(-dx * Math.sin(vers) + dy * Math.cos(vers));
        if (u > 0 && u < s.portee && w < s.largeur * (s.visuel === 'meduse' ? .35 + u / s.portee : 1) + a.p.hitbox.largeur / 2) { e.fait = true; this.blesse(a, s.degats, j, { ...o, contact: false }); }
      } });
      for (const c of this.colonnes) { const dx = c.x - j.x, dy = (c.y - j.y) / APLAT, u = dx * Math.cos(vers) + dy * Math.sin(vers); if (u > 0 && u < s.portee && Math.abs(-dx * Math.sin(vers) + dy * Math.cos(vers)) < s.largeur + 8) this.abime(c, j); }
    } else if (s.type === 'ruee') { j.etat = 'ruee'; j.te = s.duree; j.invul = s.duree; j.an = vers; j.fait = false; j.opt = o; }
    else if (s.type === 'bouclier') j.bouclier = s.duree;
    else if (s.type === 'renfort') j.renfort = s.duree;
    else if (s.type === 'teleport' && a) { this.gerbe(j, '#ffffff', 30, 120); j.x = a.x - a.dir * 26; j.y = a.y; this.contient(j); j.dir = a.x > j.x ? 1 : -1; this.gerbe(j, col.eclat, 30, 120); this.anime(j, 'attaque'); if (dist(j, a) < 60) this.blesse(a, s.degats, j, o); }
  }
  tir(j, an, o) { this.ent.push({ type: 'tir', t: 0, j, x: j.x + Math.cos(an) * 18, y: j.y + Math.sin(an) * 10, an, ...o, deja: false }); }

  // ---------- avance d'un pas ----------
  maj(dt, cmd = []) {
    this.t += dt; this.secousse = Math.max(0, this.secousse - dt * 14);
    for (const p of this.part) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= (p.g || 0) * dt; if (p.z < 0) { p.z = 0; p.vz *= -.4; p.vx *= .6; } }
    this.part = this.part.filter(p => p.t > 0); if (this.part.length > 500) this.part.splice(0, this.part.length - 500);
    if (this.gel > 0) { this.gel -= dt; return; }
    this.j.forEach((j, i) => j && this.majJ(j, dt, cmd[i] || {}));
    const [a, b] = this.j;
    if (a && b && a.etat !== 'ko' && b.etat !== 'ko' && !a.z && !b.z) { const d = dist(a, b), m = 17; if (d < m) { const dx = (a.x - b.x) / (d || 1) || (a.i ? 1 : -1), q = (m - d) / 2; a.x += dx * q; b.x -= dx * q; this.contient(a); this.contient(b); } }
    for (const e of this.ent) this.majE(e, dt);
    this.ent = this.ent.filter(e => !e.mort); for (const c of this.colonnes) c.t = Math.max(0, c.t - dt);
    if (this.mode === 'combat') this.vivante(dt);
  }
  contient(j) {
    const dx = (j.x - CENTRE[0]) / RAYONS[0], dy = (j.y - CENTRE[1]) / RAYONS[1], q = Math.hypot(dx, dy); if (q > 1) { j.x = CENTRE[0] + dx / q * RAYONS[0]; j.y = CENTRE[1] + dy / q * RAYONS[1]; }
    if (j.y < 142) j.y = 142;
    if (!j.z) for (const c of this.colonnes) { const d = dist(j, c), m = c.pv > 0 ? 20 : 0; if (d < m) { const ux = (j.x - c.x) / (d || 1), uy = (j.y - c.y) / APLAT / (d || 1); j.x = c.x + ux * m; j.y = c.y + uy * m * APLAT; } }
  }
  majJ(j, dt, k) {
    const a = this.autre(j); j.ta += dt;
    for (const n of ['invul', 'bouclier', 'renfort', 'charme', 'immunise', 'reload', 'reEsq', 'flash']) j[n] = Math.max(0, j[n] - dt);
    j.x += j.kx * dt; j.y += j.ky * dt; const f = Math.exp(-7 * dt); j.kx *= f; j.ky *= f;
    const pr = n => k[n] && !j.avant[n], A = pr('attaque'), S = pr('special'), Q = pr('esquive'); j.avant = { attaque: k.attaque, special: k.special, esquive: k.esquive };
    if (j.etat === 'ko' || this.mode === 'fini') { this.contient(j); return; }
    if (this.mode === 'attente') { this.anime(j, 'repos'); return; }
    if (j.brule > 0) { j.brule -= dt; if (this.mode === 'combat') { j.pv -= j.feu * dt; if (j.pv <= 0) { this.ko(j, a, true); return; } } if (Math.random() < .5) this.part.push({ x: j.x + hasard(-7, 7), y: j.y + 1, z: hasard(0, 40), vx: 0, vy: 0, vz: 40, t: .4, c: Math.random() < .5 ? '#ff7a2e' : '#ffd24a', s: 2 }); }
    if (this.mode === 'libre') j.faveur = Math.min(100, j.faveur + 12 * dt); else this.gagne(j, .9 * dt);
    if (j.renfort > 0 && Math.random() < .5) this.part.push({ x: j.x + hasard(-10, 10), y: j.y + 1, z: hasard(0, 50), vx: 0, vy: 0, vz: 30, t: .4, c: '#ffe27a', s: 1 });
    if (j.entrave) { j.entrave.t -= dt; this.anime(j, 'etourdi'); if (j.entrave.t <= 0) { j.entrave = null; j.etat = 'libre'; } this.contient(j); return; }
    let mx = (k.x || 0), my = (k.y || 0); const n = Math.hypot(mx, my); if (n > 1) { mx /= n; my /= n; } if (j.charme > 0) { mx = -mx; my = -my; }
    j.te -= dt;
    if (j.etat === 'saut') { const u = 1 - Math.max(0, j.te) / j.duree; j.x = j.dep.x + (j.arr.x - j.dep.x) * u; j.y = j.dep.y + (j.arr.y - j.dep.y) * u; j.z = Math.sin(u * Math.PI) * 95; if (j.te <= 0) { j.z = 0; j.etat = 'libre'; } this.contient(j); return; }
    if (j.etat === 'ruee') {
      const s = j.p.special; j.x += Math.cos(j.an) * s.vitesse * dt; j.y += Math.sin(j.an) * s.vitesse * APLAT * dt; this.anime(j, 'attaque'); if (j.ta > .2) j.ta = .2;
      this.gerbe(j, s.visuel === 'feu' ? (Math.random() < .5 ? '#ff7a2e' : '#ffd24a') : '#cdbb9f', 4, 40, 8);
      if (!j.fait && a && dist(j, a) < 30) { j.fait = true; this.blesse(a, s.degats, j, j.opt); } const nb = this.colonnes.filter(c => c.pv > 0 && dist(j, c) < 24); if (nb.length && !j.col) { j.col = true; this.abime(nb[0], j, 3); }
      if (j.te <= 0) { j.etat = 'libre'; j.col = false; } this.contient(j); return;
    }
    if (j.etat === 'special') { if (!j.lance && j.te <= .22) { j.lance = true; this.ev('special', j); this.special(j); if (j.etat !== 'special') return; } if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    if (j.etat === 'attaque') {
      if (!j.lance && j.te <= .2) {
        j.lance = true; const arc = j.p.apparence.arme === 'arc', m = { x: j.x + j.dir * 22, y: j.y };
        if (arc) this.tir(j, a ? Math.atan2((a.y - j.y) / APLAT, a.x - j.x) : j.dir > 0 ? 0 : Math.PI, { vit: 300, deg: 4, r: 3, v: 'trait', o: { recul: 60 }, fin: .5 });
        else if (a && Math.abs(a.y - j.y) < (j.p.hitbox.profondeur + a.p.hitbox.profondeur) / 2 + 8 && (a.x - j.x) * j.dir > -8 && (a.x - j.x) * j.dir < (PORTEE[j.p.apparence.arme] || 35) + a.p.hitbox.largeur / 2 && a.z < 30) this.blesse(a, 9, j);
        if (!arc) this.frappeColonne(m.x, m.y, 14, j);
      }
      j.x += mx * j.vit * .3 * dt; j.y += my * j.vit * .3 * APLAT * dt; if (j.te <= 0) j.etat = 'libre'; this.contient(j); return;
    }
    if (j.etat === 'esquive') { j.x += j.ex * 290 * dt; j.y += j.ey * 290 * APLAT * dt; if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    if (j.etat === 'touche') { if (j.te <= 0) j.etat = 'libre'; this.contient(j); return; }
    // libre
    if (a && a.etat !== 'ko') j.dir = a.x >= j.x ? 1 : -1; else if (mx) j.dir = Math.sign(mx);
    if (S && j.faveur >= 100) { j.faveur = 0; j.etat = 'special'; j.te = .5; j.lance = false; j.invul = .3; this.anime(j, 'special'); this.ev('invoque', j); return; }
    if (A && !j.reload) { j.etat = 'attaque'; j.te = .34; j.reload = (j.p.apparence.arme === 'arc' ? .72 : .46) - j.st.vitesse * .006; j.lance = false; j.anim = ''; this.anime(j, 'attaque'); this.ev('attaque', j); return; }
    if (Q && !j.reEsq) { j.etat = 'esquive'; j.te = .24; j.reEsq = .95; j.invul = .26; const q = Math.hypot(mx, my); j.ex = q ? mx / q : -j.dir; j.ey = q ? my / q : 0; this.anime(j, 'esquive'); this.ev('esquive', j); this.gerbe(j, '#e4e9f1', 6, 40, 4); return; }
    j.x += mx * j.vit * dt; j.y += my * j.vit * APLAT * dt; this.contient(j); this.anime(j, n > .15 ? 'marche' : 'repos');
  }
  majE(e, dt) {
    e.t += dt;
    if (e.type === 'tir') {
      const a = e.j && this.autre(e.j);
      if (e.guide && a) { const v = Math.atan2((a.y - e.y) / APLAT, a.x - e.x); let q = v - e.an; q = Math.atan2(Math.sin(q), Math.cos(q)); e.an += borne(q, -2.2 * dt, 2.2 * dt); }
      e.x += Math.cos(e.an) * e.vit * dt; e.y += Math.sin(e.an) * e.vit * APLAT * dt;
      if (Math.random() < .5 && e.v !== 'trait') this.part.push({ x: e.x, y: e.y, z: 20 + hasard(-e.r, e.r), vx: 0, vy: 0, vz: 0, t: .35, c: e.j.p.palette.eclat, s: 1 });
      if (a && !e.deja && dist(a, e) < e.r + a.p.hitbox.largeur / 2 && a.z < 30) {
        const r = this.blesse(a, e.deg, e.j, { ...e.o, ox: e.x - Math.cos(e.an) * 20, oy: e.y - Math.sin(e.an) * 10, contact: false });
        if (r === 'pare') { e.j = a; e.an += Math.PI; e.t = 0; return; } if (r) { e.deja = true; if (!e.perce) e.mort = true; }
      }
      for (const c of this.colonnes) if (c.pv > 0 && !e.col && dist(c, e) < e.r + 10) { e.col = true; if (e.v !== 'trait') this.abime(c, e.j); if (!e.perce) e.mort = true; }
      if (e.t > e.fin || e.x < -30 || e.x > L + 30) e.mort = true; return;
    }
    e.maj?.(e); if (e.t >= e.fin) { e.mort = true; if (e.apres && this.mode !== 'fini') e.apres(e); }
  }
  vivante(dt) {
    const F = this.cfg.arene.foudre, B = this.cfg.arene.ambroisie;
    if (F.actif && (this.prochF -= dt) < 0) {
      this.prochF = hasard(...F.toutes_les); const v = this.j[Math.random() * 2 | 0], x = Math.random() < .6 ? v.x + hasard(-40, 40) : hasard(120, 520), z = { x, y: borne(v.y + hasard(-40, 40), 150, 310) }; this.ev('menace');
      this.ent.push({ type: 'cible', ...z, t: 0, fin: 1.1, r: F.rayon, c: '#58a9ea', danger: true, apres: e => {
        this.ev('foudre'); this.secousse = 5; this.ent.push({ type: 'boum', v: 'foudre', x: e.x, y: e.y, r: F.rayon, t: 0, fin: .6, deco: true }); this.frappeColonne(e.x, e.y, F.rayon, null);
        for (const j of this.j) if (dist(j, e) < F.rayon + 5 && this.blesse(j, F.degats, null) === true) j.bilan.foudroye = true;
      } });
    }
    if (B.actif && !this.ambro && (this.prochA -= dt) < 0) { const a = Math.random() * 6.28; this.ambro = { x: CENTRE[0] + Math.cos(a) * 130, y: CENTRE[1] + Math.sin(a) * 55, t: 0 }; this.ev('ambroisie'); }
    if (this.ambro) { this.ambro.t += dt; for (const j of this.j) if (this.ambro && this.ambro.t > .4 && j.etat !== 'ko' && dist(j, this.ambro) < 20) { j.pv = Math.min(j.pvMax, j.pv + B.soin); j.bilan.ambroisie = true; this.gerbe(j, '#ffd24a', 30, 80); this.ambro = null; this.prochA = hasard(...B.toutes_les); this.ev('boit', j); } }
  }

  // ---------- affichage ----------
  prepare() { if (this.img) return; this.img = { fond: fond(), col: [0, 1, 2, 3].map(colonne), arb: ARBRES.map(([r, s, x, y]) => ({ x, y, c: arbre(r, s) })) }; }
  dessine(g, calme) {
    this.prepare(); const T = this.t, I = this.img; g.imageSmoothingEnabled = false; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(I.fond, 0, 0);
    if (this.secousse > .5 && !calme) g.setTransform(1, 0, 0, 1, Math.round(hasard(-1, 1) * this.secousse * .6), Math.round(hasard(-1, 1) * this.secousse * .6));
    if (this.secousse > .5 && !calme) g.drawImage(I.fond, 0, 0);
    D.anime?.(g, T);
    for (const e of this.ent) if (e.type === 'cible') cible(g, e, T);
    const z = [];
    for (const c of this.colonnes) z.push([c.y, () => { ombre(g, c.x - 8, c.y + 2, 18); g.drawImage(I.col[3 - c.pv], Math.round(c.x - 23 + (c.t ? Math.sin(T * 90) * 1.5 : 0)), Math.round(c.y - 86)); }]);
    for (const a of I.arb) z.push([a.y, () => g.drawImage(a.c, a.x - (a.c.width >> 1), a.y - a.c.height + 3)]);
    for (const j of this.j) if (j) z.push([j.y, () => this.dessineJ(g, j, T)]);
    if (this.ambro) z.push([this.ambro.y, () => ambroisie(g, this.ambro, T)]);
    for (const e of this.ent) if (e.type !== 'cible') z.push([e.type === 'boum' ? e.y + 1 : e.type === 'rayon' ? e.y + 2 : e.y, () => EFFETS[e.type](g, e, T)]);
    z.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    for (const p of this.part) { g.fillStyle = p.c; g.fillRect(p.x | 0, p.y - p.z | 0, p.s, p.s); }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  dessineJ(g, j, T) {
    const a = planche(j.p)[j.anim || 'repos'], n = a.images.length, i = ['ko', 'attaque', 'special', 'esquive', 'touche'].includes(j.anim) ? Math.min(n - 1, j.ta * a.fps | 0) : (j.ta * a.fps | 0) % n;
    ombre(g, j.x, j.y, 13 - j.z * .06);
    // anneau au sol pour reconnaître son joueur
    if (j.etat !== 'ko') anneau(g, j.x, j.y, 15, 6, j.i ? '#ff8a4a' : '#5cc4ff');
    if (j.faveur >= 100 && j.etat !== 'ko') { g.fillStyle = j.p.palette.eclat; for (let k = 0; k < 10; k++) { const u = (T * 1.2 + k * .1) % 1, b = k * 2.4; g.fillRect(j.x + Math.cos(b) * 15 | 0, j.y + Math.sin(b) * 6 - u * 46 | 0, 1, 3); } }
    if (j.invul > 0 && j.etat === 'libre' && (T * 20 | 0) % 2) return;
    g.save(); g.translate(Math.round(j.x), Math.round(j.y - j.z)); g.scale(j.dir, 1);
    if (j.flash > 0) g.filter = 'brightness(2.2)'; else if (j.entrave?.nom === 'petrifie') g.filter = 'grayscale(1) brightness(1.1)'; else if (j.renfort > 0) g.filter = 'sepia(.6) saturate(2) brightness(1.15)';
    g.drawImage(a.images[i], -PX, -PY - 0); g.restore();
    const ty = j.y - j.z - 66;
    if (j.bouclier > 0) { for (let k = 0; k < 2; k++) anneau(g, j.x, j.y - 26, 27 + k, 33 + k, k ? '#f0b93a' : '#ffffff', T); }
    if (j.entrave) { const e = j.entrave.nom; if (e === 'etourdi') for (let k = 0; k < 3; k++) { const b = T * 5 + k * 2.1; etoile(g, j.x + Math.cos(b) * 11, ty + Math.sin(b) * 3, '#ffd24a'); } if (e === 'endormi') for (let k = 0; k < 3; k++) { const u = (T * .7 + k * .33) % 1; zed(g, j.x + 6 + u * 12, ty + 4 - u * 16, '#f3e6ff'); } }
    if (j.charme > 0) for (let k = 0; k < 2; k++) coeur(g, j.x + Math.cos(T * 4 + k * 3.1) * 12, ty + Math.sin(T * 8 + k) * 2, 3, '#ff7faa');
  }
}

// ---------- petits dessins ----------
const ombre = (g, x, y, r) => { g.fillStyle = 'rgba(24,52,60,.38)'; for (let j = -5; j <= 5; j++) { const w = Math.sqrt(1 - (j / 5.5) ** 2) * r | 0; g.fillRect(x - w | 0, y + j * .8 | 0, w * 2, 1); } };
function anneau(g, x, y, rx, ry, c, T) { g.fillStyle = c; const n = Math.ceil((rx + ry) * 3); for (let i = 0; i < n; i++) { const a = i / n * 6.283; if (T != null && Math.sin(a * 3 + T * 8) < -.3) continue; g.fillRect(Math.round(x + Math.cos(a) * rx), Math.round(y + Math.sin(a) * ry), 1, 1); } }
const etoile = (g, x, y, c) => { g.fillStyle = c; x |= 0; y |= 0; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); g.fillRect(x - 1, y - 1, 3, 3); };
const zed = (g, x, y, c) => { g.fillStyle = c; x |= 0; y |= 0; g.fillRect(x, y, 5, 1); g.fillRect(x + 3, y + 1, 1, 1); g.fillRect(x + 2, y + 2, 1, 1); g.fillRect(x + 1, y + 3, 1, 1); g.fillRect(x, y + 4, 5, 1); };
const coeur = (g, x, y, r, c) => { g.fillStyle = c; for (let j = -r; j <= r * 1.2; j++) for (let i = -r * 1.2; i <= r * 1.2; i++) { const a = i / r, b = -j / r; if ((a * a + b * b - 1) ** 3 - a * a * b * b * b <= 0) g.fillRect(x + i | 0, y + j | 0, 1, 1); } };
function cible(g, e, T) { const u = e.t / e.fin, ry = e.r * APLAT; g.fillStyle = e.danger ? 'rgba(191,230,255,.34)' : 'rgba(255,255,255,.28)'; for (let j = -ry * u; j <= ry * u; j++) { const w = Math.sqrt(1 - (j / (ry * u + .1)) ** 2) * e.r * u | 0; g.fillRect(e.x - w | 0, e.y + j | 0, w * 2, 1); } anneau(g, e.x, e.y, e.r, ry, e.c); anneau(g, e.x, e.y, e.r + 1, ry + 1, '#ffffff', T); }
function ambroisie(g, a, T) { const x = a.x | 0, y = a.y - 8 - Math.sin(T * 3) * 2 - Math.max(0, .4 - a.t) * 200 | 0; ombre(g, x, a.y, 6); g.fillStyle = '#10203c'; g.fillRect(x - 6, y - 7, 12, 8); g.fillRect(x - 2, y, 4, 5); g.fillRect(x - 5, y + 4, 10, 3); g.fillStyle = '#f0b93a'; g.fillRect(x - 5, y - 5, 10, 5); g.fillRect(x - 1, y, 2, 5); g.fillRect(x - 4, y + 5, 8, 1); g.fillStyle = '#fff0b0'; g.fillRect(x - 5, y - 6, 10, 2); g.fillStyle = '#ff9fc4'; g.fillRect(x - 4, y - 6, 8, 1); for (let k = 0; k < 5; k++) { const u = (T * .8 + k * .2) % 1; g.fillStyle = '#ffe27a'; g.fillRect(x - 6 + k * 3, y - 8 - u * 14 | 0, 1, 1); } }
const EFFETS = {
  tir(g, e, T) {
    const x = e.x, y = e.y - 24, P = e.j.p.palette, c = Math.cos(e.an), s = Math.sin(e.an) * APLAT; ombre(g, x, e.y, Math.min(12, e.r));
    if (e.v === 'trait' || e.v === 'fleche') { for (let i = -9; i < 7; i++) { g.fillStyle = i > 3 ? '#ffffff' : i < -6 ? P.principal : e.v === 'fleche' ? P.eclat : '#8a5a2e'; g.fillRect(x + c * i | 0, y + s * i | 0, 2, i > 3 || i < -6 || e.v === 'fleche' ? 2 : 1); } }
    else if (e.v === 'coeur') { coeur(g, x, y, e.r + 1, '#7a2a4e'); coeur(g, x, y, e.r - 1, '#ff7faa'); g.fillStyle = '#ffe3ec'; g.fillRect(x - 6 | 0, y - 6 | 0, 3, 3); }
    else if (e.v === 'plume') { for (let i = -8; i < 8; i++) { const w = i > 2 ? 5 - Math.abs(i - 5) : 1; g.fillStyle = i > 2 ? '#1c93a8' : '#5f8a3c'; for (let k = -w; k <= w; k++) g.fillRect(x + c * i - s * k | 0, y + s * i + c * k | 0, 1, 1); } g.fillStyle = '#f0b93a'; g.fillRect(x + c * 5 - 1 | 0, y + s * 5 - 1 | 0, 3, 3); g.fillStyle = '#274f9e'; g.fillRect(x + c * 5 | 0, y + s * 5 | 0, 1, 1); }
    else if (e.v === 'vague') for (let k = -20; k <= 20; k++) { const h = (34 - Math.abs(k) * .9) * Math.min(1, e.t * 5), bx = x + k * .25 * -Math.sign(c || 1) | 0, by = e.y + k * .7 | 0; for (let i = 0; i < 16; i++) { const hh = h * Math.sin(Math.min(1, (16 - i) / 9) * 1.57) + Math.sin(T * 14 + k * .5 + i) * 1.5; g.fillStyle = i < 2 ? '#eafaff' : i < 6 ? '#a6ecff' : i < 11 ? '#3f9bd4' : '#1673b8'; g.fillRect(bx - (i - 6) * Math.sign(c || 1), by - hh | 0, 1, i < 2 ? 4 : Math.max(1, hh)); } }
  },
  rayon(g, e, T) {
    const u = e.t / e.fin, c = Math.cos(e.an), s = Math.sin(e.an) * APLAT, y0 = e.y - 24, med = e.v === 'meduse', k = Math.sin(Math.min(1, u * 1.3) * Math.PI);
    for (let i = 14; i < e.por * Math.min(1, u * 5); i++) { const w = (med ? e.lar * (.2 + i / e.por) * .6 : e.lar * .75) * k + Math.sin(i * .3 - T * 40) * 1.5; const x = e.x + c * i, y = y0 + s * i; if (med && (i + (T * 60 | 0)) % 6 > 2) continue; for (const [q, col] of med ? [[1, '#2f9c5a'], [.6, '#8dffb0'], [.2, '#eafff0']] : [[1, '#eca21c'], [.65, '#ffe27a'], [.3, '#ffffff']]) { g.fillStyle = col; g.fillRect(x | 0, y - w * q | 0, 1, Math.max(1, w * q * 2)); } }
    if (med) { const x = e.x + c * 20 | 0, y = y0 | 0; g.fillStyle = '#0b0907'; g.fillRect(x - 7, y - 8, 14, 15); g.fillStyle = '#7fae7a'; g.fillRect(x - 5, y - 5, 10, 11); g.fillStyle = '#f7ffb0'; g.fillRect(x - 3, y - 2, 2, 2); g.fillRect(x + 2, y - 2, 2, 2); g.fillStyle = '#b03030'; g.fillRect(x - 1, y + 3, 3, 1); for (let i = -3; i <= 3; i++) for (let n = 0; n < 7; n++) { g.fillStyle = n === 6 ? '#b03030' : '#3f8a4a'; g.fillRect(x + i * 2.4 + Math.sin(n * .9 + T * 10 + i) * 2 | 0, y - 7 - n, 2, 1); } }
  },
  boum(g, e, T) {
    const u = e.t / e.fin, x = e.x, y = e.y, r = e.r, v = e.v;
    if (v === 'foudre') { if (u < .55) for (const [w, c] of [[5, '#2f7fe0'], [3, '#bfe6ff'], [1, '#ffffff']]) { g.fillStyle = c; const nd = k => k <= 0 ? x : x + Math.sin(k * 12.9 + (u * 8 | 0) * 5) * Math.min(16, 5 + k * 2); for (let i = 0; i < y; i++) { const k = i / 13 | 0, f = i / 13 - k, px = nd(k) + (nd(k + 1) - nd(k)) * f; g.fillRect(px - w / 2 | 0, y - i | 0, w, 1); if (w === 1 && k % 4 === 2) g.fillRect(px + f * 13 | 0, y - i + f * 14 | 0, 2, 1); } } anneau(g, x, y, r * (.4 + u), r * APLAT * (.4 + u), '#bfe6ff'); }
    else if (v === 'lave') for (let k = 0; k < 26; k++) { const a = k * 2.4, q = r * Math.sqrt((k + 1) / 26), h = Math.sin(Math.min(1, u * 1.2 + k % 3 * .1) * Math.PI) * (16 + k % 4 * 8), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * APLAT; for (const [w, c, f] of [[5, '#8c2a0c', 1], [3, '#ff7a2e', .85], [1, '#ffe27a', .6]]) { g.fillStyle = c; g.fillRect(px - w / 2 | 0, py - h * f | 0, w, h * f | 0); } }
    else if (v === 'sol') { for (let k = 0; k < 3; k++) anneau(g, x, y, r * Math.min(1.1, u * 1.6 - k * .15 + .1), r * APLAT * Math.min(1.1, u * 1.6 - k * .15 + .1), ['#4d4234', '#cdbb9f', '#ffe2a0'][k]); for (let k = 0; k < 18; k++) { const a = k * .35, q = r * Math.min(1, u * 1.8), h = Math.sin(Math.min(1, u * 1.4) * 3.14) * 12; g.fillStyle = k % 2 ? '#a89478' : '#77674f'; g.fillRect(x + Math.cos(a) * q - 2 | 0, y + Math.sin(a) * q * APLAT - h | 0, 5, h | 0); } }
    else if (v === 'pegase') { for (let k = 0; k < 3; k++) anneau(g, x, y, r * u * (1.2 - k * .2), r * APLAT * u * (1.2 - k * .2), ['#7f9ce6', '#ffffff', '#cfdcff'][k]); for (let k = 0; k < 14; k++) { const a = k * .45, q = r * u * 1.2; g.fillStyle = '#ffffff'; g.fillRect(x + Math.cos(a) * q | 0, y + Math.sin(a) * q * APLAT - Math.sin(u * 3) * 24 | 0, 3, 2); } }
    else if (v === 'notes') { anneau(g, x, y, r * u, r * APLAT * u, '#d9a8ff'); anneau(g, x, y, r * u * .7, r * APLAT * u * .7, '#f0b93a'); for (let k = 0; k < 9; k++) { const a = k * .7 + u * 2, q = r * u, px = x + Math.cos(a) * q | 0, py = y + Math.sin(a) * q * APLAT - 20 - Math.sin(T * 6 + k) * 4 | 0; g.fillStyle = k % 2 ? '#f3e6ff' : '#f0b93a'; g.fillRect(px, py, 3, 2); g.fillRect(px + 2, py - 6, 1, 7); g.fillRect(px + 3, py - 6, 2, 1); } }
  }
};

// ---------- ordinateur ----------
export const FORCE_ORDI = { mortel: { reac: .42, erreur: .5, esq: .15 }, heros: { reac: .24, erreur: .22, esq: .5 }, dieu: { reac: .12, erreur: .06, esq: .85 } };
export class Ordi {
  constructor(n = 'heros') { this.n = FORCE_ORDI[n] || FORCE_ORDI.heros; this.t = 0; this.k = {}; this.cote = 1; }
  joue(c, j, dt) {
    const a = c.autre(j); if (!a) return {};
    this.k = { ...this.k, attaque: false, special: false, esquive: false }; if ((this.t -= dt) > 0) return this.k;
    const N = this.n; this.t = N.reac * hasard(.7, 1.3); const k = this.k = { x: 0, y: 0 }, arc = j.p.apparence.arme === 'arc', por = arc ? 150 : (PORTEE[j.p.apparence.arme] || 35) + 2, dx = a.x - j.x, dy = a.y - j.y, d = dist(a, j), s = j.p.special;
    // danger proche : on s'écarte
    const peril = c.ent.find(e => (e.type === 'cible' && e.j !== j && dist(j, e) < e.r + 12) || (e.type === 'tir' && e.j !== j && dist(j, e) < 70));
    if (peril && Math.random() < N.esq) { const tir = peril.type === 'tir'; k.x = tir ? 0 : Math.sign(j.x - peril.x || 1); k.y = tir ? (j.y > CENTRE[1] ? -1 : 1) : Math.sign(j.y - peril.y); k.esquive = tir || peril.fin - peril.t < .4; return k; }
    if (Math.random() < N.erreur) { k.x = Math.sign(dx) * (Math.random() < .5 ? 1 : 0); k.y = hasard(-1, 1); return k; }
    if (j.faveur >= 100) { const p = { zone: s.cible === 'soi' ? s.rayon * .8 : 999, projectile: 190, rayon: s.portee * .8, ruee: 120, bouclier: 60, renfort: 120, teleport: 260, saut: 260 }[s.type]; if (d < p && !a.invul) { k.special = true; return k; } }
    if (c.ambro && j.pv < j.pvMax * .7 && dist(j, c.ambro) < 170) { k.x = Math.sign(c.ambro.x - j.x); k.y = borne((c.ambro.y - j.y) / 10, -1, 1); return k; }
    if (a.renfort > 0 || a.bouclier > 0) { k.x = -Math.sign(dx); k.y = this.cote; return k; }
    if (Math.random() < .1) this.cote *= -1;
    const aligne = Math.abs(dy) < 13;
    if (a.etat === 'attaque' && d < por + 10 && Math.random() < N.esq * .55) { k.esquive = true; k.x = -Math.sign(dx); k.y = this.cote; return k; }
    if (arc) { if (d < 70) { k.x = -Math.sign(dx); k.y = this.cote * .8; } else if (d > por) k.x = Math.sign(dx); else k.y = this.cote * .5; k.attaque = d < por + 30 && Math.random() < .8; return k; }
    if (Math.abs(dx) < por && aligne) { k.attaque = Math.random() < .85; k.x = Math.random() < .25 ? -Math.sign(dx) : 0; return k; }
    k.x = Math.abs(dx) > por - 6 ? Math.sign(dx) : 0; k.y = borne(dy / 8, -1, 1) + (d > 90 ? this.cote * .4 : 0); return k;
  }
}
