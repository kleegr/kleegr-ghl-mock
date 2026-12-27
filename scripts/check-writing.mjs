/**
 * He writes, so the deeper one answers every sentence (server.ts, both). It's slow: the small one steps in. It breaks off: the small one too. Whoever says the first word has it, and never two at once.
 * And only a plain count goes to his lists by itself, and "there's no such setting" out of his lists is never told as what Kleegr can do (asks.ts). `node scripts/check-writing.mjs`
 */
import { load, ok, end } from './lib/load.mjs';
globalThis.location = { pathname: '/next/', search: '', hash: '' }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
let asks = [], how = { hard: 1500, small: 900 };
globalThis.fetch = async (u, o) => {
  const b = JSON.parse(o.body); if (b.do) return new Response(JSON.stringify({ ok: true, pass: 'p1' }), { headers: { 'content-type': 'application/json' } });
  const hard = /\[(?:hard|wish)\]/.test(b.now), who = hard ? 'hard' : 'small', t = how[who], one = { who, now: b.now, stopped: false }; asks.push(one);
  const stop = new Promise((_, no) => o.signal.addEventListener('abort', () => { one.stopped = true; no(new DOMException('stopped', 'AbortError')); })); stop.catch(() => undefined); const wait = (ms) => Promise.race([new Promise((r) => setTimeout(r, ms)), stop]);
  if (t === 'dead') return new Response('', { status: 500 }); if (t === 'off') return new Response('', { status: 403 });
  return new Response(new ReadableStream({ async start(c) { const e = new TextEncoder(); try { await wait(t); c.enqueue(e.encode(`TELL: ${who} `)); await wait(300); c.enqueue(e.encode('says it.')); await wait(100); c.enqueue(e.encode(`\u0000{"in":1000,"cached":0,"out":100}`)); c.close(); } catch (x) { c.error(x); } } }));
};
const { think, Used, WRITES, aSum, asking, notThere } = await load(`export { think } from '@/assistant/server'; export { Used, WRITES } from '@/assistant/brain'; export { aSum, asking, notThere } from '@/assistant/asks';`);
const go = async (now, h, kind = 'him') => { asks = []; how = h; const seen = [], t0 = performance.now(), stop = new AbortController(); let text = '', why = ''; try { text = await think(now, { kind, list: '', signal: stop.signal, onText: (t) => seen.push(t) }); } catch (e) { why = e?.code ?? String(e); } return { text, why, seen, ms: performance.now() - t0, who: asks.map((x) => x.who).join('+'), cut: asks.filter((x) => x.stopped).map((x) => x.who).join('+') }; };
const now = `HE: whats this cost\n${WRITES}\n[wish]\nend`;
const [a, b, c, d, e, f, g] = [await go(now, { hard: 1500, small: 900 }), await go(now, { hard: 6500, small: 900 }), await go(now, { hard: 4300, small: 1500 }), await go(now, { hard: 'dead', small: 700 }), await go(now, { hard: 'dead', small: 'dead' }), await go('HE: hi\n[hard]', { hard: 6000, small: 10 }), await go('HE: hi', { hard: 10, small: 10 })];
ok('in writing the deeper one answers alone', a.who === 'hard' && a.text === 'TELL: hard says it.', JSON.stringify(a));
ok('it takes too long: the small one answers, and the other one is stopped', b.who === 'hard+small' && b.text === 'TELL: small says it.' && b.cut === 'hard' && b.ms < 5600 && b.seen.every((t) => !/hard/.test(t)), JSON.stringify(b));
ok('the small one thinks already and the deeper one is there first: that one', c.text === 'TELL: hard says it.' && c.cut === 'small' && c.seen.every((t) => !/small/.test(t)), JSON.stringify(c));
ok('it breaks off: the small one at once', d.text === 'TELL: small says it.' && d.ms < 1600, JSON.stringify(d));
ok('both break off: that is said, and it hangs nowhere', !!e.why && e.ms < 1500, JSON.stringify(e));
ok('by voice nothing changes', f.who === 'hard' && g.who === 'small', `${f.who} ${g.who}`);
ok('the small one gets no mark of the deeper one', asks.every((x) => x.who !== 'small' || !/\[(?:hard|wish)\]/.test(x.now)));
for (const w of ['and does the tenant hear when hes coming', 'does my customer get a text before the guy comes', 'is there a way to see who was late', 'who does the bookkeeping for people like me', 'which program sends the pictures', 'how much can one guy do in a day', '9 of us, and how much can one guy load in a day', 'how do i know who opened the gate', 'we have 210 apartments. 3 of them got no heat. who hears about it', 'will he get a reminder', 'what happens when nobody picks up']) ok(`goes to the AI: ${w}`, !(aSum(w) && asking(w)), asking(w));
for (const w of ['how many jobs do i have today', 'who owes me the most', 'who owes me money', 'so which of my guys is free tomorrow?', 'how much did we make last month', 'what is overdue', 'which building costs me the most this year']) ok(`counted at once: ${w}`, aSum(w) && !!asking(w), asking(w));
for (const w of ['Not automatically, based on what I found. I found no tenant-notification setting.', 'There is no setting for that.', 'It doesn\'t send texts by itself.', 'I found no reminder automation in the lists.', 'How much one mover can load in a day isn\'t tracked here. The closest I can show is completed visits.']) ok(`never told: ${w}`, notThere(w));
for (const w of ['Klein owes you $4,200, since November 12.', '7 jobs today, 2 of them have no worker yet.', 'Nobody owes you anything from last month.', 'Ridge Road, $18,400 over budget.', 'Mendy is free from 2 PM.', 'You have no open invoices.']) ok(`told: ${w}`, !notThere(w));
end('writing');
