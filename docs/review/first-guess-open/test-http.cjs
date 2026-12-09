const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const site = process.argv[2] || 'http://127.0.0.1:5004';
const baseline = 'd1deb53711ebcf48b9c49c1c3dac740b3af55b1d';
const normalise = value => value.replace(/\r\n/g, '\n');
const live = file => fs.readFileSync(file, 'utf8');
const read = route => fetch(site + route, { redirect: 'manual' });
const approved = file => execFileSync('git', ['show', baseline + ':' + file], { encoding: 'utf8' });

async function same(route, reference) {
  const response = await read(route);
  assert.equal(response.status, 200, route);
  assert.equal(normalise(await response.text()), normalise(reference), route);
  return response;
}

(async () => {
  const pages = [...live('sitemap.xml').matchAll(/<loc>https:\/\/rhiplaygames\.com(\/[^<]*)<\/loc>/g)].map(match => match[1]);
  assert.equal(new Set(pages).size, 35);
  assert(!pages.includes('/first-guess/open'));
  for (const route of pages) await same(route, approved(route === '/' ? 'index.html' : route.slice(1)));
  for (const file of ['sitemap.xml', 'robots.txt', 'ads.txt', 'app-ads.txt', 'google-privacy-choices.js',
    'assets/smart-link/play.js', 'assets/smart-link/play.css']) {
    await same('/' + file, approved(file));
  }
  await same('/first-guess/play', approved('first-guess/play.html'));
  await same('/first-guess/play/', approved('first-guess/play.html'));
  const result = await same('/first-guess/open', live('first-guess/open.html'));
  assert.equal(result.headers.get('set-cookie'), null);
  const html = live('first-guess/open.html');
  assert.match(html, /name="robots" content="noindex, follow"/);
  assert.match(html, /name="referrer" content="no-referrer"/);
  assert.doesNotMatch(html, /adsbygoogle|facebook\.net|googletagmanager|google-privacy-choices/);
  for (const path of ['/apple-app-site-association', '/.well-known/apple-app-site-association']) {
    const response = await same(path, live('.well-known/apple-app-site-association.json'));
    assert.match(response.headers.get('content-type'), /^application\/json/);
  }
  const response = await same('/.well-known/assetlinks.json', live('.well-known/assetlinks.json'));
  assert.match(response.headers.get('content-type'), /^application\/json/);
  const apple = JSON.parse(live('.well-known/apple-app-site-association.json'));
  assert.deepEqual(apple.applinks.details[0].paths, ['/first-guess/open']);
  const [android] = JSON.parse(live('.well-known/assetlinks.json'));
  assert.deepEqual(android.relation_extensions[android.relation[0]].dynamic_app_link_components,
    [{'/':'/first-guess/open'},{'/':'*',exclude:true}]);
  for (const path of ['/first-guess/open/invite', '/critter-tumble/open', '/unrecognised-sentinel']) {
    assert.equal((await read(path)).status, 404);
  }
  const original = JSON.parse(approved('firebase.hosting.json')).hosting;
  const current = JSON.parse(live('firebase.hosting.json')).hosting;
  assert.equal(current.site, original.site);
  assert.deepEqual(current.rewrites.slice(0, original.rewrites.length), original.rewrites);
  assert.deepEqual(current.headers.slice(0, original.headers.length), original.headers);
  assert.deepEqual(current.headers.find(rule => rule.source === '/first-guess/open').headers, original.headers[0].headers);
  console.log('35 unchanged pages, acquisition assets and rules, crawler and consent files, plus scoped /open and association responses passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
