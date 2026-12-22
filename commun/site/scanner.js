// Lecture des QR codes du jeu avec la caméra, sans quitter la fiche. L'image reste sur le téléphone.
export const possible = () => !!navigator.mediaDevices?.getUserMedia;
// un QR code du jeu donne { g } (récompense) ou { c } (une carte, « papier », ou une fiche) ; tout autre QR code donne null
export function lien(texte) {
  try { const u = new URL(texte), ici = new URL('./', location.href); if (u.origin !== ici.origin || u.pathname.replace(/index\.html$/, '') !== ici.pathname) return null; const q = k => u.searchParams.get(k); return q('d') ? { d: q('d') } : q('g') ? { g: q('g') } : q('x') ? { x: q('x') } : q('c') ? { c: q('c'), t: q('t') || '', w: q('w') || '', e: q('e') || '', n: q('n') || '', papier: !u.searchParams.has('w') } : q('o') ? { o: q('o') } : null; } catch { return null; }
}
// iOS peut poser ses boutons de lecture sur une vidéo : elle reste donc cachée sous « vue », un canvas où l'image est recopiée
// o : { appareil } pour choisir la caméra, { face: 'user' } pour la caméra avant, { aPart: true } pour lire les QR codes dans un fil séparé (le jeu reste fluide à côté)
// Safari redemande la permission à chaque ouverture : une fois donnée, la caméra est mise en veille au lieu d'être fermée, et resservie. Sur téléphone, elle se ferme après deux minutes.
let veille = null; const vive = s => s?.getVideoTracks().some(t => t.readyState === 'live'), ferme = () => { clearTimeout(veille?.m); veille?.flux.getTracks().forEach(t => t.stop()); veille = null; }; addEventListener('pagehide', ferme);
const range = (flux, appareil) => { if (!vive(flux)) return; if (veille && veille.flux !== flux) ferme(); flux.getTracks().forEach(t => t.enabled = false); veille = { flux, appareil, m: document.documentElement.classList.contains('tel') ? setTimeout(ferme, 120000) : 0 }; };
const sort = appareil => { if (!veille) return null; const { flux, appareil: a, m } = veille; if (a !== appareil || !vive(flux)) { ferme(); return null; } clearTimeout(m); veille = null; flux.getTracks().forEach(t => t.enabled = true); return flux; };
export function camera(video, vue, vu, o = {}) {
  let flux, fini = false, minuteur, trame, ouvrier = null, suiteDe; const V = vue.getContext('2d');
  const affiche = () => { if (fini) return; const w = video.videoWidth, h = video.videoHeight, m = Math.min(w, h); if (m && video.readyState > 1) { const n = Math.min(720, m); if (vue.width !== n) vue.width = vue.height = n; V.drawImage(video, (w - m) / 2, (h - m) / 2, m, m, 0, 0, n, n); } trame = requestAnimationFrame(affiche); };
  const relance = () => { if (!fini && flux) video.play().catch(() => { }); }; video.addEventListener('pause', relance);
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const stop = () => { fini = true; ouvrier?.terminate(); clearTimeout(minuteur); cancelAnimationFrame(trame); if (flux) range(flux, o.appareil || ''); flux = null; video.srcObject = null; };
  const pret = (async () => {
    const jsQR = import('../lib/jsqr.mjs?v=275'); jsQR.catch(() => { }); flux = sort(o.appareil || '') || await navigator.mediaDevices.getUserMedia({ audio: false, video: { ...(o.appareil ? { deviceId: { exact: o.appareil } } : { facingMode: { ideal: o.face || 'environment' } }), width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (fini) return stop(); video.srcObject = flux; await video.play().catch(() => { }); affiche(); let lis = (await jsQR).default, tour = 0;
    if (o.aPart) try { const w = new Worker(new URL('./lecteur.js?v=275', import.meta.url), { type: 'module' }); let suite; suiteDe = f => { suite = f; }; w.onmessage = e => suite?.(e.data && { data: e.data }); w.onerror = () => { suite?.(null); ouvrier = null; }; ouvrier = w; } catch { }
    const pas = async () => {
      if (fini) return; const w = video.videoWidth, h = video.videoHeight;
      if (w && video.readyState > 1) { // le carré visible, puis une fois sur deux son centre agrandi, pour un code lointain
        const m = Math.min(w, h) * (tour++ % 2 ? .6 : 1), n = Math.min(640, Math.round(m)); c.width = c.height = n; g.drawImage(video, (w - m) / 2, (h - m) / 2, m, m, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, r = ouvrier ? await new Promise(f => { suiteDe(f); ouvrier.postMessage({ d, n }, [d.buffer]); }) : lis(d, n, n, { inversionAttempts: 'dontInvert' }); if (r?.data && !fini) vu(r.data);
      } if (!fini) minuteur = setTimeout(pas, 90);
    }; pas();
  })(); return { stop, pret };
}
