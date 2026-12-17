import { init, D, $, el, entete, etat, niveau, cadre, stats, STATS, titre, aSucces, encadre, teinte, qr, lienFiche, nettoie, fusionne, surChangement } from './commun.js';
import { ciel } from './ciel.js';
import { anime } from './sprites.js';
import { joue } from './son.js';
await init(); await entete('fiche');
const q = new URLSearchParams(location.search), code = nettoie(q.get('code') || ''), p = D.parCode[code], F = $('#fiche');
if (!p) { ciel(); F.className = 'page'; F.append(el('section', { class: 'panneau' }, el('h2', {}, 'Fiche introuvable'), el('p', {}, code ? `Aucun personnage ne répond au code ${code}. Vérifie les six caractères.` : 'Il manque le code du personnage.'), el('p', {}, el('a', { class: 'bouton', href: 'index.html' }, 'Entrer un code')))); }
else {
  fusionne(code, q.get('p')); teinte(document.body, p); ciel(p); document.title = `${p.nom}, ${code}`;
  const FEUILLE = 'M3 21C1 13 4 5 11 2c-2 3-2 5-1 7-3-1-4 1-4 3 2-1 4 0 5 2-3 0-4 1-5 3 2-1 4 0 5 1-3 2-5 3-8 3zm18 0c2-8-1-16-8-19 2 3 2 5 1 7 3-1 4 1 4 3-2-1-4 0-5 2 3 0 4 1 5 3-2-1-4 0-5 1 3 2 5 3 8 3z';
  let heros, vu;
  const rendu = () => {
    const e = etat(code), n = niveau(e.xp), S = D.config.seuils_niveau, k = cadre(n), st = stats(p, n), max = n >= S.length, av = max ? 1 : (e.xp - S[n - 1]) / (S[n] - S[n - 1]);
    // l'adresse contient la progression : actualiser ou mettre en favori ne perd rien
    history.replaceState(null, '', lienFiche(code));
    heros?.stop(); const cv = el('canvas', { class: 'heros', 'aria-label': `${p.nom}, dessin animé en pixels`, onclick() { heros.joue('special'); joue('perso', p.son); } });
    const cad = el('section', { class: 'cadre' }, cv, el('div', { class: 'socle' }, el('h1', { class: 'nom' }, p.nom), el('p', {}, p.titre), p.nom_reel ? el('p', { class: 'note' }, `Joué par ${p.nom_reel}`) : null)); encadre(cad, k);
    const neuf = (c, t) => vu && c ? 'panneau neuf' : 'panneau';
    F.replaceChildren(
      el('div', { class: 'tete' }, el('span', { class: 'identifiant' }, code), el('span', {}, `${titre(p, e)}, cadre ${{ bronze: 'de bronze', argent: "d'argent", or: "d'or" }[k]}`)),
      el('div', { class: 'corps' }, cad, el('section', { class: 'panneau partage' }, qr(lienFiche(code)), el('div', {}, el('p', {}, 'Ce QR code ouvre ta fiche avec ta progression actuelle.'), el('a', { class: 'bouton', href: `arene.html?j1=${code}` }, "Entrer dans l'arène")))),
      el('div', { class: 'corps' },
        el('section', { class: neuf(vu?.xp !== e.xp) }, el('h2', {}, `Niveau ${n}`), el('div', { class: 'jauge', style: 'margin:.6rem 0 .3rem', role: 'progressbar', 'aria-valuenow': Math.round(av * 100), 'aria-label': 'Progression vers le niveau suivant' }, el('i', { style: `width:${av * 100}%` })), el('p', { class: 'note' }, max ? `${e.xp} points d'expérience, niveau maximal` : `${e.xp} points d'expérience, encore ${S[n] - e.xp} avant le niveau ${n + 1}`),
          el('dl', { class: 'stats' }, Object.keys(STATS).flatMap(s => [el('dt', {}, STATS[s]), el('dd', {}, el('span', { class: 'pips', 'aria-hidden': 'true' }, Array.from({ length: 12 }, (_, i) => el('i', { class: i < p.stats[s] ? 'b' : i < st[s] ? 'p' : '' })))), el('dd', {}, String(st[s]))])), n > 1 ? el('p', { class: 'note', style: 'margin-top:.6rem' }, 'En or, les points gagnés dans l\'arène.') : null),
        el('section', { class: 'panneau' }, el('h2', {}, p.special.nom), el('p', { style: 'margin-top:.5rem' }, p.special.texte), el('p', { class: 'note' }, `${p.type === 'dieu' ? 'Domaine' : 'Origine'} : ${p.domaine.toLowerCase().replace(/^fils de (.)/, (m, x) => 'fils de ' + x.toUpperCase())}`)),
        el('section', { class: 'panneau' }, el('h2', {}, 'Palmarès'), el('p', { class: 'bilan', style: 'margin-top:.5rem' }, ...(e.combats ? [`${e.victoires} victoire${e.victoires > 1 ? 's' : ''} sur ${e.combats} combat${e.combats > 1 ? 's' : ''}`, `Meilleure série : ${e.record}`, `Tournois gagnés : ${e.tournois}`] : ["Aucun combat pour l'instant. L'arène t'attend."]).map(t => el('span', {}, t))),
          el('ul', { class: 'lauriers' }, D.succes.map(s => { const o = aSucces(e, s.id), li = el('li', { class: (o ? 'oui' : 'non') + (o && vu && !aSucces(vu, s.id) ? ' neuf' : '') }); li.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${FEUILLE}"/></svg>`; li.append(el('span', {}, el('b', {}, s.nom), el('br'), s.texte)); return li; })))));
    heros = anime(cv, p); if (vu && e.xp > vu.xp) { heros.joue('special'); joue('laurier'); } vu = e;
  };
  rendu(); surChangement(rendu); // l'arène a écrit un résultat : la fiche se redessine toute seule
  addEventListener('pageshow', e => e.persisted && rendu());
}
