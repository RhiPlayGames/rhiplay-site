(() => {
  const google = window.googlefc = window.googlefc || {};
  const queue = google.callbackQueue = google.callbackQueue || [];
  let europeanChoicesAvailable = false;

  queue.push({
    CONSENT_API_READY: () => {
      if (typeof window.__tcfapi !== 'function') return;
      window.__tcfapi('addEventListener', 0, (data, success) => {
        europeanChoicesAvailable = success && data?.gdprApplies === true;
        const link = document.getElementById('privacy-choices');
        if (link) link.hidden = !europeanChoicesAvailable;
      });
    },
  });

  window.rhiplayOpenEuropeanChoices = () => {
    const cmp = window.googlefc;
    if (!europeanChoicesAvailable || typeof cmp?.showRevocationMessage !== 'function') return false;
    cmp.callbackQueue.push({ CONSENT_API_READY: () => cmp.showRevocationMessage() });
    return true;
  };

  document.addEventListener('DOMContentLoaded', () => {
    const link = document.getElementById('privacy-choices');
    link?.addEventListener('click', event => {
      if (window.rhiplayOpenEuropeanChoices()) event.preventDefault();
    });
  });
})();
