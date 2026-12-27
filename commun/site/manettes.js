// Les manettes : reconnaître la marque et le modèle d'après ce que le navigateur en dit (nom, fabricant, produit),
// nommer les boutons comme ils sont gravés sur la manette, et allumer la barre lumineuse des manettes PlayStation (WebHID, Chrome et Edge).
// Le navigateur ne montre une manette qu'après l'appui sur un de ses boutons ; il ne donne aucun moyen de piloter les lumières des autres marques.

const VENDEURS = { '045e': 'xbox', '054c': 'ps', '057e': 'switch', '2dc8': '8bitdo', '046d': 'logitech', '28de': 'steam', '18d1': 'stadia', '0f0d': 'hori', '0e6f': 'pdp', '24c6': 'powera', '20d6': 'powera', '1532': 'razer', '0738': 'madcatz', '2e24': 'hyperx' };
const PRODUITS = {
  '054c': { '0268': 'DualShock 3', '05c4': 'DualShock 4', '09cc': 'DualShock 4', '0ba0': 'DualShock 4', '0ce6': 'DualSense', '0df2': 'DualSense Edge' },
  '045e': { '028e': 'Xbox 360', '0719': 'Xbox 360', '02d1': 'Xbox One', '02dd': 'Xbox One', '02ea': 'Xbox One', '02e0': 'Xbox One', '02fd': 'Xbox One', '0b12': 'Xbox Series', '0b13': 'Xbox Series', '0b20': 'Xbox Series', '0b21': 'Xbox Series', '02e3': 'Xbox Elite', '0b00': 'Xbox Elite', '0b05': 'Xbox Elite', '0b22': 'Xbox Elite' },
  '057e': { '2009': 'Pro Switch', '2006': 'Joy-Con gauche', '2007': 'Joy-Con droit', '200e': 'Joy-Con', '2017': 'Super Nintendo', '2019': 'Nintendo 64', '201e': 'Mega Drive' }
};
const MARQUES = { '8bitdo': '8BitDo', logitech: 'Logitech', steam: 'Steam', stadia: 'Stadia', hori: 'Hori', pdp: 'PDP', powera: 'PowerA', razer: 'Razer', madcatz: 'Mad Catz', hyperx: 'HyperX' };
// les boutons, à leur place dans le schéma standard du navigateur : bas, droite, gauche, haut, gâchettes hautes, et le bouton de pause
const BOUTONS = {
  xbox: { bas: 'A', droite: 'B', gauche: 'X', haut: 'Y', lb: 'LB', rb: 'RB', pause: 'Menu' },
  ps: { bas: 'Croix', droite: 'Rond', gauche: 'Carré', haut: 'Triangle', lb: 'L1', rb: 'R1', pause: 'Options' },
  // chez Nintendo, A est à droite et B en bas : le navigateur range les boutons par leur place, pas par leur lettre
  switch: { bas: 'B', droite: 'A', gauche: 'Y', haut: 'X', lb: 'L', rb: 'R', pause: '+' },
  generique: { bas: '1', droite: '2', gauche: '3', haut: '4', lb: 'L', rb: 'R', pause: 'Start' }
};
const ids = id => { const c = /vendor:\s*([0-9a-f]{4}).*product:\s*([0-9a-f]{4})/i.exec(id) || /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(id); return c ? [c[1].toLowerCase().padStart(4, '0'), c[2].toLowerCase().padStart(4, '0')] : [null, null]; };
// { fam (pour les noms de boutons), nom (pour le menu), v, p }
export function modele(pad) {
  const id = pad?.id || '', [v, p] = ids(id), marque = VENDEURS[v];
  let fam, nom;
  if (marque === 'ps' || /dualsense|dualshock|playstation/i.test(id)) { fam = 'ps'; const m = PRODUITS['054c'][p] || (/dualsense/i.test(id) ? 'DualSense' : /dualshock/i.test(id) ? 'DualShock 4' : ''); nom = m ? `Manette ${m}${m.startsWith('DualSense') ? ' (PS5)' : m === 'DualShock 4' ? ' (PS4)' : m === 'DualShock 3' ? ' (PS3)' : ''}` : 'Manette PlayStation'; }
  else if (marque === 'xbox' || /xbox|xinput/i.test(id)) { fam = 'xbox'; const m = PRODUITS['045e'][p]; nom = m ? `Manette ${m}` : 'Manette Xbox'; }
  else if (marque === 'switch' || /nintendo|joy-?con|pro controller/i.test(id)) { fam = 'switch'; const m = PRODUITS['057e'][p]; nom = m ? (m.startsWith('Joy') ? m : `Manette ${m}`) : 'Manette Nintendo'; }
  else if (marque) { fam = marque === '8bitdo' ? (/xinput/i.test(id) ? 'xbox' : 'switch') : 'xbox'; nom = `Manette ${MARQUES[marque]}`; }
  else { fam = pad?.mapping === 'standard' ? 'xbox' : 'generique'; const t = id.replace(/\(.*$/, '').replace(/^[0-9a-f]{1,4}-[0-9a-f]{1,4}-/i, '').replace(/\s+/g, ' ').trim(); nom = t && t.length < 40 && !/^usb gamepad$/i.test(t) ? t : 'Manette'; }
  return { fam, nom, v, p };
}
export const boutons = pad => BOUTONS[modele(pad).fam];
// les libellés des quatre commandes du jeu (bouger, attaquer, spécial, esquiver) et de la pause, pour cette manette
export const libelles = pad => { const b = boutons(pad); return ['Stick', b.bas, b.haut, b.droite]; };
export const pause = pad => boutons(pad).pause;
// les noms du menu : deux manettes du même modèle sont numérotées
export function noms(liste) { const m = liste.map(modele), n = {}; m.forEach(x => n[x.nom] = (n[x.nom] || 0) + 1); const k = {}; return m.map(x => n[x.nom] > 1 ? `${x.nom} ${k[x.nom] = (k[x.nom] || 0) + 1}` : x.nom); }

// ---------- les lumières des manettes PlayStation ----------
// Couleur de chaque côté : or pour la joueureuse 1, bleu pour la joueureuse 2 (et les voyants de joueur 1 ou 2 sur la DualSense).
export const COULEURS = [[255, 168, 24], [40, 120, 255]];
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return b => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
const signe = (id, d) => { const c = CRC([0xa2, id, ...d.subarray(0, d.length - 4)]); d[d.length - 4] = c & 255; d[d.length - 3] = c >>> 8 & 255; d[d.length - 2] = c >>> 16 & 255; d[d.length - 1] = c >>> 24; };
const sortie = (dev, id) => dev.collections.some(c => c.outputReports?.some(r => r.reportId === id));
let seq = 0;
async function couleur(dev, [r, g, b], joueur, premier) {
  if (!dev.opened) await dev.open();
  const sense = ['0ce6', '0df2'].includes(dev.productId.toString(16).padStart(4, '0'));
  if (sense) { // DualSense : rapport 0x02 en USB, 0x31 en Bluetooth (avec un en-tête et une somme de contrôle)
    const commun = new Uint8Array(47); commun[1] = 0x04 | 0x10; if (premier) { commun[38] = 0x02; commun[41] = 0x02; } commun[43] = joueur ? 0x0a : 0x04; commun[44] = r; commun[45] = g; commun[46] = b;
    if (sortie(dev, 0x02)) await dev.sendReport(0x02, commun);
    else { const d = new Uint8Array(77); d[0] = (seq = (seq + 1) & 15) << 4; d[1] = 0x10; d.set(commun, 2); signe(0x31, d); await dev.sendReport(0x31, d); }
  } else { // DualShock 4 : rapport 0x05 en USB, 0x11 en Bluetooth
    if (sortie(dev, 0x05)) { const d = new Uint8Array(31); d[0] = 0x02; d[5] = r; d[6] = g; d[7] = b; await dev.sendReport(0x05, d); }
    else { const d = new Uint8Array(77); d[0] = 0xc0; d[2] = 0x02; d[7] = r; d[8] = g; d[9] = b; signe(0x11, d); await dev.sendReport(0x11, d); }
  }
}
export const lumieresPossibles = () => !!navigator.hid;
// une seule fois : le navigateur demande quelles manettes PlayStation on autorise ; ensuite il s'en souvient et les couleurs s'allument seules
export async function autoriseLumieres() { if (!navigator.hid) return 0; try { await navigator.hid.requestDevice({ filters: [{ vendorId: 0x054c }] }); } catch { } return (await navigator.hid.getDevices()).filter(d => d.vendorId === 0x054c).length; }
const deja = new WeakSet();
// pads : la manette de chaque côté (ou null) ; chaque manette PlayStation autorisée prend la couleur du côté qui joue avec un modèle du même produit
export async function eclaire(pads) {
  if (!navigator.hid) return; let devs; try { devs = (await navigator.hid.getDevices()).filter(d => d.vendorId === 0x054c); } catch { return; } if (!devs.length) return;
  const libres = [...devs];
  for (const i of [0, 1]) { const p = pads[i], m = p && modele(p); if (!m || m.fam !== 'ps') continue; const k = libres.findIndex(d => d.productId.toString(16).padStart(4, '0') === m.p); const dev = libres.splice(k >= 0 ? k : 0, 1)[0]; if (!dev) continue; try { await couleur(dev, COULEURS[i], i, !deja.has(dev)); deja.add(dev); } catch { } }
}
