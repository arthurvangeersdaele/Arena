// Les QR codes de paiement : des virements SEPA au format EPC069-12, que les applis bancaires lisent pour pré-remplir un virement.
// Ils restent sur cet ordinateur (localStorage), jamais sur GitHub : un IBAN et un nom n'ont rien à faire dans le dépôt public.
import { D, el, qr, croixFermer } from './commun.js?v=508';

const CLE = () => `${D.config.jeu.id}.paiements`;
export const liste = () => { try { return JSON.parse(localStorage.getItem(CLE())) || []; } catch { return []; } };
const range = l => { try { localStorage.setItem(CLE(), JSON.stringify(l)); } catch { } dispatchEvent(new Event('paiements')); };

// ---------- le format ----------
export const propre = i => String(i || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const groupes = i => propre(i).replace(/(.{4})(?=.)/g, '$1 ');
// l'IBAN s'écrit toujours dans une police où le 0 ne ressemble pas au D
export const POLICE_IBAN = '"JetBrains Mono", Consolas, "DejaVu Sans Mono", monospace'; try { document.fonts.load(`700 16px ${POLICE_IBAN}`); } catch { }
export const iban = i => el('span', { class: 'iban' }, groupes(i));
// IBAN : les 4 premiers caractères passent à la fin, les lettres deviennent des nombres (A = 10 … Z = 35), le tout doit valoir 1 modulo 97
export const ibanOk = i => {
  const s = propre(i); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
  let m = 0; for (const c of (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => c.charCodeAt(0) - 55)) m = (m * 10 + +c) % 97; return m === 1;
};
// montant : « 5 », « 5,5 », « 5.50 € » donnent « 5.50 » ; vide, le payeur choisit ; null s'il n'est pas valable (de 0,01 à 999 999 999,99)
export const montant = t => { const s = String(t ?? '').replace(/[\s€]/g, '').replace(',', '.'); if (!s) return ''; if (!/^\d{1,9}(\.\d{1,2})?$/.test(s) || +s < 0.01) return null; return (+s).toFixed(2); };
const ligne = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
// douze lignes, mais aucune ligne vide après la dernière remplie : c'est ce que demande la norme
export const epc = p => { const l = ['BCD', '002', '1', 'SCT', '', ligne(p.nom, 70), propre(p.iban), p.montant ? `EUR${p.montant}` : '', '', '', ligne(p.libelle, 140), '']; while (l.at(-1) === '') l.pop(); return l.join('\n'); };
// la bibliothèque des QR codes prend un octet par caractère : on lui donne l'UTF-8 octet par octet (les accents des noms passent)
const octets = s => String.fromCharCode(...new TextEncoder().encode(s));
export const qrPaiement = p => qr(octets(epc(p)), `QR code de paiement : ${p.titre}`, 'M');
// l'inverse : ce que dit un QR de virement scanné par une fiche (null si ce n'en est pas un)
export const litEpc = t => { const l = String(t || '').split(/\r?\n/); if (l[0] !== 'BCD' || !/^SCT$/.test(l[3] || '') || !ibanOk(l[6])) return null; const m = /^EUR(\d+(?:\.\d{1,2})?)$/.exec(l[7] || ''); return { nom: l[5] || '', iban: propre(l[6]), montant: m ? (+m[1]).toFixed(2) : '', libelle: l[10] || l[9] || '' }; };
export const euros = m => m ? `${m.replace('.', ',').replace(',00', '')} €` : '';

// ---------- la page A4 ----------
export function pagePaiement(p) {
  const rang = (t, v, c = '') => v ? el('div', { class: `pa-rang ${c}` }, el('dt', {}, t), el('dd', {}, v)) : '';
  return [el('h1', {}, p.titre), p.description ? el('p', { class: 'pa-desc' }, p.description) : '', el('div', { class: 'pa-qr' }, qrPaiement(p)),
    el('p', { class: 'pa-scan' }, p.montant ? `Scanne avec ton appli bancaire : ${euros(p.montant)}, déjà rempli.` : 'Scanne avec ton appli bancaire, puis choisis le montant.'),
    el('section', { class: 'pa-virement' }, el('h2', {}, 'Ton appli ne lit pas ce QR code ? Fais un virement :'),
      el('dl', {}, rang('IBAN', iban(p.iban), 'pa-iban'), rang('Bénéficiaire', ligne(p.nom, 70)), rang('Montant', p.montant ? euros(p.montant) : 'Au choix'), rang('Communication', ligne(p.libelle, 140))))];
}

// ---------- la fenêtre : la liste, et le formulaire pour en ajouter autant qu'on veut ----------
export function ouvrePaiements(imprime) {
  let page = 0;
  const ferme = () => { d.close(); d.remove(); }, corps = el('div', { class: 'pa-corps' });
  const d = el('dialog', { class: 'panneau re-affiches pa-fenetre', oncancel: e => { e.preventDefault(); ferme(); } }, el('h2', {}, 'QR codes de paiement'),
    el('p', { class: 're-note' }, "Des virements que les applis bancaires remplissent toutes seules. Ils restent sur cet ordinateur et ne sont jamais publiés."), corps);
  const bt = (t, f, c = '') => el('button', { type: 'button', class: `bouton ${c}`, onclick: f }, t);

  function montreListe() {
    const l = liste(), N = 4, nb = Math.max(1, Math.ceil(l.length / N)); page = Math.min(page, nb - 1);
    const fiche = (p, i) => el('li', { class: 'pa-fiche' }, qrPaiement(p), el('div', {}, el('b', {}, p.titre), el('small', {}, `${p.montant ? euros(p.montant) : 'Montant libre'}, `, iban(p.iban))),
      el('div', { class: 'pa-gestes' }, bt('Modifier', () => montreForm(i), 'discret'), bt('Supprimer', () => { if (confirm(`Supprimer le QR code « ${p.titre} » ?`)) { range(l.filter((_, j) => j !== i)); montreListe(); } }, 'discret')));
    corps.replaceChildren(l.length ? el('ul', { class: 'pa-liste' }, l.slice(page * N, page * N + N).map((p, k) => fiche(p, page * N + k))) : el('p', { class: 'pa-vide' }, 'Aucun QR code de paiement pour le moment. Ajoutes-en un : il apparaîtra aussi dans les documents à imprimer.'),
      nb > 1 ? el('div', { class: 'feuillets' }, el('button', { type: 'button', 'aria-label': 'Page précédente', onclick() { page = (page + nb - 1) % nb; montreListe(); } }, el('span', { class: 'jalon g' })), el('span', {}, `Page ${page + 1} sur ${nb}`), el('button', { type: 'button', 'aria-label': 'Page suivante', onclick() { page = (page + 1) % nb; montreListe(); } }, el('span', { class: 'jalon d' }))) : '',
      el('div', { class: 'rangee' }, bt('Ajouter un QR code', () => montreForm(-1)), l.length ? bt('Imprimer', () => { ferme(); imprime('paiements'); }, 'discret') : '', croixFermer(ferme)));
  }

  function montreForm(i) {
    const l = liste(), avant = l[i] || { titre: '', description: '', nom: l.at(-1)?.nom || '', iban: l.at(-1)?.iban || '', montant: '', libelle: '' };
    const champ = (k, t, a = {}) => { const n = el('input', { name: k, value: k === 'iban' ? groupes(avant.iban) : k === 'montant' ? (avant.montant || '').replace('.', ',') : avant[k] || '', autocomplete: 'off', ...a }); if (k === 'iban') n.classList.add('iban'); n.addEventListener('input', voit); return [el('label', {}, el('span', {}, t), n), n]; };
    const [lT, T] = champ('titre', 'Titre sur la page', { maxlength: 40, placeholder: 'Boissons', required: '' }), [lD, De] = champ('description', 'Description (facultative)', { maxlength: 120, placeholder: 'Une boisson : 2 €' });
    const [lN, No] = champ('nom', 'Nom du bénéficiaire', { maxlength: 70, required: '' }), [lI, Ib] = champ('iban', 'IBAN', { maxlength: 42, placeholder: 'BE00 0000 0000 0000', spellcheck: 'false', required: '' });
    const [lM, Mo] = champ('montant', 'Montant en euros (vide : le payeur choisit)', { inputmode: 'decimal', placeholder: '5,00' }), [lL, Li] = champ('libelle', 'Communication (facultative)', { maxlength: 140, placeholder: 'Boissons Nouvel An' });
    const erreur = el('p', { class: 'erreur', role: 'alert' }), apercu = el('div', { class: 'pa-apercu' });
    const lu = () => ({ titre: T.value.trim(), description: De.value.trim(), nom: ligne(No.value, 70), iban: propre(Ib.value), montant: montant(Mo.value), libelle: ligne(Li.value, 140) });
    const faute = p => !p.titre ? 'Donne un titre.' : !p.nom ? 'Donne le nom du bénéficiaire.' : !ibanOk(p.iban) ? "Cet IBAN n'est pas valable : vérifie-le." : p.montant === null ? 'Le montant doit être un nombre entre 0,01 et 999 999 999,99, par exemple 5 ou 2,50.' : '';
    function voit() { const p = lu(), f = faute(p); erreur.textContent = ''; apercu.replaceChildren(f ? el('p', {}, 'Le QR code apparaît ici dès que le titre, le nom et un IBAN valable sont remplis.') : qrPaiement(p)); }
    const enregistre = () => { const p = lu(), f = faute(p); if (f) { erreur.textContent = f; return; } const n = [...liste()]; i < 0 ? n.push(p) : n[i] = p; if (i < 0) page = Math.ceil(n.length / 4) - 1; range(n); montreListe(); };
    corps.replaceChildren(el('form', { class: 'pa-form', onsubmit: e => { e.preventDefault(); enregistre(); } }, el('div', { class: 'pa-champs' }, lT, lD, lN, lI, lM, lL, erreur), apercu,
      el('div', { class: 'rangee' }, el('button', { type: 'submit', class: 'bouton' }, 'Enregistrer'), bt('Annuler', montreListe, 'discret'))));
    voit(); T.focus();
  }

  document.body.append(d); d.showModal(); montreListe();
}
