// Créer un personnage en urgence : il reprend les coups, la voix et les forces d'un autre, avec son nom et ses couleurs.
// La page prépare une ligne à coller dans nouveaux.txt sur GitHub. Le code secret reste ici, rien n'est envoyé.
import { nettoie, init, D, $, el, entete, qr, lienCode, empreinte, telephone } from '../site/commun.js?v=550';
import { enferme } from '../site/coffre.js?v=550';
import { ciel } from '../site/ciel.js?v=550';
import { planche } from '../combat/sprites.js?v=550';
import { atelier, jsonDe, constats, boutonCopie, lienSkill } from '../site/atelier-ia.js?v=550';
await init(); if (telephone) { location.replace('./' + location.search); await new Promise(() => { }); } await entete('nouveau'); ciel();
const simple = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''), modeles = () => D.modeles.filter(p => !p.legende);
const champ = (t, n) => el('label', { class: 'no-champ' }, el('span', {}, t), n), texte = (ph, max) => el('input', { type: 'text', placeholder: ph, maxlength: max, autocomplete: 'off', spellcheck: 'false', oninput: maj }), couleur = t => { const i = el('input', { type: 'color', oninput() { i.dataset.mis = '1'; maj(); } }); return { i, n: el('label', { class: 'no-coul' }, i, t) }; };
const nom = texte('Circé', 18), titre = texte("Magicienne d'Ééa", 34), comme = el('select', { onchange() { comme.blur(); depart(); } }), dits = ['En entrant', 'En gagnant', 'En perdant'].map(t => texte(t, 60)), C = { peau: couleur('Peau'), cheveux: couleur('Cheveux'), tissu: couleur('Habit'), second: couleur('Détails') };
const vue = el('canvas', { width: 112, height: 100, class: 'no-vue', role: 'img', 'aria-label': 'Aperçu' }), qui = el('h2', {}), sous = el('p', {}), err = el('p', { class: 'erreur', role: 'alert' }), go = el('button', { class: 'bouton', onclick: cree }, 'Créer le personnage'), fin = el('section', { class: 'panneau no-fin' });
const remplit = () => { const v = comme.value; comme.replaceChildren(...modeles().map(p => el('option', { value: p.id }, p.nom))); if (v) comme.value = v; }; remplit();
const modele = () => D.parId[comme.value], sombre = h => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * .45).toString(16).padStart(2, '0')).join('');
function depart() { for (const k in C) { delete C[k].i.dataset.mis; C[k].i.value = modele().apparence[k] || '#c9cfda'; } maj(); }
const apparence = () => Object.fromEntries(Object.keys(C).filter(k => C[k].i.dataset.mis).map(k => [k, C[k].i.value]));
let n = 0; function maj() { const m = modele(), a = apparence(), P = planche({ ...m, id: `essai${n = (n + 1) % 1e6}`, apparence: { ...m.apparence, ...a } }), g = vue.getContext('2d'); g.clearRect(0, 0, 112, 100); g.drawImage(P.repos.images[0], 50 - P.ox, 90 - P.oy); qui.textContent = nom.value.trim() || 'Sans nom'; sous.textContent = `${titre.value.trim() || m.titre}. Se bat comme ${m.nom}.`; err.textContent = ''; }
async function cree() {
  const N = nom.value.trim(), m = modele(); if (!simple(N)) { err.textContent = 'Donne-lui un nom.'; nom.focus(); return; } if (D.parId[simple(N)] || D.personnages.some(p => p.nom.toLowerCase() === N.toLowerCase())) { err.textContent = 'Ce nom est déjà pris.'; nom.select(); return; }
  go.disabled = true; const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code, e; do { code = [...crypto.getRandomValues(new Uint32Array(6))].map(v => L[v % L.length]).join(''); e = (await empreinte(code)).public; } while (D.personnages.some(p => p.empreinte === e)); go.disabled = false;
  const a = apparence(), o = { nom: N, comme: m.id, empreinte: e }; if (titre.value.trim()) o.titre = titre.value.trim(); if (Object.keys(a).length) o.apparence = a; if (a.tissu) o.palette = { principal: a.tissu, fond: sombre(a.tissu) }; if (dits.some(d => d.value.trim())) o.voix = dits.map(d => d.value.trim());
  const env = await enferme(code); if (env) o.coffre = env; // son code, lisible seulement avec la clé de l'arène
  const ligne = JSON.stringify(o), z = el('textarea', { readonly: '', rows: 3, 'aria-label': 'Ligne à coller', onclick: () => z.select() }, ligne), d = new Date(), jour = [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join(''), etat = el('p', { role: 'status' }, "Dès que la ligne est enregistrée sur GitHub, le personnage arrive sur tous les écrans en une à deux minutes.");
  const cp = el('button', { class: 'bouton', async onclick() { try { await navigator.clipboard.writeText(ligne + '\n'); cp.textContent = 'Copiée'; } catch { z.select(); document.execCommand('copy'); cp.textContent = 'Copiée'; } } }, '1. Copier la ligne');
  fin.replaceChildren(el('div', { class: 'no-code' }, qr(lienCode(code), `QR code de ${N}`), el('div', {}, el('h2', {}, N), el('b', { class: 'no-secret' }, code), el('p', {}, "Son code secret. Une fois la ligne sur GitHub, sa carte s'imprime dans Ressources, avec la clé de l'arène."), el('button', { class: 'bouton discret', onclick: () => el('a', { href: URL.createObjectURL(new Blob([`${N} : ${code}\n`], { type: 'text/plain' })), download: `${jour}_code_${simple(N)}.txt` }).click() }, 'Enregistrer le code'))), z, el('div', { class: 'rangee' }, cp, el('a', { class: 'bouton', target: '_blank', rel: 'noopener', href: `https://github.com/${D.config.jeu.depot}/edit/main/${location.pathname.split('/').at(-2)}/nouveaux.txt` }, '2. La coller sur GitHub')), etat);
  grille.classList.add('cree'); const la = () => { if (D.personnages.some(p => p.empreinte === e)) { etat.textContent = `${N} est dans le jeu. Sa carte s'imprime dans Ressources.`; etat.classList.add('oui'); removeEventListener('donnees', la); } }; addEventListener('donnees', la);
}
const grille = el('div', { class: 'no-grille' }, el('section', { class: 'panneau no-form' }, champ('Nom', nom), champ('Se bat comme', comme), champ('Titre', titre), el('div', { class: 'no-couls' }, Object.values(C).map(c => c.n)), el('fieldset', {}, el('legend', {}, 'Ses phrases, si tu veux'), dits)), el('section', { class: 'panneau no-apercu' }, vue, qui, sous, err, go), fin);
const neufCode = el('input', { class: 'code', maxlength: 6, 'aria-label': 'Nouveau code', placeholder: '••••••', async oninput() { const c = neufCode.value = nettoie(neufCode.value); empr.textContent = c.length === 6 ? `"empreinte": "${(await empreinte(c)).public}"` : "Tape-le, puis remplace la ligne « empreinte » du personnage dans data/personnages.json. Les codes publiés sont à refaire ensuite (README)."; } }), empr = el('p', { role: 'status' }); neufCode.dispatchEvent(new Event('input'));
const change = el('section', { class: 'panneau no-change' }, el('b', {}, "Changer le code d'un personnage"), neufCode, empr);

// ---------- avec une IA : un personnage complet, dessiné et équilibré par l'IA grâce au skill du jeu ----------
const jouables = () => D.modeles.filter(p => !p.legende && !p.base), version = (import.meta.url.match(/v=(\d+)/) || [])[1] || '';
const CLE_C = `${D.config.jeu.id}.ia.nouveau.code`, luCode = () => { try { return JSON.parse(localStorage.getItem(CLE_C)) || null; } catch { return null; } };
const sorte = [...new Set(jouables().map(p => p.type))], familles = [...new Set(jouables().map(p => p.famille).filter(Boolean))];
const coffreCode = (c, N) => el('div', { class: 'no-code ia-code' }, qr(lienCode(c.code), `QR code de ${N}`), el('div', {}, el('b', { class: 'no-secret' }, c.code), el('p', {}, `Le code secret de ${N}. Garde-le : sa carte s'imprime dans Ressources une fois la ligne sur GitHub.`), el('button', { type: 'button', class: 'bouton discret', onclick: () => el('a', { href: URL.createObjectURL(new Blob([`${N} : ${c.code}\n`], { type: 'text/plain' })), download: `${jourCourt()}_code_${simple(N)}.txt` }).click() }, 'Enregistrer le code')));
const jourCourt = () => { const d = new Date(); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join(''); };
async function codePour(N) {
  const c = luCode(); if (c && c.nom === N && !D.personnages.some(p => p.empreinte === c.empreinte)) return c;
  const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let code, e; do { code = [...crypto.getRandomValues(new Uint32Array(6))].map(v => L[v % L.length]).join(''); e = (await empreinte(code)).public; } while (D.personnages.some(p => p.empreinte === e));
  const n = { nom: N, code, empreinte: e, coffre: await enferme(code) || '' }; try { localStorage.setItem(CLE_C, JSON.stringify(n)); } catch { } return n;
}
const avecIA = atelier({
  id: 'nouveau', skill: 'personnage', titre: 'Le décrire',
  champs: [
    { k: 'nom', t: 'Nom', ph: 'Circé', max: 18 }, { k: 'titre', t: 'Titre', ph: "Magicienne d'Ééa", max: 34 },
    { k: 'type', t: 'Type', type: 'liste', options: sorte.map(t => [t, t]) }, { k: 'famille', t: 'Famille', type: 'liste', options: [['', "Au choix de l'IA"], ...familles.map(f => [f, f])] },
    { k: 'physique', t: 'Physique', type: 'zone', rows: 2, ph: 'Grande, longs cheveux noirs tressés, robe pourpre, bracelets d’or, regard perçant' },
    { k: 'caractere', t: 'Caractère et mythe', large: 1, max: 200, ph: 'Change ses ennemis en cochons, rusée, solitaire sur son île' },
    { k: 'objet', t: 'Objet signature', ph: 'Baguette et coupe de potion', max: 80 }, { k: 'couleurs', t: 'Couleurs', ph: 'Pourpre, or, vert sombre', max: 80 },
    { k: 'coups', t: 'Idées de coups', max: 160, ph: 'Facultatif : une potion lancée, des cochons, une île qui sort de la mer' },
    { k: 'comme', t: 'Se bat comme', type: 'liste', options: [['', "Au choix de l'IA"], ...jouables().map(p => [p.id, p.nom])] }
  ],
  async prepare(v) {
    if (!simple(v.nom)) return { erreur: 'Donne-lui un nom.' }; if (D.parId[simple(v.nom)] || D.personnages.some(p => p.nom.toLowerCase() === v.nom.toLowerCase())) return { erreur: 'Ce nom est déjà pris.' };
    if (!v.physique) return { erreur: 'Décris au moins son physique.' };
    const c = await codePour(v.nom), u = (location.pathname.split('/').at(-2) || '').toLowerCase(), l = (t, x) => x ? `${t} : ${x}\n` : '';
    const prompt = `Utilise le skill « ${u}-personnage » (joint). Crée un nouveau personnage jouable pour le jeu ${D.config.jeu.nom || u}, en suivant toute sa méthode : la DA du jeu, trois coups spéciaux bien définis, des stats auto-évaluées pour être au niveau des autres personnages.\n\n`
      + l('Nom', v.nom) + l('Titre', v.titre || "à proposer") + l('Type', v.type) + l('Famille', v.famille || 'à choisir') + l('Apparence physique', v.physique) + l('Caractère et mythe', v.caractere) + l('Objet signature', v.objet) + l('Couleurs', v.couleurs) + l('Idées de coups spéciaux', v.coups) + l('Se bat comme', v.comme ? `${D.parId[v.comme]?.nom} ("comme": "${v.comme}")` : 'à choisir')
      + `\nChamps imposés, à recopier à l'identique dans la ligne :\n"nom": ${JSON.stringify(v.nom)}, "empreinte": "${c.empreinte}"${c.coffre ? `, "coffre": "${c.coffre}"` : ''}\n\nRends la ligne JSON pour nouveaux.txt, sur une seule ligne, puis la fiche d'équilibrage.${version ? ` (Jeu en version ${version}.)` : ''}`;
    return { prompt, avant: coffreCode(c, v.nom) };
  },
  aideColle: "Colle ici toute la réponse de l'IA : la page trouve la ligne, la vérifie et montre le personnage.",
  colle(t) {
    const o = jsonDe(t); if (!o) return constats([['erreur', "Je ne trouve pas de JSON dans cette réponse. Demande à l'IA de rendre la ligne dans un bloc de code."]]);
    const c = luCode(), r = verifie(o, c), P = fusion(o), vue = el('canvas', { width: 112, height: 100, class: 'no-vue ia-vue', role: 'img', 'aria-label': `Aperçu de ${o.nom || 'ce personnage'}` });
    try { const S = planche({ ...P, id: `ia${Date.now() % 1e6}` }), g = vue.getContext('2d'); g.drawImage(S.repos.images[0], 56 - S.ox, 92 - S.oy); } catch { r.push(['erreur', "Le personnage ne se dessine pas : une valeur d'apparence est inconnue du jeu."]); }
    const sp = [P.special, ...(P.speciaux_suivants || [])].filter(Boolean), grave = r.some(x => x[0] === 'erreur'), ligne = JSON.stringify(o);
    const lien = el('a', { class: 'bouton discret', target: '_blank', rel: 'noopener', href: `https://github.com/${D.config.jeu.depot}/edit/main/${location.pathname.split('/').at(-2)}/nouveaux.txt` }, 'La coller sur GitHub'), cp = boutonCopie('Copier la ligne', ligne + '\n'); cp.disabled = grave;
    return [el('div', { class: 'ia-fiche' }, vue, el('div', {}, el('b', {}, P.nom || 'Sans nom'), el('span', {}, P.titre || ''), el('span', {}, sp.map((s, i) => `${i + 1}. ${s.nom || s.type}`).join('  ')), el('span', {}, `Stats ${Object.values(P.stats || {}).join(' ')} (somme ${somme(P.stats)})`))), constats(r.length ? r : [['ok', 'Tout est bon.']]), el('div', { class: 'rangee' }, el('a', { class: 'bouton discret', href: lienSkill('personnage'), download: lienSkill('personnage').split('/').pop() }, 'Télécharger le skill'), cp, lien), el('p', { class: 'ia-note' }, grave ? "Corrige d'abord les erreurs : demande-les à l'IA, puis recolle sa réponse." : "Colle la ligne à la fin de nouveaux.txt, puis « Commit changes » : le personnage arrive sur tous les écrans en une à deux minutes.")];
  }
});
const somme = s => Object.values(s || {}).reduce((a, b) => a + (+b || 0), 0);
// le personnage tel que le jeu le montera (même règle que nouveaux.txt : tout ce qui manque vient de « comme »)
function fusion(o) { const c = D.parId[o.comme] && !D.parId[o.comme].legende ? D.parId[o.comme] : jouables()[0], { comme, voix, coffre, ...x } = o; return { ...c, empreintes_bis: [], ...x, apparence: { ...c.apparence, ...x.apparence }, palette: { ...c.palette, ...x.palette }, stats: { ...c.stats, ...x.stats } }; }
function verifie(o, c) {
  const r = [], J = jouables(), id = o.id || simple(o.nom || ''), tous = [...D.modeles, ...(D.monstres || [])];
  if (!o.nom) r.push(['erreur', 'La ligne n’a pas de nom.']); else if (D.parId[id] || D.personnages.some(p => p.nom.toLowerCase() === String(o.nom).toLowerCase())) r.push(['erreur', `Le nom ou l'id « ${id} » est déjà pris.`]);
  if (!/^[0-9a-f]{32}$/.test(o.empreinte || '')) r.push(['erreur', "L'empreinte manque : recopie celle du prompt."]); else if (c && o.empreinte !== c.empreinte) r.push(['erreur', "L'empreinte n'est pas celle du code préparé ici : l'IA l'a changée."]); else if (D.personnages.some(p => p.empreinte === o.empreinte)) r.push(['erreur', 'Cette empreinte est déjà utilisée par un personnage.']);
  if (c?.coffre && o.coffre !== c.coffre) r.push(['attention', 'Le coffre du code a été changé ou oublié : la carte ne pourra pas montrer le code.']);
  if (o.comme && !D.parId[o.comme]) r.push(['attention', `« comme » : ${o.comme} n'existe pas, le jeu prendra ${J[0].nom}.`]);
  const S = J.map(p => somme(p.stats)), [a, b] = [Math.min(...S), Math.max(...S)], st = o.stats || {};
  if (!['force', 'defense', 'vitesse', 'vie', 'faveur'].every(k => Number.isInteger(st[k]) && st[k] >= 1 && st[k] <= 10)) r.push(['erreur', 'Les cinq stats doivent être des entiers de 1 à 10.']);
  else { const n = somme(st); r.push(n < a || n > b ? ['erreur', `Somme des stats ${n} : hors de la fourchette du jeu (${a} à ${b}).`] : Math.abs(n - 33) > 2 ? ['attention', `Somme des stats ${n} : possible, mais loin de la plupart des personnages (33).`] : ['ok', `Somme des stats ${n} : au niveau des autres (${a} à ${b}).`]); }
  const ref = {}; for (const p of J) for (const s of [p.special, ...(p.speciaux_suivants || [])]) if (s) (ref[s.type] ||= []).push(s);
  const sp = [o.special, ...(o.speciaux_suivants || [])].filter(Boolean); if (sp.length < 3) r.push(['erreur', `Il faut trois coups spéciaux (special et deux speciaux_suivants) : il y en a ${sp.length}.`]);
  sp.forEach((s, i) => {
    const R = ref[s.type]; if (!R) return r.push(['erreur', `Coup ${i + 1} : le type « ${s.type} » n'existe pas dans le jeu.`]);
    for (const k of ['degats', 'final']) { if (typeof s[k] !== 'number') continue; const v = R.map(x => x[k]).filter(x => typeof x === 'number'); if (!v.length) continue; const m = Math.min(...v), M = Math.max(...v); if (s[k] < m * .85 || s[k] > M * 1.15) r.push(['attention', `Coup ${i + 1} (${s.type}) : ${k} ${s[k]}, le jeu va de ${m} à ${M}.`]); }
    for (const k of ['element', 'objet', 'creature', 'visuel', 'effet']) if (s[k] && !tous.some(p => [p.special, ...(p.speciaux_suivants || [])].some(x => x && (x[k] === s[k] || (k === 'element' && p.matiere === s[k]))))) r.push(['attention', `Coup ${i + 1} : ${k} « ${s[k]} » n'est utilisé par personne ; vérifie qu'il est dans le skill.`]);
  });
  const vus = {}; for (const p of tous) for (const [k, v] of Object.entries(p.apparence || {})) if (typeof v === 'string' && v[0] !== '#') (vus[k] ||= new Set()).add(v);
  for (const [k, v] of Object.entries(o.apparence || {})) if (typeof v === 'string' && v[0] !== '#' && vus[k] && !vus[k].has(v)) r.push(['attention', `apparence.${k} « ${v} » n'est porté par personne : le jeu peut ne pas savoir le dessiner.`]);
  if (o.decor && !J.some(p => p.decor === o.decor)) r.push(['erreur', `Décor « ${o.decor} » inconnu.`]);
  const txt = JSON.stringify(o); if (/\p{Extended_Pictographic}/u.test(txt)) r.push(['erreur', 'Il y a un emoji dans les textes.']); if (txt.includes('·')) r.push(['attention', 'Un point médian « · » : seulement pour l’écriture inclusive.']);
  return r.sort((x, y) => ['erreur', 'attention', 'ok'].indexOf(x[0]) - ['erreur', 'attention', 'ok'].indexOf(y[0]));
}

// ---------- trois onglets : avec une IA (par défaut), personnage de secours, changer un code ----------
const vues = { ia: avecIA, secours: grille, code: change }, onglets = el('div', { class: 'choix tr-onglets', role: 'tablist' }, [['ia', 'Avec une IA'], ['secours', 'Personnage de secours'], ['code', 'Changer un code']].map(([k, t]) => el('button', { type: 'button', role: 'tab', 'data-v': k, onclick: () => montre(k) }, t)));
function montre(k) { for (const [n, v] of Object.entries(vues)) v.classList.toggle('cache', n !== k); for (const b of onglets.children) b.setAttribute('aria-selected', String(b.dataset.v === k)); }
$('#p').append(onglets, avecIA, grille, change); depart(); montre(new URLSearchParams(location.search).get('vue') in vues ? new URLSearchParams(location.search).get('vue') : 'ia'); addEventListener('donnees', () => { remplit(); avecIA.analyse(); });
