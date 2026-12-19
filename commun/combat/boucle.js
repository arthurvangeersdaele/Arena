// Une animation qui ne s'arrête pas : sur iPhone, requestAnimationFrame se tait parfois (économie d'énergie, retour d'un autre onglet, caméra), et une seule image ratée suffisait à tout figer.
// f(t) est appelée à chaque image. Si le navigateur ne donne plus d'images alors que la page est visible, un minuteur prend le relais. Renvoie la fonction qui arrête.
export function boucle(f) {
  let vif = true, der = performance.now(), id = 0, relais = false, dit = false; const image = t => { der = performance.now(); try { f(t); } catch (e) { if (!dit) { dit = true; console.warn('Image sautée :', e); } } };
  const pas = t => { if (!vif) return; relais = false; id = requestAnimationFrame(pas); image(t); }; id = requestAnimationFrame(pas);
  const m = setInterval(() => { if (document.hidden || performance.now() - der < (relais ? 35 : 400)) return; relais = true; cancelAnimationFrame(id); id = requestAnimationFrame(pas); image(performance.now()); }, 40);
  return () => { vif = false; cancelAnimationFrame(id); clearInterval(m); };
}
