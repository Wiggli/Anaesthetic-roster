const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');
const read = file => fs.readFileSync(path.join(dist, file), 'utf8');
const html = read('index.html');
const worker = read('service-worker.js');
const manifest = JSON.parse(read('manifest.webmanifest'));
const version = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'release.json'), 'utf8')).version;

for (const file of ['domain-logic.js', 'runtime-foundation.js', 'app-core.js', 'app-ui.js', 'push.js', 'chat.js', 'night-intelligence.js', 'night-ai.js', 'styles.css', 'chat.css',
  'theme-bootstrap.js', 'pwa-safe-area.css', 'night-intelligence.css', 'night-ai.css', 'release.json', 'release-history.json', 'icon-192.png', 'icon-512.png', 'mater-dei-logo.png']) {
  assert.ok(fs.existsSync(path.join(dist, file)), `${file} must ship with the build`);
}
for (const file of ['AGENTS.md', 'package.json', 'package-lock.json', 'tests', 'supabase', '.git']) {
  assert.ok(!fs.existsSync(path.join(dist, file)), `${file} must not ship to Pages`);
}
assert.equal(manifest.id, './');
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.match(html, new RegExp(`domain-logic\\.js\\?v=${version.replace('.', '\\.')}`));
assert.match(html, new RegExp(`runtime-foundation\\.js\\?v=${version.replace('.', '\\.')}`));
assert.match(html, new RegExp(`app-core\\.js\\?v=${version.replace('.', '\\.')}`));
assert.match(html, /id="reactLaunchMotto"/);
const moduleAsset = html.match(/src="\.\/(assets\/[^" ]+\.js)"/);
assert.ok(moduleAsset, 'React entry must be a built module');
assert.ok(fs.existsSync(path.join(dist, moduleAsset[1])));
assert.ok(worker.includes(moduleAsset[1]), 'custom worker must precache the React entry');
const navigationAsset = fs.readdirSync(path.join(dist, 'assets')).find(file => /^navigation-.*\.js$/.test(file));
assert.ok(navigationAsset, 'signed-in navigation must be a separate lazy asset');
assert.ok(worker.includes(`assets/${navigationAsset}`), 'custom worker must precache the offline navigation chunk');
const helpAsset = fs.readdirSync(path.join(dist, 'assets')).find(file => /^screen-info-.*\.js$/.test(file));
assert.ok(helpAsset, 'screen help must be a separate on-demand asset');
assert.ok(worker.includes(`assets/${helpAsset}`), 'custom worker must precache offline screen help');
const releaseNotesAsset = fs.readdirSync(path.join(dist, 'assets')).find(file => /^release-notes-.*\.js$/.test(file));
assert.ok(releaseNotesAsset, 'release notes must be a separate on-demand asset');
assert.ok(worker.includes(`assets/${releaseNotesAsset}`), 'custom worker must precache offline release notes');
assert.match(html, /id="reactNavigation"/, 'working HTML navigation must remain as an optional-module fallback');
assert.match(html, /id="releaseNotesContent"/, 'working release-note content must remain as an optional-module fallback');
assert.ok(worker.includes(`anaesthetic-night-roster-v${version.replace('.', '-')}`));
assert.match(worker, /ACTIVATE_UPDATE/);
assert.match(worker, /GET_CACHE_VERSION/);
assert.ok(worker.includes(`./runtime-foundation.js?v=${version}`), 'runtime foundation must be part of the offline app shell');
assert.ok(worker.includes(`./pwa-safe-area.css?v=${version}`), 'iPhone safe-area layer must be part of the offline app shell');
assert.ok(worker.includes(`./night-intelligence.js?v=${version}`), 'Night Intelligence runtime must be part of the offline app shell');
assert.ok(worker.includes(`./night-intelligence.css?v=${version}`), 'Night Intelligence styles must be part of the offline app shell');
assert.ok(worker.includes(`./night-ai.js?v=${version}`), 'Night Roster AI runtime must be part of the offline app shell');
assert.ok(worker.includes(`./night-ai.css?v=${version}`), 'Night Roster AI styles must be part of the offline app shell');
assert.doesNotMatch(worker, /domain-logic\\.js[^\\n]*\\\\n[^\\n]*runtime-foundation/, 'service worker source must not contain a literal escaped newline in the app shell');
assert.match(worker, /notificationclick/);
assert.match(worker, /requestUrl\.origin !== self\.location\.origin && !isSupabaseLibrary\(requestUrl\)/);
assert.match(worker, /event\.request\.mode === "navigate"/);
assert.doesNotMatch(worker, /caches\.put\([^\n]*supabase/i);
assert.equal(JSON.parse(read('release.json')).version, version);
assert.equal(JSON.parse(read('release-history.json'))[0].version, version);
assert.ok(read('service-worker.js').includes('./release-history.json?v='+version), 'installed apps must cache their complete release history');
console.log('Pages artifact, installed identity and custom worker checks passed.');

assert.equal(fs.readdirSync(path.join(dist, 'assets')).some(file => /mundian-opening.*\.mp3$/.test(file)), false, 'startup music must be absent from the deployed app');
assert.doesNotMatch(worker, /mundian-opening.*\.mp3/, 'startup music must be absent from the offline cache');

const feedbackWorker = fs.readdirSync(path.join(dist, 'assets')).find(file => /^dock-feedback\.worker-.*\.js$/.test(file));
assert.ok(feedbackWorker, 'navigation feedback worker must ship in the build');
assert.ok(worker.includes(feedbackWorker), 'the navigation worker must be available in the offline app shell');
