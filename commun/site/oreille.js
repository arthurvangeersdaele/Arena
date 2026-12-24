// L'oreille de l'écran musical : le micro (ou l'entrée ligne branchée sur la table de mixage), branché sur le cœur d'analyse.
import { coeur, REGLAGES } from './oreille-coeur.js?v=336';
export { REGLAGES };
export async function micros() { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch { return []; } }
export async function ecoute(id) {
  const flux = await navigator.mediaDevices.getUserMedia({ audio: { deviceId: id ? { exact: id } : undefined, echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(flux), an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; src.connect(an);
  const C = coeur(ctx.sampleRate, an.fftSize); C.indique(flux.getAudioTracks()[0]?.label);
  const db = new Float32Array(an.frequencyBinCount), onde = new Float32Array(an.fftSize);
  return {
    stop() { flux.getTracks().forEach(k => k.stop()); ctx.close(); },
    regle: nom => C.regle(nom),
    get bpm() { return C.bpm; },
    get source() { return C.source; },
    qualite: () => C.qualite(flux.getAudioTracks()[0]?.getSettings?.() || {}),
    maj(dt) { an.getFloatFrequencyData(db); an.getFloatTimeDomainData(onde); return C.pas(dt, db, onde); } };
}
