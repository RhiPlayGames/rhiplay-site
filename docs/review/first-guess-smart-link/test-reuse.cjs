const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('assets/smart-link/play.js', 'utf8');

function run(links, platform) {
  const navigation = [];
  const page = {
    querySelector(selector) {
      if (selector === '[data-smart-link-status]') return { textContent: '' };
      return links[selector.match(/data-platform="([^"]+)"/)[1]];
    },
  };
  const window = {
    history: { replaceState() {} },
    navigator: { userAgentData: { platform } },
    location: { search: '?utm_campaign=title-launch&url=https://elsewhere.example', assign: url => navigation.push(url) },
    performance: { getEntriesByType: () => [] },
    setTimeout(fn, delay) { if (delay === 350) fn(); },
    addEventListener() {},
  };
  vm.runInNewContext(script, { window, document: { querySelector: () => page }, URL, URLSearchParams });
  return navigation;
}

const link = href => ({ href, protocol: new URL(href).protocol, addEventListener() {} });
assert.deepEqual(run({ android: link('https://store.example/other-title') }, 'Android'), ['https://store.example/other-title']);
assert.deepEqual(run({ android: link('https://store.example/other-title') }, 'iOS'), []);
assert.deepEqual(run({ android: link('http://store.example/other-title') }, 'Android'), []);
const web = link('https://other-game.example/');
assert.deepEqual(run({ web }, 'iOS'), []);
assert.equal(web.href, 'https://other-game.example/?utm_campaign=title-launch');
console.log('Shared script uses the title’s own HTTPS destinations and tolerates missing platforms.');
