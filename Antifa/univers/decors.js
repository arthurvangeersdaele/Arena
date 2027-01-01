// Les arènes de l'univers Antifa. Chacune est construite sur le même modèle que la plaine de modele/univers/decors.js.
import * as B from '../../commun/combat/decor.js?v=594';
const arene = (id, nom, pal, ciel) => ({
  ...B, id, nom,
  fond: () => B.fond({ temple: false, pal, dalles: [pal[2], pal[1], pal[2], pal[1]], tranche: pal[3] }),
  colonne: e => B.colonne(e, pal, pal[2]), pierre: pal,
  lointain(g, T, orage, foudre, cam) {
    ciel.forEach((c, i) => { g.fillStyle = c; g.fillRect(-20, -20 + i * 36, B.L + 40, 60); });
    const dx = (320 - cam.x) * .1; g.fillStyle = ciel[3]; for (let x = -20; x < B.L + 20; x += 2) { const h = 22 + Math.sin(x * .013) * 12 + Math.sin(x * .041) * 5; g.fillRect(x + (dx | 0), 112 - h, 2, h); }
    if (orage > 0) { g.globalAlpha = orage * .6; g.fillStyle = '#1b2038'; g.fillRect(-20, -20, B.L + 40, 140); g.globalAlpha = 1; }
    if (foudre > 0) { g.globalAlpha = Math.min(1, foudre); g.fillStyle = '#ffffff'; g.fillRect(-20, -20, B.L + 40, 140); g.globalAlpha = 1; }
  },
  anime() { }, premierPlan() { }
});
export const DECORS = [
  arene('remparts', 'Remparts de la Nation', ["#7084a0", "#5a6a80", "#485466", "#363f4c", "#242a33"], ["#52688a", "#7d93b0", "#c4cfdc", "#3b4a63"]),
  arene('defile', 'Place d’armes', ["#fbcf85", "#c9a66b", "#a08455", "#786340", "#50422a"], ["#d96d3b", "#e89a5b", "#f3c68e", "#fbe6c2"]),
  arene('plan', 'Bureau du Plan', ["#acb7c5", "#8a939e", "#6e757e", "#52585e", "#373a3f"], ["#6b7480", "#8a939e", "#aeb6bf", "#d6dbe0"]),
  arene('usine', 'Usine occupée', ["#70767f", "#5a5f66", "#484c51", "#36393d", "#242628"], ["#2f3236", "#4a4f55", "#6e747b", "#9aa0a6"]),
  arene('amphi', 'Amphithéâtre', ["#987048", "#7a5a3a", "#61482e", "#493622", "#302417"], ["#2c3e50", "#3d5670", "#6a8096", "#b8c6d2"]),
  arene('bourse', 'Salle des marchés', ["#399c71", "#2e7d5b", "#246448", "#1b4b36", "#123224"], ["#0f3d2e", "#1e6b4f", "#3fa37a", "#a8e0c4"]),
  arene('carte', 'Salle des cartes', ["#4c70a0", "#3d5a80", "#304866", "#24364c", "#182433"], ["#263859", "#3d5a80", "#98c1d9", "#e0fbfc"]),
  arene('fil', 'Fil infini', ["#492475", "#3b1d5e", "#2f174b", "#231138", "#170b25"], ["#05050a", "#1a0f2e", "#3b1d5e", "#6f2bd6"]),
  arene('plateau', 'Plateau de télévision', ["#124178", "#0f3460", "#0c294c", "#091f39", "#061426"], ["#1a1a2e", "#16213e", "#0f3460", "#e94560"]),
  arene('surveillance', 'Centre de surveillance', ["#264c58", "#1f3d47", "#183038", "#12242a", "#0c181c"], ["#0b1214", "#13252b", "#1f3d47", "#3c6e7c"]),
  arene('couloir', 'Couloir parlementaire', ["#735c50", "#5c4a40", "#493b33", "#372c26", "#241d19"], ["#3a2f2a", "#5c4a40", "#8a7463", "#c2ad99"]),
  arene('frontiere', 'Poste-frontière', ["#859e88", "#6b7f6d", "#556557", "#404c41", "#2a322b"], ["#4b5d4f", "#6b7f6d", "#95a895", "#cfd9c9"]),
  arene('serveurs', 'Salle des serveurs', ["#15485a", "#113a48", "#0d2e39", "#0a222b", "#06171c"], ["#06141b", "#0b2530", "#113a48", "#2a7f9e"]),
];
