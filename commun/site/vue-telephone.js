// Téléphone : un portail, puis la fiche du joueur. Rien ne défile et rien ne mène ailleurs.
import { relis, mot, qr, D, $, el, etat, niveau, cadre, stats, STATS, titre, TITRES, aSucces, nbSpeciaux, prenom, prenoms, teinte, nettoie, identifie, emballe, session, surChangement } from './commun.js?v=551';
import { icone as pic } from './icones.js?v=551';
import { TYPES, tresorDe, objetDe, possedes, porte, equipe, ajoute, juste, propre, trouves, note, donnable, pourDon, recoitDon, retireObjet, donAffiche, appliqueDons, ANE, aObjet, obtientObjet, enVente } from './tresors.js?v=551';
import { montreObjet, dessineObjet, dessineComplet } from '../combat/parure.js?v=551';
import { boucle } from '../combat/boucle.js?v=551';
import { recoit, lienFiche, plusRecent } from './sceau.js?v=551';
import { ciel } from './ciel.js?v=551';
import { scene } from '../combat/scene.js?v=551';
import { speciaux } from '../combat/speciaux.js?v=551';
import * as son from '../combat/son.js?v=551';
import * as X from './scanner.js?v=551';
import { litEpc, groupes, euros, iban } from './paiements.js?v=551';
import * as P from './planning.js?v=551';
const icone = s => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('viewBox', '0 0 8 8'); n.setAttribute('shape-rendering', 'crispEdges'); n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<path d="${s.icone.flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`; return n; };
// six cases par page ; au-delà, deux flèches et « 1 sur 2 »
  const FLECHE = ['...#....', '..##....', '.#######', '########', '.#######', '..##....', '...#....', '........'];
  // six cases par page ; au-delà de six objets, cinq objets et une case pour passer à la suite (à la dernière page, elle ramène au début)
  const feuillette = (l, k, va) => { if (l.length <= 6) return { k: 0, cases: l }; const n = Math.ceil(l.length / 5); k = Math.min(k, n - 1); const fin = k === n - 1;
    return { k, cases: [...l.slice(k * 5, k * 5 + 5), el('button', { type: 'button', class: 't-casier t-suite-page' + (fin ? ' debut' : ''), 'aria-label': fin ? 'Revenir à la première page' : `Page suivante, ${k + 2} sur ${n}`, onclick() { son.joue('tic'); va(fin ? 0 : k + 1); } }, icone({ icone: FLECHE }), el('span', {}, fin ? 'Début' : `Suite ${k + 2}/${n}`))] }; };
