// Téléphone : un portail, puis la fiche du joueur. Rien ne défile et rien ne mène ailleurs.
import { formeDe, permise, recoitFormes, mot, qr, D, $, el, etat, niveau, cadre, stats, STATS, titre, aSucces, nbSpeciaux, prenom, teinte, nettoie, identifie, emballe, session, surChangement } from './commun.js?v=77';
import { recoit, lienFiche, plusRecent } from './sceau.js?v=77';
import { ciel } from './ciel.js?v=77';
import { scene } from '../combat/scene.js?v=77';
import { speciaux } from '../combat/speciaux.js?v=77';
import * as son from '../combat/son.js?v=77';
import * as X from './scanner.js?v=77';
import * as P from './planning.js?v=77';
const icone = s => { const n = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); n.setAttribute('viewBox', '0 0 8 8'); n.setAttribute('shape-rendering', 'crispEdges'); n.setAttribute('aria-hidden', 'true'); n.innerHTML = `<path d="${s.icone.flatMap((l, y) => [...l].map((c, x) => c === '#' ? `M${x} ${y}h1v1h-1z` : '')).join('')}"/>`; return n; };
const INFO = ['...##...', '...##...', '........', '..###...', '...##...', '...##...', '..####..', '........'], CARTE = ['###..###', '#.#..#.#', '###..###', '........', '###..#.#', '#.#.#.#.', '###..#.#', '......##'], SCAN = ['###..###', '#......#', '#.####.#', '..#..#..', '..#..#..', '#.####.#', '#......#', '###..###'], LAURIER = ['.#....#.', '##....##', '.##..##.', '#.#..#.#', '##.##.##', '.##..##.', '..####..', '...##...'];
export async function ouvre() {
  document.documentElement.classList.add('tel'); const A = $('#app'), q = new URLSearchParams(location.search), code = nettoie(q.get('c') || '');
  let gain = q.get('g'), don = q.get('x'), cam = null, montre = '', s = session.lit(), message = null, avant = null, heros, ecoute, plan = { l: [], lu: 0, perdu: false, notes: [], nonLus: 0 }, page = null; if (gain || code || don) history.replaceState(null, '', './'); // ni code ni récompense dans l'historique
  if (!s && !code) ciel(null);
  if (code) await carte(code);
  if (s) { if (gain) await applique(gain); if (don) await transforme(don); fiche(); } else portail(code ? 'Cette carte ne correspond à aucun personnage.' : '');

  // plusieurs onglets ouverts : chacun reprend la dernière version de la fiche quand on y revient
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cam) ferme(); return; } const n = session.lit(); if (n?.code !== s?.code) location.reload(); else if (s && $('.t-fiche') && emballe(etat(s.id)) !== montre) fiche(); });

  async function carte(c) { if (s && s.code !== c) message = ['Téléphone déjà pris', `Ce téléphone appartient à ${D.parId[s.id].nom}. Déconnecte-le d'abord pour changer de personnage.`]; else if (!s) s = await connecte(c); }
  async function connecte(c) { const r = await identifie(c); if (!r) return null; const n = { id: r.p.id, code: c, cle: r.cle }; session.ecrit(n); return n; }
  // QR code spécial : la transformation est gardée sur ce téléphone, et part vers l'ordinateur de l'arène avec le QR code de la fiche
  async function transforme(x) {
    don = null; const f = await formeDe(x), p = D.parId[s.id], secret = x.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!f) { message = ['QR code inconnu', "Ce QR code n'ouvre aucune transformation."]; return; } if (!permise(f, s.id)) { message = ["Ce n'est pas pour toi", `${p.nom} ne peut pas prendre la forme « ${f.nom} ».`]; return; }
    if (s.jetons?.includes(secret)) { message = ['Déjà gagnée', `${p.nom} a déjà la forme « ${f.nom} ».`]; return; } s.jetons = [...(s.jetons || []), secret]; session.ecrit(s); await recoitFormes(s.id, secret); message = ['Nouvelle forme', `${f.nom}. ${f.texte || ''} Présente ton QR code aux portes, ou à la caméra de l'arène, pour l'utiliser en combat.`]; son.joueDes('niveau');
  }
  async function applique(g) {
    const a = etat(s.id), r = await recoit(s.id, s.cle, g), p = D.parId[s.id]; if (r !== 'autre') { s.sceau = await plusRecent(s.id, s.cle, s.sceau, g); session.ecrit(s); } // gardé tel quel : c'est lui qui prouve la progression à l'arène
    if (r === 'recu') avant = a; else message = r === 'deja' ? ['Déjà à jour', `${p.nom} a déjà reçu cette récompense.`] : ["Ce n'est pas pour toi", `Cette récompense appartient à un autre personnage. La fiche de ${p.nom} n'a pas changé.`];
  }
  // le portail ouvre sur le scanner ; taper son code reste possible, en second
  function portail(erreur, clavier = !X.possible()) {
    if (!$('.ciel')) ciel(null);
    const err = el('p', { class: 'erreur', role: 'alert' }, erreur), inp = el('input', { class: 'code', id: 'code', maxlength: 6, autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', placeholder: '••••••', enterkeyhint: 'go' });
    const va = async () => { const c = nettoie(inp.value); if (c.length < 6) { err.textContent = 'Un code compte six caractères.'; return; } err.textContent = 'Je cherche ton personnage…'; const n = await connecte(c); if (!n) { err.textContent = "Aucun personnage ne répond à ce code."; inp.select(); return; } son.demarre(); s = n; inp.blur(); if (gain) await applique(gain); if (don) await transforme(don); fiche(); };
    inp.oninput = () => { inp.value = nettoie(inp.value); err.textContent = ''; if (inp.value.length === 6) va(); };
    const invite = gain || don ? 'pour recevoir ta récompense' : 'pour ouvrir ta fiche', autre = (t, i, c, f) => el('button', { type: 'button', class: `bouton t-scan ${c}`, onclick: f }, icone({ icone: i }), t);
    A.className = 't-portail'; A.replaceChildren(el('h1', {}, D.config.jeu.nom), clavier
      ? el('form', { class: 'panneau', onsubmit(e) { e.preventDefault(); va(); } }, el('label', { for: 'code' }, `Entre ton code ${invite}`), inp, err, el('button', { class: 'bouton' }, 'Ouvrir ma fiche'), X.possible() ? autre('Scanner ma carte', SCAN, 'discret', () => portail('')) : '')
      : el('section', { class: 'panneau' }, el('button', { type: 'button', class: 't-vise', 'aria-label': 'Scanner ma carte', onclick: scanne }, icone({ icone: CARTE })), el('p', {}, `Scanne le QR code de ta carte ${invite}.`), err, el('button', { type: 'button', class: 'bouton t-scan', onclick: scanne }, icone({ icone: SCAN }), 'Scanner ma carte'), el('button', { type: 'button', class: 'bouton discret', onclick() { portail('', true); $('#code').focus(); } }, 'Taper mon code')));
  }
  function fiche() {
    cam?.stop(); cam = null; const p = D.parId[s.id], e = etat(p.id), n = niveau(e.xp), S = D.config.seuils_niveau, max = n >= S.length, av = max ? 1 : (e.xp - S[n - 1]) / (S[n] - S[n - 1]), st = stats(p, n), k = cadre(n); teinte(document.body, p); document.body.classList.toggle('legende-tel', !!p.legende); document.title = p.nom; montre = emballe(e); heros?.stop();
    const cad = el('button', { class: 't-scene', 'aria-label': `${p.nom}, touche pour voir son mouvement spécial`, onclick() { if (!heros.touche()) return; heros.joue('special'); son.joue('perso', p.son); } });
    const barre = el('i', { style: `width:${av * 100}%` });
    A.className = 't-fiche'; A.replaceChildren(
      el('header', {}, el('h1', {}, p.legende ? D.parId[p.base].nom : p.nom), el('p', {}, titre(p, e)), el('b', { class: 't-niveau', 'data-cadre': k }, prenom(p),  icone({ icone: LAURIER }), `Niveau ${n}`), el('div', { class: 'jauge', role: 'img', 'aria-label': max ? 'Niveau maximal' : `Encore ${S[n] - e.xp} points avant le niveau ${n + 1}` }, barre)),
      el('button', { class: 't-suite', onclick: () => planning() }), cad,
      el('dl', { class: 't-stats' }, Object.keys(STATS).map(c => el('div', {}, el('dt', {}, STATS[c]), el('dd', {}, String(st[c]), st[c] > p.stats[c] ? el('sup', {}, `+${st[c] - p.stats[c]}`) : null)))),
      el('section', { class: 't-lauriers', 'aria-label': 'Accomplissements' }, D.succes.map(u => { const o = aSucces(e, u.id); return el('button', { class: o ? 'oui' : 'non', 'aria-label': `${u.nom}, ${o ? 'obtenu' : 'à obtenir'}`, onclick: () => feuille(u.nom, el('div', { class: 'grosse ' + (o ? 'oui' : 'non') }, icone(u)), el('p', {}, u.texte), el('p', { class: 'note' }, o ? `Obtenu. Donne le titre « ${u.titre} ».` : 'Pas encore obtenu.')) }, icone(u)); })),
      el('div', { class: 't-actions' }, [['rond t-info', 'Informations', menu, INFO], ['rond t-carre', 'Scanner un QR code', scanne, SCAN], ['rond t-carre', 'Mon QR code', monCode, CARTE]].map(([c, t, f, i]) => el('button', { class: c, 'aria-label': t, title: t, onclick: f }, icone({ icone: i })))));
    heros = scene(cad, p); majSuite(); if (!ecoute) { ecoute = true; P.suis({ maj(l, lu, perdu) { Object.assign(plan, { l, lu, perdu: !!perdu }); majSuite(); if (page !== null && $('.t-planning')) planning(page); }, change: c => annonce('Planning mis à jour', c.map(P.phrase)), bientot: e => annonce('Dans cinq minutes', [e.nom], true) }); surChangement(() => session.lit() ? (fiche()) : location.reload()); }
    if (avant) recompense(avant, e, p); else if (message) feuille(message[0], el('p', {}, message[1])); avant = message = null;
  }
  // bandeau « à suivre », toujours visible sur la fiche
  function majSuite() {
    const b = $('.t-suite'); if (!b) return; const { suivant, enCours } = P.etatPlanning(plan.l);
    b.replaceChildren(el('span', { class: 't-quand' }, suivant ? P.heure(suivant.t) : '--:--'), el('span', { class: 't-quoi' }, el('small', {}, suivant ? `À suivre, ${P.dans(suivant)}` : plan.l.length ? 'Fin du programme' : 'Planning'), el('b', {}, suivant ? suivant.nom : enCours ? enCours.nom : plan.perdu ? 'Pas de réseau pour le moment' : 'Chargement…')), el('span', { class: 't-cloche' + (plan.nonLus ? ' neuf' : '') }, plan.nonLus ? String(plan.nonLus) : icone({ icone: ['...##...', '..####..', '.######.', '.######.', '.######.', '########', '........', '...##...'] })));
    b.setAttribute('aria-label', `${suivant ? `À suivre à ${P.heure(suivant.t)} : ${suivant.nom}. ` : ''}Ouvrir le planning${plan.nonLus ? `, ${plan.nonLus} nouveauté(s)` : ''}`);
  }
  function annonce(t, l, rappel) {
    if (!rappel) { const h = P.heure(Math.floor(P.maintenant())); plan.notes = [...l.map(x => ({ h, x })), ...plan.notes].slice(0, 6); plan.nonLus += l.length; } majSuite(); son.joue(rappel ? 'affiche' : 'laurier', 3); navigator.vibrate?.(rappel ? 120 : [120, 80, 120]);
    if (rappel && $('.t-toast')) return; // une modification passe avant un rappel
    $('.t-toast')?.remove(); const n = el('button', { class: 't-toast', role: 'alert', onclick() { n.remove(); planning(); } }, el('b', {}, t), ...l.slice(0, 3).map(x => el('span', {}, x)), l.length > 3 ? el('span', {}, `et ${l.length - 3} autre(s)`) : ''); A.append(n); setTimeout(() => n.remove(), rappel ? 9000 : 20000);
  }
  function planning(pg) { // par pages, sans défilement
    const N = innerHeight < 600 ? 4 : 6, l = plan.l, { indice } = P.etatPlanning(l), nb = Math.max(1, Math.ceil(l.length / N)); page = Math.max(0, Math.min(nb - 1, pg ?? Math.max(0, indice - 1) / N | 0)); const n = P.maintenant(), neufs = plan.notes; plan.nonLus = 0; majSuite(); $('.t-toast')?.remove();
    const ligne = (e, i) => el('li', { class: i < indice - 1 ? 'passe' : i === indice - 1 ? 'encours' : i === indice ? 'suivant' : '' }, el('b', {}, P.heure(e.t)), el('span', {}, e.nom), el('small', {}, i === indice - 1 ? 'en cours' : i === indice ? P.dans(e, n) : ''));
    const nav = nb > 1 ? el('div', { class: 't-pages' }, el('button', { class: 'bouton discret', disabled: page ? null : '', 'aria-label': 'Page précédente', onclick: () => planning(page - 1) }, '◀'), el('span', {}, `${page + 1} sur ${nb}`), el('button', { class: 'bouton discret', disabled: page < nb - 1 ? null : '', 'aria-label': 'Page suivante', onclick: () => planning(page + 1) }, '▶')) : '';
    const anim = !$('.t-planning'); feuille('Planning', el('div', { class: 't-planning' + (anim ? '' : ' fixe') }, l.length ? el('ol', {}, l.slice(page * N, page * N + N).map((e, i) => ligne(e, i + page * N))) : el('p', {}, "Le planning est vide pour l'instant."), nav, el('section', { class: 't-notes' }, el('h3', {}, 'Notifications'), neufs.length ? el('ul', {}, neufs.slice(0, innerHeight < 600 ? 1 : 3).map(x => el('li', {}, el('b', {}, x.h), x.x))) : el('p', { class: 'note' }, 'Aucun changement.')), el('p', { class: 'note' }, plan.perdu ? 'Hors ligne : ce planning peut être ancien.' : `Vérifié à ${new Date(plan.lu).toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`)));
  }
  function ferme() { page = null; cam?.stop(); cam = null; $('.voile')?.remove(); }
  function feuille(t, ...c) { const pg = page, muette = !!$('.t-planning'); ferme(); page = pg; const b = el('button', { class: 'bouton', onclick: ferme }, 'Fermer'), v = el('div', { class: 'voile', onclick: e => e.target === v && ferme() }, el('section', { class: 'panneau feuille-t', role: 'dialog', 'aria-modal': 'true', 'aria-label': t }, el('h2', {}, t), ...c, b)); A.append(v); b.focus({ preventScroll: true }); if (!muette) son.joue('tic'); }
  // scanner intégré : la récompense arrive dans cette fiche, sans ouvrir d'autre onglet
  function scanne() {
    const etatScan = el('p', { role: 'status' }, 'Autorise la caméra pour scanner.'), video = el('video', { class: 't-video', playsinline: '', muted: '', disablepictureinpicture: '', disableremoteplayback: '', tabindex: -1, 'aria-hidden': 'true' }), vue = el('canvas', { class: 't-vue', width: 8, height: 8, role: 'img', 'aria-label': 'Image de la caméra' }); video.muted = true; video.controls = false;
    feuille('Scanner', el('div', { class: 't-viseur' }, video, vue), etatScan); if (!X.possible()) { etatScan.textContent = "Ce navigateur ne donne pas accès à la caméra. Ouvre le site dans Safari ou Chrome."; return; }
    const moi = cam = X.camera(video, vue, async t => {
      const l = X.lien(t); if (!l) { etatScan.textContent = "Ce QR code ne vient pas du jeu."; return; } if (cam !== moi) return; navigator.vibrate?.(60); ferme(); son.demarre();
      if (l.c) { await carte(nettoie(l.c)); if (!s) return portail('Cette carte ne correspond à aucun personnage.'); if (gain) await applique(gain); if (don) await transforme(don); return fiche(); }
      if (!s) { gain = l.g; don = l.x; return portail(''); } if (l.x) await transforme(l.x); else await applique(l.g); fiche();
    });
    moi.pret.then(() => { if (cam === moi) etatScan.textContent = s ? "Vise le QR code affiché sur l'ordinateur." : 'Vise le QR code au dos de ta carte.'; }, e => { if (cam !== moi) return; moi.stop(); $('.t-viseur')?.remove(); etatScan.textContent = e.name === 'NotAllowedError' ? "La caméra est bloquée pour ce site. Autorise-la dans les réglages du navigateur, puis recharge la page." : e.name === 'NotFoundError' ? "Aucune caméra n'a été trouvée." : "La caméra ne répond pas. Ferme les autres applications qui l'utilisent, puis réessaie."; });
  }
  function menu() {
    ferme(); const p = D.parId[s.id], e = etat(p.id), item = (t, f) => el('button', { class: 'bouton discret', onclick: f }, t);
    const v = el('div', { class: 'voile', onclick: x => x.target === v && ferme() }, el('nav', { class: 't-menu', 'aria-label': 'Informations' },
      item('Planning', () => planning()), item('Mon QR code', monCode),
      item('Mouvements spéciaux', () => { const nb = nbSpeciaux(niveau(e.xp)); feuille('Mouvements spéciaux', el('ol', { class: 't-spe' }, speciaux(p).map((x, i) => el('li', { class: i < nb ? 'oui' : 'non' }, el('b', {}, x.nom), el('span', {}, x.texte), i < nb ? '' : el('small', {}, `Se gagne au niveau ${D.config.niveaux_speciaux[i]}`)))), el('p', { class: 'note' }, "Dans l'arène, la jauge divine a un niveau par mouvement. Plus tu la remplis, plus il est puissant.")); }),
      item('Palmarès', () => feuille('Palmarès', el('dl', { class: 't-bilan' }, [['Combats', e.combats], ['Victoires', e.victoires], ['Série en cours', e.serie], ['Meilleure série', e.record], ['Tournois gagnés', e.tournois], ['Expérience', e.xp], ['Lauriers', `${D.succes.filter(u => aSucces(e, u.id)).length} sur ${D.succes.length}`]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, String(b))))))),
      item(son.estMuet() ? 'Activer le son' : 'Couper le son', () => { son.coupe(!son.estMuet()); ferme(); }), el('button', { class: 'rond', 'aria-label': 'Fermer le menu', onclick: ferme }, icone({ icone: ['........', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '........'] }))));
    A.append(v); son.joue('tic');
    // le × se pose exactement sur le i, quelle que soit la taille ou l'orientation de l'écran
    const x = v.querySelector('.rond'), pose = () => { const i = $('.t-info')?.getBoundingClientRect(), f = v.getBoundingClientRect(); if (!x.isConnected || !i) return removeEventListener('resize', pose); x.style.cssText = `left:${i.left - f.left}px;top:${i.top - f.top}px;width:${i.width}px;height:${i.height}px`; }; pose(); addEventListener('resize', pose);
  }
  function monCode() { // déconnexion cachée : garder le doigt sur le code deux secondes
    let m; const sortie = el('button', { class: 'bouton discret cache', onclick() { session.ecrit(null); location.reload(); } }, 'Se déconnecter'), c = el('button', { class: 't-code', 'aria-label': `Ton code : ${s.code.split('').join(' ')}`, onpointerdown() { m = setTimeout(() => sortie.classList.remove('cache'), 2000); }, oncontextmenu: e => e.preventDefault() }, s.code); for (const n of ['pointerup', 'pointerleave', 'pointercancel']) c.addEventListener(n, () => clearTimeout(m));
    feuille('Mon QR code', el('div', { class: 't-monqr' }, qr(lienFiche(s), 'Ton QR code', 'L')), c, el('p', {}, "Montre ce QR code aux portes ou à la caméra de l'arène. Il contient toute ta progression. Garde-le pour toi."), sortie);
  }
  function recompense(a, e, p) {
    const n0 = niveau(a.xp), n1 = niveau(e.xp), x = stats(p, n0), y = stats(p, n1), l = [`+${e.xp - a.xp} points d'expérience`]; if (n1 > n0) l.push(`Niveau ${n1} : ${Object.keys(STATS).filter(k => y[k] > x[k]).map(k => `${STATS[k]} +${y[k] - x[k]}`).join(', ')}`); for (let i = nbSpeciaux(n0); i < nbSpeciaux(n1); i++) l.push(`Nouveau mouvement spécial : ${speciaux(p)[i].nom}`); if (cadre(n1) !== cadre(n0)) l.push(`Nouveaux lauriers ${{ argent: "d'argent", or: "d'or" }[cadre(n1)]}`);
    const neufs = D.succes.filter(u => aSucces(e, u.id) && !aSucces(a, u.id)); feuille('Récompense reçue', el('ul', { class: 't-gains' }, l.map(t => el('li', {}, t))), neufs.length ? el('div', { class: 't-neufs' }, neufs.map(u => el('span', { class: 'oui' }, icone(u), u.nom))) : ''); heros.joue('special'); son.joueDes(n1 > n0 ? 'niveau' : 'laurier');
  }
}
