#!/usr/bin/env node
/**
 * A plain question gets a plain show in every trade: the cards that had no order, or one that came back with a no, each played on a fresh Kleegr in three trades, with a hand that really presses the tabs.
 *   node scripts/check-card-shows.mjs     TRADES=retail,medical-dental other ones     ONLY=site.popup,...     SHOW=1 what each one answered
 * (scripts/check-card-orders.mjs plays all cards in one trade.) It fails on a no, on nothing happening, on a word a visitor may not read.
 */
import { spawn } from 'node:child_process'; import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; globalThis.kleegrPace = 0.01; const later = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => later(f, ms > 20 ? ms / 10 : ms, ...a); /* the pauses are for the eye */ const { page } = await import('./lib/page.mjs');
const CARDS = `site.popup site.phone site.tracking site.wordpress shops.two-prices form.open-close post.numbers review.widget product.margin set.log set.time set.api app.notify app.quick calendar.look-busy calendar.repeat calendar.statuses calendar.time-zones calendar.google-button calendar.block
  rule.any auto.split auto.hand-over auto.many auto.pause auto.if contact.family paper.after paper.versions whatsapp.what-comes-in whatsapp.several-numbers build.plans build.retainage ai.videos ai.call-score ai.calls-written portal.phone-app big.changes big.old-data kleegr.stop-paying
  phone.outcome phone.recording phone.log prop.leases prop.repairs deal.card-fields deal.bulk app.bill whole.terms office.phones`.split(/\s+/);
const trades = (process.env.TRADES ?? 'home-services,retail,law-firm').split(','), only = process.env.ONLY?.split(',') ?? CARDS, all = JSON.parse(readFileSync(new URL('../src/know/cards.json', import.meta.url), 'utf8')), cards = only.filter((_, i) => !process.env.HALF || i % 2 === process.env.HALF - 1).map((id) => all.find((c) => c.id === id) ?? { id, show: [] });
/** Two at a time, each half of the cards, so that it takes about a minute. */
if (!process.env.HALF && !process.env.ONLY) {
  const half = (h) => new Promise((done) => { const x = spawn(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, HALF: String(h) }, stdio: ['ignore', 'pipe', 'ignore'] }); let out = ''; x.stdout.on('data', (d) => { out += d; }); x.on('close', (code) => done({ code, out })); }), t1 = performance.now(), l = await Promise.all([half(1), half(2)]);
  let r = 0, w = 0; for (const { out } of l) { const n = out.match(/: (\d+) right, (\d+) wrong/); process.stdout.write(out.split('\n').filter((x) => x && !x.startsWith('cards that show it')).map((x) => `${x}\n`).join('')); if (n) { r += +n[1]; w += +n[2]; } else w++; } console.log(`cards that show it, ${trades.join(', ')}: ${r} right, ${w} wrong, ${((performance.now() - t1) / 1000).toFixed(0)} s`); process.exit(w || l.some((x) => x.code) ? 1 : 0);
}
const BAD = new RegExp(['high ?level', '\\bg' + 'hl\\b', 'lead ?connector', 'undefined', '\\[object', '\\bNaN\\b', '[\\u2013\\u2014]', '!'].join('|'), 'i'), flat = (s) => String(s ?? '').replace(/\s+/g, ' ').trim(); globalThis.open = () => null;
process.on('uncaughtException', () => {}); process.on('unhandledRejection', () => {}); const t0 = performance.now(), p = await page('/launchpad'), S = p.useStore.getState; let right = 0, wrong = 0;
/** Presses a tab or a button by its words, like the real one does; the rest is only for the eye. */
const press = async (t) => { const w = typeof t === 'string' ? t : t?.text; if (!w || t?.id) return true; try { await p.press(w); return true; } catch { return false; } }, hand = { point: async () => true, click: press, fill: async (t, v) => { try { await p.type(typeof t === 'string' ? t : t.text, v); return true; } catch { return false; } }, drag: async () => true, ring: async () => true, rest() {} };
const work = new p.Work({ store: S, patch: (x) => p.useStore.setState(x), go: (x) => globalThis.go(x), path: () => globalThis.at.split('?')[0], root: () => document.body }, p.commands.map((c) => ({ ...c, run: (a, x) => c.run(a, { ...x, hand }) }))), run = (n, a) => work.run(n, a, new AbortController().signal); globalThis.IS_REACT_ACT_ENVIRONMENT = false; /* not in one go: a page has to stand there before its tab can be pressed */
for (const trade of trades) {
  await p.do(() => p.openIndustry(trade)); await p.wait(60); const snap = S();
  for (const c of cards) {
    try { await run('phone.hang-up', {}); } catch { /* nobody on the phone */ } await p.do(() => p.useStore.setState(snap, true)); await p.go('/guides'); const did = [], t2 = performance.now(); let why = c.show?.length ? '' : 'no order on the card';
    for (const line of c.show ?? []) {
      const i = line.indexOf(' '), name = i < 0 ? line : line.slice(0, i); let args = {}; try { args = i < 0 ? {} : JSON.parse(line.slice(i)); } catch { why = `${name}: can't be read`; break; }
      if ('sure?' in (work.commands.get(name)?.needs ?? {}) && !args.sure) args.sure = 'yes'; const s0 = S(), at0 = globalThis.at; let r; try { r = await run(name, args); if (r && !r.ok && r.yes) r = await run(r.yes.name, r.yes.args); } catch (e) { r = { ok: false, say: e.message }; } await p.wait(20);
      const t = flat(r?.did || r?.say); did.push(`${name}: ${t} @${globalThis.at}`); if (!r?.ok) why ||= `${name} says no`; else if (S() === s0 && globalThis.at === at0) why ||= `${name}: nothing moved`; else if (BAD.test(t.replace(/"[^"]*"/g, ''))) why ||= `${name}: a word nobody may read, ${t.replace(/"[^"]*"/g, '').match(BAD)[0]}`;
    }
    if (why) { wrong++; console.log(`  WRONG ${trade} ${c.id}: ${why} | ${did.join(' ;; ').slice(0, 420)}`); } else { right++; if (process.env.SHOW) console.log(`  ${trade} ${c.id}: ${did.join(' ;; ')}`); } if (process.env.TIME) console.log(`     ${((performance.now() - t2) / 1000).toFixed(1)} s`); if (process.env.PAGE) console.log(`     > ${p.words(document.querySelectorAll('[role="dialog"]').at(-1) ?? document.querySelector('main') ?? document.body).slice(0, +process.env.PAGE)}`);
  }
}
console.log(`cards that show it, ${trades.join(', ')}: ${right} right, ${wrong} wrong, ${((performance.now() - t0) / 1000).toFixed(0)} s`); process.exit(wrong ? 1 : 0);
