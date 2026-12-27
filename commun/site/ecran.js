// L'arène quand les portes sont ouvertes sur l'autre écran (page-portes.js) : les deux fenêtres se parlent par un canal du navigateur.
import { mot, D, $, el, etat, niveau, prenom, rivalite, deuxEcrans, surEcrans } from './commun.js?v=517';
import { anime } from '../combat/sprites.js?v=517';
import { installe } from './verrou.js?v=517';
import { canal, ouvrePortes } from './portes.js?v=517';
import { seuil } from './seuil.js?v=517';
import * as son from '../combat/son.js?v=517';
import { suis, etatPlanning, dans, heure } from './planning.js?v=517';
import { bandeau, dEnsuite } from './ensuite.js?v=517';
import * as MN from './manettes.js?v=517';
export function ouvre(A) {
  const ch = canal(), S = { appel: 90, scan: 40, ...D.config.soiree }, dit = (t, x = {}) => ch.postMessage({ de: 'ecran', t, ...x }); let etape = 'libre', ids = [], file = [], plan = [], fin = null, passe = false, depuis = Date.now(), tours = 0, reste = 0, films = [], vues = Date.now(), seules = false; // seules : plus de nouvelles des portes
  const V = el('div', { class: 'ec-voile' }), barre = el('div', { class: 'ec-bas cache' }); document.body.append(barre); $('#scene').append(V);
  const vide = () => { films.forEach(f => f.stop()); films = []; V.replaceChildren(); V.className = 'ec-voile'; };
  const B = bandeau(), LIBRE = 'Présente-toi aux portes !', duo = () => [D.parId[file[0]], D.parId[file[1]], file.length ? LIBRE : `La place est libre. ${LIBRE}`], suit = () => !seules && ['appel', 'combat'].includes(etape) ? B.montre(...duo()) : B.cache();
  const va = e => { etape = e; depuis = Date.now(); suit(); dit('etat', photo()); }, photo = () => ({ etape, ids, depuis, reste, pause: A.enPause() });
  const paire = (x, y) => [D.parId[x], y && D.parId[y]], nom = p => [p.nom, prenom(p)];

  // ---------- personne sur le ring : la file et le programme ----------
  function libre() {
    if (etape !== 'libre') return; if (!deuxEcrans()) { location.replace('arene.html'); return; }
    if (seules) { vide(); V.classList.add('ec-libre'); const b = (t, d, f) => el('button', { type: 'button', class: `bouton${d}`, onclick: f }, t); V.append(el('section', {}, el('h2', {}, mot('portes_fermees')), el('p', {}, "Rouvre-les sur l'autre écran pour accueillir la file d'attente, ou joue directement ici."), el('div', { class: 'rangee' }, b(mot('portes_ouvrir'), '', () => ouvrePortes('1v1')), b(mot('portes_sans'), ' discret', () => location.replace('arene.html'))))); return; }
    vide(); V.classList.add('ec-libre'); const { suivant, enCours } = etatPlanning(plan), duels = []; for (let i = 0; i < file.length && duels.length < 5; i += 2) duels.push(paire(file[i], file[i + 1]));
    V.append(el('section', {}, el('h2', {}, duels.length ? 'Prochains combats' : mot('arene_attend')), duels.length ? el('ol', {}, duels.map(([a, b]) => el('li', {}, el('span', {}, ...nom(a)), el('i', {}, 'contre'), b ? el('span', {}, ...nom(b)) : el('span', { class: 'qui' }, 'toi ?')))) : el('p', {}, "Présente-toi aux portes avec le QR code de ta fiche, sur ton téléphone."), file.length > 10 ? el('p', {}, `et ${file.length - 10} personnes ensuite`) : ''),
      plan.length ? el('footer', {}, enCours ? el('span', {}, `En ce moment : ${enCours.nom}${enCours.fin ? `, jusqu'à ${heure(enCours.fin)}` : ''}`) : '', suivant ? el('span', {}, `${heure(suivant.t)}  ${suivant.nom}, ${dans(suivant)}`) : '') : '');
  }
  // ---------- appel : chacun prend son clavier et appuie sur Attaque ----------
  async function appel(d) {
    ids = [d.a.id, d.b.id]; const moi = ++tours, pret = [false, !!d.b.ordi], lache = [false, false]; passe = false; A.prepare(); [0, 1].forEach(i => A.vide(i));
    A.source[0] = A.source[0].startsWith('ordi') ? 'gauche' : A.source[0]; A.source[1] = d.b.ordi ? 'ordi-heros' : A.source[1].startsWith('ordi') ? 'droite' : A.source[1]; A.ordi[0] = A.ordi[1] = null; A.cles[0] = d.a.cle; A.place(0, D.parId[d.a.id]); A.cles[1] = d.b.ordi ? null : d.b.cle; A.place(1, D.parId[d.b.id]); A.majSources();
    vide(); V.className = 'ec-voile entracte ec-appel'; const r = rivalite(...ids), n = el('b', { class: 'compte' }), K = [0, 1].map(i => { const p = D.parId[ids[i]], c = el('canvas'), e = el('p', { class: 'pret' }), s = A.source[i], t = s.startsWith('ordi') ? '' : s.startsWith('pad') ? `Bouton ${(navigator.getGamepads?.()[+s.slice(3)] && MN.boutons(navigator.getGamepads()[+s.slice(3)]).bas) || 'A'}` : `Touche ${A.T[s].libelle[1]}`; films.push(anime(c, p, 'repos')); return { e, t, n: el('div', { class: 'coin' }, c, el('h2', {}, p.nom), prenom(p), p.type === 'monstre' ? '' : el('p', {}, `Niveau ${niveau(etat(p.id).xp)}`), e) }; });
    V.append(K[0].n, el('div', { class: 'milieu' }, el('h2', {}, r ? r.annonce : 'À vous !'), el('p', {}, 'Venez à l’arène'), n, el('p', {}, 'secondes')), K[1].n); va('appel'); son.joue('affiche'); const maj = () => K.forEach((k, i) => { k.e.textContent = pret[i] ? 'Prêt·e !' : `${k.t} : je suis là`; k.e.classList.toggle('oui', pret[i]); }); maj(); setTimeout(() => moi === tours && son.joue('perso', D.parId[ids[0]].son), 900); setTimeout(() => moi === tours && etape === 'appel' && son.joue('perso', D.parId[ids[1]].son), 2600);
    for (let ms = S.appel * 1000; ms > 0 && !pret.every(Boolean) && !passe; ms -= 50) { const s = Math.ceil(ms / 1000); if (reste !== s) { reste = s; n.textContent = s; if (s <= 5) son.joue('tic'); } [0, 1].forEach(i => { if (pret[i]) return; const a = A.commande(i, 0).attaque; if (!a) lache[i] = true; else if (lache[i]) { pret[i] = true; son.joue('choix'); maj(); dit('pret', { id: ids[i] }); } }); await new Promise(f => setTimeout(f, 50)); if (moi !== tours) return; }
    if (!passe && !pret.every(Boolean)) { const abs = ids.filter((x, i) => !pret[i]); dit('absent', { ids: abs, ids2: ids }); finit(); return; }
    if (!passe) await new Promise(f => setTimeout(f, 500)); if (moi !== tours) return; vide(); fin = null; va('combat'); await A.combattre(); if (moi !== tours) return; if (!fin) { dit('annule', { ids }); finit(); return; } await recompenses(moi);
  }
  // ---------- résultat : le temps de scanner les QR codes, puis place aux suivants ----------
  async function recompenses(moi) {
    passe = false; va('resultat'); dit('fini', { ids, gagnant: ids[fin.g], gains: fin.gains }); const n = el('b', {}), suite = el('span', { class: 'ec-suite' }), ok = [false, A.source[1].startsWith('ordi')], lache = [false, false]; barre.replaceChildren(suite, el('span', {}, 'Place libérée dans ', n, ' s')); barre.classList.remove('cache'); let dite = null;
    for (let ms = (fin.gains ? S.scan : 12) * 1000; ms > 0 && !passe && !ok.every(Boolean); ms -= 100) { reste = Math.ceil(ms / 1000); n.textContent = reste; const cle = file.slice(0, 2).join(); if (cle !== dite) { dite = cle; suite.replaceChildren(...file.length ? dEnsuite(...duo()) : ['Encore envie de jouer ? Repasse par les portes']); } if (ms < (S.scan - 8) * 1000) [0, 1].forEach(i => { const c = A.commande(i, 0).attaque; if (!c) lache[i] = true; else if (lache[i]) ok[i] = true; }); await new Promise(f => setTimeout(f, 100)); if (moi !== tours) return; } finit();
  }
  function finit() { tours++; barre.classList.add('cache'); vide(); ids = []; reste = 0; A.prepare(); if (A.source[1].startsWith('ordi')) A.source[1] = 'droite'; [0, 1].forEach(i => A.vide(i)); A.majSources(); va('libre'); libre(); }

  ch.onmessage = ({ data: m }) => {
    if (m.de !== 'portes') return; vues = m.t === 'parti' ? 0 : Date.now(); if (seules && m.t !== 'parti') { seules = false; libre(); suit(); } if (m.t === 'touche') return A.touche(m.code, m.bas); if (m.t === 'relache') return A.relache();
    if (m.t === 'file') { const c = file.join() !== m.ids.join(); file = m.ids; if (c) libre(); suit(); } else if (m.t === 'duel' && etape === 'libre') appel(m); else if (m.t === 'passe' && ['appel', 'resultat'].includes(etape)) passe = true; else if (m.t === 'renvoie' && etape === 'appel') { dit('annule', { ids }); finit(); } else if (m.t === 'pause' && A.enCombat()) { A.metPause(!A.enPause()); dit('etat', photo()); } else if (m.t === 'allo') dit('etat', photo());
  };
  setInterval(() => { dit('vie', photo()); if (!seules && Date.now() - vues > 7000) { seules = true; libre(); suit(); } }, 1000); addEventListener('pagehide', () => dit('parti')); suis({ maj(l) { const c = JSON.stringify(l) !== JSON.stringify(plan); plan = l; if (c) libre(); }, change() { }, bientot() { } }); setInterval(libre, 30000); addEventListener('donnees', () => { libre(); suit(); }); surEcrans(libre);
  seuil('', "Ici, l'arène. Les portes s'ouvrent sur l'autre écran. Clique pour commencer"); installe();
  const veille = () => document.hidden || navigator.wakeLock?.request('screen').catch(() => { }); veille(); document.addEventListener('visibilitychange', veille); libre(); dit('etat', photo());
  return { resultat(g, gains) { fin = { g, gains }; } };
}
