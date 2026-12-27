#!/usr/bin/env node
/**
 * Goes through every page, reads what one can press and write there, presses what opens a window and reads that too. Out comes src/shows/map.json: with it the thinking part knows the buttons
 * of a page before it stands there, and can write the steps for anything. And a list of the buttons nobody can call by name: neither he nor somebody who can't see well can press them.
 * Run it again when pages changed: `TZ=America/New_York node scripts/make-map.mjs` (about a minute). PART=0/3 for a third of it.
 */
import { readFileSync, writeFileSync } from 'node:fs';
if (!process.env.PART) {
  const { spawn } = await import('node:child_process'), N = 3, all = {}, none = []; await Promise.all(Array.from({ length: N }, (_, i) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, PART: `${i}/${N}` } }); let s = ''; c.stdout.on('data', (d) => { s += d; }); c.on('close', () => { const j = s.match(/^MAP (.*)$/m); if (j) { const r = JSON.parse(j[1]); Object.assign(all, r.map); none.push(...r.none); } else console.log('a part died', s.slice(-300)); done(); }); })));
  const keys = Object.keys(all).sort(), out = Object.fromEntries(keys.map((k) => [k, all[k]])); writeFileSync(new URL('../src/shows/map.json', import.meta.url), JSON.stringify(out).replace(/("[\/@][^"]*":\{)/g, '\n$1')); const n = keys.reduce((a, k) => a + all[k].b.length + all[k].f.length + Object.values(all[k].o ?? {}).reduce((x, y) => x + y.b.length + y.f.length, 0), 0);
  console.log(`${keys.length} pages, ${n} buttons and fields, ${JSON.stringify(out).length} letters. Without a name: ${none.length}`); none.slice(0, 60).forEach((x) => console.log('  ', x)); process.exit(0);
}
console.error = () => {}; const { page } = await import('./lib/page.mjs'); const p = await page('/launchpad'); globalThis.Element = HTMLElement; globalThis.CSS = { escape: (x) => x }; await p.do(() => p.openIndustry('home-services')); await p.wait(40);
const [i, N] = process.env.PART.split('/').map(Number), nav = [...readFileSync(new URL('../src/components/shell/nav.ts', import.meta.url), 'utf8').matchAll(/path: '(\/[^']*)'/g)].map((m) => m[1]);
const PAGES = [...new Set([...nav, ...p.commands.map((c) => c.screen).filter((x) => typeof x === 'string')])].filter((x) => !/^\/(watch|special|guides|book|rent|launchpad|sites\/)/.test(x)).sort().filter((_, k) => k % N === i);
const flat = (s) => (s ?? '').replace(/\s+/g, ' ').trim(), said = (e) => flat(e.getAttribute('aria-label') || p.words(e) || e.getAttribute('title') || ''), row = (e) => { for (let x = e; x?.nodeType === 1; x = x.parentNode) if (x.getAttribute('data-id') || x.localName === 'tbody' || /(?:\.row|Row|\.card|threadItem)$/.test(x.getAttribute('data-tour') ?? '')) return true; return false; };
const none = [], map = {}, NAMES = new Set(p.useStore.getState().contacts.flatMap((c) => [c.firstName, c.lastName]).filter((x) => x.length > 2)), his = (w) => w.split(/[^\p{L}]+/u).some((x) => NAMES.has(x)) || /\d{3}|\$\d|INV-|EST-/.test(w);
function reads(box, at) {
  const b = [], f = []; for (const e of box.querySelectorAll('button,a,[role=tab],[role=switch]')) { if (row(e)) continue; const w = said(e); if (!w) { none.push(`${at}: <${e.localName}${e.getAttribute('data-tour') ? ` ${e.getAttribute('data-tour')}` : ''}> beside "${flat(p.words(e.parentElement ?? e)).slice(0, 40)}"`); continue; } if (w.length > 46 && !/^[A-Z][\w ]{2,24}[A-Z]/.test(w)) continue; if (his(w) || /^(?:close|previous|next|\d+|page \d+|choose|tick|pick) ?/i.test(w)) continue; const s = w.slice(0, 34); if (!b.includes(s)) b.push(s); }
  for (const e of box.querySelectorAll('input,textarea,select')) { if (row(e)) continue; const w = flat(e.getAttribute('aria-label') || (e.closest('label') && p.words(e.closest('label'))) || e.getAttribute('placeholder') || ''); if (!w) { none.push(`${at}: a field (${e.localName} ${e.getAttribute('type') ?? ''}) in "${flat(p.words(e.parentElement?.parentElement ?? e)).slice(0, 40)}"`); continue; } if (his(w) || /^(?:rows|choose|tick|pick|how many on)/i.test(w)) continue; const s = w.slice(0, 30); if (!f.includes(s)) f.push(s); }
  return { b: b.slice(0, /^@/.test(at) ? 60 : 26), f: f.slice(0, 16) };
}
const box = () => p.all('[role="dialog"]').at(-1) ?? p.all('main').at(-1) ?? document.body;
const OPENS = /^(?:\+ ?)?(?:new|create|add|book|write|upload|send .*request|import|connect|build|set up|configure)\b|^(?:settings|more|menu|filters|advanced filters|manage fields|sort)\b/i;
for (const at of PAGES) {
  try {
    await p.go('/launchpad'); await p.go(at); await p.wait(12); const m = reads(box(), at), o = {}; if (!m.b.length && !m.f.length) continue; map[at] = m; const here = globalThis.at, base = new Set([...m.b, ...m.f]);
    for (const w of m.b.filter((x) => OPENS.test(x)).slice(0, 7)) {
      await p.go('/launchpad'); await p.go(at); await p.wait(8); const e = box().querySelectorAll('button,a').find((x) => !row(x) && said(x).slice(0, 34) === w); if (!e || e.disabled || 'disabled' in e.attrs) continue; await p.press(e); await p.wait(10); const r = reads(box(), `${at} > ${w}`), b = r.b.filter((x) => !base.has(x)), f = r.f.filter((x) => !base.has(x)); if (b.length + f.length) o[w] = { b: b.slice(0, 18), f: f.slice(0, 14), ...(globalThis.at !== here ? { p: 1 } : {}) };
    }
    if (Object.keys(o).length) m.o = o;
  } catch (e) { none.push(`${at}: broke, ${String(e.message).slice(0, 120)}`); }
}
// what stands inside one of his things: a customer, a job, an automation (shows/tour.ts goes in there when a "how" begins with it)
const S = p.useStore.getState(), one = (t) => async () => { const e = p.all(`[data-tour="${t}"]`)[0]; await p.press(e); }, INSIDE = [['@contact', '/contacts', one('contacts.row')], ['@deal', '/opportunities', one('opportunities.card')], ['@workflow', '/automations', () => p.press('automations.addButton'), () => p.press('Start from Scratch')], ['@form', '/sites?tab=forms', () => p.press('form.new')], ['@ticket', '/tickets', () => p.press(S.tickets[0].title)], ['@course', '/memberships?tab=courses', () => p.press(S.courses[0].name ?? S.courses[0].title)]];
await p.go('/launchpad'); const shell = new Set(document.body.querySelectorAll('button,a').map((e) => said(e).slice(0, 34))); if (!i) for (const [k, at, ...does] of INSIDE) { try { await p.go('/launchpad'); await p.go(at); await p.wait(20); for (const f of does) { await f(); await p.wait(20); } let r = reads(box(), k); if (r.b.length < 3) { const all = reads(document.body, k); r = { b: all.b.filter((x) => !shell.has(x)), f: all.f }; } /* an editor fills the whole glass */ map[k] = r; } catch (e) { none.push(`${k}: broke, ${String(e.message).slice(0, 120)}`); } }
console.log(`MAP ${JSON.stringify({ map, none: [...new Set(none)] })}`); process.exit(0);
