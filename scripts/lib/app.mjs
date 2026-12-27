/** The whole demo inside node, without a browser: draws any page, runs any command on the real store. */
import { build } from 'esbuild';
import { mkdtempSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
globalThis.kleegrOne ??= process.env.ONE === '1';      // the old checks play the shows of before; the one quiet page (src/one.ts) has its own: check-quiet.mjs
if (process.env.NEW) globalThis.kleegrNew = true;      // with the new Tasks and Help desk, see lib/page.mjs

/** `more`: { name: '@/file' }, things a check wants to take in its hand, out of the same bundle. `all`: the empty middle knows every piece, as on the page. */
export async function app(more = {}, { all = false } = {}) {
  const root = resolve(import.meta.dirname, '../..'), out = join(mkdtempSync(join(tmpdir(), 'kleegr-')), 'app.cjs');
  const mods = [...readdirSync(join(root, 'src/modules')).map((m) => `modules/${m}`), 'people', 'parts', ...(all ? ['canvas'] : []), 'data/industries'].filter((m) => existsSync(join(root, 'src', m, 'commands.ts')));
  const big = all ? [...readdirSync(join(root, 'src/modules')).flatMap((m) => [`modules/${m}/pieces`, `modules/${m}/more.pieces`]), 'people/pieces', 'parts/pieces'].filter((m) => existsSync(join(root, 'src', `${m}.tsx`))) : [];
  const entry = `
import React from 'react'; import { renderToString } from 'react-dom/server';
import { follow } from '@/modules/special/acts'; import App from '@/App'; import { NAV } from '@/components/shell/nav'; import { useStore } from '@/store/useStore';
import { openIndustry, whoFits } from '@/store/industry'; import { collect } from '@/assistant/commands'; import { Work } from '@/assistant/work';
${mods.map((m, i) => `import * as m${i} from '@/${m}/commands';`).join('\n')}
${big.map((m, i) => `import * as big${i} from '@/${m}';`).join('\n')} globalThis.kleegrPieces = { ${big.map((_, i) => `big${i}`).join(', ')} };
${Object.entries(more).map(([name, file]) => `import { ${name} } from '${file}';`).join('\n')}
/* the page drawn here shows the store as it stands now, not as it began */ const fresh = () => Object.assign(useStore.getInitialState(), useStore.getState());
const commands = collect({ ${mods.map((_, i) => `m${i}`).join(', ')} }); let at = '/';
const none = { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} };
const work = new Work({ store: useStore.getState, patch: (p) => useStore.setState(p), go: (p) => { at = p; }, path: () => at, root: () => document.body }, commands);
module.exports = { ${Object.keys(more).map((k) => `${k.split(' as ').pop()}, `).join('')}follow, openIndustry: (k, g) => openIndustry(k, g, process.env.SIZE ?? ''), whoFits, useStore, NAV, commands, work, path: () => at,
  draw: (path) => { fresh(); window.kleegrStart = path; return renderToString(React.createElement(App)); },
  words: (path) => { fresh(); window.kleegrStart = path; return renderToString(React.createElement(App)).replace(/<span data-cents[^>]*>/g, '').replace(/<(style|script)[\\s\\S]*?<\\/\\1>/g, ' ').replace(/<!-- -->/g, '').replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\\s+/g, ' ').replace(/Contractors Plumbing, heating .*? Wig salon /, '') /* the row of businesses isn't the page */.trim(); },
  run: (name, args = {}) => { const c = work.commands.get(name); if (c) { const r = c.run; if (!c.bare) { c.bare = true; c.run = (a, x) => r(a, { ...x, hand: none }); } } return work.run(name, args, new AbortController().signal); } };`;
  const el = () => ({ style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, contains: () => false, toggle() {} }, appendChild() {}, append() {}, remove() {}, setAttribute() {}, removeAttribute() {}, hasAttribute: () => false, getAttribute: () => null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ x: 0, y: 0, top: 0, left: 0, width: 1400, height: 800, right: 1400, bottom: 800 }) });
  await build({
    stdin: { contents: entry, resolveDir: root, loader: 'tsx' }, bundle: true, platform: 'node', format: 'cjs', outfile: out, jsx: 'automatic', logLevel: 'error', alias: { '@': join(root, 'src') }, loader: { '.ttf': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.webp': 'dataurl', '.css': 'empty' },
    plugins: [{ name: 'as-vite', setup(b) {
      b.onResolve({ filter: /^react-dom$/ }, () => ({ path: 'dom', namespace: 'dom' }));
      b.onLoad({ filter: /.*/, namespace: 'dom' }, () => ({ contents: 'export const createPortal = (c) => c; export const unstable_batchedUpdates = (f, ...a) => f(...a); export const flushSync = (f) => f(); export default { createPortal, unstable_batchedUpdates, flushSync };' }));
      // drawn without a browser a store would show how it began: here it shows how it stands now
      b.onLoad({ filter: /zustand[\\/]esm[\\/]index\.mjs$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace('api.getServerState || api.getInitialState', 'api.getState').replace(/import\.meta\.env/g, '({})') }));
      b.onLoad({ filter: /src[\\/].*\.tsx?$/ }, async (a) => ({ contents: (await readFile(a.path, 'utf8')).replace(/import\.meta\.glob\([^)]*\)/g, all && /canvas[\\/]list\.ts$/.test(a.path) ? "(new Proxy({}, { ownKeys: () => Reflect.ownKeys(globalThis.kleegrPieces), getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }), get: (_, k) => globalThis.kleegrPieces[k] }))" : '({})').replace(/import\.meta\.env\.VITE_PAGE/g, 'true').replace(/import\.meta\.env\.BASE_URL/g, '"./"').replace(/import\.meta\.env/g, '({})'), loader: a.path.endsWith('x') ? 'tsx' : 'ts' }));
    } }],
  });
  const mem = new Map(), keep = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  Object.assign(globalThis, { kleegrWide: false, cancelAnimationFrame: clearTimeout, location: { pathname: '/', search: '', hash: '', href: 'http://localhost/', origin: 'http://localhost' }, CSS: { escape: (x) => x }, HTMLElement: class {}, document: { ...el(), body: el(), head: el(), documentElement: el(), createElement: el, createTextNode: el, createTreeWalker: () => ({ nextNode: () => null }), getElementById: () => null }, window: globalThis, localStorage: keep, sessionStorage: keep, innerWidth: 1692, innerHeight: 872, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), addEventListener() {}, removeEventListener() {} });
  const m = await import(pathToFileURL(out).href); rmSync(dirname(out), { recursive: true, force: true }); /* 17 MB each time: they filled the disk */ return m.default ?? m;
}
