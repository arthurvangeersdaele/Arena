// Lit les QR codes dans un fil séparé.
import jsQR from '../lib/jsqr.mjs?v=252';
onmessage = e => { const { d, n } = e.data; let r = null; try { r = jsQR(d, n, n, { inversionAttempts: 'dontInvert' }); } catch { } postMessage(r?.data || null); };
