// Installable app: service worker for offline play, plus an Install button
// when the browser offers its install prompt (or on iOS, where the Share menu is used).
if ('serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(reg => {
        // Ask the worker to cache the game images and sound for offline play.
        const worker = reg.active || navigator.serviceWorker.controller;
        if (worker && navigator.onLine) worker.postMessage({ type: 'cache-assets' });
      })
      .catch(() => {});
  });
}

const installButton = document.getElementById('install');
let installPrompt = null;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const appInstalled = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

if (installButton) {
  if (isIos && !appInstalled()) installButton.hidden = false;

  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPrompt = e;
    installButton.hidden = false;
  });

  installButton.addEventListener('click', async () => {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      installButton.hidden = true;
      prompt.prompt();
      try { await prompt.userChoice; } catch (e) {}
    } else if (isIos) {
      alert('To install Desert Run: tap the Share button, then "Add to Home Screen".');
    }
    installButton.blur();
  });

  addEventListener('appinstalled', () => {
    installPrompt = null;
    installButton.hidden = true;
  });
}
