// Reconnaître quelqu'un à la caméra de l'ordinateur : QR code de la carte, ou de la fiche sur téléphone.
// La fiche transporte aussi la progression, sous sceau, et les trésors trouvés : ils entrent dans la mémoire de cet ordinateur à chaque présentation.
import { prenoms, D, el, identifie, nettoie, relis } from './commun.js?v=394';
import { recoitTresors, recoitPorte, aObjet, condamne, sentence } from './tresors.js?v=394';
import { recoit, active, officielle } from './sceau.js?v=394';
import * as X from './scanner.js?v=394';
const lis = k => { try { return localStorage.getItem(k); } catch { return null; } }, ecris = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } dispatchEvent(new Event('identite')); };
// la saisie du code au clavier est un secours, éteint par défaut
export const saisieCode = () => lis(`${D.config.jeu.id}.saisie`) === '1', regleSaisie = v => ecris(`${D.config.jeu.id}.saisie`, v ? '1' : null);
export const cameraChoisie = () => lis('arena.camera'), regleCamera = id => ecris('arena.camera', id);
export const cameras = async () => (await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) || []).filter(d => d.kind === 'videoinput' && d.deviceId).map((d, i) => ({ id: d.deviceId, nom: d.label.replace(/\s*\([0-9a-f:]+\)$/i, '') || `Caméra ${i + 1}` }));

// La carte imprimée sert à invoquer sa fiche sur le téléphone. Présentée ici, comme un code tapé, elle ne dit que qui on est : ce qui a été gagné voyage avec le QR code de la fiche. L'alerte ne prend ni le clavier ni la souris.
let rappel = null;
// l'alerte se pose sous l'en-tête : ni le fil d'Ariane ni le menu ne sont cachés
export function alertePapier(titre = 'Carte papier') { clearTimeout(rappel?.t); rappel?.n.remove(); const n = el('div', { class: 'alerte-papier', role: 'alert', popover: 'manual' }, el('b', {}, titre), el('span', {}, "Pour avoir accès à tes gains d'expérience et à tes trésors, scanne ton QR code numérique.")); document.body.append(n); { const h = document.querySelector('.entete'); if (h) n.style.top = `${Math.max(16, Math.round(h.getBoundingClientRect().bottom) + 10)}px`; } n.showPopover?.(); rappel = { n, t: setTimeout(() => n.remove(), 9000) }; }

const connus = new Map();
// sur l'ordinateur central, qui a triché avec un don le paie à chaque passage : l'objet repart, le bonnet d'âne reste
export async function identite(texte) { const r = await identite0(texte); if (r?.p && officielle() && condamne(r.p.id)) { sentence(r.p.id); const x = condamne(r.p.id); r.neuf = (r.neuf || []).filter(o => !x.o.includes(o.code)); } return r; }
async function identite0(texte) { // { p, cle, neuf: [objets], maj, change, faux } ou { erreur }, ou { arene } pour la clé de l'arène
  const l = X.lien(texte); if (!l) return { erreur: 'Ce QR code ne vient pas du jeu.' }; if (l.o) return { arene: await active(l.o) }; if (!l.c) return { erreur: 'Ce QR code se scanne avec ton téléphone.' };
  const c = nettoie(l.c), r = connus.get(c) || await identifie(c); if (!r) return { erreur: 'Cette carte ne correspond à aucun personnage.' }; connus.set(c, r); const nom = !!l.n && prenoms.pose(r.p.id, l.n);
  const e = l.e ? await recoit(r.p.id, r.cle, l.e) : ''; if (l.t && l.t.split('.').length) { let n = await recoitTresors(r.p.id, l.t); if (!n.length && l.w && !(l.w.match(/../g) || []).every(c => aObjet(r.p.id, c))) { await relis(); n = await recoitTresors(r.p.id, l.t); } /* trésor ajouté à l'instant sur GitHub */ const change = !!l.w && recoitPorte(r.p.id, l.w) || nom; return { ...r, neuf: n, maj: e === 'recu', change, faux: e === 'autre' }; }
  return { ...r, neuf: [], maj: e === 'recu', change: !!l.w && recoitPorte(r.p.id, l.w) || nom, faux: e === 'autre' };
}

