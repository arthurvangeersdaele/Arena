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
// les boutons de façade, ronds, avec la couleur de leur signe sur la manette (Xbox et PlayStation colorés, Nintendo blanc)
export const FACES = {
  xbox: { A: '#6cc644', B: '#ff5148', X: '#4aa3ff', Y: '#ffc531' },
  ps: { Croix: '#8fb4ff', Rond: '#ff6b6b', Carré: '#f29ad8', Triangle: '#4fd1b0' },
  switch: { A: '#ffffff', B: '#ffffff', X: '#ffffff', Y: '#ffffff' },
  generique: { 1: '#ffffff', 2: '#ffffff', 3: '#ffffff', 4: '#ffffff' }
};
export const libelles = pad => { const b = boutons(pad), l = ['Stick', b.bas, b.haut, b.droite]; l.fam = modele(pad).fam; return l; };
export const pause = pad => boutons(pad).pause;
// les noms du menu : deux manettes du même modèle sont numérotées
export function noms(liste) { const m = liste.map(modele), n = {}; m.forEach(x => n[x.nom] = (n[x.nom] || 0) + 1); const k = {}; return m.map((x, i) => { const c = couleurDe(liste[i]); return c ? `${x.nom.replace(/^Manette /, '').replace(/ \(PS5\)$/, '')} ${c.nom}` : n[x.nom] > 1 ? `${x.nom} ${k[x.nom] = (k[x.nom] || 0) + 1}` : x.nom; }); }

