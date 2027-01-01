// Télécharger les feuilles à imprimer en PDF : A4 exact, 300 points par pouce, sans passer par la fenêtre d'impression (marges, échelle, couleurs d'arrière-plan oubliées…).
// La feuille est redessinée à partir de la page elle-même, donc le PDF est identique à l'aperçu. Tout se passe ici, rien n'est envoyé.
const W = 2480, H = 3508, PT = [595.276, 841.89];
const attend = () => new Promise(r => setTimeout(r)), nb = v => parseFloat(v) || 0, images = new Map();
const image = u => { if (!images.has(u)) images.set(u, new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = u; })); return images.get(u); };
const virgules = t => { const l = []; let p = 0, a = ''; for (const c of t) { if (c === '(') p++; if (c === ')') p--; if (c === ',' && !p) { l.push(a.trim()); a = ''; } else a += c; } return [...l, a.trim()]; };
function degrade(g, t, x, y, w, h) {
  const m = /^linear-gradient\((.*)\)$/s.exec(t); if (!m) return null; const l = virgules(m[1]); let a = 180; if (/deg$/.test(l[0])) a = parseFloat(l.shift()); else if (/^to /.test(l[0])) a = { 'to right': 90, 'to left': 270, 'to top': 0 }[l.shift()] ?? 180;
  const r = a * Math.PI / 180, s = Math.sin(r), c = -Math.cos(r), L = (Math.abs(w * s) + Math.abs(h * c)) / 2, X = x + w / 2, Y = y + h / 2, G = g.createLinearGradient(X - s * L, Y - c * L, X + s * L, Y + c * L);
  l.forEach((q, i) => { const k = /^(.*?\)|#\w+|\w+)\s*(?:([\d.]+)%)?/.exec(q); try { G.addColorStop(k[2] != null ? Math.min(1, k[2] / 100) : i / (l.length - 1 || 1), k[1]); } catch { } }); return G;
}
// ---------- une feuille de la page vers un canvas ----------
async function feuille(n) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), B = n.getBoundingClientRect(), z = W / B.width, X = v => Math.round((v - B.left) * z), Y = v => Math.round((v - B.top) * z); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.textBaseline = 'alphabetic';
  const mots = new Map(), place = f => { if (!mots.has(f)) { g.font = f; const m = g.measureText('Hg'); mots.set(f, [m.fontBoundingBoxAscent || 0, m.fontBoundingBoxDescent || 0]); } return mots.get(f); };
  async function dessine(e) {
    const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return; const r = e.getBoundingClientRect(), x = X(r.left), y = Y(r.top), w = X(r.right) - x, h = Y(r.bottom) - y, b = ['Top', 'Right', 'Bottom', 'Left'].map(k => s[`border${k}Style`] === 'none' ? 0 : Math.round(nb(s[`border${k}Width`]) * z)); g.save();
    if (e !== n && w > 0 && h > 0) {
      const [ix, iy, iw, ih] = s.backgroundClip === 'padding-box' ? [x + b[3], y + b[0], w - b[1] - b[3], h - b[0] - b[2]] : [x, y, w, h]; if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') { g.fillStyle = s.backgroundColor; g.fillRect(ix, iy, iw, ih); } const d = s.backgroundImage !== 'none' && degrade(g, s.backgroundImage, ix, iy, iw, ih); if (d) { g.fillStyle = d; g.fillRect(ix, iy, iw, ih); }
      const src = /^url\("?(.*?)"?\)$/.exec(s.borderImageSource); if (src && b[0]) { // le cadre grec : quatre coins, et des côtés où le motif se répète un nombre entier de fois
        const i = await image(src[1]), t = nb(s.borderImageSlice), m = i.width - 2 * t, E = b[0], D = i.height - t, R = i.width - t; g.imageSmoothingEnabled = false;
        const cote = (long, pose) => { const k = Math.max(1, Math.round(long / (m * E / t))); for (let j = 0; j < k; j++) pose(Math.round(j * long / k), Math.round((j + 1) * long / k)); };
        cote(w - 2 * E, (p, q) => { g.drawImage(i, t, 0, m, t, x + E + p, y, q - p, E); g.drawImage(i, t, D, m, t, x + E + p, y + h - E, q - p, E); }); cote(h - 2 * E, (p, q) => { g.drawImage(i, 0, t, t, m, x, y + E + p, E, q - p); g.drawImage(i, R, t, t, m, x + w - E, y + E + p, E, q - p); });
        for (const [a, o] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.drawImage(i, a ? R : 0, o ? D : 0, t, t, a ? x + w - E : x, o ? y + h - E : y, E, E);
      } else [[x, y, w, b[0], 'Top'], [x + w - b[1], y, b[1], h, 'Right'], [x, y + h - b[2], w, b[2], 'Bottom'], [x, y, b[3], h, 'Left']].forEach(([p, q, u, v, k]) => { if (u && v) { g.fillStyle = s[`border${k}Color`]; g.fillRect(p, q, u, v); } });
    }
    if (s.overflow === 'hidden' || s.overflowX === 'hidden') { g.beginPath(); g.rect(x + b[3], y + b[0], w - b[1] - b[3], h - b[0] - b[2]); g.clip(); }
    if (e.tagName === 'CANVAS') {
      g.imageSmoothingEnabled = false; let a = 0, o = 0, u = e.width, v = e.height; if (s.objectFit === 'cover') { const k = Math.max(w / u, h / v), U = w / k, V = h / k; a = (u - U) / 2; o = v - V; u = U; v = V; } // calé en bas, comme sur les cartes
      if (/^matrix\(-1/.test(s.transform)) { g.translate(2 * x + w, 0); g.scale(-1, 1); } g.imageSmoothingEnabled = w < u; g.imageSmoothingQuality = 'high'; g.drawImage(e, a, o, u, v, x, y, w, h);
    } else if (e.tagName === 'svg') {
      const V = e.viewBox.baseVal, cx = x + b[3], cy = y + b[0], k = (w - b[1] - b[3]) / V.width; for (const p of e.querySelectorAll('path')) { const f = p.getAttribute('fill'); g.fillStyle = !f || f === 'currentColor' ? s.color : f; const d = p.getAttribute('d'); if (/^(M-?[\d.]+ -?[\d.]+h[\d.]+v[\d.]+h-?[\d.]+z)+$/i.test(d)) for (const m of d.matchAll(/M(-?[\d.]+) (-?[\d.]+)h([\d.]+)v([\d.]+)/gi)) { const l = Math.round(cx + m[1] * k), t = Math.round(cy + m[2] * k); g.fillRect(l, t, Math.round(cx + (+m[1] + +m[3]) * k) - l, Math.round(cy + (+m[2] + +m[4]) * k) - t); } else { g.save(); g.translate(cx, cy); g.scale(k, k); g.fill(new Path2D(d)); g.restore(); } }
    } else {
      const taille = nb(s.fontSize) * z, police = `${s.fontWeight} ${taille}px ${s.fontFamily}`, [as, de] = place(police), esp = nb(s.letterSpacing) * z, trait = nb(s.webkitTextStrokeWidth) * z, ombres = s.textShadow === 'none' ? [] : virgules(s.textShadow).reverse().map(t => { const q = /^(rgba?\([^)]*\)|#\w+)\s*(.*)$/.exec(t) || [0, '#000', t], [a, o] = q[2].split(/\s+/).map(nb); return [q[1], a * z, o * z]; });
      const ecrit = (t, px, haut, bas) => { const py = (haut + bas) / 2 + (as - de) / 2, un = (dx, dy, coul, contour) => { const va = (q, a) => { if (trait && contour) { g.lineWidth = trait; g.lineJoin = 'miter'; g.strokeStyle = contour; g.strokeText(q, a, py + dy); } g.fillStyle = coul; g.fillText(q, a, py + dy); }; if (esp) { let a = px + dx; for (const q of t) { va(q, a); a += g.measureText(q).width + esp; } } else va(t, px + dx); }; g.font = police; for (const [co, a, o] of ombres) un(a, o, co, co); un(0, 0, s.color, s.webkitTextStrokeColor); };
      if (s.display === 'list-item' && s.listStyleType !== 'none') { const t = s.listStyleType === 'decimal' ? `${[...e.parentNode.children].indexOf(e) + 1}.` : '•', a = document.createRange(); a.selectNodeContents(e); const l = a.getClientRects()[0]; if (l) { g.font = police; ecrit(t, (l.left - B.left) * z - g.measureText(t).width - taille * .35, (l.top - B.top) * z, (l.bottom - B.top) * z); } }
      for (const k of e.childNodes) {
        if (k.nodeType === 1) { await dessine(k); continue; } if (k.nodeType !== 3 || !k.data.trim()) continue;
        for (const m of k.data.matchAll(/\S+/g)) { const a = document.createRange(); a.setStart(k, m.index); a.setEnd(k, m.index + m[0].length); const l = a.getClientRects(); if (!l.length) continue; const t = s.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0]; if (l.length === 1) ecrit(t, (l[0].left - B.left) * z, (l[0].top - B.top) * z, (l[0].bottom - B.top) * z); else for (let i = 0; i < t.length; i++) { a.setStart(k, m.index + i); a.setEnd(k, m.index + i + 1); const q = a.getBoundingClientRect(); ecrit(t[i], (q.left - B.left) * z, (q.top - B.top) * z, (q.bottom - B.top) * z); } }
      }
    } g.restore();
  }
  await dessine(n); return { c, g };
}
// ---------- le fichier PDF ----------
const comprime = async o => new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
async function donnees({ c, g }) {
  if (typeof CompressionStream === 'undefined') return { o: new Uint8Array(await (await new Promise(f => c.toBlob(f, 'image/jpeg', .95))).arrayBuffer()), f: '/Filter/DCTDecode' }; // vieux navigateurs
  const s = g.getImageData(0, 0, W, H).data, L = W * 3 + 1, o = new Uint8Array(L * H); for (let y = 0; y < H; y++) { let i = y * W * 4, j = y * L, h = i - W * 4; o[j++] = 2; for (let x = 0; x < W; x++, i += 4, h += 4) for (let k = 0; k < 3; k++) o[j++] = s[i + k] - (y ? s[h + k] : 0); } // chaque ligne par rapport à celle du dessus : les pixels agrandis ne pèsent presque rien
  return { o: await comprime(o), f: `/Filter/FlateDecode/DecodeParms<</Predictor 15/Colors 3/Columns ${W}>>` };
}
export async function pdf(noeuds, nom, avance = () => { }) {
  await document.fonts.ready; const T = new TextEncoder(), P = [], ou = []; let pos = 0; const met = x => { const b = typeof x === 'string' ? T.encode(x) : x; P.push(b); pos += b.length; }, objet = (i, t, flux) => { ou[i] = pos; met(`${i} 0 obj\n`); if (flux) { met(`<<${t}/Length ${flux.length}>>stream\n`); met(flux); met('\nendstream'); } else met(t); met('\nendobj\n'); };
  met('%PDF-1.5\n'); met(new Uint8Array([37, 226, 227, 207, 211, 10])); const N = noeuds.length;
  for (let i = 0; i < N; i++) { avance(i, N); await attend(); const f = await feuille(noeuds[i]), { o, f: filtre } = await donnees(f), k = 3 + i * 3; f.c.width = 0; objet(k, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PT}]/Resources<</XObject<</I ${k + 1} 0 R>>>>/Contents ${k + 2} 0 R>>`.replace(`${PT}`, PT.join(' '))); objet(k + 1, `/Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8${filtre}`, o); objet(k + 2, '', T.encode(`${PT[0]} 0 0 ${PT[1]} 0 0 cm /I Do`)); }
  objet(2, `<</Type/Pages/Count ${N}/Kids[${Array.from({ length: N }, (_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`); objet(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>'); const x = pos, n = 3 + N * 3; met(`xref\n0 ${n}\n0000000000 65535 f \n${Array.from({ length: n - 1 }, (_, i) => `${String(ou[i + 1]).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  const a = document.createElement('a'), u = URL.createObjectURL(new Blob(P, { type: 'application/pdf' })), d = new Date(); a.href = u; a.download = `${[d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, '0')).join('')}_${nom}.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); avance(N, N);
}
// le bouton : prepare() rend les feuilles à mettre dans le PDF, en grandeur réelle, puis range() les retire
export function boutonPdf(nom, prepare) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bouton'; const t = 'Télécharger le PDF'; b.textContent = t;
  b.onclick = async () => {
    b.blur(); b.disabled = true; const h = document.createElement('div'); h.className = 'atelier-pdf page cartes documents tresors'; h.setAttribute('aria-hidden', 'true'); document.body.append(h); window.rondCoin?.petit(0);
    try { const l = await prepare(h); await pdf(l, typeof nom === 'function' ? nom() : nom, (i, n) => { b.textContent = n > 1 ? `Feuille ${Math.min(i + 1, n)} sur ${n}` : 'Un instant…'; window.rondCoin?.petit(i / n); }); b.textContent = t; } catch (e) { console.warn(e); b.textContent = 'Le PDF a échoué. Réessayer'; } h.remove(); b.disabled = false; window.rondCoin?.petit(null);
  }; return b;
}
