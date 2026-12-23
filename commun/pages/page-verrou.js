// Le cadre du mode verrouillé : il garde le plein écran pendant que les pages changent à l'intérieur.
import { init } from '../site/commun.js?v=318';
import * as V from '../site/verrou.js?v=318';
await init({ leger: true });
const p = new URLSearchParams(location.search).get('p') || '', page = /^([a-z]+\.html)?(\?[\w=&%.-]*)?$/.test(p) && !p.startsWith('verrou') ? p.startsWith('?') ? `./${p}` : p || './' : './', F = document.querySelector('#cadre'); F.src = page;
const va = () => { let u = page; try { u = F.contentWindow.location.href; } catch { } location.replace(u.startsWith('about') ? page : u); }, regard = () => { F.inert = !!document.querySelector('.vr-boite,.vr-voile,dialog.cle'); if (!F.inert) { F.focus(); F.contentWindow?.focus(); } };
const maj = () => { if (!V.verrouille()) return; V.couvre(V.peutPlein() && !document.fullscreenElement, va); regard(); };
V.surChange(() => V.verrouille() ? maj() : va()); document.addEventListener('fullscreenchange', maj); F.addEventListener('load', () => { document.title = F.contentDocument?.title || document.title; regard(); });
addEventListener('cadenas', () => { V.retire(va, () => regard()); regard(); }); V.raccourcis(); V.applique();
if (V.verrouille()) maj(); else { V.choisit(maj, () => location.replace(page)); regard(); }
// une page qui finit de se charger peut prendre le clavier : tant qu'un code est demandé, il revient ici
addEventListener('blur', () => setTimeout(() => { const n = document.querySelector('.vr-boite input') || document.querySelector('.vr-voile .bouton'); if (n && document.activeElement === F) { window.focus(); n.focus(); } }, 30));
new MutationObserver(() => F.inert !== !!document.querySelector('.vr-boite,.vr-voile,dialog.cle') && regard()).observe(document.body, { childList: true }); // la page est inactive tant qu'un panneau la couvre, et seulement là
