#!/usr/bin/env node
/**
 * The troubles a visitor can pick (src/data/industries/troubles.ts), played on the real store as if it were the show: every name is there, every command does it,
 * what has to come comes, and nobody has to read more than fourteen words in a bubble. SHOW=1 prints the talks, K=construction plays one trade.
 */
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
if (!process.env.K && !process.env.SHOW) {      // all of it: every trade by itself, eight at a time. It mostly waits for the talks, so that takes a minute and not eight
  const { spawn } = await import('node:child_process'), { app } = await import('./lib/app.mjs'), { TROUBLES } = await app({ TROUBLES: '@/data/industries/troubles' }), keys = Object.keys(TROUBLES); let r = 0, w = 0;
  const one = (k) => new Promise((done) => { const c = spawn(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, K: k } }); let t = ''; c.stdout.on('data', (d) => { t += d; }); c.stderr.on('data', (d) => { t += d; }); c.on('close', () => { const n = t.match(/(\d+) right, (\d+) wrong/); if (n) { r += +n[1]; w += +n[2]; } else { w++; console.log(k, t.slice(-400)); } for (const l of t.split('\n')) if (/FAIL/.test(l)) console.log(l); done(); }); });
  await Promise.all([...Array(8)].map(async () => { while (keys.length) await one(keys.shift()); })); console.log(`the troubles: ${r} right, ${w} wrong`); process.exit(w ? 1 : 0);
}
const { app } = await import('./lib/app.mjs');
const m = await app({ TROUBLES: '@/data/industries/troubles', troubleIn: '@/data/industries/troubles', answersWith: '@/people/live', aCard: '@/modules/special/commands', pageNow: '@/modules/special/doing' });
let his = {}; const fill = (x) => (typeof x === 'string' ? (/^\{\w+\}$/.test(x) ? his[x.slice(1, -1)] ?? x : x.replace(/\{(\$?\w+)\}/g, (a, k) => (k === '$price' ? `$${Number(his.price).toLocaleString('en-US')}` : his[k] ?? a))) : Array.isArray(x) ? x.map(fill) : x && typeof x === 'object' && !(x instanceof RegExp) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fill(v)])) : x);
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), wait = (ms) => new Promise((r) => setTimeout(r, ms)), show = !!process.env.SHOW;
let right = 0, wrong = 0;
const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 400)); } };
P.start(); P.people.pace = 0.03; m.follow();

const who = (n) => S().contacts.find((c) => `${c.firstName} ${c.lastName}` === n);
const words = (t) => t.trim().split(/\s+/).length;
const talk = (id) => { const s = S(), v = new Set(s.conversations.filter((x) => x.contactId === id).map((x) => x.id)); return s.messages.filter((x) => v.has(x.conversationId) && !x.draft).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)); };
const row = (t) => S().lists.flatMap((l) => l.rows.map((r) => Object.values(r.values).map(String))).find((v) => v[0] === t);
const deal = (t) => S().opportunities.find((o) => o.name.startsWith(t));
const step = (o) => S().pipelines.flatMap((p) => p.stages).find((x) => x.id === o?.stageId)?.name;
let cases = false;
function there(x) {
  if ('board' in x) return !!deal(x.card) && S().pipelines.some((p) => p.name === x.board);
  if ('card' in x) return !!deal(x.card);
  if ('talk' in x) return !!who(x.talk);
  if ('call' in x) return !!who(x.call);
  if ('paper' in x) return !!who(x.paper) && (!x.title || S().papers.some((p) => p.contactId === who(x.paper).id && (cases || p.status === 'completed') && p.title.toLowerCase().includes(x.title.toLowerCase())));
  if ('price' in x) return S().estimates.some((v) => v.contactId === who(x.price)?.id && v.status === 'sent');
  if ('bill' in x) return S().invoices.some((v) => v.contactId === who(x.bill)?.id);
  if ('owing' in x) return S().invoices.filter((v) => v.status === 'sent' || v.status === 'overdue').length > 2;
  if ('own' in x) return !!row(x.own);
  if ('onway' in x) return S().jobs.some((j) => j.contactId === who(x.onway)?.id);
  if ('thing' in x) { try { return !!m.aCard({ what: x.thing }).x; } catch { return false; } }
  if ('lines' in x) return x.lines.every((h) => m.pageNow()?.below?.some((p) => p.head.startsWith(h)));
  if ('piece' in x) return !x.args?.who || !!who(x.args.who) || S().users.some((u) => u.name.split(' ')[0] === x.args.who || u.name === x.args.who);
  if ('rule' in x) return S().workflows.some((w) => w.name === x.rule);
  return 'day' in x;
}

