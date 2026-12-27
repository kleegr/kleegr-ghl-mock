#!/usr/bin/env node
/**
 * The deep heads behind a visit, asked for real: the same owner to one or more models, with the words of the server (WORDS=folder, deep-builder.txt), and its answer held against what there is, the way the page does it.
 * It prints: seconds, cost, his pieces and what fell out.   WHO=1,2 (which owners)  MODELS=gpt-6.1-terra/medium,gpt-6.2-sol/medium  CAP=0.10 dollars, counted before every call  FAKE=1 without money
 */
import { readFileSync } from 'node:fs';
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({}); globalThis.kleegrOne = true;
const { app } = await import('./lib/app.mjs'), { Purse, ask } = await import('./lib/purse.mjs');
const m = await app({ decide: '@/agents/builder/decide', opens: '@/agents/builder/opens', shuts: '@/agents/builder/opens', mayOf: '@/agents/builder/deep', read: '@/agents/builder/deep' });
const S = () => m.useStore.getState(), purse = new Purse(Number(process.env.CAP || 0.1)), he = (...l) => l.map((text) => ({ who: 'he', text }));
const N = (b) => ({ trade: '', name: '', people: [], today: [], hurts: [], yes: [], no: [], said: [], size: {}, ...b });
const OWNERS = [
  ['a builder, 40 people', N({ does: 'we build, mostly warehouses, nine projects right now', size: { people: 40, jobs: 9 }, today: ['Excel', 'WhatsApp groups'], hurts: ['changes nobody signed and then nobody pays', 'my foremen call me twenty times a day'], said: he('We build, mostly warehouses, nine projects right now', 'About forty people', 'Changes nobody signed and then nobody pays', 'My foremen call me twenty times a day', 'Excel and WhatsApp groups') })],
  ['a chain of stores', N({ does: "we have fourteen stores, children's clothing", size: { people: 160, places: 14 }, today: ['QuickBooks', 'paper'], hurts: ['every store does what it wants', 'customers call and nobody picks up'], no: ['online store'], said: he("Fourteen stores, children's clothing", 'A hundred and sixty people', 'Every store does what it wants', 'Customers call and nobody picks up', 'No online store, we tried it') })],
  ['a property manager', N({ does: 'we manage buildings, twelve hundred units', size: { people: 22 }, hurts: ["the super says it's done and it isn't"], said: he('We manage buildings, twelve hundred units', 'Twenty two in the office', "The super says it's done and it isn't") })],
  ['two people, plumbing', N({ does: 'plumbing, me and my cousin', size: { people: 2 }, hurts: ['I forget to send the bill'], said: he('Plumbing, me and my cousin', 'I forget to send the bill') })],
];
const FAKE = JSON.stringify({ less: 'Kleegr can do a lot more than you need.', pieces: [{ use: 'inbox', say: 'First, one inbox. Whoever writes or calls lands in one place.' }, { use: 'b1', say: 'Now your jobs, each one a card.' }, { use: 'l1', say: 'You probably want this one, with every line in it.' }, { use: 'r1', say: 'And this one works by itself.' }, { use: 'report', say: 'The last one is only for you.' }], ideas: [{ use: 'agent', name: 'Somebody answers at night', why: 'You sleep, and it picks up.' }] });
const words = readFileSync(`${process.env.WORDS || '/mnt/project-files/demo-system/server/next/words'}/deep-builder.txt`, 'utf8').trim();
const who = (process.env.WHO || '1').split(',').map((x) => Number(x) - 1), models = (process.env.MODELS || 'gpt-6.1-terra/medium').split(',').map((x) => x.split('/'));
for (const i of who) {
  const [name, n] = OWNERS[i]; S().resetDemo(); m.shuts(); m.opens(n);
  const d = m.decide(n), { may, by } = m.mayOf(n), ref = (id) => [...by].find(([, c]) => c.id === id)?.[0] ?? id;
  const input = { notes: n, may, first: d.in.map((c) => ({ use: ref(c.id), ...(c.because ? { because: c.because } : {}) })), stands: [] };
  console.log(`\n=== ${name}. Without the deep one: ${d.in.map((c) => c.name).join(' / ')} ### could want: ${d.ideas.map((c) => c.idea.name).join(' / ')}`);
  for (const [model, effort] of models) {
    const t = performance.now(), was = purse.spent; let a, r, e = '', out = '';
    try {
      r = await ask(purse, { model, reasoning: { effort }, max_output_tokens: 6000, prompt_cache_key: 'kl-builder', instructions: words, text: { format: { type: 'json_object' } }, input: [{ role: 'user', content: `Answer with JSON only.\n${JSON.stringify(input)}` }] }, { fake: () => FAKE });
      out = r.text; a = JSON.parse(out);
    } catch (x) { e = x.message; }
    console.log(`--- ${model}/${effort} ${((performance.now() - t) / 1000).toFixed(1)} s, $${(purse.spent - was).toFixed(4)}, out ${r?.usage?.output_tokens ?? 0} (thought ${r?.usage?.output_tokens_details?.reasoning_tokens ?? 0})${e ? ` BROKE ${e} ${out.slice(-120)}` : ''}`);
    if (!a) continue;
    const x = m.read(a, d, n, by, []); console.log(`LESS ${a.less}`);
    for (const p of a.pieces ?? []) console.log(`  ${p.use ? `${p.use} ${by.get(p.use)?.name ?? 'NOT THERE'}` : `NEW ${p.make} ${p.name}: ${p.fields || p.when || ''} ${p.steps ?? ''} ${p.rows ?? ''}`}${p.because ? ` [${p.because}]` : ''} "${p.say}"`);
    console.log(`  COULD ${(a.ideas ?? []).map((p) => `${p.use ?? `new ${p.make}`} ${p.name}: ${p.why}`).join(' / ')}`);
    console.log(x ? `  TAKEN ${x.in.map((c) => c.name).join(' / ')} (${x.in.length} of ${a.pieces.length}) LESS ${x.less.say === a.less ? 'taken' : 'fell out'}` : '  ALL OF IT FELL OUT');
  }
}
console.log('COST', purse.spent.toFixed(4), 'of', purse.cap, 'refused before asking', purse.no, JSON.stringify(purse.by)); process.exit(0);
