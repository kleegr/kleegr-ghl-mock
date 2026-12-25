#!/usr/bin/env node
/**
 * The voice on a visit (src/visit/leads.ts): one whole visit on the real store, from the empty screen to the free demo, with a stand-in for the voice and for the
 * screen, by voice and mixed with his finger. Only fingers and no sound: check-visit.mjs. LINES=<file> gives it the real words (they aren't in here), SHOW=1 prints the talk.
 */
import { readFileSync } from 'node:fs';
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
const { app } = await import('./lib/app.mjs');
const m = await app({ Talk: '@/assistant/talk', Brain: '@/assistant/brain', Leads: '@/visit/leads', visit: '@/visit', canvas: '@/canvas/state', useCanvas: '@/canvas/state', Lines: '@/visit/lines', people: '@/people/think', useCall: '@/people/call' });
const show = !!process.env.SHOW, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 500)); } };
const LINES = process.env.LINES ? JSON.parse(readFileSync(process.env.LINES, 'utf8')) : undefined;
globalThis.kleegrPeople.start(); m.people.pace = 0.03; m.follow(); let path = '/'; const PACE = 0.12;

/** The voice: says what it's told, hears what it's given. */
function line() {
  const l = { on: false, max: 600, said: [], ev: null, async open(_, ev) { await wait(20); l.ev = ev; l.on = true; return ''; }, tell(t, id) { const x = t.match(/"([\s\S]*)"\s*$/)?.[1] ?? t; l.said.push(x); if (show) console.log(`   AI: ${x}`); void (async () => { await wait(15); for (const w of x.match(/\S+\s*/g) ?? []) { if (!l.on) return; l.ev.spoken(w); await wait(2); } })(); void id; },
    know(t, id) { l.known = [...(l.known ?? []), [t, id]]; }, rule(t) { l.rules = [...(l.rules ?? []), t]; }, quiet(id) { l.quiets = (l.quiets ?? 0) + 1; void id; }, hush(on) { l.hushed = on; }, mic() {}, level: () => 0, async close() { l.on = false; } };
  l.he = async (t, hand = true) => { if (show) console.log(`   HE: ${t}`); for (const w of t.match(/\S+\s*/g)) { l.ev.heard(w); await wait(4); } if (hand) { await wait(60); l.ev.hand(`h${++l.n}`); } }; l.n = 0; return l;
}
const seen = []; m.canvas.show = async (n, a) => { seen.push(`${n} ${JSON.stringify(a)}`); if (show) console.log(`      [piece ${n} ${Object.values(a).filter(Boolean).join(', ')}]`); await wait(20); return { ok: true }; }; m.canvas.whole = async () => { seen.push('whole'); if (show) console.log('      [all of it]'); await wait(20); };
let last = ''; m.useCanvas.subscribe((c) => { const x = `${c.picks.join(' · ')}${c.invite ? ' [It\'s real. Touch it.]' : ''}`; if (show && x !== last) console.log(`      [${x || '-'}]`); last = x; }); const picks = () => m.useCanvas.getState().picks;
let old; function start() {
  old?.v.end(); S().resetDemo(); m.useCall.setState({ call: null, last: null }); seen.length = 0; const l = line(), log = []; m.Lines.use(LINES ?? KEYS);
  for (const c of m.commands) if (!c.bare) { const r = c.run; c.bare = true; c.run = (a, x) => r(a, { ...x, hand: { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} } }); }
  m.visit.tools(m.commands, PACE); const t = new m.Talk({ store: m.useStore.getState, patch: (p) => m.useStore.setState(p), go: (p) => { path = p; }, path: () => path, root: () => document.body }, m.commands, l, { fresh: () => S().resetDemo(), log: (w, d) => log.push([w, d]) });
  const v = new m.Leads(t); v.pace = PACE; v.log = (w, d) => { log.push([w, d]); if (show && w !== 'says') console.log(`      (${w} ${d === undefined ? '' : JSON.stringify(d)})`); }; t.lead = v; v.begin(); return (old = { t, v, l, log });
}
/** Without the real words: every line is its own key, so one sees that it was asked for. */
const KEYS = new Proxy({}, { get: (_, k) => (typeof k === 'string' && !/first2$|^form|\.(next|1200|2500|hate|call|count|demo|phone|itself|all|key)$/.test(k) ? k.replace(/\W/g, ' ') : undefined), ownKeys: () => ['x'], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) });
const until = async (is, ms = 9000) => { const end = performance.now() + ms; while (performance.now() < end) { if (is()) return true; await wait(15); } return false; };
const pick = async (x, label) => { const there = await until(() => picks().includes(label)); ok(`he can pick "${label}"`, there, `${picks()} at ${x.v.now_}`); if (!there) return false; if (show) console.log(`   HE presses: ${label}`); x.v.press(label); return true; };
const signs = async (who) => { const id = S().contacts.find((c) => `${c.firstName} ${c.lastName}` === who).id, p = () => S().papers.find((y) => y.contactId === id && y.status === 'waiting'); const is = await until(p); ok(`${who}'s paper waits`, is); if (!is) return; await wait(150); if (show) console.log(`   HE signs as ${who}`); S().signPaper(p().id, { signature: 'M1 1', name: who }); };
const said = (x, r) => until(() => x.l.said.some((y) => r.test(y)));

