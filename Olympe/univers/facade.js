// Les portes du temple : fronton, linteau, deux colonnes cannelées, et un battant de bois cerclé d'or.
const r = (q, x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }, L = 288, TOIT = 42;
export const facade = {
  L, TOIT, H: 196 + TOIT, X0: 60, X1: 228, Y0: 34, Y1: 186, // taille du dessin, hauteur du toit, et ouverture où apparaît le personnage
  devant(g) {
    g.translate(0, TOIT); // le fronton monte au-dessus de y = 0
    const pente = (y0, y1, l, k) => { for (let y = y0; y < y1; y++) { const w = 2 * Math.round(l * (y - y0 + 1) / (y1 - y0)); r(g, L / 2 - w / 2, y, w, 1, k); } }; // triangle plein, pointe en haut
    pente(-29, 19, 139, '#10203c'); pente(-24, 17, 129, '#fff9e8'); pente(-20, 17, 117, '#efe4c6'); pente(-13, 14, 85, '#10203c'); pente(-10, 13, 78, '#c9b98f'); pente(-6, 13, 66, '#b8a273');
    r(g, 5, 15, L - 10, 4, '#10203c'); r(g, 8, 14, L - 16, 3, '#fff9e8');
    for (const [x, y] of [[L / 2, -30], [12, 14], [L - 12, 14]]) { r(g, x - 6, y - 7, 12, 9, '#10203c'); r(g, x - 3, y - 10, 6, 4, '#10203c'); r(g, x - 4, y - 5, 8, 5, '#f0b429'); r(g, x - 1, y - 8, 2, 4, '#f7cf63'); r(g, x - 4, y - 5, 8, 2, '#f7cf63'); } // palmettes d'or
    for (const [dx, dy, l] of [[0, 4, 9], [-22, 8, 5], [22, 8, 5]]) { r(g, L / 2 + dx - l, dy - l / 2, l * 2, l + 1, '#10203c'); r(g, L / 2 + dx - l + 2, dy - l / 2 + 2, l * 2 - 4, l - 3, '#f0b429'); r(g, L / 2 + dx - l + 2, dy - l / 2 + 2, l * 2 - 4, 1, '#f7cf63'); }
    r(g, 18, 18, L - 36, 16, '#10203c'); r(g, 21, 20, L - 42, 11, '#efe4c6'); r(g, 21, 28, L - 42, 3, '#c9b98f'); for (let x = 27; x < L - 30; x += 12) { r(g, x, 22, 6, 4, '#2c6fb4'); }
    for (const x of [24, 232]) { r(g, x - 4, 34, 40, 152, '#10203c'); r(g, x - 1, 36, 34, 8, '#fff9e8'); r(g, x - 1, 42, 34, 3, '#c9b98f'); r(g, x + 2, 46, 28, 130, '#efe4c6'); for (let k = 0; k < 4; k++) r(g, x + 6 + k * 7, 46, 2, 130, '#c9b98f'); r(g, x + 2, 46, 3, 130, '#fff9e8'); r(g, x + 26, 46, 4, 130, '#a8976c'); r(g, x - 1, 176, 34, 9, '#fff9e8'); r(g, x - 1, 182, 34, 3, '#c9b98f'); }
    r(g, 8, 186, L - 16, 10, '#10203c'); r(g, 11, 188, L - 22, 8, '#efe4c6'); r(g, 11, 188, L - 22, 2, '#fff9e8');
  },
  battant(b) {
    r(b, 0, 0, 84, 152, '#10203c'); r(b, 2, 2, 80, 148, '#8a5426'); for (let x = 2; x < 82; x += 10) r(b, x, 2, 1, 148, '#6a3d1a'); for (const y of [8, 72, 134]) { r(b, 2, y, 80, 9, '#10203c'); r(b, 2, y + 1, 80, 7, '#c98a1e'); r(b, 2, y + 1, 80, 2, '#f7cf63'); for (let x = 9; x < 80; x += 16) { r(b, x, y + 2, 5, 5, '#10203c'); r(b, x + 1, y + 3, 3, 3, '#fff0b0'); } } r(b, 66, 46, 8, 14, '#10203c'); r(b, 67, 47, 6, 12, '#f0b429'); r(b, 69, 50, 2, 6, '#8a5426'); r(b, 2, 2, 3, 148, '#b0743c');
  }
};
