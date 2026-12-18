// Poste d'accueil de l'arène : les joueurs montrent leur QR code à la caméra, la file avance toute seule, et le combat s'affiche sur l'autre écran.
import { init, D, $, el, entete, identifie, champCode, nettoie, telephone, prenom, deuxEcrans, surEcrans } from './commun.js?v=55';
import { ciel } from './ciel.js?v=55';
import { planche } from './sprites.js?v=55';
import { canal } from './ecran.js?v=55';
import { verrouille } from './verrou.js?v=55';
import * as X from './scanner.js?v=55';
import * as son from './son.js?v=55';
await init(); if (telephone) { location.replace('./'); await new Promise(() => { }); } await entete('file'); ciel();
const CLE = `${D.config.jeu.id}.file`, R = { victoires_max: 3, duree_combat: 240, ...D.config.soiree }, ch = canal(), dis = (t, x = {}) => ch.postMessage({ de: 'regie', t, ...x });
const VIDE = { file: [], courant: [], auto: true, reste: false, durees: [], serie: null, debut: 0 };
let S = lit(), E = { etape: null }, vu = 0, page = 0, prets = new Set(), envoi = 0; function lit() { try { return { ...VIDE, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { return { ...VIDE }; } }
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { } dis('file', { ids: S.file.map(x => x.id) }); dessine(); };
addEventListener('storage', e => { if (e.key === CLE) { S = lit(); dessine(); } });
const relie = () => deuxEcrans() && Date.now() - vu < 3500, P = x => D.parId[x.id ?? x];
const tete = p => { const Q = planche(p), c = el('canvas', { width: 24, height: 24, 'aria-hidden': 'true' }); c.getContext('2d').drawImage(Q.repos.images[0], -(Q.ox - 10), -Math.round(Q.oy - 58 * Q.k)); return c; };

// ---------- la file ----------
const moyenne = () => { const l = S.durees.slice(-8); return (l.reduce((a, b) => a + b, 0) + R.duree_combat * 2) / (l.length + 2); };
// secondes avant de jouer, pour la place i (0 = premier)
const attente = i => { const reste = S.courant.length ? Math.max(20, moyenne() - (Date.now() - S.debut) / 1000) : 0; return reste + (i >> 1) * moyenne(); };
const enMots = s => s < 45 ? "c'est bientôt à toi" : `environ ${Math.max(1, Math.round(s / 60))} min`;
const place = i => i === 0 ? '1re place' : `${i + 1}e place`;
function ajoute(r) {
  const p = r.p, i = S.file.findIndex(x => x.id === p.id); if (S.courant.some(x => x.id === p.id)) return dit(p, 'Tu es déjà sur le ring !', 'non');
  if (i >= 0) return dit(p, `Tu es déjà dans la file : ${place(i)}, ${enMots(attente(i))}.`, 'deja');
  S.file.push({ id: p.id, cle: r.cle, abs: 0 }); const n = S.file.length - 1, autre = n % 2 ? P(S.file[n - 1]) : null; garde(); dit(p, `${place(n)} dans la file, ${enMots(attente(n))}.${autre ? ` Contre ${autre.nom}.` : ''}`, 'oui'); avance();
}
const retire = i => { S.file.splice(i, 1); garde(); }, monte = i => { if (i) { [S.file[i - 1], S.file[i]] = [S.file[i], S.file[i - 1]]; garde(); } };
function duel(a, b) { if (!relie() || E.etape !== 'libre') return; envoi = Date.now(); dis('duel', { a, b }); }
function avance(force) { if ((S.auto || force || verrouille()) && S.file.length > 1 && relie() && E.etape === 'libre' && Date.now() - envoi > 1500) duel(S.file[0], S.file[1]); }
const monstre = () => { const m = D.monstres[Math.random() * D.monstres.length | 0]; duel(S.file[0], { id: m.id, ordi: true }); };
ch.onmessage = ({ data: m }) => {
  if (m.de !== 'ecran') return; const neuf = !relie(); vu = Date.now(); if (neuf && m.t !== 'parti') dis('file', { ids: S.file.map(x => x.id) });
  if (m.t === 'parti') { vu = 0; dessine(); return; }
  if (m.etape) { const av = E.etape; E = m; if (m.etape === 'appel' && m.ids.some(i => !S.courant.some(x => x.id === i))) { prets.clear(); S.courant = m.ids.map(i => S.file.find(x => x.id === i) || { id: i, ordi: P(i).type === 'monstre' }); S.file = S.file.filter(x => !m.ids.includes(x.id)); S.debut = Date.now(); garde(); } else if (m.etape === 'combat' && av === 'appel') { S.debut = Date.now(); garde(); } else if (m.etape === 'libre' && S.courant.length && m.t !== 'vie') { S.courant = []; garde(); } }
  if (m.t === 'pret') prets.add(m.id);
  if (m.t === 'absent') { const c = S.courant, la = c.filter(x => !m.ids.includes(x.id) && !x.ordi), non = c.filter(x => m.ids.includes(x.id)).map(x => ({ ...x, abs: (x.abs || 0) + 1 })); S.courant = []; S.file.unshift(...la); for (const x of non) if (x.abs < 2) S.file.splice(Math.min(S.file.length, la.length + 2), 0, x); dit(P(non[0]), non.map(x => `${P(x).nom} ${x.abs < 2 ? 'ne répond pas et passe un tour' : 'sort de la file'}`).join('. ') + '.', 'deja'); garde(); }
  if (m.t === 'annule') { const l = S.courant.filter(x => !x.ordi); S.courant = []; if (verrouille()) S.file.push(...l); else { S.file.unshift(...l); S.auto = false; } garde(); }
  if (m.t === 'fini') { S.durees.push(Math.min(900, (Date.now() - S.debut) / 1000)); S.durees = S.durees.slice(-12); const g = S.courant.find(x => x.id === m.gagnant); S.serie = g && S.serie?.id === g.id ? { id: g.id, n: S.serie.n + 1 } : g ? { id: g.id, n: 1 } : null; if (S.reste && g && !g.ordi && S.serie.n < R.victoires_max && S.file.length) S.file.unshift({ ...g, abs: 0 }); garde(); }
  dessine(); if (E.etape === 'libre') setTimeout(avance, 1200);
};
// les claviers des joueurs marchent aussi quand c'est cette fenêtre qui est active
const utiles = new Set(Object.values(D.config.touches).flatMap(t => Object.values(t).flat())), tape = () => /^(INPUT|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'range'; utiles.add('Escape');
for (const [t, b] of [['keydown', true], ['keyup', false]]) addEventListener(t, e => { if (b && (tape() || e.ctrlKey || e.metaKey) || !utiles.has(e.code)) return; if (relie() && ['appel', 'combat', 'resultat'].includes(E.etape)) { e.preventDefault(); if (!e.repeat) dis('touche', { code: e.code, bas: b }); } }); addEventListener('blur', () => dis('relache'));
const saisie = el('input', { class: 'code', maxlength: 6, spellcheck: 'false', autocomplete: 'off', placeholder: '••••••', 'aria-label': 'Code de la personne' }); let oubli;
champCode(saisie, r => { saisie.value = ''; saisie.blur(); r ? ajoute(r) : dit(null, 'Aucun personnage ne répond à ce code.', 'non'); }); for (const t of ['focus', 'input']) saisie.addEventListener(t, () => { clearTimeout(oubli); oubli = setTimeout(() => { saisie.value = ''; saisie.blur(); }, 12000); });

// ---------- écran de l'arène ----------
async function ouvreEcran() { // sur un deuxième écran si le navigateur sait le trouver
  let x = screenX + 60, y = screenY + 60, w = 1280, h = 760; try { if (screen.isExtended && window.getScreenDetails) { const d = await getScreenDetails(), s = d.screens.find(s => s !== d.currentScreen); if (s) { x = s.availLeft; y = s.availTop; w = s.availWidth; h = s.availHeight; } } } catch { }
  open('arene.html?ecran=1', `${D.config.jeu.id}-arene`, `popup,noopener,left=${x},top=${y},width=${w},height=${h}`);
}

// ---------- caméra ----------
const video = el('video', { class: 't-video', playsinline: '', muted: '', tabindex: -1, 'aria-hidden': 'true' }), vue = el('canvas', { class: 't-vue', width: 8, height: 8, role: 'img', 'aria-label': 'Image de la caméra' }), choix = el('select', { class: 'cache', 'aria-label': 'Caméra' }), rep = el('div', { class: 'rg-rep', role: 'status' }), viseur = el('div', { class: 't-viseur' }, video, vue, el('i', { class: 'rg-mire' })); video.muted = true;
let cam = null, occupe = false, dernier = '', quand = 0, efface;
const REPOS = () => [el('b', {}, 'Montre ton QR code'), el('span', {}, 'Celui de ta carte, ou « Mon code » sur ta fiche')];
function dit(p, t, k) { rep.className = `rg-rep ${k}`; rep.replaceChildren(p ? tete(p) : '', el('b', {}, p ? p.nom : 'Inconnu'), el('span', {}, t)); son.joue(k === 'oui' ? 'laurier' : k === 'deja' ? 'choix' : 'tic'); clearTimeout(efface); efface = setTimeout(() => { rep.className = 'rg-rep'; rep.replaceChildren(...REPOS()); }, 6500); }
async function lu(t) {
  if (!deuxEcrans()) return;
  const n = Date.now(); if (occupe || (t === dernier && n - quand < 5000)) { if (t === dernier) quand = n; return; } dernier = t; quand = n; occupe = true;
  try { const l = X.lien(t); if (!l) dit(null, 'Ce QR code ne vient pas du jeu.', 'non'); else if (l.g) dit(null, 'Ce QR code est une récompense : scanne-le avec ton téléphone.', 'non'); else { const r = await identifie(nettoie(l.c)); r ? ajoute(r) : dit(null, 'Cette carte ne correspond à aucun personnage.', 'non'); } } finally { occupe = false; }
}
async function filme(id) {
  cam?.stop(); if (!X.possible()) { viseur.classList.add('sans'); rep.replaceChildren(el('b', {}, 'Pas de caméra'), el('span', {}, 'Ce navigateur ne donne pas accès à la caméra. Tape les codes ci-dessous.')); return; }
  const moi = cam = X.camera(video, vue, lu, { appareil: id, aPart: true }); viseur.classList.remove('sans');
  moi.pret.then(async () => { if (cam !== moi) return; rep.replaceChildren(...REPOS()); const l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'), ici = video.srcObject?.getVideoTracks()[0]?.getSettings().deviceId; choix.replaceChildren(...l.map((d, i) => el('option', { value: d.deviceId }, d.label.replace(/\s*\([0-9a-f:]+\)$/i, '') || `Caméra ${i + 1}`))); if (ici) choix.value = ici; choix.classList.toggle('cache', l.length < 2); },
    e => { if (cam !== moi) return; moi.stop(); cam = null; viseur.classList.add('sans'); rep.className = 'rg-rep'; rep.replaceChildren(el('b', {}, e.name === 'NotAllowedError' ? 'Caméra bloquée' : e.name === 'NotFoundError' ? 'Aucune caméra' : 'La caméra ne répond pas'), el('span', {}, e.name === 'NotAllowedError' ? "Autorise-la à gauche de l'adresse du site, puis réessaie." : 'Vérifie le branchement, puis réessaie.'), el('button', { class: 'bouton', onclick: () => filme() }, 'Réessayer')); });
} choix.onchange = () => { choix.blur(); filme(choix.value); };

// ---------- affichage ----------
const ring = el('section', { class: 'panneau rg-ring' }), suite = el('section', { class: 'panneau rg-file' }), bascule = (k, t) => el('label', { class: 'rg-opt' }, el('input', { type: 'checkbox', 'data-k': k, onchange(e) { S[k] = e.target.checked; e.target.blur(); garde(); avance(); } }), t);
const options = el('div', { class: 'rangee rg-options orga' }, bascule('auto', 'Enchaîner tout seul'), bascule('reste', `Celleux qui gagnent restent (${R.victoires_max} combats au plus)`));
const poste = [el('section', { class: 'panneau rg-scan' }, viseur, rep, el('div', { class: 'rg-code' }, el('label', {}, 'ou tape ton code', saisie), choix)), el('div', { class: 'rg-droite' }, ring, suite, options)], sans = el('section', { class: 'panneau rg-sans' }, el('h1', {}, 'Un seul écran'), el('p', {}, "La file d'attente a besoin d'un deuxième écran, réglé en « étendre ces affichages ». Elle s'activera toute seule dès qu'il sera branché."), el('p', {}, "Sans lui, chacun·e tape son code directement dans l'arène."), el('a', { class: 'bouton', href: 'arene.html' }, 'Jouer en 1v1'));
const bt = (t, f, d) => el('button', { type: 'button', class: 'bouton' + (d & 1 ? ' discret' : '') + (d & 2 ? ' orga' : ''), onclick(e) { e.currentTarget.blur(); f(); } }, t);
function dessine() {
  if (!deuxEcrans()) return;
  const on = relie(), C = S.courant, T = { appel: 'Iels entrent en scène', combat: E.pause ? 'En pause' : 'Combat en cours', resultat: 'Iels scannent leurs récompenses' };
  const duo = C.length > 1 && el('div', { class: 'rg-duo' }, C.map((x, i) => [i ? el('span', { class: 'vs' }, 'VS') : '', el('span', { class: 'rg-qui' + (prets.has(x.id) || x.ordi || E.etape !== 'appel' ? ' la' : '') }, tete(P(x)), el('span', {}, P(x).nom, prenom(P(x))))]).flat());
  ring.replaceChildren(el('h2', {}, on ? T[E.etape] && C.length ? T[E.etape] : 'Le ring est libre' : "L'écran de l'arène est fermé"), ...(!on ? [el('p', {}, "Ouvre-le, glisse-le sur l'écran de l'arène, puis clique dedans une fois."), el('div', { class: 'rangee' }, bt("Ouvrir l'écran de l'arène", ouvreEcran))]
    : C.length ? [duo, el('div', { class: 'rangee' }, E.etape === 'appel' ? [bt('Commencer', () => dis('passe'), 2), bt("Annuler l'appel", () => dis('renvoie'), 3)] : E.etape === 'combat' ? [bt(E.pause ? 'Reprendre' : 'Pause', () => dis('pause'), 3)] : [bt('Duel suivant', () => dis('passe'), 2)], E.etape !== 'combat' && E.reste ? el('span', {}, `${E.reste} s`) : '')]
      : [el('p', {}, S.file.length > 1 ? 'Le prochain duel est prêt.' : S.file.length ? `${P(S.file[0]).nom} attend quelqu'un à affronter.` : 'Personne dans la file pour le moment.'), el('div', { class: 'rangee' }, S.file.length > 1 ? bt('Appeler le prochain duel', () => avance(1), 2) : '', S.file.length ? bt('Contre un monstre', monstre, 1) : '')]));
  const par = Math.max(1, Math.floor((suite.clientHeight - 70) / 62)), duels = []; for (let i = 0; i < S.file.length; i += 2) duels.push(i); const nb = Math.max(1, Math.ceil(duels.length / par)); page = Math.min(page, nb - 1);
  const qui = i => { const x = S.file[i]; if (!x) return el('span', { class: 'rg-qui personne' }, 'place libre'); return el('span', { class: 'rg-qui' }, tete(P(x)), el('span', {}, P(x).nom, prenom(P(x))), el('button', { type: 'button', class: 'orga', 'aria-label': `Faire passer ${P(x).nom} devant`, disabled: i ? null : '', onclick: () => monte(i) }, '▲'), el('button', { type: 'button', class: 'orga', 'aria-label': `Retirer ${P(x).nom}`, onclick: () => retire(i) }, '✕')); };
  suite.replaceChildren(el('header', {}, el('h2', {}, S.file.length ? `${S.file.length} dans la file` : 'La file est vide'), nb > 1 ? el('div', { class: 'feuillets' }, el('button', { type: 'button', 'aria-label': 'Page précédente', onclick() { page = (page - 1 + nb) % nb; dessine(); } }, '◀'), el('span', {}, `${page + 1} sur ${nb}`), el('button', { type: 'button', 'aria-label': 'Page suivante', onclick() { page = (page + 1) % nb; dessine(); } }, '▶')) : ''), el('ol', {}, duels.slice(page * par, page * par + par).map(i => el('li', {}, el('b', {}, (i >> 1) + 1), qui(i), el('i', {}, 'contre'), qui(i + 1), el('small', {}, enMots(attente(i)).replace("c'est bientôt à toi", 'bientôt'))))));
  for (const c of options.querySelectorAll('input')) c.checked = S[c.dataset.k];
}
function active() { const on = deuxEcrans(); $('#p').classList.toggle('seul', !on); $('#p').replaceChildren(...(on ? poste : [sans])); if (on) { dis('allo'); garde(); filme(); } else { cam?.stop(); cam = null; } } active(); surEcrans(active); setInterval(() => { if (!document.hidden) dessine(); }, 2000); addEventListener('resize', dessine); const veille = () => document.hidden || navigator.wakeLock?.request('screen').catch(() => { }); veille(); document.addEventListener('visibilitychange', veille);
window.regie = { ajoute, lu, etat: () => S };
