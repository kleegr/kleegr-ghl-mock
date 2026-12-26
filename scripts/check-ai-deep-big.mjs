#!/usr/bin/env node
/** The big pieces of the deeper AI (src/modules/ai/more.pieces.tsx): in every trade each one draws, reads short and clean, and a call is written up in words that fit. SEE=1 prints what stands on them. */
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
console.error = () => {};
const a = await app({ pieces: '@/modules/ai/more.pieces', kit: '@/canvas/list', last: '@/canvas/list', renderToStaticMarkup: 'react-dom/server', createElement: 'react', INDUSTRIES: '@/data/industries', readCall: '@/modules/ai/more/callNotes', canWrite: '@/modules/ai/more/callNotes', MemoryRouter: 'react-router-dom' }), S = a.useStore.getState;
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const show = (name, args = {}) => { const p = a.pieces.find((x) => x.name === name), k = a.kit(), full = { ...args, ...(p.ready?.(args, k) ?? {}) }; return plain(a.renderToStaticMarkup(a.createElement(a.MemoryRouter, null, p.draw(full, a.kit())))); };
for (const { key: t } of a.INDUSTRIES) {
  a.openIndustry(t); a.last.who = '';
  for (const p of a.pieces) { const text = show(p.name); ok(`${t}: ${p.name}`, text.length > 25 && text.length < 760 && !/undefined|\bNaN\b|null|\{(first|who)\}|\.\.(?!\.)|Saturday/.test(text), text.slice(0, 400)); if (process.env.SEE) console.log(t, p.name, '|', text); }
  const l = S().calls.filter((c) => a.canWrite(c)).slice(0, 30).map((c) => a.readCall(S(), c)); ok(`${t}: calls to write up`, l.filter((w) => w.score !== undefined).length > 2, `${l.length} calls, ${l.filter((w) => w.score !== undefined).length} with a score`);
  for (const w of l) { const text = [w.summary, ...w.points, ...w.next, ...w.concerns, ...w.changes.map((x) => x.value)].join(' | '); ok(`${t}: a call written up`, !/undefined|\bNaN\b|\.\.(?!\.)|\{/.test(text) && w.next.length > 0 && (w.score === undefined || (w.score >= 3 && w.score <= 10)), text.slice(0, 300)); }
  for (const w of S().written) ok(`${t}: what it wrote`, w.text.length > 3 && !/undefined|\bNaN\b|\{who\}/.test(`${w.ask} ${w.text}`), `${w.ask}: ${w.text.slice(0, 120)}`);
}
const names = a.pieces.map((p) => p.name); ok('every piece has its own name', new Set(names).size === names.length);
end('the big pieces of the deeper AI');