// Un viseur réutilisable. lu(r) : un QR code vient d'arriver ; tient(ms, r) : il reste devant la caméra ; parti() : il n'y est plus.
export function guichet({ lu, tient, parti, secours, brut } = {}) { // brut(texte) : le QR code tel quel, sans chercher de personnage
  const video = el('video', { class: 't-video', playsinline: '', muted: '', tabindex: -1, 'aria-hidden': 'true' }), vue = el('canvas', { class: 't-vue', width: 8, height: 8, role: 'img', 'aria-label': 'Image de la caméra' }), avis = el('div', { class: 'gu-avis', role: 'status' }), n = el('div', { class: 't-viseur gu' }, video, vue, avis); video.muted = true;
  let cam = null, veut = false, texte = '', dernier = 0, depuis = 0, res = null, occupe = false;
  const dit = (...c) => { avis.replaceChildren(...c.filter(Boolean)); n.classList.toggle('sans', c.length > 0); };
  async function vu(t) {
    const m = Date.now(); if (t === texte && m - dernier < 1200) { dernier = m; if (res?.p && !occupe) tient?.(m - depuis, res); return; } if (occupe) return;
    if (brut) { texte = t; dernier = depuis = m; n.classList.add('lit'); setTimeout(() => n.classList.remove('lit'), 250); brut(t); return; } texte = t; dernier = depuis = m; res = null; occupe = true; n.classList.add('lit'); try { res = await identite(t); } catch { res = { erreur: 'Lecture impossible. Réessaie.' }; } occupe = false; dernier = depuis = Date.now(); n.classList.remove('lit'); if (veut && res.p && X.lien(t)?.papier) alertePapier(); if (veut) { n.classList.remove('bien', 'mal'); void n.offsetWidth; n.classList.add(res.p || res.arene ? 'bien' : 'mal'); if ('arene' in res) { dit(el('b', {}, res.arene ? 'Arène officielle' : 'Clé inconnue'), el('span', {}, res.arene ? 'Les combats comptent, maintenant.' : "Ce n'est pas la clé de cette arène.")); setTimeout(() => cam && dit(), 3500); } else lu?.(res); }
  }
  setInterval(() => { if (texte && !occupe && Date.now() - dernier > 1200) { texte = ''; res = null; parti?.(); } }, 200);
  const coupe = () => { cam?.stop(); cam = null; };
  // pas de caméra : on réessaie, ou on tape son code. Une fois le champ affiché, l'avis tient sur une ligne et lui laisse la place
  const bt = (t, f) => el('button', { type: 'button', class: 'bouton discret', onclick(e) { e.currentTarget.blur(); f(); } }, t); let panne = null;
  const alerte = (titre, aide, reessaie) => { panne = () => { const tape = secours && saisieCode(); dit(tape ? el('button', { type: 'button', class: 'retour-code', 'aria-label': 'Ne plus taper le code', title: 'Ne plus taper le code', onclick(e) { e.currentTarget.blur(); regleSaisie(false); document.querySelector('input.code') && (document.querySelector('input.code').value = ''); panne(); } }, el('span', { class: 'jalon g' })) : null, el('b', {}, titre), tape ? null : el('span', {}, aide), reessaie ? bt('Réessayer', () => ouvre()) : null, secours && !tape ? bt('Taper le code', () => { regleSaisie(true); document.querySelector('input.code')?.focus(); }) : null); n.classList.toggle('tape', !!tape); }; panne(); };
  addEventListener('identite', () => panne?.());
  function ouvre(id = cameraChoisie()) {
    coupe(); panne = null; n.classList.remove('tape');
    if (!X.possible()) return alerte('Pas de caméra', 'Ce navigateur ne la donne pas.', false); dit(el('span', {}, 'La caméra s’allume…'));
    const moi = cam = X.camera(video, vue, vu, { appareil: id, aPart: true, face: 'user' });
    moi.pret.then(() => { if (cam === moi) dit(); dispatchEvent(new Event('camera')); }, e => { if (cam !== moi) return; coupe(); if (id && /Overconstrained|NotFound/.test(e.name)) return ouvre(null); alerte(e.name === 'NotAllowedError' ? 'Caméra bloquée' : e.name === 'NotFoundError' ? 'Aucune caméra' : 'La caméra ne répond pas', e.name === 'NotAllowedError' ? "Autorise-la à gauche de l'adresse du site." : 'Vérifie le branchement.', true); });
  }
  let choisie = cameraChoisie(); addEventListener('identite', () => { if (choisie !== cameraChoisie()) { choisie = cameraChoisie(); if (veut) ouvre(); } });
  return { n, vu, allume() { if (!veut) { veut = true; ouvre(); } }, eteint() { if (veut) { veut = false; coupe(); } } };
}
