import { init, D, $, el, entete, champCode, nettoie, lienFiche, exporte, importe, efface } from './commun.js';
import { ciel } from './ciel.js';
import { planche, PX, PY } from './sprites.js';
import { joue } from './son.js';
await init(); await entete('accueil'); ciel();

const va = c => { c = nettoie(c); if (D.parCode[c]) location.href = lienFiche(c); else $('#err').textContent = c.length < 6 ? 'Un code compte six caractères.' : `Aucun personnage ne répond au code ${c}.`; };
champCode($('#code'), va); $('#code').addEventListener('input', () => { if ($('#code').value.length < 6) $('#err').textContent = ''; });
$('#f').onsubmit = e => { e.preventDefault(); va($('#code').value); };

// frise des seize personnages
const c = $('#frise'), g = c.getContext('2d'), P = D.personnages, act = {}; let col;
const range = () => { col = innerWidth < 760 ? 8 : 16; c.width = col * 42; c.height = Math.ceil(P.length / col) * 84; }; range(); addEventListener('resize', range);
const sous = e => { const r = c.getBoundingClientRect(); return P[Math.floor((e.clientX - r.left) / r.width * col) + col * Math.floor((e.clientY - r.top) / r.height * Math.ceil(P.length / col))]; };
c.onmousemove = e => { const p = sous(e); if (p) $('#qui').textContent = `${p.nom}, ${p.titre.toLowerCase()}`; };
c.onclick = e => { const p = sous(e); if (!p) return; act[p.code] = performance.now(); joue('perso', p.son); $('#qui').textContent = `${p.nom} : ${p.special.nom}`; };
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const boucle = t => {
  g.clearRect(0, 0, c.width, c.height);
  P.forEach((p, i) => { const s = planche(p), u = (t - act[p.code]) / 1000, a = u * s.special.fps < 6 ? s.special : s.repos, k = a === s.special ? Math.max(0, u) * a.fps | 0 : calme ? 0 : (t / 1000 * a.fps + i * 1.7 | 0) % a.images.length; g.drawImage(a.images[k], (i % col) * 42 + 18 - PX, (i / col | 0) * 84 + 76 - PY); });
  requestAnimationFrame(boucle);
}; requestAnimationFrame(boucle);

$('#exp').onclick = () => { const n = new Date(), j = [n.getFullYear() % 100, n.getMonth() + 1, n.getDate()].map(v => String(v).padStart(2, '0')).join(''); const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(exporte(), null, 2)], { type: 'application/json' })), download: `${j}_sauvegarde_${D.config.jeu.id}.json` }); a.click(); $('#msg').textContent = 'Progression exportée.'; };
$('#imp').onchange = async e => { try { const n = importe(JSON.parse(await e.target.files[0].text())); $('#msg').textContent = n ? `${n} fiche(s) mise(s) à jour.` : 'Les fiches de cet appareil étaient déjà à jour.'; } catch { $('#msg').textContent = "Ce fichier n'est pas une sauvegarde valide."; } e.target.value = ''; };
$('#eff').onclick = () => { if (confirm("Effacer la progression et le tournoi gardés dans ce navigateur ? C'est définitif.")) { efface(); $('#msg').textContent = 'Progression effacée.'; } };
