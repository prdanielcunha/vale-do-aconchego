"use strict";
// Controles do responsavel + regra de jogabilidade MillionsNest:
// pressionar/tocar duas vezes nunca seleciona nem da zoom do navegador.
(() => {
  const stop = e => { if (!e.target.closest('input,textarea')) e.preventDefault(); };
  document.addEventListener('gesturestart', stop, { passive: false });
  document.addEventListener('gesturechange', stop, { passive: false });
  document.addEventListener('dblclick', stop, { passive: false });
  document.addEventListener('contextmenu', e => { if (e.target.closest('#stage,button,canvas')) e.preventDefault(); });
  // Imagens de comparacao so baixam quando o dialogo abre (economiza ~8,5 MB na abertura).
  const dialog = document.getElementById('comparison');
  if (dialog) {
    const load = () => dialog.querySelectorAll('img[data-src]').forEach(img => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
    new MutationObserver(load).observe(dialog, { attributes: true, attributeFilter: ['open'] });
    dialog.addEventListener('click', load, { once: true });
  }
  const btn = document.getElementById('fullscreen'), hint = document.getElementById('fullscreenHint');
  if (btn) btn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      else if (hint) hint.hidden = false; // iPhone/Safari: Tela de Inicio
    } catch { if (hint) hint.hidden = false; }
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
