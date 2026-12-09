const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('assets/smart-link/play.js', 'utf8');
const html = fs.readFileSync('first-guess/play.html', 'utf8');

for (const [, platform, destination] of html.matchAll(/data-(apple|android|web)="([^"]+)"/g)) {
  assert(html.includes('data-platform="' + platform + '"'), platform);
  const link = html.match(new RegExp('data-platform="' + platform + '"[^>]*href="([^"]+)"'));
  assert.equal(link[1], destination, platform);
}

function run(destinations, platform) {
  const navigation = [];
  const ready = [];
  const link = {};
  const document = {
    currentScript: { dataset: destinations },
    documentElement: { classList: { add() {} } },
    addEventListener(event, callback) {
      assert.equal(event, 'DOMContentLoaded');
      ready.push(callback);
    },
    querySelector() { return link; },
  };
  const window = {
    history: { replaceState() {} },
    navigator: { userAgentData: { platform } },
    navigation: { navigate(url, options) {
      assert.equal(options.history, 'push');
      navigation.push(url);
      return { committed: Promise.resolve(), finished: Promise.resolve() };
    } },
    location: { search: '?utm_campaign=title-launch&url=https://elsewhere.example' },
    performance: { getEntriesByType: () => [] },
    setTimeout() {},
    addEventListener() {},
  };
  vm.runInNewContext(script, { window, document, URL, URLSearchParams });
  ready.forEach(callback => callback());
  return { navigation, href: link.href };
}

assert.deepEqual(run({ android: 'https://store.example/other-title' }, 'Android').navigation, ['https://store.example/other-title']);
assert.deepEqual(run({ android: 'https://store.example/other-title' }, 'iOS').navigation, []);
assert.deepEqual(run({ android: 'http://store.example/other-title' }, 'Android').navigation, []);
assert.equal(run({ web: 'https://other-game.example/' }, 'iOS').href, 'https://other-game.example/?utm_campaign=title-launch');
console.log('HTTPS destination reuse, campaign handling and head/fallback link parity passed.');
