// L'atelier IA : une description en quelques champs devient un prompt prêt à coller dans une IA, avec le skill du jeu à joindre
// (outils/skills.py le régénère à chaque publication). La réponse de l'IA se colle ensuite ici : la page la vérifie et la met en place.
import { D, el } from './commun.js?v=573';

const univers = () => location.pathname.split('/').at(-2) || D.config.jeu.id;
export const lienSkill = nom => `skills/${univers().toLowerCase()}-${nom}.skill`;
const copie = async (t, b) => { try { await navigator.clipboard.writeText(t); } catch { const z = el('textarea', {}, t); document.body.append(z); z.select(); document.execCommand('copy'); z.remove(); } if (b) { const a = b.textContent; b.textContent = 'Copié'; setTimeout(() => b.textContent = a, 1600); } };
export const boutonCopie = (t, texte) => { const b = el('button', { type: 'button', class: 'bouton', onclick: () => copie(typeof texte === 'function' ? texte() : texte, b) }, t); return b; };

// le premier objet JSON d'une réponse d'IA : dans un bloc ```json, sinon le premier { … } équilibré
export function jsonDe(t) {
  const blocs = [...String(t).matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].map(m => m[1]), essais = [...blocs, String(t)];
  for (const s of essais) {
    const i = s.indexOf('{'); if (i < 0) continue; let p = 0, q = false, e = false;
    for (let k = i; k < s.length; k++) {
      const c = s[k]; if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === '"') q = false; continue; }
      if (c === '"') q = true; else if (c === '{') p++; else if (c === '}' && !--p) { try { return JSON.parse(s.slice(i, k + 1)); } catch { break; } }
    }
  }
  return null;
}

// champs : [{ k, t, type: 'texte' | 'zone' | 'liste', options: [[valeur, libellé]], ph, max, rows }]
// prepare(valeurs) → { prompt, avant? } (avant : un bloc montré au-dessus du prompt, par exemple le code secret) ; colle(texte) → bloc de résultat
export function atelier({ id, skill, titre, champs, prepare, colle, aideColle, bouton = 'Préparer le prompt' }) {
  const CLE = `${D.config.jeu.id}.ia.${id}`, lu = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } })();
  const garde = () => { try { localStorage.setItem(CLE, JSON.stringify({ ...valeurs(), _reponse: zoneRep.value })); } catch { } };
  const E = {}, lignes = champs.map(c => {
    const n = c.type === 'liste' ? el('select', { onchange: garde }, c.options.map(([v, t]) => el('option', { value: v }, t))) : el(c.type === 'zone' ? 'textarea' : 'input', { ...(c.type === 'zone' ? { rows: c.rows || 2 } : { type: 'text' }), placeholder: c.ph || '', maxlength: c.max || 400, autocomplete: 'off', oninput: garde });
    if (lu[c.k] != null) n.value = lu[c.k]; E[c.k] = n; return el('label', { class: `ia-champ${c.type === 'zone' || c.large ? ' large' : ''}` }, el('span', {}, c.t), n);
  });
  const valeurs = () => Object.fromEntries(champs.map(c => [c.k, E[c.k].value.trim()]));
  const zonePrompt = el('textarea', { readonly: '', class: 'ia-prompt', 'aria-label': 'Prompt', placeholder: 'Remplis la description, puis « ' + bouton + ' ».', onclick: () => zonePrompt.select() }), avant = el('div', { class: 'ia-avant' }), err = el('p', { class: 'erreur', role: 'alert' });
  const go = el('button', { type: 'button', class: 'bouton', async onclick() { err.textContent = ''; go.disabled = true; try { const r = await prepare(valeurs(), E); if (r?.erreur) { err.textContent = r.erreur; return; } zonePrompt.value = r.prompt; avant.replaceChildren(...[r.avant].flat().filter(Boolean)); cp.disabled = false; try { localStorage.setItem(CLE + '.prompt', r.prompt); } catch { } } finally { go.disabled = false; } } }, bouton);
  const cp = boutonCopie('Copier le prompt', () => zonePrompt.value); cp.disabled = true;
  try { const p = localStorage.getItem(CLE + '.prompt'); if (p) { zonePrompt.value = p; cp.disabled = false; } } catch { }
  const sk = el('a', { class: 'bouton discret', href: lienSkill(skill), download: `${univers().toLowerCase()}-${skill}.skill` }, 'Télécharger le skill');
  const resultat = el('div', { class: 'ia-resultat', role: 'status' }), zoneRep = el('textarea', { class: 'ia-reponse', 'aria-label': "Réponse de l'IA", placeholder: aideColle || "Colle ici toute la réponse de l'IA.", oninput() { garde(); analyse(); } });
  const analyse = () => { const t = zoneRep.value.trim(); resultat.replaceChildren(...(t ? [colle(t)].flat().filter(Boolean) : [])); };
  if (lu._reponse) zoneRep.value = lu._reponse;
  const etape = (n, t) => el('h2', { class: 'ia-etape' }, el('b', {}, String(n)), t);
  const bloc = el('div', { class: 'ia-grille' },
    el('section', { class: 'panneau ia-col ia-decris' }, etape(1, titre), el('div', { class: 'ia-champs' }, lignes), err, el('div', { class: 'rangee' }, go)),
    el('section', { class: 'panneau ia-col' }, etape(2, 'Le donner à une IA'), avant, zonePrompt, el('p', { class: 'ia-note' }, "Dans une conversation avec Claude ou une autre IA : joins le skill (le fichier, ou ajouté une fois pour toutes à tes skills), puis colle le prompt. Le skill suit le jeu : il est refait à chaque mise à jour."), el('div', { class: 'rangee' }, sk, cp)),
    el('section', { class: 'panneau ia-col' }, etape(3, 'Coller sa réponse'), zoneRep, resultat));
  bloc.analyse = analyse; queueMicrotask(analyse); return bloc;
}

// une liste de constats : [niveau ('ok' | 'attention' | 'erreur'), texte]
export const constats = l => el('ul', { class: 'ia-constats' }, l.map(([n, t]) => el('li', { class: `ia-${n}` }, t)));
