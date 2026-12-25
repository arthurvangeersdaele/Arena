// Mode verrouillé. La page choisie s'affiche dans un cadre (verrou.html) qui garde le plein écran d'une page à l'autre, sans la barre d'onglets.
// Le cadenas, en haut à droite, demande quatre chiffres pour sortir. C'est une protection contre les curieux, pas un coffre-fort : elle vit dans ce navigateur.
import { icone } from './icones.js?v=380';
const CLE = 'arena.verrou', H = document.documentElement, lit = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
export const verrouille = () => !!lit();
const el = (t, a = {}, ...e) => { const n = document.createElement(t); for (const k in a) k.startsWith('on') ? n.addEventListener(k.slice(2), a[k]) : n.setAttribute(k, a[k]); n.append(...e); return n; };
const empreinte = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('verrou:' + c)))].map(v => v.toString(16).padStart(2, '0')).join('');
export const plein = async () => { try { await H.requestFullscreen(); await navigator.keyboard?.lock?.(); } catch { } }; // clavier gardé : Échap ne fait plus sortir d'un simple appui
export const peutPlein = () => document.fullscreenEnabled;
let boite = null, rates = 0, libre = 0;

// quatre chiffres, au clavier ou sur le pavé. « valide » renvoie un message si ça ne va pas.
export function code({ titre, texte, montre, bouton, valide, annule, perdu }) {
  boite?.remove(); const retour = document.activeElement, i = el('input', { type: 'text', inputmode: 'numeric', maxlength: '4', autocomplete: 'off', name: `v${Date.now()}`, 'data-1p-ignore': '', 'data-lpignore': 'true', 'aria-label': 'Code à quatre chiffres' }), cases = [0, 1, 2, 3].map(() => el('span', {})), err = el('p', { class: 'erreur', role: 'alert' }), ok = bouton && el('button', { class: 'bouton', disabled: '' }, bouton);
  const ferme = () => { boite?.remove(); boite = null; retour?.focus?.(); }, quitte = () => { ferme(); annule?.(); }, maj = () => { i.value = i.value.replace(/\D/g, '').slice(0, 4); cases.forEach((c, k) => { const v = i.value[k]; c.textContent = v ? montre ? v : '●' : ''; c.className = k === i.value.length ? 'ici' : ''; }); if (ok) ok.disabled = i.value.length < 4; };
  let occupe = false; const va = async () => { if (occupe || i.value.length < 4) return; occupe = true; const r = await valide(i.value); occupe = false; if (r) { err.textContent = r; i.value = ''; maj(); f.classList.remove('non'); void f.offsetWidth; f.classList.add('non'); i.focus(); } else ferme(); };
  const tape = t => { if (t === 'efface') i.value = i.value.slice(0, -1); else if (i.value.length < 4) i.value += t; i.dispatchEvent(new Event('input')); i.focus(); };
  const pave = el('div', { class: 'vr-pave' }, ...[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'efface'].map(t => t === '' ? el('span') : el('button', { type: 'button', tabindex: '-1', 'aria-label': t === 'efface' ? 'Effacer' : String(t), onclick: () => tape(String(t)) }, t === 'efface' ? icone('efface') : String(t))));
  const f = el('form', { class: 'panneau', onsubmit(e) { e.preventDefault(); va(); } }, icone(montre ? 'ouvert' : 'cadenas'), el('h2', {}, titre), el('p', {}, ...[texte].flat()), el('div', { class: 'vr-cases' }, ...cases, i), err, pave, el('div', { class: 'rangee' }, ...(ok ? [ok] : []), el('button', { class: 'bouton discret', type: 'button', onclick: quitte }, 'Annuler')), ...(perdu ? [el('button', { class: 'vr-lien', type: 'button', onclick: perdu }, 'Code oublié ?')] : []));
  i.oninput = () => { maj(); if (i.value) err.textContent = ''; if (!ok && i.value.length === 4) va(); };
  boite = el('div', { class: 'vr-boite', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, f); for (const t of ['keydown', 'keyup']) boite.addEventListener(t, e => { if (e.key === 'Escape' && t === 'keydown') quitte(); if (e.key === 'Tab' && t === 'keydown') { const l = [i, ...f.querySelectorAll('.rangee button:not(:disabled)')], k = l.indexOf(document.activeElement); e.preventDefault(); l[(k + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); } e.stopPropagation(); }); boite.addEventListener('pointerdown', e => { if (!e.target.closest('button,input')) { e.preventDefault(); i.focus(); } }); document.body.append(boite); maj(); i.focus();
}
export const choisit = (fait, annule) => code({ titre: 'Verrouiller', montre: true, texte: ["Choisis quatre chiffres. Pour sortir, clique sur le cadenas en haut à droite et retape-les."], bouton: 'Verrouiller', annule, async valide(c) { const p = plein(); localStorage.setItem(CLE, JSON.stringify({ h: await empreinte(c) })); await p; applique(); fait?.(); } });
export const retire = (fait, annule) => code({ titre: 'Déverrouiller', texte: 'Tape tes quatre chiffres.', annule, async valide(c) {
  if (Date.now() < libre) return `Trop d'essais. Attends ${Math.ceil((libre - Date.now()) / 1000)} secondes.`; if (await empreinte(c) !== lit()?.h) { if (++rates >= 5) { rates = 0; libre = Date.now() + 30000; return "Trop d'essais. Attends 30 secondes."; } return "Ce n'est pas le bon code."; }
  await libere(fait); }, async perdu() { // la clé de l'arène remplace un code oublié
  const { demandeCle, aCle } = await import('./cle.js?v=380'); if (!aCle()) return; boite?.remove(); boite = null; if (await demandeCle({ titre: 'Code oublié', texte: "La clé de l'arène déverrouille l'écran.", action: 'Déverrouiller', toujours: true })) await libere(fait); else annule?.(); } });
const libere = async fait => { rates = 0; localStorage.removeItem(CLE); navigator.keyboard?.unlock?.(); if (document.fullscreenElement) await document.exitFullscreen().catch(() => { }); applique(); fait?.(); };

// sorti du plein écran par mégarde : un grand bouton y ramène
let voile = null; export const couvert = () => !!voile;
export function couvre(oui, sortie) {
  if (!oui) { voile?.remove(); voile = null; return; } if (voile) return; const b = el('button', { class: 'bouton', type: 'button', onclick: plein }, 'Reprendre');
  voile = el('div', { class: 'vr-voile', role: 'dialog', 'aria-label': 'Écran verrouillé' }, el('div', {}, icone('cadenas'), el('h2', {}, 'Écran verrouillé'), b, el('button', { class: 'vr-lien', type: 'button', onclick: () => retire(sortie) }, 'Déverrouiller'))); document.body.append(voile); b.focus();
}
export function raccourcis() { // les touches qui quittent ou rechargent la page ne font rien
  addEventListener('keydown', e => { if (verrouille() && (e.code === 'F5' || (e.ctrlKey || e.metaKey) && ['KeyR', 'KeyW', 'KeyT', 'KeyN', 'KeyL', 'KeyP', 'KeyS', 'KeyU'].includes(e.code))) e.preventDefault(); }, true);
  addEventListener('contextmenu', e => verrouille() && e.preventDefault(), true);
}
export const surChange = f => addEventListener('storage', e => { if (e.key === CLE || e.key === null) { applique(); f?.(); } });
export function applique() { H.classList.toggle('verrou', verrouille()); dispatchEvent(new Event('verrou')); }

// ---------- côté pages ----------
const cadre = (() => { try { return parent !== window && /\/verrou\.html$/.test(parent.location.pathname); } catch { return false; } })(), ici = () => `verrou.html?p=${encodeURIComponent(location.pathname.split('/').pop() + location.search)}`;
export const demande = () => cadre ? parent.dispatchEvent(new Event('cadenas')) : verrouille() ? retire() : location.replace(ici()); // la page d'avant ne reste pas dans l'historique
let pose = false;
export function installe() {
  if (pose) return; pose = true; const ecran = !cadre && document.body.dataset.fenetre === 'portes'; if (verrouille() && !cadre && !ecran) { location.replace(ici()); return; }
  const suit = () => { if (verrouille() && !cadre && !ecran) location.replace(ici()); else if (ecran) couvre(verrouille() && peutPlein() && !document.fullscreenElement && !document.querySelector('.ec-seuil')); };
  surChange(suit); document.addEventListener('fullscreenchange', suit); for (const e of ['pageshow', 'focus']) addEventListener(e, suit); document.addEventListener('visibilitychange', suit); // « Précédent » ressort une page telle quelle, sans la relancer : elle se vérifie elle aussi
  raccourcis();
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && verrouille() && !/tournoi/.test(a.getAttribute('href'))) { e.preventDefault(); e.stopPropagation(); } }, true); // on reste sur la page choisie ; seul un tournoi circule entre ses écrans
  applique(); suit();
}
