// Arena : le choix de l'univers. La liste vient de jeux.json, le style du premier univers.
import { D, el, theme, gardeHorsLigne } from '../site/commun.js?v=528';
const l = document.getElementById('l'), lit = u => fetch(u, { cache: navigator.serviceWorker?.controller ? 'default' : 'no-cache' }).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
try {
  const jeux = await lit('jeux.json'), un = new URL(`${jeux[0].dossier}/`, location.href); D.theme = await lit(new URL('data/theme.json', un)); document.documentElement.classList.add('pc'); theme(D.theme, un); (await import('../site/ciel.js?v=528')).ciel();
  l.classList.add(`n${Math.min(3, jeux.length)}`); l.append(...jeux.map(j => el('a', { class: 'mode', href: `${j.dossier}/`, onclick: () => import('../site/plein.js?v=528').then(P => P.demandePlein()) }, el('img', { src: `${j.dossier}/apercu.png`, alt: '' }), el('h2', {}, j.nom), el('p', {}, j.texte))));
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
} catch { l.append(el('p', { class: 'panneau' }, 'La liste des univers ne se charge pas. Vérifie le fichier jeux.json.')); }
await window.styleCharge; document.documentElement.classList.add('pret'); gardeHorsLigne();
