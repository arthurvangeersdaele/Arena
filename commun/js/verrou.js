// Mode verrouillé : plein écran, sans la barre du site ni les boutons d'organisation. Se quitte avec un code, en gardant le doigt ou la souris deux secondes dans le coin en haut à gauche.
// C'est une protection contre les curieux, pas un coffre-fort : elle vit dans ce navigateur et vaut pour toutes les fenêtres du jeu sur cet ordinateur.
const CLE = 'arena.verrou', H = document.documentElement, lit = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; } };
export const verrouille = () => !!lit();
const el = (t, a = {}, ...e) => { const n = document.createElement(t); for (const k in a) k.startsWith('on') ? n.addEventListener(k.slice(2), a[k]) : n.setAttribute(k, a[k]); n.append(...e); return n; };
const empreinte = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('verrou:' + c)))].map(v => v.toString(16).padStart(2, '0')).join('');
let pose = false, voile = null, boite = null, rates = 0, libre = 0;
const plein = async () => { try { await H.requestFullscreen(); await navigator.keyboard?.lock?.(); } catch { } }; // clavier gardé : Échap ne fait plus sortir d'un simple appui
function dialogue(titre, texte, bouton, suite) {
  boite?.remove(); const i = el('input', { type: 'password', inputmode: 'numeric', maxlength: '8', autocomplete: 'off', class: 'vr-code', 'aria-label': 'Code de verrouillage' }), err = el('p', { class: 'erreur', role: 'alert' });
  const ferme = () => { boite?.remove(); boite = null; }, f = el('form', { class: 'panneau', async onsubmit(e) { e.preventDefault(); const r = await suite(i.value.trim()); if (r) { err.textContent = r; i.select(); } else ferme(); } }, el('h2', {}, titre), el('p', {}, texte), i, err, el('div', { class: 'rangee' }, el('button', { class: 'bouton' }, bouton), el('button', { class: 'bouton discret', type: 'button', onclick: ferme }, 'Annuler')));
  i.oninput = () => { i.value = i.value.replace(/\D/g, ''); err.textContent = ''; }; boite = el('div', { class: 'vr-boite', role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, f); for (const t of ['keydown', 'keyup']) boite.addEventListener(t, e => { if (e.key === 'Escape' && t === 'keydown') ferme(); e.stopPropagation(); }); document.body.append(boite); i.focus();
}
export const demande = () => dialogue('Verrouiller', "Choisis un code de 4 à 8 chiffres. Pour déverrouiller : garde la souris appuyée deux secondes dans le coin en haut à gauche, puis tape ce code.", 'Verrouiller', async c => { if (c.length < 4) return 'Il faut au moins quatre chiffres.'; localStorage.setItem(CLE, JSON.stringify({ h: await empreinte(c) })); applique(); await plein(); rappel(); });
const ouvre = () => dialogue('Déverrouiller', 'Tape le code choisi au verrouillage.', 'Déverrouiller', async c => { if (Date.now() < libre) return `Trop d'essais. Attends ${Math.ceil((libre - Date.now()) / 1000)} secondes.`; if (await empreinte(c) !== lit()?.h) { if (++rates >= 5) { rates = 0; libre = Date.now() + 30000; } return "Ce n'est pas le bon code."; } rates = 0; localStorage.removeItem(CLE); applique(); navigator.keyboard?.unlock?.(); if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); });
// sorti du plein écran : un clic ou une touche y ramène. Le planning reste lisible, les joueurs n'y touchent pas.
function rappel() {
  const faut = verrouille() && !document.fullscreenElement && document.fullscreenEnabled && !document.body.classList.contains('plein') && !document.querySelector('.ec-seuil'); if (!faut) { voile?.remove(); voile = null; return; }
  if (!voile) document.body.append(voile = el('button', { class: 'vr-voile', type: 'button' }, 'Clique pour continuer'));
}
function applique() { const v = verrouille(); H.classList.toggle('verrou', v); if (!v) { voile?.remove(); voile = null; } dispatchEvent(new Event('verrou')); }
export function installe() {
  if (pose) return; pose = true; if (new URLSearchParams(location.search).has('deverrouille')) localStorage.removeItem(CLE); // code oublié : ajouter ?deverrouille à l'adresse
  let m; const coin = el('div', { class: 'vr-coin', 'aria-hidden': 'true', onpointerdown() { m = setTimeout(ouvre, 2000); }, oncontextmenu: e => e.preventDefault() }); for (const t of ['pointerup', 'pointerleave', 'pointercancel']) coin.addEventListener(t, () => clearTimeout(m)); document.body.append(coin);
  addEventListener('storage', e => { if (e.key === CLE || e.key === null) { applique(); rappel(); } }); document.addEventListener('fullscreenchange', rappel);
  addEventListener('pointerdown', e => { if (verrouille() && !document.fullscreenElement && !e.target.closest('.vr-coin,.vr-boite,.ec-seuil')) plein(); }, true);
  addEventListener('keydown', e => { if (!verrouille() || e.target.closest?.('.vr-boite')) return; if (e.code === 'F5' || (e.ctrlKey || e.metaKey) && ['KeyR', 'KeyW', 'KeyT', 'KeyN', 'KeyL', 'KeyP', 'KeyS', 'KeyU'].includes(e.code)) e.preventDefault(); if (voile && e.key !== 'Escape') plein(); }, true);
  addEventListener('contextmenu', e => verrouille() && e.preventDefault(), true);
  addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && verrouille() && !/tournoi/.test(a.getAttribute('href'))) { e.preventDefault(); e.stopPropagation(); } }, true); // on reste sur la page choisie ; seul un tournoi circule entre ses écrans
  applique(); rappel();
}
