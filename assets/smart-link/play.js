(() => {
  'use strict';

  const page = document.querySelector('[data-smart-link]');
  if (!page) {
    return;
  }

  const links = {};
  for (const platform of ['apple', 'android', 'web']) {
    const link = page.querySelector('a[data-platform="' + platform + '"]');
    if (link?.protocol === 'https:') {
      links[platform] = link;
    }
  }
  const status = page.querySelector('[data-smart-link-status]');
  const attempted = 'rhiPlaySmartLinkAttempted';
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

  // Campaign hints are only forwarded to our game origin. The store links stay fixed.
  if (links.web) {
    const incoming = new URLSearchParams(window.location.search);
    const web = new URL(links.web.href);
    for (const key of campaignKeys) {
      const values = incoming.getAll(key);
      if (values.length === 1 && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(values[0])) {
        web.searchParams.set(key, values[0]);
      }
    }
    links.web.href = web.href;
  }

  const target = destination(window.navigator);
  const navigation = window.performance?.getEntriesByType?.('navigation')[0];
  if (!links[target] || !status || window.history.state?.[attempted] || navigation?.type === 'back_forward') {
    return;
  }

  // A single attempt per history entry leaves a usable page when visitors return.
  try {
    window.history.replaceState({ ...window.history.state, [attempted]: true }, '');
  } catch {
    return;
  }

  const targets = { apple: 'the App Store', android: 'Google Play', web: 'the Web game' };
  const fallback = 'If the game did not open, choose an option below.';
  status.textContent = 'Opening ' + targets[target] + '...';
  const timer = window.setTimeout(() => {
    window.setTimeout(() => { status.textContent = fallback; }, 1400);
    try {
      window.location.assign(links[target].href);
    } catch {
      status.textContent = fallback;
    }
  }, 350);
  for (const link of Object.values(links)) {
    link.addEventListener('click', () => window.clearTimeout(timer));
  }
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      window.clearTimeout(timer);
      status.textContent = 'Choose where to play.';
    }
  });
})();
