// Highlight the right option for this device and offer the browser's install prompt.
(() => {
  const ua = navigator.userAgent;
  const id = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'iphone' : 'desktop';
  document.getElementById(id)?.classList.add('hl');

  let prompt = null;
  const button = document.getElementById('installHere');
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); prompt = event; });
  button?.addEventListener('click', async () => {
    if (prompt) { prompt.prompt(); await prompt.userChoice; prompt = null; return; }
    if (window.matchMedia('(display-mode: standalone)').matches) { button.textContent = 'Already installed'; return; }
    button.textContent = 'Use the install icon in the address bar';
  });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
})();
