/**
 * Does it only look like a button? Every page of the menu, every button on it pressed once on a fresh page: something has to be different afterwards (the page, the data, the address, a word at the bottom).
 * What stays exactly the same is dead, and Chaim's word was "every button gives a realistic result". node scripts/check-dead.mjs [trade] [part/of]   PAGE=/contacts only that one, DEEP=1 also what a press opens (menus, windows), SHOW=1 how many
 */
import { readFileSync } from 'node:fs'; import { page } from './lib/page.mjs';
const [trade = 'home-services', part = '1/1'] = process.argv.slice(2), [k, of] = part.split('/').map(Number), DEEP = !!process.env.DEEP;
const p = await page('/launchpad', { makesSize: '@/assistant/fitsize' }), S = p.useStore.getState; await p.do(() => p.openIndustry(trade)); if (process.env.SIZE === 'big') await p.do(() => p.makesSize({ does: trade, people: '60', team: 'sixty people', jobs: '14', places: '4' })); await p.wait(60); setInterval(() => globalThis.kleegrAlone?.here?.(), 400);
process.on('uncaughtException', () => {}); process.on('unhandledRejection', () => {}); for (const C of [globalThis.HTMLElement, globalThis.Element]) if (C?.prototype) { C.prototype.setSelectionRange ??= () => {}; C.prototype.select ??= () => {}; }
let out = 0; for (const w of ['open', 'print', 'alert']) globalThis[w] = () => { out++; return null; }; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { out++; } }, configurable: true }); } catch { /* it has one */ } { const c = URL.createObjectURL; URL.createObjectURL = (...a) => { out++; try { return c?.apply(URL, a) ?? 'blob:x'; } catch { return 'blob:x'; } }; }
/* PAGE=own: his own lists, what a big business has besides */ const pages = process.env.PAGE === 'own' ? ['/', '/opportunities', '/reporting', ...S().lists.map((l) => `/lists/${l.id}`)].filter((_, i) => i % of === k - 1) : process.env.PAGE ? process.env.PAGE.split(',') : [...new Set([...readFileSync('src/components/shell/nav.ts', 'utf8').matchAll(/path: '([^']+)'/g)].map((x) => x[1]))].filter((_, i) => i % of === k - 1);
const snap = S(), flat = (s) => s.replace(/\s+/g, ' ').trim(), name = (e) => flat(e.getAttribute('aria-label') ?? e.getAttribute('title') ?? e.textContent ?? '').slice(0, 60), CAN = 'button,a[href],[role="button"],[role="menuitem"],[role="tab"]';
const main = () => document.querySelector('main') ?? document.body, off = (e) => 'disabled' in e.attrs || e.disabled || e.getAttribute('aria-disabled') === 'true';
const isOn = (e) => ['aria-pressed', 'aria-selected', 'aria-checked'].some((a) => e.getAttribute(a) === 'true') || !!(e.getAttribute('aria-current') && e.getAttribute('aria-current') !== 'false');
const print = () => { const o = [], go = (n) => { if (n.nodeType === 3) o.push(n.nodeValue); else { for (const [a, v] of Object.entries(n.attrs ?? {})) if (!/^(id|d|style)$/.test(a) || /display|width|transform/.test(v)) o.push(a, v); if ('value' in n && typeof n.value === 'string') o.push(n.value); if (n.checked) o.push('on'); n.childNodes.forEach(go); } }; go(document.body); return o.join('\u0001'); };
const reset = async (path) => { await p.do(() => p.useStore.setState(snap, true)); if (globalThis.at !== '/guides') await p.go('/guides'); await p.go(path); await p.wait(12); };
/** The same kind of button in every row is one button. */
const kind = (e) => `${e.getAttribute('data-tour') ?? ''}|${e.localName}|${(e.getAttribute('class') ?? '').slice(0, 80)}|${/^[A-Z][a-z]+ [a-z ]*/.exec(name(e))?.[0] ?? name(e)}`;
/** Rightly nothing: a file window of the computer, a grip to pull, clearing what's empty, today when it's today, a thumbnail nobody can press. */ const FAIR = /upload|picture|photo editor|choose a file|^(?:move|clear|today$|take (?:out|this)|home$|refresh$|new agent|new chat|one before)/i;
const list = (root) => { const n = new Map(); return [...root.querySelectorAll(CAN)].map((e, i) => ({ e, i })).filter(({ e }) => { if (off(e) || isOn(e) || FAIR.test(name(e)) || e.closest?.('[data-shell-side],nav[data-tour="nav.sidebar"]')) return false; const q = kind(e), c = n.get(q) ?? 0; n.set(q, c + 1); return c < 1; }); };
const press = async (e) => { const a = print(), s = S(), at = globalThis.at, o = out; try { await p.press(e); } catch (x) { return `broke: ${String(x.message).slice(0, 80)}`; } await p.wait(8); if (globalThis.at !== at || out !== o || S() !== s || print() !== a) return ''; await p.wait(420); /* some take a breath */ return globalThis.at !== at || out !== o || S() !== s || print() !== a ? '' : 'dead'; };
let n = 0, dead = 0; const t0 = performance.now(), T = +(process.env.T ?? 95) * 1000;
for (const path of pages) {
  if (performance.now() - t0 > T) { console.log(`not reached: ${pages.slice(pages.indexOf(path)).join(' ')}`); break; }
  await reset(path); const first = list(main()).map(({ e, i }) => [i, name(e)]);
  for (const [i, w] of first) {
    if (performance.now() - t0 > T) break; await reset(path); const e = main().querySelectorAll(CAN)[i]; if (!e || name(e) !== w) continue; const was = new Set(document.body.querySelectorAll(CAN)), r = await press(e); n++; if (r) { dead++; console.log(`  ${path}: "${w || kind(e)}" ${r}`); continue; } if (!DEEP || globalThis.at !== path) continue;
    const fresh = [...document.body.querySelectorAll(CAN)].map((x, j) => [x, j]).filter(([x]) => !was.has(x) && !off(x) && !isOn(x) && !FAIR.test(name(x))).map(([x, j]) => [j, name(x), kind(x)]), had = new Set();
    for (const [j, w2, q] of fresh.slice(0, 30)) { if (had.has(q) || performance.now() - t0 > T) continue; had.add(q); await reset(path); const e1 = main().querySelectorAll(CAN)[i]; if (!e1) break; await press(e1); const e2 = document.body.querySelectorAll(CAN)[j]; if (!e2 || name(e2) !== w2) continue; const r2 = await press(e2); n++; if (r2) { dead++; console.log(`  ${path}: "${w}" > "${w2}" ${r2}`); } }
  }
}
console.log(`${trade} ${part}: ${n} pressed, ${dead} dead, ${((performance.now() - t0) / 1000).toFixed(0)} s`); process.exit(0);
