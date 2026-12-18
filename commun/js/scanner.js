// Lecture des QR codes du jeu avec la caméra, sans quitter la fiche. L'image reste sur le téléphone.
export const possible = () => !!navigator.mediaDevices?.getUserMedia;
// un QR code du jeu donne { g } (récompense) ou { c } (code d'une carte) ; tout autre QR code donne null
export function lien(texte) {
  try { const u = new URL(texte), ici = new URL('./', location.href); if (u.origin !== ici.origin || u.pathname.replace(/index\.html$/, '') !== ici.pathname) return null; const g = u.searchParams.get('g'), c = u.searchParams.get('c'); return g ? { g } : c ? { c } : null; } catch { return null; }
}
// iOS peut poser ses boutons de lecture sur une vidéo : elle reste donc cachée sous « vue », un canvas où l'image est recopiée
export function camera(video, vue, vu) {
  let flux, fini = false, minuteur, trame; const V = vue.getContext('2d');
  const affiche = () => { if (fini) return; const w = video.videoWidth, h = video.videoHeight, m = Math.min(w, h); if (m && video.readyState > 1) { const n = Math.min(720, m); if (vue.width !== n) vue.width = vue.height = n; V.drawImage(video, (w - m) / 2, (h - m) / 2, m, m, 0, 0, n, n); } trame = requestAnimationFrame(affiche); };
  const relance = () => { if (!fini && flux) video.play().catch(() => { }); }; video.addEventListener('pause', relance);
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const stop = () => { fini = true; clearTimeout(minuteur); cancelAnimationFrame(trame); flux?.getTracks().forEach(t => t.stop()); video.srcObject = null; };
  const pret = (async () => {
    const jsQR = import('./jsqr.mjs?v=15'); jsQR.catch(() => { }); flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (fini) return stop(); video.srcObject = flux; await video.play().catch(() => { }); affiche(); const lis = (await jsQR).default; let tour = 0;
    const pas = () => {
      if (fini) return; const w = video.videoWidth, h = video.videoHeight;
      if (w && video.readyState > 1) { // le carré visible, puis une fois sur deux son centre agrandi, pour un code lointain
        const m = Math.min(w, h) * (tour++ % 2 ? .6 : 1), n = Math.min(640, Math.round(m)); c.width = c.height = n; g.drawImage(video, (w - m) / 2, (h - m) / 2, m, m, 0, 0, n, n); const r = lis(g.getImageData(0, 0, n, n).data, n, n, { inversionAttempts: 'dontInvert' }); if (r?.data && !fini) vu(r.data);
      } if (!fini) minuteur = setTimeout(pas, 90);
    }; pas();
  })(); return { stop, pret };
}
