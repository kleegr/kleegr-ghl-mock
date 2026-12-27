#!/usr/bin/env node
/**
 * CHECK (Dec 27): says a list of talks into the page the way it really runs now (the light leads the talk, the thinking part has the hands), in real time, and writes down what one saw and heard. No judging in here.
 * LIST=./mind8.list.mjs  N=8 processes  OUT=file. With OPENAI_API_KEY the thinking part is really asked (words from WORDS=folder), and the voice's own half sentence comes from the same model with the voice's words (a stand-in: the real voice isn't used here).
 * MONEY: CAP is the stop, in dollars, and it counts BEFORE a talk begins: every running talk holds TALKCAP, a new one only begins when that still fits, and inside a talk nothing is asked that doesn't fit into it any more (lib/purse.mjs). FAKE=1: no key, no money.
 * BRAIN_MODEL and BRAIN_EFFORT: one model for everything. BRAIN_MODEL=page: the way our server does it, a plain order to the small one, [wish] and [hard] to HARD (gpt-6.1-terra/low).
 * A line of a talk is [his words, what should come out], or { press: 'the button', to: '/where' } for his finger in between (`to` may be a function of the store).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { Purse, ask } from './lib/purse.mjs';
const { TALKS } = await import(process.env.LIST || './mind8.list.mjs'), N = Number(process.env.N || 2), CAP = Number(process.env.CAP || 0.1), TALKCAP = Number(process.env.TALKCAP || CAP / 2);
if (!process.env.AT) {
  const { spawn } = await import('node:child_process'), all = {}, by = {}, only = process.env.TALK?.split(',').map(Number), row = TALKS.map((_, i) => i).filter((i) => !only || only.includes(i)), left = [];
  let next = 0, spent = 0, held = 0;
  await Promise.all(Array.from({ length: N }, async () => {
    while (next < row.length) {
      const i = row[next++], o = `/tmp/ask-${process.pid}-${i}.json`;
      if (spent + held + TALKCAP > CAP) { left.push(i); continue; } held += TALKCAP;
      await new Promise((ok) => {
        const c = spawn(process.execPath, ['--max-old-space-size=900', new URL(import.meta.url).pathname], { env: { ...process.env, AT: String(i), OUT: o, TALKCAP: String(TALKCAP) } }); let e = '';
        c.stdout.on('data', (d) => { if (process.env.SHOW) process.stdout.write(d); }); c.stderr.on('data', (d) => { e += d; }); const t = setTimeout(() => c.kill(), 400_000);
        c.on('close', () => {
          clearTimeout(t); held -= TALKCAP;
          try { const r = JSON.parse(readFileSync(o, 'utf8')); Object.assign(all, r.rows); spent += r.spent; for (const [k, x] of Object.entries(r.by)) { const b = (by[k] ??= { calls: 0, usd: 0 }); b.calls += x.calls; b.usd += x.usd; } if (r.no) console.log('talk', i, 'stopped for money,', r.no, 'not asked'); }
          catch { spent += TALKCAP; console.log('talk', i, 'broke, counted as', TALKCAP, e.slice(-500)); } ok();
        });
      });
    }
  }));
  console.log('COST', spent.toFixed(4), 'of', CAP, JSON.stringify(by), 'rows', Object.keys(all).length, left.length ? `left out for money: ${left}` : ''); if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(all)); process.exit(0);
}
globalThis.kleegrOne = process.env.ONE !== '0'; const purse = new Purse(TALKCAP);
const R = Date, off = +new R(2026, 11, 30, 10, 0, 0) - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => setTimeout(f, 16); globalThis.getComputedStyle ??= () => ({});
const { app } = await import('./lib/app.mjs'), m = await app({ Talk: '@/assistant/talk', Brain: '@/assistant/brain', Server: '@/assistant/server', Leads: '@/visit/leads', visit: '@/visit', canvas: '@/canvas/state', nav: '@/canvas/state', people: '@/people/think', him: '@/assistant/him', Sounds: '@/assistant/sounds', nowIndustry: '@/store/industry', openIndustry: '@/store/industry', visitor: '@/agents' }, { all: true });
const S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), until = async (f, ms) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await wait(40); } return false; }, live = !!process.env.OPENAI_API_KEY || !!process.env.FAKE; let path = '/'; const pages = [];
globalThis.kleegrPeople?.start?.(); m.people.pace = 0.05; m.nav.path = () => path; m.canvas.system = async (p) => { path = p; pages.push(p); return true; }; m.canvas.show = async () => ({ ok: true }); m.canvas.whole = async () => {};
for (const c of m.commands) if (!c.bare) { const r = c.run; c.bare = true; c.run = (a, x) => r(a, { ...x, hand: { point: async () => true, click: async () => true, fill: async () => true, drag: async () => true, ring: async () => true, rest() {} } }); }
const word = (f) => { try { return readFileSync(`${process.env.WORDS || '/mnt/project-files/demo-system/server/next/words'}/${f}`, 'utf8').trim(); } catch { return ''; } }, HANDS = [word('hands.txt'), word('knows-brain.txt') || word('knows-voice.txt')].join('\n\n'), VOICE = [word('him.txt').replace('{WHO}', word('who.txt')).replace('{VOICE}', ''), word('knows-voice.txt')].join('\n\n');
const model = async (body, onText, signal) => (await ask(purse, { reasoning: { effort: 'none' }, ...body }, { onText, signal, fake: (b) => (/SAY:/.test(JSON.stringify(b.input)) ? 'SAY: One moment.\nHAND: yes' : /json_object/.test(JSON.stringify(b.text ?? '')) ? '{}' : 'TELL: This is a test.') })).text;
let busy = 0; const HARD = (process.env.HARD || 'gpt-6.1-terra/low').split('/');
m.Brain.think = async (now, o) => {
  busy++; try {
    if (!live) { await wait(500); const t = 'NOTHING'; o.onText(t); return t; }
    const auto = (process.env.BRAIN_MODEL || 'page') === 'page', deep = auto && /\[(?:wish|hard)\]/.test(now), [mo, ef] = auto ? (deep ? HARD : ['gpt-6-luna', 'none']) : [process.env.BRAIN_MODEL, process.env.BRAIN_EFFORT || 'none']; which.push(`${mo.split('-').pop()}/${ef}`);
    return await model({ model: mo, reasoning: { effort: ef }, max_output_tokens: deep ? 2400 : 1200, prompt_cache_key: 'kl-do', instructions: HANDS, input: [{ role: 'developer', content: `COMMANDS\n${o.list.slice(0, 200_000)}` }, { role: 'user', content: now.slice(0, 30_000) }] }, o.onText, o.signal);
  } catch (e) { if (e.message === 'MONEY') { out_ = true; o.onText('NOTHING'); return 'NOTHING'; } throw e; } finally { busy--; }
};
let which = [], out_ = false;
/* the head that writes down what he told (words/deep-notes.txt), as our server answers it */ const f0 = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (String(u) !== '/api/think') return String(u).startsWith('/api/') ? new Response('{"ok":true,"pass":"p"}') : f0(u, o); const b = JSON.parse(o.body); if (b.kind !== 'deep' || !live) return new Response('{}\u0000{"in":1,"cached":0,"out":1}');
  try { const t = await model({ model: 'gpt-6-luna', max_output_tokens: 500, prompt_cache_key: `kl-${b.who}`, instructions: word(`deep-${b.who}.txt`), text: { format: { type: 'json_object' } }, input: [{ role: 'user', content: `Answer with JSON only.\n${b.now}` }] }); return new Response(`${t}\u0000{"in":1,"cached":0,"out":1}`); } catch { return new Response('{}\u0000{"in":1,"cached":0,"out":1}'); }
};
m.Server.count = { ok: true }; m.Server.look = async () => true; m.Sounds.use(process.env.ONE === '0' ? { hello: [{ f: 'a', t: 'Hi! Hello! What do you do?' }] } : {}, async () => 800);
/** The voice's place. What it says to him by itself comes from the model with the voice's own words; what the page tells it is written down as it comes. */
class Voice {
  on = false; max = 600; sleeps = false; loud = 0; run = 0; talk = []; own = []; told = []; n = 0;
  async open(before, ev) { await wait(200); this.ev = ev; this.on = true; return ''; }
  async say(t) { const my = ++this.run; this.talk.push(['You', t]); for (const w of t.match(/\S+\s*/g) ?? []) { if (my !== this.run || !this.on) return; this.loud = 0.4; this.ev.spoken(w); await wait(150); } if (my === this.run) this.loud = 0; }
  note(k, t) { this.told.push({ at: performance.now(), k, t }); this.talk.push([k === 'tell' ? 'backend' : 'page', t.slice(0, 600)]); }
  tell(t) { this.note('tell', t); const w = t.replace(/^Done:\s*/, '').split(/\s+/).slice(0, 22).join(' '); setTimeout(() => void this.say(w), 200); } know(t) { this.note('know', t); } rule(t) { this.note('rule', t); const w = t.match(/word for word, and nothing else: "([\s\S]*)"$/)?.[1]; if (w) { this.told.push({ at: performance.now(), k: 'tell', t: w }); setTimeout(() => void this.say(w), 200); } }
  quiet() {} mic() {} hush(o) { if (o) { this.run++; this.loud = 0; } } level() { return this.on ? this.loud : 0; } async close() { this.on = false; this.run++; }
  async he(t) { this.run++; this.loud = 0; this.talk.push(['He', t]); for (const w of t.match(/\S+\s*/g) ?? []) { this.ev.heard(w); await wait(90); } this.end = performance.now(); await wait(450);
    let say = '', hand = true; if (live) { try { const a = await model({ model: 'gpt-6-luna', max_output_tokens: 120, prompt_cache_key: 'kl-voice', instructions: VOICE, input: [{ role: 'developer', content: `Here you write instead of speaking. ${this.talk.length < 3 ? 'You said hello already.' : ''} Two lines, nothing else:\nSAY: what you say to him in this moment, by your rules (or nothing after it when you'd be quiet)\nHAND: yes or no, whether you delegate to the backend now` }, { role: 'user', content: this.talk.slice(-24).map(([w, x]) => `${w}: ${x}`).join('\n') }] }); say = a.match(/SAY:\s*(.*)/)?.[1]?.replace(/^["“]|["”]$/g, '').trim() ?? ''; hand = !/HAND:\s*no/i.test(a); } catch (e) { say = `(${e.message})`; } }
    this.said = say; this.hands = hand; if (say) void this.say(say); if (hand) this.ev.hand(`d${++this.n}`); }
}
const i = +process.env.AT, [who, list] = TALKS[i], rows = {}, l = new Voice(), log = []; m.visit.tools(m.commands, 0.1);
const t = new m.Talk({ store: S, patch: (p) => m.useStore.setState(p), go: (p) => { path = p; pages.push(p); }, path: () => path, root: () => document.body }, m.commands, l, { fresh: () => S().resetDemo(), log: (w, d) => log.push([performance.now(), w, d]) }), v = new m.Leads(t); v.log = (w, d) => log.push([performance.now(), `leads ${w}`, d]); t.lead = v; globalThis.klLeads = v; v.begin(); v.follows({ business: (k) => { m.openIndustry(k); } }); m.him.log = () => {}; m.him.use(t); await wait(300); m.him.press(); await until(() => l.on, 5000); await wait(500);
const LISTS = ['contacts', 'opportunities', 'appointments', 'jobs', 'visits', 'invoices', 'estimates', 'messages', 'workflows', 'tasks', 'users', 'pipelines', 'socialPosts', 'reviews', 'campaigns', 'customObjects', 'forms', 'locations'], snap = () => Object.fromEntries(Object.entries(S()).filter(([k, x]) => Array.isArray(x)).map(([k, x]) => [k, x]));
const name = (x) => String(x?.name ?? x?.title ?? (x?.firstName ? `${x.firstName} ${x.lastName}` : '') ?? '').slice(0, 60) || String(x?.body ?? x?.text ?? x?.caption ?? x?.id ?? '').slice(0, 110);
const diff = (a, b) => { const out = []; for (const k of Object.keys(b)) { if (a[k] === b[k] || /Event|log|activit|notif/i.test(k)) continue; const old = new Map((a[k] ?? []).map((x) => [x?.id, x])), add = b[k].filter((x) => x && !old.has(x.id)), chg = b[k].filter((x) => x && old.has(x.id) && old.get(x.id) !== x), gone = (a[k] ?? []).length + add.length - b[k].length; if (add.length || chg.length || gone > 0) out.push(`${k}${add.length ? ` +${add.length} ${add.slice(0, 3).map((x) => (k === 'workflows' ? `${name(x)}: ${JSON.stringify(x.trigger ?? '').slice(0, 160)} > ${(x.nodes ?? x.steps ?? x.actions ?? []).map((y) => y.label ?? y.name ?? y.title ?? y.type).join(' > ').slice(0, 260)}` : name(x))).join(', ')}` : ''}${chg.length ? ` ~${chg.length} ${chg.slice(0, 2).map(name).join(', ')}` : ''}${gone > 0 ? ` -${gone}` : ''}`); } return out; };
for (let j = 0; j < list.length; j++) {
  if (!Array.isArray(list[j])) { const { press, to } = list[j]; t.touched(press, true); if (to) path = typeof to === 'function' ? to(S()) : to; l.talk.push(['page', `(he pressed ${press})`]); await wait(90); t.goesOn('pointerup'); await wait(1100); continue; }
  const [w, want] = list[j], a = snap(); which = []; const from = log.length, pf = pages.length, tf = l.told.length, p0 = path; l.said = ''; l.hands = null; await l.he(w); const end = l.end;
  const quiet = () => !busy && !t.atWork && performance.now() - Math.max(end, ...log.slice(-1).map((x) => x[0]), ...l.told.slice(-1).map((x) => x.at)) > 1300 && l.loud === 0; await wait(700); await until(quiet, 22_000);
  const lg = log.slice(from), s = (x) => Math.round((x - end) / 100) / 10, tells = l.told.slice(tf), first = Math.min(...[...lg.filter((x) => /^(do|at once)$/.test(x[1])).map((x) => x[0]), ...tells.filter((x) => x.k === 'tell').map((x) => x.at)]);
  rows[`${i}.${j}`] = { who, w, want, say: l.said, hand: l.hands, which, money: out_ || undefined, notes: JSON.stringify(m.visitor.get().notes, (k, v) => (k === 'said' || v === '' || (Array.isArray(v) && !v.length) ? undefined : v)), first: Number.isFinite(first) ? s(first) : null, end: s(performance.now()), done: Math.max(...lg.filter((x) => x[1] === 'do' && x[2].ok).map((x) => s(x[0])), ...lg.filter((x) => x[1] === 'at once').map((x) => s(x[0]))), brain: lg.filter((x) => x[1] === 'brain').map((x) => `${x[2].first}/${x[2].ms} ${x[2].text}`), did: lg.filter((x) => x[1] === 'do').map((x) => `${x[2].ok ? 'ok' : 'NOT'}${x[2].plain ? ' page' : ''} ${x[2].name} ${JSON.stringify(x[2].args)}${x[2].did ? ` => ${String(x[2].did).slice(0, 260)}` : ''}`), once: lg.filter((x) => x[1] === 'at once').map((x) => x[2].line || 'opened'), untold: lg.filter((x) => /untold|twice|no business/.test(x[1])).map((x) => `${x[1]}: ${String(x[2]).slice(0, 120)}`), told: tells.filter((x) => x.k === 'tell').map((x) => x.t.slice(0, 420)), pages: pages.slice(pf), at: path, trade: m.nowIndustry()?.label ?? '', moved: diff(a, snap()) };
  if (process.env.SHOW) console.log(JSON.stringify(rows[`${i}.${j}`]));
}
writeFileSync(process.env.OUT, JSON.stringify({ rows, spent: purse.spent, by: purse.by, no: purse.no })); process.exit(0);
