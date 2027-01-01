import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { parse } from 'acorn';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = name => path.join(root, name);
const read = name => fs.readFileSync(file(name), 'utf8');
const write = (name, value) => {
  const target = file(name);
  if (!fs.existsSync(target) || fs.readFileSync(target, 'utf8') !== value) fs.writeFileSync(target, value);
};

const uiSources = [
  'src/legacy-ui/foundation.js',
  'src/legacy-ui/account.js',
  'src/legacy-ui/clinical.js',
  'src/legacy-ui/sync.js',
  'src/legacy-ui/education.js',
  'src/legacy-ui/bootstrap.js'
];

function classicFromTypedSource(name) {
  return read(name)
    .replace(/^\/\* .*? TypeScript source of truth\. Generated browser JavaScript is written by scripts\/generate-runtime\.mjs\. \*\/\n/, '')
    .replace(/function(\s+[A-Za-z_$][A-Za-z0-9_$]*)?\(this\s*:\s*any,\s*/g, (_, namePart = '') => 'function' + namePart + '(')
    .replace(/([A-Za-z_$][A-Za-z0-9_$]*)\s*:\s*any(?=\s*[,)=;])/g, '$1')
    .replace(/\s+as\s+any(?:\[\])?/g, '');
}

// The classic startup artifact is shipped unminified. Keep source comments and
// spacing in editable modules; omit standalone developer comments, blank lines
// and leading indentation in the generated browser copy. AST literal ranges prevent touching template
// text (including embedded expressions), quoted strings or regex literals.
function compactClassicUi(source, name) {
  const parsed = parse(source, { ecmaVersion: 'latest', sourceType: 'script' });
  const protectedRanges = [];
  function visit(node) {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'TemplateLiteral' || node.type === 'Literal') {
      protectedRanges.push([node.start, node.end]);
      return;
    }
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === 'object') visit(value);
    }
  }
  visit(parsed);
  return source.replace(/^[ \t]*\/\/[^\r\n]*(?:\r?\n|$)|^[ \t]*\/\*[^*\r\n]*\*\/[ \t]*(?:\r?\n|$)|^[ \t]*\r?\n|^[ \t]+(?=\S)/gm, (trivia, offset) =>
    /@license|@preserve|\/\*!/.test(trivia) || protectedRanges.some(([start, end]) => offset < end && offset + trivia.length > start) ? trivia : '');
}

const generatedHeader = '/* GENERATED FILE. Edit the source modules under src/, then run npm run generate:runtime. */\n';
// The archive is data-only. Keep just the installed release in the startup script.
const entries = runInNewContext(read('src/legacy-ui/release-history.js') + '\nRELEASE_HISTORY', {}, { timeout: 1000 });
if (!Array.isArray(entries) || !entries[0]?.version) throw new Error('Release history is empty or invalid.');
const latestRelease = 'var RELEASE_HISTORY=' + JSON.stringify(entries.slice(0, 1)) + ';\n';
const expected = {
  'domain-logic.js': generatedHeader + classicFromTypedSource('src/domain-logic.ts'),
  'runtime-foundation.js': generatedHeader + classicFromTypedSource('src/runtime-foundation.ts'),
  'app-ui.js': generatedHeader + latestRelease + uiSources.map(name => compactClassicUi(read(name), name)).join('\n'),
  'release-history.json': JSON.stringify(entries) + '\n'
};

if (process.argv.includes('--check')) {
  for (const [name, value] of Object.entries(expected)) {
    if (!fs.existsSync(file(name)) || read(name) !== value) {
      console.error(name + ' is stale. Run npm run generate:runtime and commit the generated compatibility artifact.');
      process.exitCode = 1;
    }
  }
  if (process.exitCode) process.exit(process.exitCode);
} else {
  for (const [name, value] of Object.entries(expected)) write(name, value);
}
console.log('Runtime compatibility artifacts are aligned with modular source.');
