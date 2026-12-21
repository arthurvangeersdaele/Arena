// La Corne d'abondance sur le téléphone : l'annonce des lots, un jeu de chance tiré au hasard parmi quatre, puis le résultat (gagné, perdu, ou un gage que la clé de l'arène valide).
// Le résultat ne dépend pas du jeu ni du doigt : tirage() l'a fixé d'après le QR code et le personnage. Le jeu ne fait que le dévoiler.
import { D, el } from './commun.js?v=212';
import { objetDe, tirage, lotNumero, trouves, note, ajoute, equipe, CHANCE } from './tresors.js?v=212';
import { dessineObjet } from '../combat/parure.js?v=212';
import { NIVEAUX } from '../combat/artefacts.js?v=212';
import { objet } from '../combat/dessins/objets.js?v=212';
import { pal } from '../combat/matiere.js?v=212';
import { boucle } from '../combat/boucle.js?v=212';
const TAU = 6.2832, un = n => Math.round(1 / n), toile = (w, h, c) => el('canvas', { width: w, height: h, class: c }), vignette = (o, p, n = 64) => { const c = toile(n, n, 'cr-objet'); let fin = false; const st = boucle(t => { if (!c.isConnected) { if (fin) st?.(); fin = true; } dessineObjet(c.getContext('2d'), o, p, n, t / 1000); }); return c; };
const px = (g, x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
// la Corne d'abondance, dessinée comme les autres objets du jeu (matière, volume, contour d'encre) ; quelques éclats d'or scintillent autour ; t en secondes
const ORM = pal(['#2a1606', '#5a3208', '#8a5410', '#b97c1c', '#dca232', '#f0c24e', '#fbe08a', '#fff6d0']), BRUN = pal(['#22140a', '#43290f', '#6b4518', '#93652a', '#b98a45', '#d8b273', '#eed6a6', '#fbf1da']);
export function corne(g, W, H, t) {
  g.clearRect(0, 0, W, H); const k = W / 230, lisse = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; objet(g, 'corne', W * .46, H * .5 + Math.round(Math.sin(t * 1.6) * 1.5) * k, k, BRUN, ORM); g.imageSmoothingEnabled = lisse;
  const z = W / 160; for (let i = 0; i < 6; i++) { const a = t * 1.1 + i * 1.05, v = (Math.sin(t * 3.2 + i * 2.1) + 1) / 2; if (v < .45) continue; g.globalAlpha = v; const x = Math.round((80 + Math.cos(a) * 62) * z), y = Math.round((58 + Math.sin(a * 1.3) * 42) * z), u = Math.max(1, Math.round(z)); g.fillStyle = i % 2 ? '#fff2b0' : '#f0b93a'; g.fillRect(x, y - 2 * u, u, 5 * u); g.fillRect(x - 2 * u, y, 5 * u, u); } g.globalAlpha = 1;
}
const SECTEURS = [['gagne', 'GAGNÉ', '#f0b429'], ['perdu', 'PERDU', '#4a5878'], ['gage', 'GAGE', '#d8431f'], ['perdu', 'PERDU', '#4a5878'], ['gagne', 'GAGNÉ', '#f0b429'], ['perdu', 'PERDU', '#4a5878'], ['gage', 'GAGE', '#d8431f'], ['perdu', 'PERDU', '#4a5878']];
// les quatre jeux : chacun appelle fini() quand le résultat est dévoilé
const JEUX = {
  urnes(zone, x, fini, son) { // trois urnes : celle qu'on touche se brise
    const C = toile(240, 120, 'cr-jeu'), g = C.getContext('2d'); let choisie = -1, t0 = 0;
    const dessine = t => { g.clearRect(0, 0, 240, 120); for (let i = 0; i < 3; i++) { const cx = 40 + i * 80, cy = 70, brise = i === choisie && t - t0 > .5, s = i === choisie && !brise ? Math.sin(t * 60) * 2 : 0; if (brise) { const u = Math.min(1, (t - t0 - .5) * 3); for (let k = 0; k < 8; k++) px(g, cx + Math.cos(k) * 24 * u - 3, cy + 20 + Math.sin(k) * 6 * u - 3, 6, 4, k % 2 ? '#b25a2c' : '#e08a4a'); px(g, cx - 10, cy + 14, 20, 6, x.issue === 'gagne' ? '#ffe07a' : x.issue === 'gage' ? '#ff7a4a' : '#9aa7cc'); continue; } const o = cx + s; px(g, o - 17, cy - 26, 34, 52, '#10203c'); px(g, o - 15, cy - 20, 30, 44, '#c9702c'); px(g, o - 9, cy - 30, 18, 8, '#10203c'); px(g, o - 7, cy - 28, 14, 6, '#e08a4a'); px(g, o - 15, cy - 6, 30, 4, '#10203c'); for (let k = 0; k < 5; k++) px(g, o - 12 + k * 6, cy - 4, 3, 3, '#f0b429'); px(g, o - 12, cy - 16, 4, 10, '#f0a566'); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (choisie >= 0 && !t0) t0 = t / 1000; if (t0 && t / 1000 - t0 > 1.1 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    C.onclick = e => { if (choisie >= 0) return; const b = C.getBoundingClientRect(); choisie = Math.max(0, Math.min(2, Math.floor((e.clientX - b.left) / b.width * 3))); son.joue('lourd', true); navigator.vibrate?.(60); };
    zone.append(C, el('p', {}, 'Touche une urne.'));
  },
  roue(zone, x, fini, son) { // la roue tourne puis s'arrête sur l'issue
    const C = toile(200, 200, 'cr-jeu'), g = C.getContext('2d'), n = SECTEURS.length, cibles = SECTEURS.flatMap((s, i) => s[0] === x.issue ? [i] : []), fin = cibles[Math.floor(Math.random() * cibles.length)]; let a = 0, t0 = 0, A = 0;
    const dessine = () => { g.clearRect(0, 0, 200, 200); g.save(); g.translate(100, 104); g.rotate(a); for (let i = 0; i < n; i++) { g.fillStyle = SECTEURS[i][2]; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 88, i * TAU / n, (i + 1) * TAU / n); g.fill(); g.save(); g.rotate((i + .5) * TAU / n); g.fillStyle = '#fff'; g.font = '13px "Jersey 20", sans-serif'; g.textAlign = 'right'; g.fillText(SECTEURS[i][1], 80, 5); g.restore(); } g.restore(); g.strokeStyle = '#10203c'; g.lineWidth = 6; g.beginPath(); g.arc(100, 104, 90, 0, TAU); g.stroke(); px(g, 92, 96, 16, 16, '#10203c'); px(g, 95, 99, 10, 10, '#f0b429'); g.fillStyle = '#10203c'; g.beginPath(); g.moveTo(88, 2); g.lineTo(112, 2); g.lineTo(100, 24); g.fill(); g.fillStyle = '#fff6cf'; g.beginPath(); g.moveTo(93, 5); g.lineTo(107, 5); g.lineTo(100, 17); g.fill(); };
    const lance = () => { if (t0) return; t0 = performance.now(); A = TAU * 5 + (-Math.PI / 2 - (fin + .5) * TAU / n) % TAU + TAU; son.joue('choix'); };
    const st = boucle(t => { if (!C.isConnected) return st?.(); if (t0) { const u = Math.min(1, (t - t0) / 4200); a = A * (1 - (1 - u) ** 3); if (u >= 1 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } } dessine(); });
    C.onclick = lance; zone.append(C, el('button', { type: 'button', class: 'bouton', onclick(e) { e.target.disabled = true; lance(); } }, 'Lancer la roue'));
  },
  grattage(zone, x, fini, son) { // une tablette d'argile à gratter du doigt
    const C = toile(240, 120, 'cr-jeu gratte'), g = C.getContext('2d'), mot = { gagne: 'GAGNÉ !', perdu: 'PERDU…', gage: 'UN GAGE !' }[x.issue]; let fait = false;
    g.fillStyle = '#fff6df'; g.fillRect(0, 0, 240, 120); g.fillStyle = x.issue === 'perdu' ? '#4a5878' : '#c0392b'; g.font = '40px "Caesar Dressing", serif'; g.textAlign = 'center'; g.fillText(mot, 120, 76);
    const argile = toile(240, 120), q = argile.getContext('2d'); for (let y = 0; y < 120; y += 4) for (let i = 0; i < 240; i += 4) { q.fillStyle = ['#b36b3c', '#a85f32', '#bd7848', '#9c552c'][(i * 7 + y * 3 + (i * y) % 5) % 4]; q.fillRect(i, y, 4, 4); } q.fillStyle = '#7a3e14'; q.font = '18px "Jersey 20", sans-serif'; q.textAlign = 'center'; q.fillText('Gratte ici', 120, 66);
    const fond = g.getImageData(0, 0, 240, 120); g.drawImage(argile, 0, 0);
    const gratte = e => { if (fait || !(e.buttons || e.pointerType === 'touch')) return; const b = C.getBoundingClientRect(), X = (e.clientX - b.left) / b.width * 240, Y = (e.clientY - b.top) / b.height * 120; q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.arc(X, Y, 15, 0, TAU); q.fill(); g.putImageData(fond, 0, 0); g.drawImage(argile, 0, 0); const d = q.getImageData(0, 0, 240, 120).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (!d[i]) n++; if (n / (d.length / 64) > .5) { fait = true; g.putImageData(fond, 0, 0); son.joue('choix'); setTimeout(fini, 500); } else if (Math.random() < .2) son.joue('tic'); };
    C.addEventListener('pointerdown', e => { C.setPointerCapture(e.pointerId); gratte({ ...e, buttons: 1, clientX: e.clientX, clientY: e.clientY }); }); C.addEventListener('pointermove', gratte); C.style.touchAction = 'none'; zone.append(C, el('p', {}, 'Gratte la tablette avec ton doigt.'));
  },
  coffre(zone, x, fini, son) { // trois clés, un coffre : il s'ouvre, ou reste fermé
    const C = toile(240, 120, 'cr-jeu'), g = C.getContext('2d'); let cle = -1, t0 = 0;
    const dessine = t => { g.clearRect(0, 0, 240, 120); const u = t0 ? Math.min(1, (t - t0) / .9) : 0, ouvert = u >= 1 && x.issue !== 'perdu', s = u > 0 && u < 1 ? Math.sin(t * 50) * 1.5 : 0; px(g, 78 + s, 40, 84, 54, '#10203c'); px(g, 82 + s, 44, 76, 46, '#8a4c1c'); px(g, 82 + s, 60, 76, 6, '#f0b429'); px(g, 114 + s, 56, 12, 14, '#10203c'); px(g, 116 + s, 58, 8, 10, '#ffe07a'); if (ouvert) { px(g, 78, 14, 84, 26, '#10203c'); px(g, 82, 18, 76, 20, '#a8602a'); for (let k = 0; k < 9; k++) { const a = t * 2 + k; px(g, 120 + Math.cos(a) * 30 - 2, 30 + Math.sin(a * 1.3) * 12 - 2, 4, 4, '#fff2b0'); } } else { px(g, 78 + s, 30, 84, 14, '#10203c'); px(g, 82 + s, 33, 76, 8, '#a8602a'); }
      for (let i = 0; i < 3; i++) { if (i === cle && u > 0) continue; const X = 36 + i * 84, Y = 106; px(g, X - 2, Y - 8, 28, 10, '#10203c'); px(g, X, Y - 6, 8, 6, ['#c9702c', '#c4d0e2', '#f0b429'][i]); px(g, X + 8, Y - 4, 14, 2, ['#c9702c', '#c4d0e2', '#f0b429'][i]); px(g, X + 18, Y - 2, 2, 3, ['#c9702c', '#c4d0e2', '#f0b429'][i]); } };
    const st = boucle(t => { if (!C.isConnected) return st?.(); dessine(t / 1000); if (cle >= 0 && !t0) t0 = t / 1000; if (t0 && t / 1000 - t0 > 1.3 && !C.dataset.fait) { C.dataset.fait = 1; fini(); } });
    zone.append(C, el('div', { class: 'cr-cles' }, ['Bronze', 'Argent', 'Or'].map((n, i) => el('button', { type: 'button', class: 'bouton', onclick(e) { if (cle >= 0) return; cle = i; for (const b of e.target.parentNode.children) b.disabled = true; son.joue('choix'); } }, `Clé ${n.toLowerCase()}`))));
  }
};
// o : { s: la session, t: la carte, secret, p: le personnage, feuille, son, demandeCle, signeGage, garderobe }
export async function joueCorne(o) {
  const { s, t, secret, p, feuille, son } = o, x = await tirage(secret, s.id, t), lots = t.lots.map(objetDe), deja = trouves(s.id).find(a => a.s === secret);
  if (deja?.r === '?') return gage(o, x); // un gage en attente : on reprend là
  const C = toile(160, 120, 'cr-corne'); feuille("La Corne d'abondance", C, el('p', { class: 'cr-nom' }, t.corne), el('div', { class: 'cr-lots' }, lots.map(l => el('div', { class: `cr-lot n-${l.niveau}` }, vignette(l, p), el('b', {}, l.nom), el('small', {}, `${NIVEAUX[l.niveau][0]} · 1 chance sur ${un(CHANCE[l.niveau])}`)))), el('button', { class: 'bouton', onclick: () => jeu(o, x) }, 'Tenter ma chance'));
  const st = boucle(q => { if (!C.isConnected) return st?.(); corne(C.getContext('2d'), 160, 120, q / 1000); }); son.joueDes('tresor'); navigator.vibrate?.([40, 40, 120]);
}
function jeu(o, x) {
  const { s, t, secret, feuille, son } = o, l = Object.keys(JEUX), nom = l[Math.floor(Math.random() * l.length)], zone = el('div', { class: 'cr-zone' });
  // le tirage est noté avant que le jeu commence : fermer la page ne permet pas de recommencer
  note(s.id, [...trouves(s.id).filter(a => a.s !== secret), { s: secret, i: x.issue === 'perdu' ? t.i : lotNumero(t, x.lot), r: x.issue === 'gagne' ? 'W' : x.issue === 'gage' ? '?' : 'X' }]);
  feuille({ urnes: 'Les trois urnes', roue: 'La roue de la Fortune', grattage: 'La tablette', coffre: "Le coffre d'Hermès" }[nom], zone); zone.parentNode.querySelector(':scope > .bouton:last-child').classList.add('cache');
  JEUX[nom](zone, x, () => setTimeout(() => x.issue === 'gagne' ? gagne(o, x) : x.issue === 'gage' ? gage(o, x) : perdu(o), 400), son);
}
function gagne(o, x) { const { s, t, p, feuille, son } = o, l = objetDe(t.lots[x.lot]); ajoute(s.id, [lotNumero(t, x.lot)]); equipe(s.id, 'artefact', l.code); o.habille?.(); feuille('Gagné !', el('div', { class: 't-rayons' }, vignette(l, p, 128)), el('h3', {}, l.nom), el('p', { class: `t-genre n-${l.niveau}` }, `Artéfact ${NIVEAUX[l.niveau][0].toLowerCase()}`), el('p', {}, l.texte), el('p', { class: 'note' }, "C'est équipé. Montre ton QR code à l'arène pour t'en servir en combat.")); son.joueDes('laurier'); navigator.vibrate?.([60, 60, 200]); }
function perdu(o) { o.feuille('Perdu', el('p', {}, "La Corne d'abondance reste vide pour toi, cette fois."), el('p', { class: 'note' }, "Chaque carte ne se tente qu'une fois. D'autres cartes se cachent dans la soirée.")); o.son.joue('retrait'); }
function gage(o, x) {
  const { s, t, secret, p, feuille, son } = o, l = objetDe(t.lots[x.lot]), dit = el('p', { role: 'status' });
  feuille('Un gage !', el('p', { class: 'cr-gage' }, x.gage), el('div', { class: 'cr-lot-seul' }, vignette(l, p), el('span', {}, 'Fais-le, et tu gagnes ', el('b', {}, l.nom), '.')), dit, el('button', { class: 'bouton', async onclick(e) { e.target.disabled = true; const k = await o.demandeCle({ titre: 'Valider le gage', texte: "Une personne qui a la clé de l'arène confirme que le gage est fait.", action: 'Valider' }); const sig = k && await o.signeGage(k, s.id, secret); if (!sig) { e.target.disabled = false; dit.textContent = k ? 'La validation a échoué. Réessaie.' : 'Pas encore validé. Reviens quand le gage est fait.'; return; } note(s.id, trouves(s.id).map(a => a.s === secret ? { ...a, r: 'G' + sig } : a)); gagne(o, x); } }, 'Gage fait : faire valider'));
  son.joue('choix');
}
