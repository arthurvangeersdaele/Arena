// Les arènes de cet univers. fond() accepte des couleurs : voir commun/combat/decor.js, et Olympe/univers/decors.js pour des exemples poussés.
import * as B from '../../commun/combat/decor.js?v=183';
const PIERRE = ['#e6eaf0', '#c2cad6', '#97a2b4', '#68748a', '#3d475a'];
const plaine = {
  ...B, id: 'plaine', nom: 'La plaine',
  fond: () => B.fond({ temple: false, pal: PIERRE, dalles: ['#a9b4a0', '#b8c2ae', '#c6cfbb', '#d3dbc9'], tranche: '#5d6b58' }),
  colonne: e => B.colonne(e, PIERRE, '#97a2b4'), pierre: PIERRE,
  // le ciel et l'horizon, redessinés en continu : T = temps en secondes, cam.x fait glisser les plans
  lointain(g, T, orage, foudre, cam) {
    ['#4f93d6', '#78b0e4', '#a5cff0', '#d3eafa'].forEach((c, i) => { g.fillStyle = c; g.fillRect(-20, -20 + i * 36, B.L + 40, 60); });
    const dx = (320 - cam.x) * .1; g.fillStyle = '#7fa7c0'; for (let x = -20; x < B.L + 20; x += 2) { const h = 22 + Math.sin(x * .013) * 12 + Math.sin(x * .041) * 5; g.fillRect(x + (dx | 0), 112 - h, 2, h); }
    g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const x = (i * 157 + T * (3 + i)) % 760 - 60, y = 14 + i * 13 % 46; g.fillRect(x | 0, y, 54, 7); g.fillRect((x | 0) + 10, y - 5, 28, 5); }
    if (orage > 0) { g.globalAlpha = orage * .6; g.fillStyle = '#1b2038'; g.fillRect(-20, -20, B.L + 40, 140); g.globalAlpha = 1; } if (foudre > 0) { g.globalAlpha = Math.min(1, foudre); g.fillStyle = '#ffffff'; g.fillRect(-20, -20, B.L + 40, 140); g.globalAlpha = 1; }
  },
  anime() { }, premierPlan() { }
};
export const DECORS = [plaine];
