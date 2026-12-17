// Téléphone : un portail, puis la fiche du joueur. Rien ne défile et rien ne mène ailleurs.
import { D, $, el, etat, niveau, cadre, stats, STATS, titre, aSucces, encadre, teinte, nettoie, identifie, recoit, session, surChangement } from './commun.js';
import { ciel } from './ciel.js';
import { anime } from './sprites.js';
import * as son from './son.js';
const icone = s => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('viewBox', '0 0 8 8'); n.setAttribute('shape-rendering', 'crispEdges'); n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<path d="${s.icone.flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`; return n; };
const MENU = ['........', '.##.###.', '........', '.##.###.', '........', '.##.###.', '........', '........'];
export async function ouvre() {
  document.documentElement.classList.add('tel'); const A = $('#app'), q = new URLSearchParams(location.search), gain = q.get('g'), code = nettoie(q.get('c') || '');
  let s = session.lit(), message = null, avant = null, heros, ecoute; if (gain || code) history.replaceState(null, '', './'); // ni code ni récompense dans l'historique
  ciel(s ? D.parId[s.id] : null);
  if (code) { if (s && s.code !== code) message = ['Déjà connecté', `Ce téléphone appartient à ${D.parId[s.id].nom}. Déconnecte-le d'abord pour changer de personnage.`]; else if (!s) s = await connecte(code); }
  if (s) { if (gain) await applique(gain); fiche(); } else portail(code ? 'Cette carte ne correspond à aucun personnage.' : '');

  async function connecte(c) { const r = await identifie(c); if (!r) return null; const n = { id: r.p.id, code: c, cle: r.cle }; session.ecrit(n); return n; }
  async function applique(g) {
    const a = etat(s.id), r = await recoit(s.id, s.cle, g), p = D.parId[s.id];
    if (r === 'recu') avant = a; else message = r === 'deja' ? ['Déjà à jour', `${p.nom} a déjà reçu cette récompense.`] : ["Ce n'est pas pour toi", `Cette récompense appartient à un autre personnage. La fiche de ${p.nom} n'a pas changé.`];
  }
  function portail(erreur) {
    const err = el('p', { class: 'erreur', role: 'alert' }, erreur), inp = el('input', { class: 'code', id: 'code', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', placeholder: '••••••', enterkeyhint: 'go' });
    const va = async () => { const c = nettoie(inp.value); if (c.length < 6) { err.textContent = 'Un code compte six caractères.'; return; } err.textContent = 'Je cherche ton personnage…'; const n = await connecte(c); if (!n) { err.textContent = "Aucun personnage ne répond à ce code."; inp.select(); return; } son.demarre(); s = n; inp.blur(); $('.ciel').remove(); ciel(D.parId[s.id]); if (gain) await applique(gain); fiche(); };
    inp.oninput = () => { inp.value = nettoie(inp.value); err.textContent = ''; if (inp.value.length === 6) va(); };
    A.className = 't-portail'; A.replaceChildren(el('h1', {}, D.config.jeu.nom), el('form', { class: 'panneau', onsubmit(e) { e.preventDefault(); va(); } }, el('label', { for: 'code' }, gain ? 'Entre ton code pour recevoir ta récompense' : 'Entre ton code'), inp, err, el('button', { class: 'bouton' }, 'Ouvrir ma fiche')));
  }
  function fiche() {
    const p = D.parId[s.id], e = etat(p.id), n = niveau(e.xp), S = D.config.seuils_niveau, max = n >= S.length, av = max ? 1 : (e.xp - S[n - 1]) / (S[n] - S[n - 1]), st = stats(p, n), k = cadre(n); teinte(document.body, p); document.title = p.nom; heros?.stop();
    const cv = el('canvas', { 'aria-label': `${p.nom}, touche pour voir son mouvement spécial`, onclick() { heros.joue('special'); son.joue('perso', p.son); } }), cad = el('section', { class: 'cadre' }, cv); encadre(cad, k);
    const barre = el('i', { style: `width:${av * 100}%` });
    A.className = 't-fiche'; A.replaceChildren(
      el('header', {}, el('h1', {}, p.nom), el('p', {}, p.nom_reel ? `${p.nom_reel}, ${titre(p, e).toLowerCase()}` : titre(p, e)), el('b', {}, `Niveau ${n}`), el('div', { class: 'jauge', role: 'img', 'aria-label': max ? 'Niveau maximal' : `Encore ${S[n] - e.xp} points avant le niveau ${n + 1}` }, barre)),
      cad,
      el('dl', { class: 't-stats' }, Object.keys(STATS).map(c => el('div', {}, el('dt', {}, STATS[c]), el('dd', {}, String(st[c]), st[c] > p.stats[c] ? el('sup', {}, `+${st[c] - p.stats[c]}`) : null)))),
      el('section', { class: 't-lauriers', 'aria-label': 'Accomplissements' }, D.succes.map(u => { const o = aSucces(e, u.id); return el('button', { class: o ? 'oui' : 'non', 'aria-label': `${u.nom}, ${o ? 'obtenu' : 'à obtenir'}`, onclick: () => feuille(u.nom, el('div', { class: 'grosse ' + (o ? 'oui' : 'non') }, icone(u)), el('p', {}, u.texte), el('p', { class: 'note' }, o ? `Obtenu. Donne le titre « ${u.titre} ».` : 'Pas encore obtenu.')) }, icone(u)); })),
      el('button', { class: 'rond', 'aria-label': 'Menu', onclick: menu }, icone({ icone: MENU })));
    heros = anime(cv, p); if (!ecoute) { ecoute = true; surChangement(() => session.lit() ? (fiche()) : location.reload()); }
    if (avant) recompense(avant, e, p); else if (message) feuille(message[0], el('p', {}, message[1])); avant = message = null;
  }
  function ferme() { $('.voile')?.remove(); }
  function feuille(t, ...c) { ferme(); const b = el('button', { class: 'bouton', onclick: ferme }, 'Fermer'), v = el('div', { class: 'voile', onclick: e => e.target === v && ferme() }, el('section', { class: 'panneau feuille-t', role: 'dialog', 'aria-modal': 'true', 'aria-label': t }, el('h2', {}, t), ...c, b)); A.append(v); b.focus({ preventScroll: true }); son.joue('tic'); }
  function menu() {
    ferme(); const p = D.parId[s.id], e = etat(p.id), item = (t, f) => el('button', { class: 'bouton discret', onclick: f }, t);
    const v = el('div', { class: 'voile', onclick: x => x.target === v && ferme() }, el('nav', { class: 't-menu', 'aria-label': 'Menu' },
      item('Mon code', monCode),
      item('Mouvement spécial', () => { feuille(p.special.nom, el('p', {}, p.special.texte), el('p', { class: 'note' }, "Dans l'arène, il se déclenche quand la jauge de faveur est pleine.")); }),
      item('Palmarès', () => feuille('Palmarès', el('dl', { class: 't-bilan' }, [['Combats', e.combats], ['Victoires', e.victoires], ['Série en cours', e.serie], ['Meilleure série', e.record], ['Tournois gagnés', e.tournois], ['Expérience', e.xp], ['Lauriers', `${D.succes.filter(u => aSucces(e, u.id)).length} sur ${D.succes.length}`]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, String(b))))))),
      item(son.estMuet() ? 'Activer le son' : 'Couper le son', () => { son.coupe(!son.estMuet()); ferme(); }), el('button', { class: 'rond', 'aria-label': 'Fermer le menu', onclick: ferme }, icone({ icone: ['........', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '........'] }))));
    A.append(v); son.joue('tic');
  }
  function monCode() { // déconnexion cachée : garder le doigt sur le code deux secondes
    let m; const sortie = el('button', { class: 'bouton discret cache', onclick() { session.ecrit(null); location.reload(); } }, 'Se déconnecter'), c = el('button', { class: 't-code', 'aria-label': `Ton code : ${s.code.split('').join(' ')}`, onpointerdown() { m = setTimeout(() => sortie.classList.remove('cache'), 2000); }, oncontextmenu: e => e.preventDefault() }, s.code); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(n, () => clearTimeout(m));
    feuille('Mon code', c, el('p', {}, "Tape-le sur l'ordinateur pour entrer dans l'arène. Garde-le pour toi."), sortie);
  }
  function recompense(a, e, p) {
    const n0 = niveau(a.xp), n1 = niveau(e.xp), x = stats(p, n0), y = stats(p, n1), l = [`+${e.xp - a.xp} points d'expérience`]; if (n1 > n0) l.push(`Niveau ${n1} : ${Object.keys(STATS).filter(k => y[k] > x[k]).map(k => `${STATS[k]} +${y[k] - x[k]}`).join(', ')}`); if (cadre(n1) !== cadre(n0)) l.push(`Nouveau cadre ${{ argent: "d'argent", or: "d'or" }[cadre(n1)]}`);
    const neufs = D.succes.filter(u => aSucces(e, u.id) && !aSucces(a, u.id)); feuille('Récompense reçue', el('ul', { class: 't-gains' }, l.map(t => el('li', {}, t))), neufs.length ? el('div', { class: 't-neufs' }, neufs.map(u => el('span', { class: 'oui' }, icone(u), u.nom))) : ''); heros.joue('special'); son.joueDes(n1 > n0 ? 'niveau' : 'laurier');
  }
}
