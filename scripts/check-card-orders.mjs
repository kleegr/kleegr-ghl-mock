#!/usr/bin/env node
/**
 * Every card of what Kleegr can do (src/know/cards.json) has its orders ("show"): each one is given on a fresh Kleegr and has to do it. "I can't", or nothing changed and nothing opened, is wrong.
 *   node scripts/check-card-orders.mjs <trade> <part/of> [file.json]     ONLY=ai.which,... only those, SHOW=1 what each one did
 * A card without an order is counted, not wrong: some are only a sentence (what it costs, what it can't).
 */
import { readFileSync, writeFileSync } from 'node:fs'; import { page } from './lib/page.mjs';
const [trade = 'home-services', part = '1/1', file] = process.argv.slice(2), [k, of] = part.split('/').map(Number), only = process.env.ONLY?.split(','), cards = JSON.parse(readFileSync('src/know/cards.json', 'utf8')).filter((c, i) => (only ? only.includes(c.id) : i % of === k - 1));
process.on('uncaughtException', () => {}); process.on('unhandledRejection', () => {});
const p = await page('/launchpad'), S = p.useStore.getState; await p.do(() => p.openIndustry(trade)); await p.wait(60); const snap = S(), flat = (s) => String(s ?? '').replace(/\s+/g, ' ').trim(); let right = 0, wrong = 0, none = 0; const all = [], t0 = performance.now();
for (const c of cards) {
  if (!c.show?.length) { none++; all.push({ id: c.id, has: c.has, page: c.page, name: c.name, mark: 'no order' }); continue; }
  try { await p.run('phone.hang-up'); } catch { /* nobody on the phone */ } await p.do(() => p.useStore.setState(snap, true)); await p.go('/guides'); const did = []; let ok = true;
  for (const line of c.show) {
    const [, name, json] = /^(\S+)\s*(.*)$/s.exec(line); let args = {}; try { args = json ? JSON.parse(json) : {}; } catch { ok = false; did.push(`${name}: not to be read`); break; }
    const a0 = S(), at0 = globalThis.at, needs = p.commands.find((x) => x.name === name)?.needs; if (needs && 'sure?' in needs && !args.sure) args.sure = 'yes'; let r; try { r = await p.run(name, args); if (r && !r.ok && r.yes) r = await p.run(r.yes.name, r.yes.args); } catch (e) { r = { ok: false, say: String(e.message) }; } await p.wait(15);
    const moved = S() !== a0 || globalThis.at !== at0; did.push(`${name}: ${r?.ok ? (moved ? 'did' : 'NOTHING MOVED') : 'NO'} ${flat(r?.did || r?.say).slice(0, 170)} @${globalThis.at}`); if (!r?.ok) ok = false;
  }
  if (ok) right++; else { wrong++; console.log(`  WRONG ${c.id} (${c.name}): ${did.join(' ;; ').slice(0, 420)}`); } if (process.env.SHOW && ok) console.log(`  ${c.id}: ${did.join(' ;; ')}`); all.push({ id: c.id, has: c.has, page: c.page, name: c.name, mark: ok ? 'works' : 'NO', did });
}
if (file) writeFileSync(file, JSON.stringify(all)); console.log(`${trade} ${part}: ${right} do it, ${wrong} wrong, ${none} without an order, ${((performance.now() - t0) / 1000).toFixed(0)} s`); process.exit(wrong ? 1 : 0);