for (const [trade, t] of Object.entries(m.TROUBLES)) {
  if (process.env.K && trade !== process.env.K) continue;
  cases = !['construction', 'home-services', 'electricians', 'property-management'].includes(trade); const most = cases ? 60 : 14;      // the ready cases were written as talks one reads, check-cases.mjs tries those
  ok(`${trade}: one for each want`, new Set(t.three.map((x) => x.want)).size === 3);
  ok(`${trade}: five words at most on a button`, t.three.every((x) => words(x.pick) <= 5), t.three.map((x) => x.pick));
  for (const x of [...t.three, ...(t.more ?? [])]) {
    m.openIndustry(trade); m.follow(); await wait(60);
    if (show) console.log(`\n== ${trade}, ${x.key}: "${x.pick}"`);
    ok(`${x.key}: three pieces and the end`, (cases ? x.pieces.length >= 1 && x.pieces.length <= 4 : x.pieces.length === 3) && !!x.end);
    ok(`${x.key}: the words on the button find it`, m.troubleIn(x.pick, trade)?.key === x.key, m.troubleIn(x.pick, trade)?.key);
    his = { month: 'December', ...x.his }; const all = [...x.pieces, ...(x === t.three[0] ? [t.phone] : []), x.end].map(fill); if (typeof x.itself === 'string') ok(`${x.key}: the rule "${x.itself}"`, S().workflows.some((w) => w.name === x.itself));
    for (const [i, p] of all.entries()) {
      const at = `${trade}, ${x.key}, ${i + 1}`, old = new Set(S().messages.map((y) => y.id));
      const id = who(p.sight.talk ?? p.sight.paper ?? p.sight.call ?? p.sight.price ?? p.sight.bill ?? p.sight.onway ?? '')?.id;
      const first = (p.ready ?? []).length, all2 = [...(p.ready ?? []), ...(p.moves ?? [])]; if (!first) ok(`${at}: it's there`, there(p.sight), JSON.stringify(p.sight));
      for (const [k, y] of all2.entries()) {
        if (first && k === first) ok(`${at}: it's there`, there(p.sight), JSON.stringify(p.sight));
        if ('rest' in y) continue; if ('show' in y) { ok(`${at}: and then`, there(y.show), JSON.stringify(y.show)); continue; }
        if ('press' in y) { const r = await m.run('special.do', { what: y.on, press: y.press }); ok(`${at}: press ${y.press}`, r.ok !== false, JSON.stringify(r)); if (show) console.log(`  ${y.press}: ${r.did ?? r.say}`); }
        else if ('do' in y) { const r = await m.run(y.do, y.with ?? {}); ok(`${at}: ${y.do}`, r.ok !== false, JSON.stringify(r)); if (show) console.log(`  ${y.do}: ${r.did ?? r.say}`); }
        else if ('says' in y) m.answersWith.set(who(y.says).id, y.words);
        else {
          let is = false; const need = y.times ?? 1;
          for (let n = 0; n < 60 && !is; n++) { await wait(50); is = S().messages.some((z) => z.body?.includes(y.until) && (!old.has(z.id) || ![...(p.ready ?? []), ...p.moves].some((q) => 'do' in q))) || (y.until === 'Signed' && S().papers.some((z) => z.status === 'completed' && z.contactId === id)); }
          ok(`${at}: "${y.until}" comes`, is, talk(id ?? '').slice(-4).map((z) => z.body).join(' | '));
        }
      }
      await wait(250);
      const fresh = id ? talk(id).filter((z) => !old.has(z.id) && !z.event) : [];
      if (show) fresh.forEach((z) => console.log(`     ${z.direction === 'inbound' ? '<' : '>'} ${z.auto ? `[${z.auto}] ` : ''}${z.body}`));
      if ('talk' in p.sight) { const l = 'do' in (p.moves?.find((q) => 'do' in q) ?? {}) ? fresh : talk(id).slice(-2), long = l.filter((z) => !z.event && words(z.body) > most && !['Receipts', 'Job signed, off we go'].includes(z.auto) && !/here's (your invoice|the paper)/.test(z.body)); ok(`${at}: short enough to read`, !long.length, long.map((z) => z.body).join(' | ')); }
      if ('call' in p.sight) { await wait(3000); const c = S().calls[0]; ok(`${at}: the AI picked up and booked`, c?.lines?.length > (cases ? 2 : 4) && (cases ? !!c.summary : /takes|called about: water/.test(c.summary ?? '')), c?.summary); if (show) console.log(c.lines.map((z) => `     ${z.who === 'us' ? 'us  ' : 'them'} ${z.text}`).join('\n'), '\n    =', c.summary); }
      if ('board' in p.sight && show) console.log(`  the card: ${step(deal(p.sight.card))}`);
      if ('own' in p.sight && show) console.log(`  the line: ${row(p.sight.own)?.join(' | ')}`);
    }
  }
}
console.log(`the troubles: ${right} right, ${wrong} wrong`);
process.exit(wrong ? 1 : 0);
