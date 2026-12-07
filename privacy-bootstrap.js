// Spider Stats start-up: service worker for instant/offline opening, update banner, and image fallbacks.
(() => {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    const hadController = !!navigator.serviceWorker.controller;
    let shown = false;
    const showUpdate = () => {
      if (shown || !hadController) return;
      shown = true;
      const bar = document.createElement('div');
      bar.className = 'update-banner';
      bar.setAttribute('role', 'status');
      bar.innerHTML = '<span>A new version of Spider Stats is ready.</span><button type="button">Reload</button>';
      bar.querySelector('button').addEventListener('click', () => location.reload());
      document.body.append(bar);
    };
    navigator.serviceWorker.addEventListener('controllerchange', showUpdate);
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
        if (!registration) return;
        registration.update().catch(() => {});
        // Installed apps can stay open for days: check again whenever the app comes back to the front.
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') registration.update().catch(() => {});
        });
      } catch (error) {
        console.warn('Spider Stats service worker registration failed:', error);
      }
    };
    if (document.readyState === 'complete') register();
    else window.addEventListener('load', register, { once: true });
  }

  // Replace inline image handlers so inline scripts can remain blocked.
  document.addEventListener('error', event => {
    if (event.target instanceof HTMLImageElement) event.target.classList.add('image-missing');
  }, true);
})();
