// Le seul portail de la clé de l'arène, partout le même : on la montre à la caméra s'il y en a une, ou on la tape.
// demandeCle() rend la clé, vérifiée, ou null si la personne renonce. Une clé donnée sert dix minutes dans cet onglet ; « toujours » la redemande quand même.
import { D, el } from './commun.js?v=254';
import * as E from '../lib/enveloppe.js?v=254';
import { icone } from './icones.js?v=254';
const DIX = 600000, ou = () => `${D.config.jeu.id}.cle`; export const aCle = () => !!D.sceau?.coffre;
export const recente = () => { try { const o = JSON.parse(sessionStorage.getItem(ou())); return o && Date.now() - o.t < DIX ? o.k : null; } catch { return null; } }, oublie = () => { try { sessionStorage.removeItem(ou()); } catch { } }; const retient = k => { try { sessionStorage.setItem(ou(), JSON.stringify({ k, t: Date.now() })); } catch { } };
const bonne = async k => !!await E.cle(D.sceau?.coffre, k), presente = async () => (await navigator.mediaDevices?.enumerateDevices?.().catch(() => []) || []).some(d => d.kind === 'videoinput'); // avant la permission, les caméras sont comptées mais sans nom
export async function demandeCle({ titre = "Clé de l'arène", texte = '', action = 'Valider', danger = false, toujours = false } = {}) {
  const r = !toujours && recente(); if (r) return r;
  const [{ guichet }, { lien }, cam] = await Promise.all([import('./identite.js?v=254'), import('./scanner.js?v=254'), presente()]);
  return new Promise(fin => {
    let fini = false, occupe = false; const dit = el('p', { class: 'cle-dit', role: 'status' }), inp = el('input', { type: 'password', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': "Clé de l'arène", placeholder: 'XXXX-XXXX-XXXX-XXXX' }), go = el('button', { class: `bouton${danger ? ' danger' : ''}` }, action);
    const sort = v => { if (fini) return; fini = true; g?.eteint(); d.close(); d.remove(); fin(v); };
    const essaie = async (k, vue) => { if (occupe || fini) return; occupe = go.disabled = true; dit.textContent = 'Vérification…'; const ok = await bonne(k); occupe = go.disabled = false; if (fini) return; if (!ok) { dit.textContent = "Ce n'est pas la clé de cette arène."; inp.select(); return; } if (vue && danger) { inp.value = k; dit.textContent = `Clé reconnue. Confirme avec « ${action} ».`; go.focus(); return; } retient(k); sort(k); };
    const g = cam ? guichet({ brut(t) { const l = lien(t), k = l?.o || (/^[A-Z0-9]{4}(-?[A-Z0-9]{4}){3}$/i.test(t.trim()) ? t.trim() : null); if (k) essaie(k, true); else dit.textContent = l?.c ? "C'est la carte d'un personnage. Montre celle de la clé." : "Ce QR code n'est pas la clé."; } }) : null;
    const d = el('dialog', { class: `panneau cle${cam ? ' avec' : ''}`, oncancel(e) { e.preventDefault(); sort(null); } }, el('h2', {}, titre), g ? el('div', { class: 'cle-cam' }, g.n, el('p', {}, "Montre le QR code de la clé")) : '', el('div', { class: 'cle-cote' }, texte ? el('p', {}, texte) : '', el('form', { onsubmit(e) { e.preventDefault(); if (inp.value.trim()) essaie(inp.value); } }, el('label', {}, cam ? 'Ou tape-la' : 'Tape la clé', inp), dit, el('div', { class: 'rangee' }, go, el('button', { type: 'button', class: 'bouton discret', onclick: () => sort(null) }, 'Annuler')))));
    document.body.append(d); d.showModal(); g?.allume(); if (!cam || matchMedia('(pointer: fine)').matches) inp.focus(); else d.focus();
  });
}
// un cadenas à poser dans une page : il ouvre le portail, puis pret() montre ce qui était caché
export function serrure(texte, pret, { titre = 'Codes secrets' } = {}) {
  const dit = el('p', { role: 'status' }), b = el('button', { type: 'button', class: 'bouton', async onclick() { b.blur(); const k = await demandeCle({ titre, texte: "La clé de l'arène fait apparaître les codes et les QR codes.", action: 'Ouvrir' }); if (k) va(k); } }, icone('cadenas'), "Ouvrir avec la clé de l'arène"), n = el('div', { class: 'serrure' }, texte ? el('p', {}, texte) : '', b, dit);
  async function va(k) { b.disabled = true; dit.textContent = 'Ouverture…'; try { await pret(await E.cle(D.sceau?.coffre, k), k); n.remove(); } catch (e) { console.warn(e); dit.textContent = 'Les codes publiés sont illisibles ou absents.'; b.disabled = false; } }
  const r = recente(); if (r) setTimeout(() => va(r)); return n;
}