console.log('1. By voice, a contractor who wants more customers'); let x = start(); await x.t.start(); ok('says hello and asks', await until(() => x.l.said.length > 0));
await x.l.he('I want more customers'); ok('asks for his business', await until(() => x.v.now_ === 'business')); await until(() => /business|biz ask|do you do/i.test(x.l.said.at(-1))); await x.l.he('Contractor. Kitchens, attics.');
ok('the card comes', await until(() => seen.some((y) => /Coleman/.test(y)))); ok('it was said before', x.l.said.some((y) => /this is Diane/.test(y))); ok('then the invitation, alone', await until(() => m.useCanvas.getState().invite) && !picks().length, picks()); m.canvas.finger('deal.card', 'the card');
ok('asks after it', await until(() => picks().includes('Text her')), picks()); await said(x, /some like that/); await x.l.he('Ha. Ten.'); ok('the text goes out', await until(() => S().messages.some((y) => /Any questions on the attic/.test(y.body)))); ok('she answers', await until(() => S().messages.some((y) => /without the bathroom/.test(y.body))));
await until(() => picks().includes('Take the bathroom out')); await said(x, /bathroom out/); await x.l.he('Yeah'); await signs('Diane Coleman'); ok('on to the phone', await until(() => picks().includes('Call'))); ok('nobody was called', !m.useCall.getState().call);
await x.l.he('Is that a real person?', false); await wait(80); x.l.ev.spoken('It\'s Kleegr\'s AI. '); await wait(300); ok('a question of his is left to the voice', x.v.now_ === 'phone' && picks().includes('Call'), x.v.now_);
await pick(x, 'Let me listen'); ok('somebody calls in and the AI picks up', await until(() => m.useCall.getState().call?.by === 'ai' || m.useCall.getState().last, 6000)); ok('the call ends, and it goes on', await until(() => picks().includes('Put it together'), 20000), `${x.v.now_} ${JSON.stringify(m.useCall.getState().call)?.slice(0, 200)}`); await said(x, /how many/i);
await x.l.he('nobody'); ok('all of it stands there', await until(() => seen.includes('whole'))); ok('and Diane is signed', await until(() => { const s = S(), d = s.opportunities.find((o) => o.name.startsWith('Coleman')); return s.pipelines.flatMap((p) => p.stages).find((y) => y.id === d.stageId)?.name === 'Signed'; }));
ok('the close comes by itself', await until(() => picks().includes('Right here')), picks()); await said(x, /right here|close (here|quiet|pay|subs|any)/i); ok('nothing offers a text while sending is off', !picks().includes('Text me')); if (LINES) ok('his own number comes back', x.l.said.some((y) => /\byour ten\b/.test(y)), x.l.said.slice(-4).join(' | '));
await x.l.he('no, not now'); ok('a no is fine, it goes on', await until(() => picks().includes('Get paid')), picks()); ok('what he saw already isn\'t offered again', !picks().includes('More customers')); if (show) console.log(`   said ${x.l.said.length} lines, ${x.l.said.join(' ').split(/\s+/).length} words`);
await wait(300); await x.l.he('How do I get paid faster'); ok('the next story comes, the same business', await until(() => seen.some((y) => /Hirsch/.test(y))), x.v.now_); ok('and it doesn\'t say hello again', !x.l.said.slice(-1).some((y) => /nice/i.test(y)));

console.log('2. He tells his trouble first, then asks in the middle'); x = start(); await x.t.start(); await until(() => x.l.said.length > 0); await x.l.he('My guys never show up'); ok('what does he do', await until(() => x.v.now_ === 'business')); await said(x, /business|biz ask/i); await x.l.he('I build houses');
ok('his trouble, at once', await until(() => seen.some((y) => /Steven/.test(y))), seen); await until(() => picks().includes('Move the days')); await said(x, /people do you call/); await x.l.he('My wife calls everybody'); ok('something that isn\'t a pick leads on too', await until(() => seen.some((y) => /Weiss, kitchen/.test(y)), 6000), `${seen} ${x.v.now_}`);
await until(() => picks().includes('Text them all')); await wait(200); await pick(x, 'Text them all'); ok('the customer knows it', await until(() => S().messages.some((y) => /Good to know/.test(y.body)))); await until(() => picks().includes('Free demo')); await wait(100); await x.l.he('How do I get this?'); ok('he wants it: the free demo', await until(() => x.v.now_ === 'close'), x.v.now_); await said(x, /right here|close (here|quiet|pay|subs|any)/i); await x.l.he('yes, right here'); ok('the sign up opens', await until(() => x.v.now_ === 'form'), x.v.now_);