// ---------- les lumières des DualSense ----------
// Seule la DualSense (PS5) est allumée. La couleur suit l'ordre d'arrivée des manettes sur le site, pas le côté :
// la première DualSense détectée est toujours rouge sang, la deuxième vert émeraude, puis or, puis bleue ; ses voyants de joueur montrent 1, 2, 3 ou 4.
// Le menu des manettes dit la couleur, et l'anneau sous le personnage la prend.
// [nom, couleur à l'écran, couleur envoyée à la barre lumineuse] : les DEL bleuissent les verts, la barre reçoit donc un vert moins bleu
export const COULEURS = [['rouge', [150, 10, 24]], ['vert', [18, 150, 96], [24, 170, 22]], ['or', [255, 168, 24]], ['bleu', [40, 120, 255]]];
const VOYANTS = [0x04, 0x0a, 0x15, 0x1b];
const SENSE = ['0ce6', '0df2'], hex4 = n => n.toString(16).padStart(4, '0');
export const estDualSense = pad => { const m = modele(pad); return m.v === '054c' && SENSE.includes(m.p) || /dualsense/i.test(pad?.id || ''); };
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return b => { let c = 0xffffffff; for (const x of b) c = t[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }; })();
const signe = (id, d) => { const c = CRC([0xa2, id, ...d.subarray(0, d.length - 4)]); d[d.length - 4] = c & 255; d[d.length - 3] = c >>> 8 & 255; d[d.length - 2] = c >>> 16 & 255; d[d.length - 1] = c >>> 24; };
const sortie = (dev, id) => dev.collections.some(c => c.outputReports?.some(r => r.reportId === id));
let seq = 0;
// DualSense : rapport 0x02 en USB, 0x31 en Bluetooth (avec un en-tête et une somme de contrôle)
async function envoie(dev, commun) {
  if (sortie(dev, 0x02)) return dev.sendReport(0x02, commun);
  const d = new Uint8Array(77); d[0] = (seq = (seq + 1) & 15) << 4; d[1] = 0x10; d.set(commun, 2); signe(0x31, d); return dev.sendReport(0x31, d);
}
async function couleur(dev, [r, g, b], k, premier) {
  await ouvre(dev);
  if (premier) {
    // en Bluetooth, la manette n'écoute les rapports complets qu'après qu'on a lu son calibrage (rapport 0x05)
    if (!sortie(dev, 0x02)) try { await dev.receiveFeatureReport(0x05); } catch { }
    // puis on éteint la lueur bleue de démarrage (« light out ») avant de donner la couleur : envoyées ensemble, la manette peut garder son bleu
    const prep = new Uint8Array(47); prep[38] = 0x02; prep[41] = 0x02; await envoie(dev, prep); await new Promise(r => setTimeout(r, 120));
  }
  const commun = new Uint8Array(47); commun[1] = 0x04 | 0x10; commun[42] = 0x00; commun[43] = VOYANTS[k % 4]; commun[44] = r; commun[45] = g; commun[46] = b;
  await envoie(dev, commun);
}
// l'état des couleurs d'une DualSense : null (pas une DualSense, ou couleurs éteintes, ou navigateur sans WebHID), 'a-autoriser' ou 'autorisee'
export async function etatLumiere(pad) { if (!couleurDe(pad)) return null; const m = modele(pad).p; return (await autorisees()).some(d => hex4(d.productId) === m) ? 'autorisee' : 'a-autoriser'; }
const FILTRES = SENSE.map(p => ({ vendorId: 0x054c, productId: parseInt(p, 16) }));
const autorisees = async () => { try { return (await navigator.hid.getDevices()).filter(d => d.vendorId === 0x054c && SENSE.includes(hex4(d.productId))); } catch { return []; } };
// le réglage « Allumer les couleurs » : activé par défaut, ne concerne que les DualSense
const CLE = 'arena.lumieres';
export const lumieresActives = () => { try { return localStorage.getItem(CLE) !== '0'; } catch { return true; } };
export const regleLumieres = v => { try { localStorage.setItem(CLE, v ? '1' : '0'); } catch { } if (v) eclaire(); else eteint(); dispatchEvent(new Event('manettes')); };
export const lumieresPossibles = () => !!navigator.hid;
export const dualSenses = () => [...(navigator.getGamepads?.() || [])].filter(p => p && estDualSense(p)).sort((a, b) => a.index - b.index);
// la première fois, le navigateur doit montrer sa liste pour qu'on autorise la manette ; il s'en souvient ensuite
export async function autoriseLumieres() { if (!navigator.hid) return 0; try { await navigator.hid.requestDevice({ filters: FILTRES }); } catch { } const n = (await autorisees()).length; if (n) { try { localStorage.setItem('arena.hid', '1'); } catch { } for (const d of await autorisees()) try { await ouvre(d); } catch { } } return n; }
// déjà autorisée une fois sur cet ordinateur : si le navigateur l'a oubliée (il garde l'autorisation tant qu'il le peut), on la redemande au premier clic
const dejaVue = () => { try { return localStorage.getItem('arena.hid') === '1'; } catch { return false; } };
const deja = new WeakSet(), hexa = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
// la couleur d'une manette (null si ce n'est pas une DualSense, ou si les couleurs sont éteintes) : son rang parmi les DualSense branchées
export function couleurDe(pad) { if (!pad || !navigator.hid || !lumieresActives() || !estDualSense(pad)) return null; const k = Math.max(0, dualSenses().findIndex(p => p.index === pad.index)), [nom, rgb] = COULEURS[k % COULEURS.length]; return { nom, rgb, hex: hexa(rgb), k }; }
// chaque DualSense branchée envoie sa couleur à l'appareil autorisé du même modèle (dans l'ordre où le navigateur les donne)
export async function eclaire() {
  if (!navigator.hid || !lumieresActives()) return; const devs = await autorisees(); if (!devs.length) return; const pads = dualSenses(), libres = [...devs];
  const cibles = pads.length ? pads.map((p, k) => { const m = modele(p).p, i = Math.max(0, libres.findIndex(d => hex4(d.productId) === m)); return [libres.splice(i, 1)[0], k]; }).filter(x => x[0]) : devs.map((d, k) => [d, k]);
  for (const [dev, k] of cibles) { try { { const C2 = COULEURS[k % COULEURS.length]; await couleur(dev, C2[2] || C2[1], k, !deja.has(dev)); } deja.add(dev); } catch (e) { console.warn('Couleur de la DualSense non envoyée', e); } }
}
async function eteint() { for (const dev of await autorisees()) { try { await couleur(dev, [0, 0, 0], 0, false); } catch { } } }
// à surveiller sur les pages de jeu : dès qu'une DualSense arrive, ses couleurs s'allument ; si le navigateur ne l'a pas encore autorisée,
// sa liste s'ouvre au premier clic ou à la première touche (une seule fois par visite ; un refus n'est pas redemandé)
let demande = false;
// ---------- lire la DualSense nous-mêmes ----------
// En Bluetooth, dès qu'on lui parle (couleur), la DualSense passe en rapports complets que l'API Gamepad du navigateur ne lit plus :
// la manette paraît branchée mais ne commande plus rien, même après un rechargement. On lit donc ses rapports (WebHID) et on les rend
// sous la forme d'une manette standard, à la même place dans navigator.getGamepads(). En USB, ça ne change rien à ce qu'on lit.
const etats = new Map(), places = new Map(), ouverts = [];
function lit(id, d) {
  let lx, ly, rx, ry, l2, r2, b0, b1, b2;
  if (id === 0x31 || (id === 0x01 && d.length > 20)) { const o = id === 0x31 ? 1 : 0; [lx, ly, rx, ry, l2, r2] = d.slice(o, o + 6); [b0, b1, b2] = d.slice(o + 7, o + 10); }
  else if (id === 0x01 && d.length >= 9) [lx, ly, rx, ry, b0, b1, b2, l2, r2] = d.slice(0, 9);
  else return null;
  const h = b0 & 15, oui = v => v ? 1 : 0, ax = v => Math.max(-1, Math.min(1, (v - 128) / 127.5));
  return { b: [oui(b0 & 0x20), oui(b0 & 0x40), oui(b0 & 0x10), oui(b0 & 0x80), oui(b1 & 1), oui(b1 & 2), l2 / 255, r2 / 255, oui(b1 & 0x10), oui(b1 & 0x20), oui(b1 & 0x40), oui(b1 & 0x80), oui([7, 0, 1].includes(h)), oui([3, 4, 5].includes(h)), oui([5, 6, 7].includes(h)), oui([1, 2, 3].includes(h)), oui(b2 & 1)], a: [ax(lx), ax(ly), ax(rx), ax(ry)] };
}
// une seule ouverture par manette : deux ouvertures en même temps font échouer la seconde (et la couleur avec elle)
const ouvertures = new WeakMap();
function ouvre(dev) {
  if (!ouvertures.has(dev)) ouvertures.set(dev, (async () => {
    if (!dev.opened) await dev.open();
    if (!ouverts.includes(dev)) ouverts.push(dev);
    dev.addEventListener('inputreport', e => { const s = lit(e.reportId, new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength)); if (!s) return; etats.set(dev, { ...s, t: performance.now() }); });
  })().catch(e => { ouvertures.delete(dev); throw e; }));
  return ouvertures.get(dev);
}
const brut = navigator.getGamepads ? navigator.getGamepads.bind(navigator) : null, sony = p => p && (estDualSense(p) || /054c/i.test(p.id));
let annonces = new Set();
if (brut && navigator.hid) {
  navigator.getGamepads = () => {
    const L = [...brut()]; while (L.length < 4) L.push(null); const t = performance.now(), vivants = ouverts.filter(d => t - (etats.get(d)?.t || -1e9) < 3000);
    if (!vivants.length) return L;
    const vrais = L.filter(sony).sort((a, b) => a.index - b.index), prises = new Set(places.values());
    vivants.forEach((dev, k) => {
      let i = places.get(dev); if (i == null) { i = vrais[k]?.index ?? L.findIndex((p, j) => !p && !prises.has(j)); if (i < 0) i = L.length; places.set(dev, i); prises.add(i); }
      // toujours le même nom, quel que soit celui que le navigateur donne à la manette quand il ne la lit plus
      const s = etats.get(dev); L[i] = { index: i, id: `DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: ${hex4(dev.productId)})`, mapping: 'standard', connected: true, timestamp: s.t, buttons: s.b.map(v => ({ pressed: v > .5, touched: v > .5, value: v })), axes: s.a, vibrationActuator: null };
      if (!annonces.has(i)) { annonces.add(i); const e = new Event('gamepadconnected'); e.gamepad = L[i]; setTimeout(() => dispatchEvent(e)); }
    });
    // la même manette, revue par le navigateur sous un autre nom ou à une autre place : on la cache, la nôtre suffit
    if (vrais.length <= vivants.length) for (const p of vrais) if (![...places.values()].includes(p.index)) L[p.index] = null;
    return L;
  };
  // le navigateur croit la manette partie (il ne la lit plus) : tant qu'on la lit, elle reste là
  addEventListener('gamepaddisconnected', e => { const t = performance.now(); if ([...places.entries()].some(([d, i]) => i === e.gamepad?.index && t - (etats.get(d)?.t || -1e9) < 3000)) e.stopImmediatePropagation(); }, true);
}
// ---------- vibrer ----------
// une manette lue par le navigateur vibre par l'API Gamepad (Xbox, DualSense en USB…) ; une DualSense que la page lit elle-même
// (WebHID) reçoit l'ordre directement : moteurs « compatibles » (rapport de sortie, octets 2 et 3), sans toucher à la couleur.
async function moteurs(dev, fort, faible) { const r = new Uint8Array(47); r[0] = 0x01 | 0x02; r[2] = faible; r[3] = fort; await ouvre(dev); await envoie(dev, r); }
export async function vibre(pad, ms = 350, fort = 1, faible = .7) {
  if (!pad) return; const dev = [...places.entries()].find(([d, i]) => i === pad.index && ouverts.includes(d))?.[0];
  if (dev) { try { await moteurs(dev, Math.round(fort * 255), Math.round(faible * 255)); setTimeout(() => moteurs(dev, 0, 0).catch(() => { }), ms); } catch (e) { console.warn('Vibration de la DualSense non envoyée', e); } return; }
  const vrai = brut?.()[pad.index]; try { await vrai?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: fort, weakMagnitude: faible }); } catch { }
}
// deux petits coups, comme un « bip » qu'on sent dans les mains
export async function salue(pad) { await vibre(pad, 140, 1, .8); setTimeout(() => vibre(pad, 220, .7, 1), 260); }
let surveillees = false;
export function surveille() {
  if (!navigator.hid || surveillees) return; surveillees = true;
  const voit = async () => { if (!lumieresActives() || !(dualSenses().length || dejaVue())) return; if ((await autorisees()).length) return eclaire(); if (demande) return; demande = true;
    const geste = async () => { removeEventListener('pointerdown', geste, true); removeEventListener('keydown', geste, true); if (lumieresActives() && (dualSenses().length || dejaVue()) && await autoriseLumieres()) eclaire(); };
    addEventListener('pointerdown', geste, true); addEventListener('keydown', geste, true); };
  const branche = async () => { for (const d of await autorisees()) try { await ouvre(d); } catch { } };
  addEventListener('gamepadconnected', voit); navigator.hid.addEventListener?.('connect', async () => { await branche(); eclaire(); }); branche().then(async () => { if ((await autorisees()).length) eclaire(); else voit(); }); // déjà autorisées : couleurs tout de suite, à chaque page
  // une manette déjà branchée mais pas encore vue par la page apparaît au premier bouton pressé
  const t = setInterval(() => { if (dualSenses().length) { clearInterval(t); voit(); } }, 1500);
}