const COCHE = ['........', '.......#', '......##', '#....##.', '##..##..', '.####...', '..##....', '........'], CINTRE = ['...##...', '..#..#..', '.....#..', '...##...', '..####..', '.##..##.', '##....##', '########'], GENRES = { tenue: ['.##..##.', '########', '########', '#.####.#', '..####..', '..####..', '..####..', '..####..'], arme: ['......##', '.....###', '....###.', '#..###..', '##.##...', '.###....', '..##....', '.#.##...'], effet: ['...#....', '...#....', '.#####..', '...#..#.', '...#.###', '.#....#.', '###.....', '.#......'], familier: ['..#..#..', '..#..#..', '#......#', '#.####.#', '..####..', '.######.', '.######.', '..#..#..'], potion: ['..####..', '...##...', '...##...', '..#..#..', '.#....#.', '.######.', '.######.', '..####..'], dialogue: ['.######.', '########', '#.#.#.##', '########', '########', '.######.', '..##....', '..#.....'], artefact: ['...##...', '..####..', '.##..##.', '##.##.##', '##.##.##', '.##..##.', '..####..', '...##...'] }, INFO = ['...##...', '...##...', '........', '..###...', '...##...', '...##...', '..####..', '........'], CARTE = ['###..###', '#.#..#.#', '###..###', '........', '###..#.#', '#.#.#.#.', '###..#.#', '......##'], SCAN = ['###..###', '#......#', '#.####.#', '..#..#..', '..#..#..', '#.####.#', '#......#', '###..###'], LAURIER = ['.#....#.', '##....##', '.##..##.', '#.#..#.#', '##.##.##', '.##..##.', '..####..', '...##...'];
// Plein écran au premier toucher : les navigateurs le refusent sans geste. Il revient après une absence, pas si on en est sorti exprès. Sur iPhone, Safari ne le permet pas : rien ne se passe.
function pleinEcran() {
  screen.orientation?.lock?.('portrait').catch(() => { }); // Android, appli installée ; ailleurs le navigateur refuse, et l'écran « redresse » prend le relais
  const R = document.documentElement; if (!document.fullscreenEnabled || !R.requestFullscreen || matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches) return; let voulu = true, absent = false;
  addEventListener('click', () => { if (voulu && !document.fullscreenElement) R.requestFullscreen({ navigationUI: 'hide' }).then(() => { voulu = false; screen.orientation?.lock?.('portrait').catch(() => { }); }, () => { }); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) absent = true; else if (absent) { absent = false; voulu = true; } });
}
// Réinitialiser : tout ce que le jeu a posé sur le téléphone, et seulement cela (le même domaine porte d'autres sites)
async function toutEffacer() {
  const dossier = location.pathname.split('/').slice(-2)[0], pre = [`${D.config.jeu.id}.`, 'arena.', 'arene.', dossier && `${dossier}.`].filter(Boolean);
  try { for (const k of Object.keys(localStorage)) if (pre.some(p => k.startsWith(p))) localStorage.removeItem(k); } catch { }
  try { sessionStorage.clear(); } catch { }
  try { await new Promise(r => { const q = indexedDB.deleteDatabase('arena'); q.onsuccess = q.onerror = q.onblocked = r; }); } catch { }
  try { for (const k of await caches.keys()) if (/^arena-/.test(k)) await caches.delete(k); } catch { }
  try { const sw = new URL('../sw.js?v=551', location.href).href; for (const r of await navigator.serviceWorker?.getRegistrations?.() || []) if ([r.active, r.waiting, r.installing].some(w => w?.scriptURL.split('?')[0] === sw)) await r.unregister(); } catch { }
}
export async function ouvre() {
  document.documentElement.classList.add('tel'); pleinEcran(); const A = $('#app'), q = new URLSearchParams(location.search), code = nettoie(q.get('c') || '');
  let cadeau = q.get('d'), gain = q.get('g'), don = q.get('x'), cam = null, montre = '', s = session.lit(), message = null, avant = null, heros, ecoute, trouve = null, corne = null, boutique = null, cadeauMag = null, habits = false, enSuite = false, plan = { l: [], lu: 0, perdu: false, notes: [], nonLus: 0 }, page = null; if (gain || code || don || cadeau) history.replaceState(null, '', './'); // ni code ni récompense dans l'historique
  if (!s && !code) ciel(null);
  if (code) await carte(code);
  appliqueDons(); setInterval(() => { if (appliqueDons()) habits = true; }, 2000); // les dons affichés partent au bout d'une minute, même après une fermeture
  if (s) { if (gain) await applique(gain); if (don) await tresor(don); const k = await recoitCadeau(); fiche(); k?.(); } else portail(code ? 'Cette carte ne correspond à aucun personnage.' : '');

  // plusieurs onglets ouverts : chacun reprend la dernière version de la fiche quand on y revient
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cam) ferme(); return; } const n = session.lit(); if (n?.code !== s?.code) location.reload(); else if (s && $('.t-fiche') && emballe(etat(s.id)) !== montre) fiche(); });

  async function carte(c) { if (s && s.code !== c) message = ['Téléphone déjà pris', `Ce téléphone appartient à ${D.parId[s.id].nom}. Déconnecte-le d'abord pour changer de personnage.`]; else if (!s) s = await connecte(c); }
  async function connecte(c) { const r = await identifie(c); if (!r) return null; const n = { id: r.p.id, code: c, cle: r.cle }, g = session.retrouve(r.p.id); if (g) n.sceau = g; session.ecrit(n); return n; }
  // ---------- trésors : trouver, répondre, porter ----------
  async function tresor(x) {
    don = null; const brut = String(x), tiret = brut.indexOf('-'), achat = tiret > 0 ? brut.slice(tiret + 1).toUpperCase() : '', secret = propre(tiret > 0 ? brut.slice(0, tiret) : brut); let t = await tresorDe(secret); if (!t && navigator.onLine !== false) { await relis(); t = await tresorDe(secret); } // ajouté à l'instant sur GitHub
    if (!t) { message = ['QR code inconnu', 'Ce QR code ne cache aucun trésor. Vérifie ta connexion, puis réessaie.']; return; }
    if (t.magasin) { // la clé du magasin ; « secret-code » : un objet donné depuis le magasin
      if (!achat) { boutique = { t, secret }; return; } const o = objetDe(achat); if (!o || o.code === ANE) { message = ['QR code inconnu', 'Cet objet n’existe pas.']; return; }
      if (aObjet(s.id, o.code)) { message = ['Déjà dans ta garde-robe', `${o.nom} est déjà dans ta garde-robe.`]; return; } if (!obtientObjet(s.id, secret, o.code).length) { message = ['Impossible', `${o.nom} ne peut pas entrer dans ta garde-robe.`]; return; } habits = true; cadeauMag = o; return; }
    if (t.corne) { const e = trouves(s.id).find(a => a.s === secret && a.r?.[0] !== 'D'); if (e && e.r !== '?') { message = ['Déjà tentée', "Tu as déjà tenté ta chance avec cette Corne d'abondance. Chaque personnage n'a qu'un essai par carte."]; return; } corne = { t, secret }; return; } // la Corne d'abondance : voir corne.js
    const l = trouves(s.id), e = l.find(a => a.i === t.i);
    if (e?.r || possedes(s.id).some(a => a.i === t.i)) { message = ['Déjà trouvé', `${objetDe(t.objet).nom} est dans ta garde-robe.`]; return; } if (!e) note(s.id, [...l, { s: secret, i: t.i }]); trouve = t;
  }
  // le magasin, ouvert par sa clé : les objets rangés par genre, comme la garde-robe ; chacun : « Obtenir », ou un QR code pour le donner à quelqu'un
  function magasin(b, type = 'tenue') {
    let pg = 0; const { t, secret } = b, p = D.parId[s.id], tous = Object.keys(TYPES).filter(k => enVente().some(o => o.type === k)), onglets = el('div', { class: 't-onglets', role: 'tablist' }), grille = el('div', { class: 't-casiers t-rayon' }), dit = el('p', { class: 't-detail', role: 'status' });
    if (!tous.includes(type)) type = tous[0];
    const remplit = () => {
      onglets.replaceChildren(...tous.map(k => el('button', { type: 'button', role: 'tab', 'aria-selected': String(k === type), 'aria-label': TYPES[k][1], onclick() { type = k; pg = 0; remplit(); son.joue('tic'); } }, icone({ icone: GENRES[k] }))));
      const rayon = enVente().filter(o => o.type === type);
      const cases = rayon.map(o => { const c = el('canvas', { width: 64, height: 64 }), a = aObjet(s.id, o.code); dessineObjet(c.getContext('2d'), o, p, 64, .4);
        return el('div', { class: 't-casier t-article' }, c, el('span', {}, o.nom), el('div', { class: 't-achat' },
          el('button', { type: 'button', class: 't-obtenir', disabled: a ? '' : null, 'aria-label': a ? `${o.nom}, déjà dans ta garde-robe` : `Obtenir ${o.nom}`, onclick() { if (!obtientObjet(s.id, secret, o.code).length) return; habits = true; son.joue('choix'); navigator.vibrate?.(30); dit.replaceChildren(el('b', {}, o.nom), 'est dans ta garde-robe.'); remplit(); } }, a ? icone({ icone: COCHE }) : 'Obtenir'),
          el('button', { type: 'button', class: 't-qr', 'aria-label': `QR code pour donner ${o.nom}`, onclick() { son.joue('tic'); qrArticle(b, o, type); } }, icone({ icone: CARTE })))); });
      const f = feuillette(cases, pg, k => { pg = k; remplit(); }); pg = f.k; grille.replaceChildren(...f.cases);
    };
    feuille('Magasin', el('div', { class: 't-garderobe t-magasin' }, onglets, grille, dit)); dit.replaceChildren(el('b', {}, 'Le magasin'), 'Obtiens un objet, ou montre son QR code pour le donner.'); remplit();
  }
  function qrArticle(b, o, type) {
    const u = new URL('./', location.href); u.searchParams.set('x', `${b.secret}-${o.code}`); const c = el('canvas', { class: 't-objet' });
    feuille('Donner', el('div', { class: 't-monqr' }, qr(u.href, `QR code pour donner ${o.nom}`, 'L')), el('div', { class: 't-don' }, c, el('b', {}, o.nom)), el('p', {}, 'Fais scanner ce QR code par le téléphone de qui le reçoit.'));
    $('.feuille-t > .bouton:last-child').onclick = () => magasin(b, type); montreObjet(c, o, D.parId[s.id]);
  }
  function revele(t) {
    const o = objetDe(t.objet), c = el('canvas', { class: 't-objet' }); feuille('Trésor trouvé', el('div', { class: 't-rayons' }, c), el('h3', {}, o.nom), el('p', { class: 't-genre' }, TYPES[o.type][0]), el('p', {}, o.texte), el('button', { class: 'bouton', onclick: () => question(t) }, "Répondre pour l'équiper")); { const b = $('.feuille-t > .bouton:last-child'); b.textContent = 'Plus tard'; b.classList.remove('cr-ferme'); b.removeAttribute('aria-label'); } $('.feuille-t > .bouton:last-child').classList.add('discret'); montreObjet(c, o, D.parId[s.id]); son.joueDes('tresor'); navigator.vibrate?.([40, 40, 120]);
  }
  function question(t) {
    const choix = new Set(), dit = el('p', { role: 'status' }, t.plusieurs ? 'Plusieurs réponses possibles.' : ''), ok = el('button', { class: 'bouton', disabled: '' }, 'Valider'); let premiere = null;
    const bs = t.reponses.map((x, i) => el('button', { type: 'button', class: 't-reponse', 'aria-pressed': 'false', onclick() { if (choix.has(i)) choix.delete(i); else { if (!t.plusieurs) choix.clear(); choix.add(i); } bs.forEach((b, k) => b.setAttribute('aria-pressed', String(choix.has(k)))); ok.disabled = !choix.size; son.joue('tic'); } }, x));
    ok.onclick = () => {
      const q = [...choix].sort().join(''); premiere ??= q; if (!juste(t, q)) { dit.textContent = t.bonnes.length > 1 || t.plusieurs ? "Ce n'est pas tout à fait ça. Essaie encore." : "Ce n'est pas ça. Essaie encore."; if (!t.plusieurs) bs[+q].disabled = true; choix.clear(); bs.forEach(b => b.setAttribute('aria-pressed', 'false')); ok.disabled = true; son.joue('retrait'); return; }
      const o = objetDe(t.objet); note(s.id, trouves(s.id).map(e => e.i === t.i ? { ...e, r: premiere } : e)); ajoute(s.id, [t.i]); equipe(s.id, o.type, o.code); habits = true; const c = el('canvas', { class: 't-objet' });
      feuille("C'est à toi", el('div', { class: 't-rayons' }, c), el('h3', {}, o.nom), el('p', {}, "C'est équipé. Présente ton QR code aux portes ou à la caméra de l'arène pour t'en servir en combat. Ta réponse partira en même temps."), el('button', { class: 'bouton', onclick: () => garderobe(o.type) }, 'Voir ma garde-robe')); $('.feuille-t > .bouton:last-child').classList.add('discret'); montreObjet(c, o, D.parId[s.id]); son.joueDes('laurier');
    };
    feuille(t.bonnes.length ? 'La question' : 'Ton avis', el('p', { class: 't-question' }, t.question), el('div', { class: 't-reponses' }, bs), dit, ok); { const b = $('.feuille-t > .bouton:last-child'); b.textContent = 'Plus tard'; b.classList.remove('cr-ferme'); b.removeAttribute('aria-label'); } $('.feuille-t > .bouton:last-child').classList.add('discret');
  }
  function garderobe(type) {
    const p = D.parId[s.id], attend = () => trouves(s.id).filter(e => !e.r && !possedes(s.id).some(t => t.i === e.i)).map(e => D.tresors.find(t => t.i === e.i)).filter(Boolean), liste = k => [...new Map(possedes(s.id).map(t => [t.objet, objetDe(t.objet)])).values()].filter(o => o?.type === k), tous = Object.keys(TYPES); type ||= tous.find(k => liste(k).length || attend().some(t => objetDe(t.objet).type === k)) || 'tenue';
    let pg = 0; const vue = el('canvas', { class: 't-miroir', width: 220, height: 170, role: 'img', 'aria-label': `${p.nom}, avec ce qu'iel porte` }), onglets = el('div', { class: 't-onglets', role: 'tablist' }), grille = el('div', { class: 't-casiers' }), dit = el('p', { class: 't-detail', role: 'status' });
    const remplit = () => {
      onglets.replaceChildren(...tous.map(k => el('button', { type: 'button', role: 'tab', 'aria-selected': String(k === type), 'aria-label': `${TYPES[k][1]}, ${liste(k).length}`, onclick() { type = k; pg = 0; remplit(); son.joue('tic'); } }, icone({ icone: GENRES[k] }), attend().some(t => objetDe(t.objet).type === k) ? el('i', {}) : '')));
      const mis = porte(s.id).find(o => o.type === type), l = liste(type), q = attend().filter(t => objetDe(t.objet).type === type), vignette = o => { const c = el('canvas', { width: 64, height: 64 }); dessineObjet(c.getContext('2d'), o, p, 64, .4); return c; };
      const tout = [...l.map(o => el('button', { type: 'button', class: 't-casier', 'aria-pressed': String(mis?.code === o.code), 'aria-label': `${o.nom}, ${mis?.code === o.code ? 'retirer' : 'équiper'}`, onclick() { son.joue('tic'); ficheObjet(o, type); } }, vignette(o), el('span', {}, o.nom))), ...q.map(t => el('button', { type: 'button', class: 't-casier ferme', 'aria-label': `${objetDe(t.objet).nom}, répondre à la question`, onclick: () => question(t) }, vignette(objetDe(t.objet)), el('span', {}, 'À débloquer')))];
      const f = feuillette(tout, pg, k => { pg = k; remplit(); }); pg = f.k; grille.replaceChildren(...f.cases);
      dit.replaceChildren(el('b', {}, mis ? mis.nom : TYPES[type][1]), mis ? mis.texte : l.length ? 'Touche un objet pour le voir, l’équiper ou le donner.' : q.length ? 'Réponds à sa question pour t’en servir.' : 'Rien pour le moment. Des QR codes se cachent dans la soirée.');
    };
    feuille(mot('garderobe'), el('div', { class: 't-garderobe' }, vue, onglets, grille, dit)); remplit(); const g = vue.getContext('2d'); let stop; stop = boucle(t => { if (!vue.isConnected) return stop?.(); g.clearRect(0, 0, 220, 170); dessineComplet(g, p, 118, 160, t / 1000, { z: 2 }); });
  }
  // la fiche d'un objet de la garde-robe : l'équiper ou le retirer, ou le donner
  function ficheObjet(o, type) {
    const mis = porte(s.id).find(x => x.type === type)?.code === o.code, c = el('canvas', { class: 't-objet' });
    feuille(o.nom, el('div', { class: 't-rayons' }, c), el('p', { class: 't-genre' }, TYPES[o.type][0]), el('p', { class: 't-texte' }, o.texte || ''), o.code === ANE || (type === 'artefact' && aObjet(s.id, ANE)) ? '' : el('div', { class: 'cr-actions' }, el('button', { class: 'bouton', onclick() { equipe(s.id, type, mis ? null : o.code); habits = true; son.joue(mis ? 'retrait' : 'choix'); garderobe(type); } }, mis ? 'Retirer' : 'Équiper'), donnable(s.id, o) ? el('button', { class: 'bouton discret', onclick(e) { const b = e.currentTarget; const tx = b.closest('.feuille-t')?.querySelector('.t-texte'); if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Vraiment donner ?'; b.classList.remove('discret'); son.joue('tic'); if (tx) { tx.textContent = "Le téléphone qui reçoit ouvre sa fiche et touche Scanner. Le QR ne reste que 10 s, puis l'objet part, scanné ou non."; tx.classList.add('t-alerte'); } setTimeout(() => { if (b.isConnected) { delete b.dataset.sur; b.textContent = 'Donner'; b.classList.add('discret'); if (tx) { tx.textContent = o.texte || ''; tx.classList.remove('t-alerte'); } } }, 9000); return; } donne(o, type); } }, 'Donner') : ''));
    $('.feuille-t > .bouton:last-child').onclick = () => garderobe(type); montreObjet(c, o, D.parId[s.id]);
  }
  // le don : comme « Mon QR code », l'objet sous le QR ; il quitte la garde-robe quand on confirme
  function donne(o, type) {
    const u = new URL('./', location.href); u.searchParams.set('d', pourDon(s.id, o)); const fin = donAffiche(s.id, o), c = el('canvas', { class: 't-objet' }), reste = el('p', { class: 't-reste' }); // l'objet part 10 s après, quoi qu'il arrive
    feuille('Donner', el('div', { class: 't-monqr' }, qr(u.href, `QR code pour donner ${o.nom}`, 'L')), el('div', { class: 't-don' }, c, el('b', {}, o.nom)), el('p', {}, "Fais scanner ce QR code par le téléphone de qui le reçoit."), reste);
    const fini = () => { appliqueDons(); habits = true; garderobe(type); }, b = $('.feuille-t > .bouton:last-child'); b.onclick = fini; montreObjet(c, o, D.parId[s.id]);
    const tic = () => { if (!reste.isConnected) return; const n = Math.ceil((fin - Date.now()) / 1000); if (n <= 0) { son.joue('retrait'); return fini(); } reste.textContent = `${o.nom} quitte ta garde-robe dans ${n} s.`; setTimeout(tic, 250); }; tic();
  }
  // un objet reçu en cadeau (QR code « d ») : à montrer une fois la fiche ouverte
  async function recoitCadeau() { if (!cadeau || !s) return null; const d = cadeau; cadeau = null; const r = await recoitDon(s.id, d);
    if (!r) return () => { message = ['Don impossible', "Ce QR code de don n'est pas valable."]; fiche(); };
    return () => { const c = el('canvas', { class: 't-objet' }); feuille(r.deja ? 'Doublon…' : 'Cadeau reçu', el('div', { class: 't-rayons' }, c), el('h3', {}, r.o.nom), el('p', {}, r.deja ? 'Tu l’avais déjà dans ta garde-robe.' : r.o.texte || '')); montreObjet(c, r.o, D.parId[s.id]); son.joueDes(r.deja ? 'retrait' : 'tresor'); habits = true; }; }
  async function applique(g) {
    const a = etat(s.id), r = await recoit(s.id, s.cle, g), p = D.parId[s.id]; if (r !== 'autre') { s.sceau = await plusRecent(s.id, s.cle, s.sceau, g); session.ecrit(s); } // gardé tel quel : c'est lui qui prouve la progression à l'arène
    if (r === 'recu') avant = a; else message = r === 'deja' ? ['Déjà à jour', `${p.nom} a déjà reçu cette récompense.`] : ["Ce n'est pas pour toi", `Cette récompense appartient à un autre personnage. La fiche de ${p.nom} n'a pas changé.`];
  }
  // le portail ouvre sur le scanner ; taper son code reste possible, en second
  function portail(erreur, clavier = !X.possible()) {
    if (!$('.ciel')) ciel(null);
    const err = el('p', { class: 'erreur', role: 'alert' }, erreur), inp = el('input', { class: 'code', id: 'code', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', placeholder: '••••••', enterkeyhint: 'go' });
    const va = async () => { const c = nettoie(inp.value); if (c.length < 6) { err.textContent = 'Un code compte six caractères.'; return; } err.textContent = 'Je cherche ton personnage…'; const n = await connecte(c); if (!n) { err.textContent = "Aucun personnage ne répond à ce code."; inp.select(); return; } son.demarre(); s = n; inp.blur(); if (gain) await applique(gain); if (don) await tresor(don); fiche(); };
    inp.oninput = () => { inp.value = nettoie(inp.value); err.textContent = ''; if (inp.value.length === 6) va(); };
    const invite = gain || don ? 'pour recevoir ta récompense' : 'pour ouvrir ta fiche', autre = (t, i, c, f) => el('button', { type: 'button', class: `bouton t-scan ${c}`, onclick: f }, icone({ icone: i }), t);
    A.className = 't-portail'; A.replaceChildren(el('h1', {}, D.config.jeu.nom), clavier
      ? el('form', { class: 'panneau', onsubmit(e) { e.preventDefault(); va(); } }, el('label', { for: 'code' }, `Entre ton code ${invite}`), inp, err, el('button', { class: 'bouton' }, 'Ouvrir ma fiche'), X.possible() ? autre('Scanner ma carte', SCAN, 'discret', () => portail('')) : '')
      : el('section', { class: 'panneau' }, el('button', { type: 'button', class: 't-vise', 'aria-label': 'Scanner ma carte', onclick: scanne }, icone({ icone: CARTE })), el('p', {}, `Scanne le QR code de ta carte ${invite}.`), err, el('button', { type: 'button', class: 'bouton t-scan', onclick: scanne }, icone({ icone: SCAN }), 'Scanner ma carte'), el('button', { type: 'button', class: 'bouton discret', onclick() { portail('', true); $('#code').focus(); } }, 'Taper mon code')));
  }
  function fiche() {
    cam?.stop(); cam = null; const p = D.parId[s.id], e = etat(p.id), n = niveau(e.xp), S = D.config.seuils_niveau, max = n >= S.length, av = max ? 1 : (e.xp - S[n - 1]) / (S[n] - S[n - 1]), st = stats(p, n), k = cadre(n); teinte(document.body, p); document.body.classList.toggle('legende-tel', !!p.legende); document.title = p.nom; montre = emballe(e); heros?.stop();
    const cad = el('button', { class: 't-scene', 'aria-label': `${p.nom}, touche pour voir son mouvement spécial`, onclick() { if (!heros.touche()) return; heros.joue('special'); son.joue('perso', p.son); parle(); } });
    // le dialogue équipé s'entend aussi ici : une réplique en ouvrant la fiche, puis à chaque toucher
    const bulle = el('span', { class: 't-bulle cache', 'aria-hidden': 'true' }); cad.append(bulle); let tais; const parle = entree => { if (!p.dits) return; const l = (entree === true ? p.dits[0] : [...p.dits[0], ...p.dits[1]]).filter(x => x !== bulle.textContent); bulle.textContent = l[Math.random() * l.length | 0]; bulle.classList.remove('cache'); clearTimeout(tais); tais = setTimeout(() => bulle.classList.add('cache'), 4500); };
    const barre = el('i', { style: `width:${av * 100}%` });
    A.className = 't-fiche'; A.replaceChildren(
      el('header', {}, el('h1', {}, p.legende ? D.parId[p.base].nom : p.nom), el('button', { type: 'button', class: 't-titre', onclick: () => titres(p, e), 'aria-label': `Titre : ${titre(p, e)}. Voir les titres` }, titre(p, e)), el('button', { type: 'button', class: 't-niveau', 'data-cadre': k, onclick: () => niveaux(e), 'aria-label': `Niveau ${n}. Voir les niveaux` }, prenom(p),  icone({ icone: LAURIER }), `Niveau ${n}`), el('button', { type: 'button', class: 'jauge', onclick: () => niveaux(e), 'aria-label': max ? 'Niveau maximal' : `Encore ${S[n] - e.xp} points avant le niveau ${n + 1}` }, barre)),
      el('button', { class: 't-suite', onclick: () => planning() }), cad,
      el('dl', { class: 't-stats' }, Object.keys(STATS).map(c => el('div', {}, el('dt', {}, STATS[c]), el('dd', {}, String(st[c]))))),
      el('section', { class: 't-lauriers', 'aria-label': 'Accomplissements' }, D.succes.map(u => { const o = aSucces(e, u.id); return el('button', { class: o ? 'oui' : 'non', 'aria-label': `${u.nom}, ${o ? 'obtenu' : 'à obtenir'}`, onclick: () => feuille(u.nom, el('div', { class: 'grosse ' + (o ? 'oui' : 'non') }, icone(u)), el('p', {}, u.texte), el('p', { class: 'note' }, o ? `Obtenu. Donne le titre « ${u.titre} ».` : 'Pas encore obtenu.')) }, icone(u)); })),
      el('div', { class: 't-actions' }, [['rond t-info', 'Informations', menu, INFO], ['rond t-carre', 'Scanner un QR code', scanne, SCAN], ['rond t-carre', 'Mon QR code', monCode, CARTE], ['rond t-carre', mot('garderobe'), () => garderobe(), CINTRE]].map(([c, t, f, i]) => el('button', { class: c, 'aria-label': t, title: t, onclick: f }, icone({ icone: i })))));
    heros = scene(cad, p); if (p.dits) setTimeout(() => cad.isConnected && parle(true), 700); majSuite(); if (!ecoute) { ecoute = true; P.suis({ maj(l, lu, perdu) { Object.assign(plan, { l, lu, perdu: !!perdu }); majSuite(); if (page !== null && $('.t-planning')) planning(page); }, change: c => annonce('Planning mis à jour', c.map(P.phrase)), bientot: e => annonce('Dans cinq minutes', [e.nom], true) }); surChangement(() => session.lit() ? (fiche()) : location.reload()); }
    if (corne) { const c = corne; corne = null; import('./corne.js?v=551').then(async K => { const [{ demandeCle }, { signeGage }] = await Promise.all([import('./cle.js?v=551'), import('./sceau.js?v=551')]); K.joueCorne({ s, t: c.t, secret: c.secret, p, feuille, son, demandeCle, signeGage, habille: () => { habits = true; } }); }); }
    else if (boutique) { const b = boutique; boutique = null; magasin(b); }
    else if (cadeauMag) { const o = cadeauMag; cadeauMag = null; const c = el('canvas', { class: 't-objet' }); feuille('Cadeau reçu', el('div', { class: 't-rayons' }, c), el('h3', {}, o.nom), el('p', { class: 't-genre' }, TYPES[o.type][0]), el('p', {}, o.texte || '')); montreObjet(c, o, D.parId[s.id]); son.joueDes('tresor'); navigator.vibrate?.([40, 40, 120]); }
    else if (trouve) { const t = trouve; trouve = null; revele(t); } else if (avant) recompense(avant, e, p); else if (message) feuille(message[0], el('p', {}, message[1])); avant = message = null;
  }
  // bandeau « à suivre », toujours visible sur la fiche
  function majSuite() {
    const b = $('.t-suite'); if (!b) return; const { suivant, enCours } = P.etatPlanning(plan.l);
    b.replaceChildren(el('span', { class: 't-quand' }, suivant ? P.heure(suivant.t) : '--:--'), el('span', { class: 't-quoi' }, suivant && enCours ? el('small', { class: 't-now' }, el('i', {}, 'Now:'), ' ', enCours.nom, enCours.fin ? `, jusqu'à ${P.heure(enCours.fin)}` : '') : '', el('small', {}, suivant ? `À suivre, ${P.dans(suivant)}` : enCours ? 'Now:' : plan.l.length ? 'Fin du programme' : 'Planning'), el('b', {}, suivant ? suivant.nom : enCours ? enCours.nom : plan.perdu ? 'Pas de réseau pour le moment' : 'Chargement…')), el('span', { class: 't-cloche' + (plan.nonLus ? ' neuf' : '') }, plan.nonLus ? String(plan.nonLus) : icone({ icone: ['...##...', '..####..', '.######.', '.######.', '.######.', '########', '........', '...##...'] })));
    b.setAttribute('aria-label', `${enCours ? `En ce moment : ${enCours.nom}. ` : ''}${suivant ? `À suivre à ${P.heure(suivant.t)} : ${suivant.nom}. ` : ''}Ouvrir le planning${plan.nonLus ? `, ${plan.nonLus} nouveauté(s)` : ''}`);
  }
  function annonce(t, l, rappel) {
    if (!rappel) { const h = P.heure(Math.floor(P.maintenant())); plan.notes = [...l.map(x => ({ h, x })), ...plan.notes].slice(0, 6); plan.nonLus += l.length; } majSuite(); son.joue(rappel ? 'affiche' : 'laurier', 3); navigator.vibrate?.(rappel ? 120 : [120, 80, 120]);
    if (rappel && $('.t-toast')) return; // une modification passe avant un rappel
    $('.t-toast')?.remove(); const n = el('button', { class: 't-toast', role: 'alert', onclick() { n.remove(); planning(); } }, el('b', {}, t), ...l.slice(0, 3).map(x => el('span', {}, x)), l.length > 3 ? el('span', {}, `et ${l.length - 3} autre(s)`) : ''); A.append(n); setTimeout(() => n.remove(), rappel ? 9000 : 20000);
  }
  function planning(pg) { // par pages, sans défilement
    const N = innerHeight < 600 ? 4 : 6, l = plan.l, { indice, enCours: ec } = P.etatPlanning(l), nb = Math.max(1, Math.ceil(l.length / N)); page = Math.max(0, Math.min(nb - 1, pg ?? Math.max(0, indice - 1) / N | 0)); const n = P.maintenant(), neufs = plan.notes; plan.nonLus = 0; majSuite(); $('.t-toast')?.remove();
    const ligne = (e, i) => el('li', { class: e === ec ? 'encours' : i === indice ? 'suivant' : i < indice ? 'passe' : '' }, el('b', {}, P.plage(e)), el('span', {}, e.nom), el('small', {}, e === ec ? 'en cours' : i === indice ? P.dans(e, n) : ''));
    const nav = nb > 1 ? el('div', { class: 't-pages' }, el('button', { class: 'bouton discret', disabled: page ? null : '', 'aria-label': 'Page précédente', onclick: () => planning(page - 1) }, el('span', { class: 'jalon g' })), el('span', {}, `${page + 1} sur ${nb}`), el('button', { class: 'bouton discret', disabled: page < nb - 1 ? null : '', 'aria-label': 'Page suivante', onclick: () => planning(page + 1) }, el('span', { class: 'jalon d' }))) : '';
    const anim = !$('.t-planning'); feuille('Planning', el('div', { class: 't-planning' + (anim ? '' : ' fixe') }, l.length ? el('ol', {}, l.slice(page * N, page * N + N).map((e, i) => ligne(e, i + page * N))) : el('p', {}, "Le planning est vide pour l'instant."), nav, el('section', { class: 't-notes' }, el('h3', {}, 'Notifications'), neufs.length ? el('ul', {}, neufs.slice(0, innerHeight < 600 ? 1 : 3).map(x => el('li', {}, el('b', {}, x.h), x.x))) : el('p', { class: 'note' }, 'Aucun changement.')), el('p', { class: 'note' }, plan.perdu ? 'Hors ligne : ce planning peut être ancien.' : `Vérifié à ${new Date(plan.lu).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`)));
  }
  function ferme() { page = null; cam?.stop(); cam = null; $('.voile')?.remove(); if (habits && !enSuite) { habits = false; fiche(); } }

  function feuille(t, ...c) { const pg = page, muette = !!$('.t-planning'); enSuite = true; ferme(); enSuite = false; page = pg; const b = el('button', { class: 'bouton cr-ferme', 'aria-label': 'Fermer', title: 'Fermer', onclick: ferme }, icone({ icone: ['........', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '........'] })), v = el('div', { class: 'voile', onclick: e => e.target === v && ferme() }, el('section', { class: 'panneau feuille-t', role: 'dialog', 'aria-modal': 'true', 'aria-label': t }, el('h2', {}, t), ...c, b)); A.append(v); (v.querySelector('.bouton:not(:disabled)') || b).focus({ preventScroll: true }); if (!muette) son.joue('tic'); }
  // scanner intégré : la récompense arrive dans cette fiche, sans ouvrir d'autre onglet
  function scanne() {
    const etatScan = el('p', { role: 'status' }, 'Autorise la caméra pour scanner.'), video = el('video', { class: 't-video', playsinline: '', muted: '', disablepictureinpicture: '', disableremoteplayback: '', tabindex: -1, 'aria-hidden': 'true' }), vue = el('canvas', { class: 't-vue', width: 8, height: 8, role: 'img', 'aria-label': 'Image de la caméra' }); video.muted = true; video.controls = false;
    feuille('Scanner', el('div', { class: 't-viseur' }, video, vue), etatScan); if (!X.possible()) { etatScan.textContent = "Ce navigateur ne donne pas accès à la caméra. Ouvre le site dans Safari ou Chrome."; return; }
    const moi = cam = X.camera(video, vue, async t => {
      const l = X.lien(t); if (!l) { const v = litEpc(t); if (v && cam === moi) { navigator.vibrate?.(60); return paiement(v); } etatScan.textContent = "Ce QR code ne vient pas du jeu."; return; } if (cam !== moi) return; navigator.vibrate?.(60); ferme(); son.demarre();
      if (l.c) { await carte(nettoie(l.c)); if (!s) return portail('Cette carte ne correspond à aucun personnage.'); if (gain) await applique(gain); if (don) await tresor(don); const k = await recoitCadeau(); fiche(); return k?.(); }
      if (!s) { gain = l.g; don = l.x; cadeau = l.d; return portail(''); } if (l.d) { cadeau = l.d; const k = await recoitCadeau(); fiche(); return k?.(); } if (l.x) await tresor(l.x); else await applique(l.g); fiche();
    });
    moi.pret.then(() => { if (cam === moi) etatScan.textContent = s ? 'Vise un QR code du jeu : sur un écran ou sur une carte.' : 'Vise le QR code au dos de ta carte.'; }, e => { if (cam !== moi) return; moi.stop(); $('.t-viseur')?.remove(); etatScan.textContent = e.name === 'NotAllowedError' ? "La caméra est bloquée pour ce site. Autorise-la dans les réglages du navigateur, puis recharge la page." : e.name === 'NotFoundError' ? "Aucune caméra n'a été trouvée." : "La caméra ne répond pas. Ferme les autres applications qui l'utilisent, puis réessaie."; });
  }
  // un QR code de virement (le don) scanné avec la fiche : la fiche ne paie pas, elle dit d'ouvrir l'appli de sa banque et rappelle le virement
  function paiement(v) {
    const r = (t, x) => x ? el('div', {}, el('dt', {}, t), el('dd', {}, x)) : '', copie = el('button', { type: 'button', class: 'bouton', async onclick() { try { await navigator.clipboard.writeText(v.iban); copie.textContent = 'IBAN copié'; } catch { copie.textContent = groupes(v.iban); } } }, "Copier l'IBAN");
    feuille('Paiement', el('div', { class: 't-paie' }, el('p', {}, "C'est un QR code de paiement : ta fiche ne paie pas. Ouvre l'appli de ta banque et scanne ce même QR code avec elle, le virement se remplit tout seul."),
      el('dl', {}, r('IBAN', iban(v.iban)), r('Bénéficiaire', v.nom), r('Montant', v.montant ? euros(v.montant) : 'Au choix'), r('Communication', v.libelle)), copie));
  }
  function menu() {
    ferme(); const p = D.parId[s.id], e = etat(p.id), item = (t, f) => el('button', { class: 'bouton discret', onclick: f }, t);
    const v = el('div', { class: 'voile', onclick: x => x.target === v && ferme() }, el('nav', { class: 't-menu', 'aria-label': 'Informations' },
      item('Planning', () => planning()), item('Scanner', scanne), item('Mon QR code', monCode), item(mot('garderobe'), () => garderobe()),
      item('Mouvements spéciaux', () => { const nb = nbSpeciaux(niveau(e.xp)); feuille('Mouvements spéciaux', el('ol', { class: 't-spe' }, speciaux(p).map((x, i) => el('li', { class: i < nb ? 'oui' : 'non' }, el('b', {}, x.nom), el('span', {}, x.texte), i < nb ? '' : el('small', {}, `Se gagne au niveau ${D.config.niveaux_speciaux[i]}`)))), el('p', { class: 'note' }, "Dans l'arène, la jauge divine a un niveau par mouvement. Plus tu la remplis, plus il est puissant.")); }),
      item('Palmarès', () => feuille('Palmarès', el('dl', { class: 't-bilan' }, [['Combats', e.combats], ['Victoires', e.victoires], ['Série en cours', e.serie], ['Meilleure série', e.record], ['Tournois gagnés', e.tournois], ['Expérience', e.xp], ['Lauriers', `${D.succes.filter(u => aSucces(e, u.id)).length} sur ${D.succes.length}`]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, String(b))))))),
      item(son.estMuet() ? 'Activer le son' : 'Couper le son', () => { son.coupe(!son.estMuet()); ferme(); }), el('button', { class: 'rond', 'aria-label': 'Fermer le menu', onclick: ferme }, icone({ icone: ['........', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '........'] }))));
    A.append(v); son.joue('tic');
    // le × se pose exactement sur le i, quelle que soit la taille ou l'orientation de l'écran
    const x = v.querySelector('.rond'), pose = () => { const i = $('.t-info')?.getBoundingClientRect(), f = v.getBoundingClientRect(); if (!x.isConnected || !i) return removeEventListener('resize', pose); x.style.cssText = `left:${i.left - f.left}px;top:${i.top - f.top}px;width:${i.width}px;height:${i.height}px`; }; pose(); addEventListener('resize', pose);
  }
  // le prénom est demandé avant de montrer le QR code : c'est lui qui le porte jusqu'à l'arène
  function monPrenom() {
    const err = el('p', { class: 'erreur', role: 'alert' }), inp = el('input', { class: 't-prenom', id: 'prenom', type: 'text', maxlength: 24, autocomplete: 'given-name', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'go', value: prenoms.de(s.id) });
    feuille('Ton prénom', el('form', { class: 't-prenoms', onsubmit(e) { e.preventDefault(); if (!prenoms.propre(inp.value)) { err.textContent = 'Écris ton prénom, avec des lettres.'; inp.focus(); return; } prenoms.pose(s.id, inp.value); inp.blur(); $('.t-niveau .prenom')?.remove(); $('.t-niveau')?.prepend(prenom(D.parId[s.id])); monCode(); } },
      el('label', { for: 'prenom' }, "L'arène l'affiche quand c'est à toi de jouer."), inp, err, el('button', { class: 'bouton' }, 'Voir mon QR code'))); inp.focus();
  }
  async function monCode() { if (!prenoms.de(s.id)) return monPrenom(); // déconnexion cachée : garder le doigt sur le code deux secondes
    let m; const sortie = el('button', { class: 'bouton discret cache', onclick() { session.garde(s); session.ecrit(null); location.reload(); } }, 'Se déconnecter'), remet = el('button', { class: 'bouton discret cache', async onclick() { // tout effacer de cette fiche sur ce téléphone, avec la clé de l'arène pour qu'on ne rejoue pas la Corne à volonté
      const [{ demandeCle }, T] = await Promise.all([import('./cle.js?v=551'), import('./tresors.js?v=551')]); const k = await demandeCle({ titre: 'Réinitialiser le téléphone', texte: "Efface tout ce que le jeu garde ici : fiches, trésors, progression, réglages, copie hors ligne. La clé de l'arène confirme.", action: 'Effacer', danger: true, toujours: true }); if (!k) return;
      T.efface(s.id); await toutEffacer(); location.replace(location.pathname); } }, 'Réinitialiser le téléphone'), c = el('button', { class: 't-code', 'aria-label': `Ton code : ${s.code.split('').join(' ')}`, onpointerdown() { m = setTimeout(() => { sortie.classList.remove('cache'); remet.classList.remove('cache'); }, 2000); }, oncontextmenu: e => e.preventDefault() }, s.code); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(n, () => clearTimeout(m));
    feuille('Mon QR code', el('div', { class: 't-monqr' }, qr(await lienFiche(s), 'Ton QR code', 'L')), el('button', { type: 'button', class: 't-moi', 'aria-label': `${prenoms.de(s.id)}, changer de prénom`, onclick: monPrenom }, prenoms.de(s.id), icone({ icone: ['.....##.', '....####', '...###.#', '..###.#.', '.###.#..', '##.##...', '#..#....', '###.....'] })), c, el('p', {}, "Montre ce QR code aux portes ou à la caméra de l'arène. Il contient toute ta progression et ta garde-robe. Garde-le pour toi."), el('div', { class: 'cr-actions' }, sortie, remet));
  }
  // les titres : le plus haut obtenu s'affiche sur la fiche
  function titres(p, e) {
    const actuel = titre(p, e), l = [...TITRES].reverse().map(id => D.succes.find(u => u.id === id)).filter(Boolean);
    feuille('Titres', p.legende ? el('p', { class: 't-note' }, `Les légendes portent toujours le titre ${actuel}.`) : '', el('ol', { class: 't-baremes' }, l.map(u => el('li', { class: (aSucces(e, u.id) ? 'oui' : 'non') + (!p.legende && u.titre === actuel ? ' ici' : '') }, el('b', {}, u.titre), el('span', {}, u.texte)))), p.legende ? '' : el('p', { class: 't-note' }, `Sans titre : ${mot('debut')}. Le plus haut titre obtenu s'affiche.`));
  }
  // les niveaux : points d'expérience à atteindre, et ce que chaque niveau donne
  function niveaux(e) {
    const S = D.config.seuils_niveau, n = niveau(e.xp), max = n >= S.length;
    feuille('Niveaux', el('p', { class: 't-note' }, max ? `${e.xp} points d'expérience : niveau maximal.` : `${e.xp} points d'expérience. Encore ${S[n] - e.xp} pour le niveau ${n + 1}.`),
      el('ol', { class: 't-baremes t-niveaux' }, S.map((x, i) => { const v = i + 1, sp = nbSpeciaux(v) > nbSpeciaux(v - 1) && v > 1; return el('li', { class: (v <= n ? 'oui' : 'non') + (v === n ? ' ici' : '') }, el('b', {}, `Niveau ${v}`), el('span', {}, `${x} pts`, ...(sp ? [pic('etoile'), 'Nouveau coup spécial'] : []))); })),
      el('p', { class: 't-note' }, 'Chaque niveau ajoute 1 point à une stat.'));
  }
  function recompense(a, e, p) {
    const n0 = niveau(a.xp), n1 = niveau(e.xp), x = stats(p, n0), y = stats(p, n1), l = [`+${e.xp - a.xp} points d'expérience`]; if (n1 > n0) l.push(`Niveau ${n1} : ${Object.keys(STATS).filter(k => y[k] > x[k]).map(k => `${STATS[k]} +${y[k] - x[k]}`).join(', ')}`); for (let i = nbSpeciaux(n0); i < nbSpeciaux(n1); i++) l.push(`Nouveau mouvement spécial : ${speciaux(p)[i].nom}`); if (cadre(n1) !== cadre(n0)) l.push(`Nouveaux lauriers ${{ argent: "d'argent", or: "d'or" }[cadre(n1)]}`);
    const neufs = D.succes.filter(u => aSucces(e, u.id) && !aSucces(a, u.id)); feuille('Récompense reçue', el('ul', { class: 't-gains' }, l.map(t => el('li', {}, t))), neufs.length ? el('div', { class: 't-neufs' }, neufs.map(u => el('span', { class: 'oui' }, icone(u), u.nom))) : ''); heros.joue('special'); son.joueDes(n1 > n0 ? 'niveau' : 'laurier');
  }
}
