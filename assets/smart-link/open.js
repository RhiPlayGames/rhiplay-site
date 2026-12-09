(() => {
  'use strict';

  const destinations = document.currentScript.dataset;
  const attempted = 'rhiPlaySmartLinkAttempted';
  const pending = 'smart-link-pending';
  const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  function destination(device) {
    const ua = device.userAgent || '';
    const platform = device.userAgentData?.platform || '';
    const legacyPlatform = device.platform || '';
    const touch = device.maxTouchPoints || 0;

    if (/\b(bot|crawler|spider|slurp|facebot)\b|facebookexternalhit|meta-external(?:agent|fetcher)/i.test(ua)) {
      return null;
    }
    if (/^i(?:OS|PadOS)$/i.test(platform) || /\b(?:iPhone|iPad|iPod)(?:\b|\d)/i.test(ua)) {
      return 'apple';
    }
    if (/^Android$/i.test(platform) || /\bAndroid\b/i.test(ua)) {
      return 'android';
    }
    // iPadOS can present itself as a Mac in desktop mode.
    const mac = /^mac/i.test(platform) || /^Mac/i.test(legacyPlatform) || /\bMacintosh\b/i.test(ua);
    if (mac && touch > 1) {
      return 'apple';
    }
    if (/\b(?:Mobile|Tablet|Windows Phone)\b/i.test(ua)) {
      return null;
    }
    const desktopBrowser = /\b(?:Chrome|Chromium|Firefox|Edg|Safari|Opera|OPR|Vivaldi|SamsungBrowser)\//i.test(ua);
    const desktopOS = mac || /Windows|CrOS|Chrome OS/i.test(ua + ' ' + platform) ||
      (touch === 0 && /Linux|X11|FreeBSD|OpenBSD/i.test(ua + ' ' + platform));
    return desktopBrowser && desktopOS ? 'web' : null;
  }

  function httpsDestination(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url : null;
    } catch {
      return null;
    }
  }

  // Only the configured web destination receives campaign slugs.
  const web = httpsDestination(destinations.web);
  if (web) {
    const incoming = new URLSearchParams(window.location.search);
    const features = (destinations.features || '').split(/\s+/).filter(Boolean);
    const feature = incoming.getAll('feature');
    web.searchParams.set('feature', feature.length === 1 && features.includes(feature[0])
      ? feature[0] : 'home');
    for (const key of campaignKeys) {
      const values = incoming.getAll(key);
      if (values.length === 1 && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(values[0])) {
        web.searchParams.set(key, values[0]);
      }
    }
    document.addEventListener('DOMContentLoaded', () => {
      const link = document.querySelector('[data-smart-link] a[data-platform="web"]');
      if (link) link.href = web.href;
    }, { once: true });
  }

  const platform = destination(window.navigator);
  const target = platform === 'web' ? web : httpsDestination(destinations[platform]);
  const navigation = window.performance?.getEntriesByType?.('navigation')[0];
  if (!target || window.history.state?.[attempted] || navigation?.type === 'back_forward') {
    return;
  }

  try {
    window.history.replaceState({ ...window.history.state, [attempted]: true }, '');
  } catch {
    return;
  }

  document.documentElement.classList.add(pending);
  // The chooser must exist if a blocked navigation leaves this document in place.
  document.addEventListener('DOMContentLoaded', () => {
    function reveal(message) {
      document.documentElement.classList.remove(pending);
      const status = document.querySelector('[data-smart-link-status]');
      if (status) status.textContent = message;
    }

    let legacyEntry = false;
    function blocked() {
      if (legacyEntry) {
        // Restore the original chooser entry if the replacement never committed.
        window.history.back();
      }
      reveal('If the game did not open, choose an option below.');
    }
    const fallback = window.setTimeout(blocked, 1400);
    window.addEventListener('pageshow', event => {
      if (event.persisted) {
        window.clearTimeout(fallback);
        reveal('Choose where to play.');
      }
    });
    function onFailure() {
      window.clearTimeout(fallback);
      blocked();
    }
    try {
      if (window.navigation?.navigate) {
        // Keep the chooser in history while its assets are loading.
        const { committed, finished } = window.navigation.navigate(target.href, { history: 'push' });
        committed.catch(onFailure);
        finished.catch(onFailure);
      } else {
        // Older browsers may replace the entry for a navigation started before load.
        window.history.pushState(window.history.state, '');
        legacyEntry = true;
        window.location.replace(target.href);
      }
    } catch {
      onFailure();
    }

  }, { once: true });
})();
