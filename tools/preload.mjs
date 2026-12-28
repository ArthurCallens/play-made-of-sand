// Lists every file that the game needs in index.html, so that the browser gets them all at once instead of one layer after another.
// Run it after adding or removing a file in js/. A test checks that the list is right.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), seen = new Set(), far = new Set(), read = f => readFileSync(new URL(f, root), 'utf8');
const walk = f => { if (seen.has(f)) return; seen.add(f); for (const [, m] of read(f).matchAll(/^import\s(?:[^'"]*?from\s)?['"]([^'"]+)['"]/gm)) m.startsWith('./') ? walk('js/' + m.slice(2)) : far.add(m); };
walk('js/main.js'); const map = JSON.parse(read('index.html').match(/<script type="importmap">(.*?)<\/script>/)[1]).imports, url = m => map[m] || map['three/addons/'] + m.slice('three/addons/'.length);
export const block = `<!-- preload -->\n${[...[...far].sort().map(m => `<link rel="modulepreload" href="${url(m)}" crossorigin>`), ...[...seen].map(f => `<link rel="modulepreload" href="${f}">`)].join('\n')}\n<!-- /preload -->`;
export const current = () => read('index.html').replace(/\r/g, '').match(/<!-- preload -->[\s\S]*<!-- \/preload -->/)?.[0];
if (process.argv[1]?.endsWith('preload.mjs')) { const h = read('index.html'); writeFileSync(new URL('index.html', root), current() ? h.replace(/<!-- preload -->[\s\S]*<!-- \/preload -->/, block) : h.replace('</head>', `${block}\n</head>`)); console.log(seen.size + far.size, 'files'); }