console.log('3. Nobody answers any more'); x = start(); await x.t.start(); await until(() => x.l.said.length > 0); await x.l.he('Get paid'); await said(x, /business|biz ask/i); ok('it asks whether he\'s there', await until(() => x.l.said.some((y) => /still/i.test(y)), 12000), x.l.said.slice(-3)); ok('and it\'s empty again', await until(() => x.v.now_ === 'want' && !x.l.on, 6000), x.v.now_);
console.log('4. The voice as it really is (Dec 24, the first real talk): it hands the same words over again and again, talks in between, and the brain would do a dozen things');
{
  const did = [], ran = []; m.Brain.think = async (now, o) => { const x = now.match(/Kleegr is|price|cost/i) && /step by step/.test(now) ? 'TELL: It starts at ninety-seven.' : 'DO: message.send {"who":"Diane Coleman","words":"Hi Diane, just checking in"}\nDO: call.comes-in {"who":"Rachel Neuman","why":"How much was it?","answered":"ai"}'; did.push(now.length); o.onText?.(x); return x; };
  x = start(); const l = x.l, tell = l.tell, he = l.he; let last = 0, loud = []; l.led = true;
  const open = l.open; l.open = async (before, ev, as, led) => { const r = await open(before, ev); l.before = before; l.asLed = led; void (async () => { await wait(40); for (const w of (before[0]?.content.match(/"([^"]*)"/)?.[1] ?? '').match(/\S+\s*/g) ?? []) { l.ev.spoken(w); await wait(2); } })(); return r; };
  l.tell = (t, id) => { tell(t, id); void (async () => { for (let i = 0; i < 3; i++) { await wait(130); if (l.on && last) l.ev.hand(`again${i}`); } })(); };
  let since = 0; const ear = setInterval(() => { if (!l.on || x.v.saying || x.v.own || l.hushed) { since = 0; return; } since ||= performance.now(); if (performance.now() - since > 700) { loud.push(l.said.at(-1)); since = performance.now() + 1e6; } }, 20);
  l.he = async (t) => { last++; await he(t); };
  const log = x.log, runs = () => log.filter(([w]) => w === 'do').map(([, d]) => d.name);
  await x.t.start(); ok('its first words come with the line', /Your first words/.test(l.before?.[0]?.content ?? '') && l.asLed, JSON.stringify(l.before)); await wait(500); ok('and nobody tells it once more', !l.said.some((y) => /want/i.test(y)) || l.said.length === 0, l.said);
  await l.he('I want more customers'); await until(() => x.v.now_ === 'business'); await said(x, /business|biz ask/i); await l.he('I\'m a contractor.'); await wait(120); await l.he(' Kitchens, attics');
  ok('the card comes all the same', await until(() => seen.some((y) => /Coleman/.test(y)))); await until(() => m.useCanvas.getState().invite); m.canvas.finger('deal.card', 'the card'); await until(() => picks().includes('Text her')); await said(x, /some like that/); await wait(350);
  ok('it waits for his answer', x.v.now_ === 'story' && picks().includes('Text her') && !S().messages.some((y) => /Any questions on the attic/.test(y.body)), picks()); await l.he('Yeah. About ten.'); ok('then she gets the text', await until(() => S().messages.some((y) => /Any questions on the attic/.test(y.body))));
  await until(() => picks().includes('Take the bathroom out')); await said(x, /bathroom out/); await wait(300); ok('and again it waits', picks().includes('Take the bathroom out'), picks()); await l.he('How much does this cost?'); ok('his question gets an answer', await until(() => l.said.some((y) => /ninety-seven/.test(y))), l.said.slice(-3)); ok('that one hears', !l.hushed);
  ok('and it goes on by itself', await until(() => S().papers.some((y) => y.status === 'waiting' && /attic/i.test(y.title ?? '')), 9000), `${picks()} ${x.v.now_}`); await signs('Diane Coleman'); await until(() => picks().includes('Let me listen')); await said(x, /own office|phone ask/i); await wait(200); await l.he('I\'ll just listen.'); ok('he listens', await until(() => m.useCall.getState().call?.by === 'ai' || m.useCall.getState().last, 6000));
  ok('it goes on after the call', await until(() => picks().includes('Put it together'), 20000)); await said(x, /how many/i); await wait(200); const calls = () => S().calls?.length ?? 0, n = calls(); await l.he('Nobody.'); await wait(60); await l.he(' Nobody knows my number.'); ok('all of it stands there', await until(() => seen.includes('whole'))); await until(() => picks().includes('Right here')); ok('nobody called a second time', calls() === n, `${n} ${calls()}`);
  ok('nothing ran beside the story', !runs().length, runs()); ok('what it says by itself in between isn\'t heard', !loud.length, loud); ran.push(...did); if (show) console.log('   the brain was asked', did.length, 'times, quiet', l.quiets);
  await said(x, /right here|close (here|quiet|pay|subs|any)/i); await wait(200); await l.he('I have a system already for that.'); ok('something he has against it gets an answer too', await until(() => did.length > ran.length || !l.hushed, 2000)); m.Brain.think = undefined; clearInterval(ear);
}
console.log(`the voice on the visit: ${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
