// Les panneaux de signalisation de la salle : une plaque de pierre bordée d'or, un pictogramme dessiné en pixels (jamais d'emoji).
// Un pictogramme se dessine sur une grille de 24 × 24 cases ; chaque case devient un carré de S pixels sur l'affiche.
export const E = '#10203c', OR = '#f0bf45', OR2 = '#c98f26', PIERRE = '#d9d0bb';
const N = 24;

// fauteuil roulant (accès PMR) : la roue en anneau, ouverte en haut à droite, et la personne assise devant
const acces = u => {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - 10.5, j - 15.5);
    if (d >= 7.2 && d <= 9.6 && !(i > 10 && j < 15)) u(i, j, 1, 1, E);
  }
  u(14, 0, 5, 5, E);        // tête
  u(12, 7, 4, 9, E);        // buste
  u(15, 9, 4, 2, E);        // bras
  u(8, 15, 9, 2, E);        // assise
  u(15, 16, 3, 6, E);       // cuisse et mollet
  u(15, 21, 5, 2, E);       // pied
};

// les deux toilettes : un homme en pantalon, une femme en robe
const toilettes = u => {
  u(2, 0, 6, 6, E); u(1, 8, 8, 8, E); u(1, 16, 3, 8, E); u(6, 16, 3, 8, E);
  u(15, 0, 6, 6, E);
  for (let j = 8; j < 24; j++) { const w = 4 + Math.round((j - 8) * 8 / 15); u(Math.round(18 - w / 2), j, w, 1, E); }
};

// le bar : une coupe à cocktail, le liquide doré, le pied posé
const bar = u => {
  for (let j = 0; j < 12; j++) {
    u(j, j, N - 2 * j, 1, E);
    if (j < 10) u(j + 2, j + 1, N - 2 * j - 4, 1, OR);
  }
  u(11, 12, 2, 9, E);
  u(6, 21, 12, 2, E);
};

// le cadenas (accès réservé) : l'anse en arc, le corps plein, et le trou de serrure découpé dans la couleur de la plaque
const reserve = u => {
  for (let j = 0; j <= 10; j++) for (let i = 0; i < N; i++) {
    const d = Math.hypot(i - 11.5, j - 10);
    if (d >= 5.5 && d <= 8) u(i, j, 1, 1, E);
  }
  u(3, 10, 18, 13, E);
  u(10, 14, 4, 4, PIERRE);  // trou de serrure
  u(11, 18, 2, 3, PIERRE);
};

export const PICTOS = { acces, toilettes, bar, reserve };

// dessine la plaque entière sur une zone de L × H pixels ; r(x, y, w, h, couleur) remplit un rectangle
export function plaque(r, L, H, nom, S = 5) {
  r(0, 0, L, H, E); r(6, 6, L - 12, H - 12, OR2); r(9, 9, L - 18, H - 18, PIERRE);
  for (const [x, y] of [[16, 16], [L - 22, 16], [16, H - 22], [L - 22, H - 22]]) { r(x, y, 6, 6, OR); r(x + 2, y + 2, 2, 2, E); }
  const X = Math.round((L - N * S) / 2), Y = Math.round((H - N * S) / 2);
  PICTOS[nom]((i, j, w, h, c) => r(X + i * S, Y + j * S, w * S, h * S, c));
}

// le même pictogramme en petit (12 × 12 cases), pour le bouton du dialogue : chaque case garde ce qui la remplit à moitié
export function petit(nom) {
  const g = Array.from({ length: N }, () => Array(N).fill('.'));
  PICTOS[nom]((i, j, w, h, c) => { for (let y = j; y < j + h; y++) for (let x = i; x < i + w; x++) if (y < N && x < N) g[y][x] = c === PIERRE ? '.' : '#'; });
  const out = [];
  for (let j = 0; j < 12; j++) { let s = ''; for (let i = 0; i < 12; i++) { let n = 0; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (g[2 * j + y][2 * i + x] === '#') n++; s += n >= 2 ? '#' : '.'; } out.push(s); }
  return out.join(' ');
}
