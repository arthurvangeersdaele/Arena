// Arena : le choix de l'univers. Tout ce qui fait son allure (feuille de style, polices, thème, cosmos, chargement) est dans accueil/, à part des univers. La page est en noir et blanc, sur un cosmos sans origine (cosmos.js) ; seules les cartes des univers prennent les couleurs de leur univers.
import { D, el, theme, gardeHorsLigne } from '../commun/site/commun.js?v=597';
const l = document.getElementById('l'), lit = u => fetch(u, { cache: navigator.serviceWorker?.controller ? 'default' : 'no-cache' }).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
try {
  const jeux = await lit('jeux.json'), un = new URL('accueil/', location.href); D.theme = await lit(new URL('theme.json', un)); document.documentElement.classList.add('pc', 'nb'); theme(D.theme, un); import('../commun/site/manettes.js?v=597').then(M => M.surveille()).catch(() => { }); (await import('./cosmos.js?v=597')).cosmos();
  l.classList.add(`n${Math.min(3, jeux.length)}`); l.append(...jeux.map(j => el('a', { class: 'mode', href: `${j.dossier}/`, onclick: () => import('../commun/site/plein.js?v=597').then(P => P.demandePlein()) }, el('img', { src: `${j.dossier}/apercu.png`, alt: '' }), el('h2', {}, j.nom), el('p', {}, j.texte))));
  await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
} catch { l.append(el('p', { class: 'panneau' }, 'La liste des univers ne se charge pas. Vérifie le fichier jeux.json.')); }
await window.styleCharge; document.documentElement.classList.add('pret'); gardeHorsLigne();
