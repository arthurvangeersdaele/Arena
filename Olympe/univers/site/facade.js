// Façade des portes par défaut, pour un univers qui n'a pas la sienne : un portail de pierre simple.
const r = (q, x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }, L = 288, TOIT = 42;
export const FACADE = {
  L, TOIT: 0, H: 196, X0: 60, X1: 228, Y0: 34, Y1: 186,
  devant(g) { r(g, 14, 4, L - 28, 34, '#10203c'); r(g, 18, 8, L - 36, 24, '#c3ccda'); r(g, 18, 8, L - 36, 4, '#eef2f8'); r(g, 18, 27, L - 36, 5, '#8796b0'); for (const x of [20, 228]) { r(g, x, 34, 40, 152, '#10203c'); r(g, x + 4, 36, 32, 148, '#c3ccda'); r(g, x + 4, 36, 5, 148, '#eef2f8'); r(g, x + 28, 36, 8, 148, '#8796b0'); for (let y = 58; y < 180; y += 24) r(g, x + 4, y, 32, 2, '#8796b0'); } r(g, 8, 186, L - 16, 10, '#10203c'); r(g, 11, 188, L - 22, 8, '#c3ccda'); },
  battant(b) { r(b, 0, 0, 84, 152, '#10203c'); r(b, 2, 2, 80, 148, '#5b6b85'); r(b, 2, 2, 4, 148, '#8796b0'); for (const y of [10, 82]) { r(b, 12, y, 60, 60, '#10203c'); r(b, 14, y + 2, 56, 56, '#6f819e'); r(b, 14, y + 2, 56, 3, '#8796b0'); } r(b, 70, 72, 8, 8, '#f0b429'); }
};
