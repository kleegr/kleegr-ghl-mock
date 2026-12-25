#!/usr/bin/env node
/**
 * A whole day that moves, and the free hours (src/modules/calendars/more.pieces.tsx): in all 16 trades each one draws, with a
 * name and without, a finger presses it, and what the store says after that stands on it. And the commands: the same thing said in words.
 *   node scripts/check-days-big.mjs                       three moments side by side: the show day, a Thursday evening, a Sunday morning
 *   AT=2026-12-30T10:20 node scripts/check-days-big.mjs   only that moment. SHOW=1 prints what stands on each piece, ONLY=construction one trade
 */
import { readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
if (!process.env.AT) {
  const days = ['2026-12-30T10:20', '2026-12-31T17:40', '2027-01-03T08:15'], all = await Promise.all(days.map((AT) => new Promise((r) => { let out = ''; const c = spawn(process.execPath, [import.meta.filename], { env: { ...process.env, AT } }); c.stdout.on('data', (x) => (out += x)); c.stderr.on('data', (x) => (out += x)); c.on('close', (code) => { console.log(`${AT}\n${out.trimEnd()}`); r(code); }); }))); process.exit(all.some(Boolean) ? 1 : 0);
}
{ const at = +new Date(process.env.AT), R = Date, off = at - R.now(); globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
const { page } = await import('./lib/page.mjs');
const p = await page('/launchpad', { 'pieces as days': '@/modules/calendars/more.pieces', INDUSTRIES: '@/data/industries', kit: '@/canvas/list', last: '@/canvas/list' });
const S = p.useStore.getState, all = [...p.days], show = !!process.env.SHOW; let right = 0, wrong = 0; const ok = (name, yes, why = '') => { if (yes) right++; else { wrong++; console.log('  FAIL ', name, String(why).slice(0, 500)); } };
const usd = (n) => `$${Math.round(n).toLocaleString('en-US')}`;

{ // no letter under 34 on the big screen: 400 wide on 1000, so 14 is the smallest there is
  for (const f of ['calendars/components/BigDay', 'calendars/components/BigFree']) { const s = readFileSync(`src/modules/${f}.tsx`, 'utf8'), small = [...s.matchAll(/text-\[(\d+)px\]|\btext-(10|11|12|13|xs)\b|size="(xs|sm|md)"/g)].filter((x) => !x[1] || Number(x[1]) < 14).map((x) => x[0]); ok(`${f}: big letters`, !small.length, small.join()); }
  const names = all.flatMap((x) => x.for ?? []); ok('no command twice', new Set(names).size === names.length, names.join()); for (const n of names) ok(`command ${n}`, p.commands.some((c) => c.name === n || (n.endsWith('.*') && c.name.startsWith(n.slice(0, -1)))));
}
/** Puts a piece on the screen as the canvas does it: ready, then its own drawing. */
let box, root; const bring = async (name, args = {}) => {
  const x = all.find((y) => y.name === name), a = { ...args }; let more; await p.do(() => { more = x.ready?.(a, p.kit()) ?? {}; }); Object.assign(a, more, args); if (x.needs && Object.keys(x.needs).some((k) => k.startsWith('who')) && p.last.who) a.who = p.last.who;
  if (root) await p.do(() => root.unmount()); box?.remove(); box = document.createElement('div'); box.setAttribute('id', 'piece'); document.body.appendChild(box); root = p.createRoot(box); const Live = () => { p.useStore(); return x.draw(a, p.kit()); }; await p.do(() => root.render(p.React.createElement(Live))); return a;
};
const words = () => p.words(box), press = async (w) => { const l = box.querySelectorAll('button'), name = (e) => e.getAttribute('aria-label') ?? p.words(e), e = typeof w === 'string' ? (/^[a-z]+\.[\w.]+$/i.test(w) ? box.querySelectorAll(`[data-tour="${w}"]`).at(-1) : l.find((b) => name(b).includes(w))) : w; if (!e) throw new Error(`"${w}" isn't there: ${words()}`); if (e.disabled || 'disabled' in e.attrs) throw new Error(`"${w}" can't be pressed: ${words()}`); await p.press(e); await p.wait(w === 'calendars.payDeposit' ? 760 : 15); };
globalThis.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });      // no running numbers here
const BAD = /undefined|\bNaN\b|\[object|Invalid Date|\$0(?![\d.])|\.00\b|\bSat\b|Saturday|\b[Dd]emo\b|[Ss]ample\b(?!s)|[Nn]othing here|!/, look = (t, name, w = words()) => { if (show) console.log(`${t} · ${name}: ${w}`); ok(`${t}, ${name}`, w.length > 20 && !BAD.test(w), w); return w; };
const rest = (iso) => { const d = new Date(iso), g = d.getDay(); return g === 6 || (g === 5 && d.getHours() * 60 + d.getMinutes() >= 780); }, texts = () => S().messages.filter((m) => m.direction === 'outbound' && !m.event).length;

const trades = p.INDUSTRIES.filter((x) => !process.env.ONLY || x.key === process.env.ONLY);
for (const x of trades) {
  const t = x.key, anew = async () => { p.last.who = ''; await p.do(() => p.openIndustry(t)); }; await anew();
  try { // a day moves
    await anew(); const a = await bring('day.move'), of = () => a.ids.map((id) => S().appointments.find((y) => y.id === id)); look(t, 'day.move'); ok(`${t}: three or four on one day, two or three to go to`, a.ids.length >= 3 && a.ids.length <= 5 && a.days.length >= 2 && a.days.every((d) => new Date(d).getDay() < 5), `${a.ids.length} / ${a.days.length}`);
    const was = of().map((v) => v.startTime), k = texts(), quiet = of().filter((v) => S().contacts.find((c) => c.id === v.contactId).dnd).length; await press(box.querySelectorAll('button').find((b) => !('disabled' in b.attrs))); const now = of(), day = new Date(now[0].startTime).toDateString(), sent = texts() - k; ok(`${t}: all of them on the other day`, now.every((v) => new Date(v.startTime).toDateString() === day && !rest(v.startTime)) && was.every((w) => new Date(w).toDateString() !== day), now.map((v) => v.startTime).join());
    ok(`${t}: nobody at the same hour with the same person`, now.every((v, i) => now.every((w, j) => i === j || v.userId !== w.userId || v.startTime >= w.endTime || w.startTime >= v.endTime))); ok(`${t}: everybody has his text`, sent === a.ids.length - quiet && words().includes(`${sent} texts went out`), `${sent}: ${words()}`); look(t, 'day.move, pressed'); if (show) console.log(`    ${S().messages.at(-1).body}`);
    { await anew(); const b = await bring('day.move'), ids = new Set(b.ids); await p.do(() => p.useStore.setState((s) => ({ appointments: s.appointments.filter((y) => !ids.has(y.id)) }))); await p.wait(15); ok(`${t}: taken back under his hands, it's there again`, box.querySelectorAll('li').length >= 3, words()); }
  } catch (e) { ok(`${t}, day.move`, false, e.stack); }
  try { // free hours
    await anew(); const a = await bring('hour.free'); look(t, 'hour.free'); ok(`${t}: three free hours`, a.hours.length === 3 && a.hours.every((h) => h.start > Date.now() && !rest(new Date(h.start).toISOString()) && h.start < Date.now() + 8 * 864e5), JSON.stringify(a.hours)); const mine = () => S().appointments.filter((y) => y.contactId === a.who && a.hours.some((h) => h.start === +new Date(y.startTime)) && y.status !== 'cancelled');
    await press(box.querySelectorAll('button')[1]); ok(`${t}: booked in it`, mine().length === 1 && +new Date(mine()[0].startTime) === a.hours[1].start , words()); look(t, 'hour.free, pressed'); if (show) console.log(`    ${mine()[0]?.title}`); await press(box.querySelectorAll('button')[2]); ok(`${t}: another hour, the same one`, mine().length === 1 && +new Date(mine()[0].startTime) === a.hours[2].start, words());
  } catch (e) { ok(`${t}, hour.free`, false, e.stack); }
}
/** The same, said in words. */
const said = async (name, args) => { const r = await p.run(name, args); if (show) console.log(`${name} ${JSON.stringify(args)}: ${r.ok ? r.did : `NO: ${r.say}`}`); return r; };
for (const t of ['construction', 'law-firm'].filter((k) => !process.env.ONLY || k === process.env.ONLY)) {
  p.last.who = ''; await p.do(() => p.openIndustry(t)); if (root) { await p.do(() => root.unmount()); root = undefined; } let r;
  r = await said('calendar.free', {}); ok(`${t}: free`, r.ok && /^free: .+ at .+, .+ and .+/.test(r.did), r.did || r.say); r = await said('calendar.free', { when: 'Tuesday' }); ok(`${t}: free on Tuesday`, r.ok || /Nothing is free/.test(r.say), r.did || r.say);
  const { day, days } = await bring('day.move'), spoken = new Date(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); r = await said('calendar.move-day', { from: spoken, to: new Date(days[0]).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) }); ok(`${t}: first he asks`, !r.ok && /That's \d+ people: .*Move them all to/.test(r.say), r.did || r.say); const to = new Date(day + 7 * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); r = await said('calendar.move-day', { from: spoken, to, sure: 'yes' }); ok(`${t}: they move, with texts`, r.ok && /\d moved from .* to .*: .*\. (\d+ texts|One text) went out/.test(r.did), r.did || r.say);
}
p.loud(); const bad = p.mistakes.filter((m) => !/<PartsLayer>|`NaN` is an invalid value for[\s\S]*at Grid/.test(m)); /* two that this small document makes by itself, it can't measure */ ok('no mistakes while drawing', !bad.length, [...new Set(bad)].slice(0, 4).join(' || ')); console.log(`${right} right, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
