#!/usr/bin/env node
/** The visitor takes his version home: packed, scrambled, kept, opened again. Nothing about himself may be in there. */
import { app } from './lib/app.mjs';
const a = await app({ packVersion: '@/store/version', openVersion: '@/store/version', isVersion: '@/store/version', takeHome: '@/modules/mine', keepWith: '@/modules/mine/keep', real: '@/modules/close/real', Close: '@/modules/close/Close', open: '@/modules/mine/keep', hisWords: '@/store/parts', INDUSTRIES: '@/data/industries' });
const S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log(`WRONG ${what}: ${String(more).slice(0, 400)}`); } }, run = async (c, x) => { const r = await a.run(c, x); if (!r.ok) ok(`${c} ${JSON.stringify(x)}`, false, r.say); return r; };
const look = () => ({ menu: a.words('/special').split('Edit')[0].slice(0, 400), out: S().parts.filter((p) => p.out).map((p) => p.id.replace(/_new_\d+_/, '_new_')).sort().join(), names: JSON.stringify(a.hisWords(S())), made: S().made.map((m) => `${m.kind} ${m.name} ${m.place.replace(/_new_\d+_/, '_new_')}`).join().replace('Ask Yoel', 'Ask'), lists: S().lists.map((l) => `${l.many}: ${l.fields.map((f) => f.name + f.type).join()} ${l.rows.length > 0}`).join('\n'), pins: S().pins.map((p) => p.id.replace(/_new_\d+_/, '_new_')).join(), name: S().account.name });
const box = new Map(); a.keepWith({ save: async (id, data) => { box.set(id, data); return true; }, open: async (id) => (box.has(id) ? { data: box.get(id) } : { why: 'gone' }) });

for (const x of a.INDUSTRIES) {
  a.openIndustry(x.key, { name: `Goldstein ${x.label}`, owner: 'Yoel Goldberger', town: 'Monroe' });
  await run('part.make', { name: 'Dumpsters', fields: 'Size; Company; Who: customer; Comes: date; Goes: date; Status', rows: '30 yard | Real Name Hauling | Shmiel Katzenellenbogen | tomorrow | in 5 days | Ordered', where: 'menu and on the customer' });
  await run('part.make', { name: 'Dumpsters this week', kind: 'counter', from: 'Dumpsters', only: 'Goes: this week', where: 'dashboard' });
  await run('part.make', { name: 'Gate code', kind: 'field', where: 'on the customer' });
  await run('part.make', { name: 'Ask Yoel', kind: 'button', where: 'on the customer', does: 'text: Hi {first}, call Yoel Goldberger at (845) 238-7711 or yoel@goldstein.com, www.goldstein.com' });
  await run('part.remove', { what: 'Marketing; Automations' }); await run('part.rename', { what: 'Calendars', to: 'Planner' }); await run('part.make', { name: 'Punch list', kind: 'checklist' });
  const usualOut = S().parts.find((p) => p.trade && p.out); if (usualOut) S().putBack(usualOut.id);
  const was = look(), got = await a.takeHome(['Yoel Goldberger']), sealed = [...box.values()].pop(), v = a.packVersion(undefined, ['Yoel Goldberger']), text = JSON.stringify(v);
  ok(`${x.key}: a link`, got && /\/my#[\w-]{22}$/.test(got.link), got?.link); ok(`${x.key}: small`, text.length < 24_000 && sealed.length < 16_000, `${text.length} ${sealed.length}`);
  for (const w of ['Yoel', 'Goldberger', '238-7711', '2387711', 'yoel@', 'goldstein.com', 'Katzenellenbogen', 'Real Name', 'Monroe']) ok(`${x.key}: "${w}" isn't in it`, !text.includes(w), text.slice(Math.max(0, text.indexOf(w) - 60), text.indexOf(w) + 60));
  ok(`${x.key}: scrambled`, !/Dumpster|Goldstein/.test(sealed) && !/Dumpster|Goldstein/.test(Buffer.from(sealed, 'base64url').toString('latin1'))); ok(`${x.key}: the link says nothing`, !/gold|yoel|845/i.test(got.link)); ok(`${x.key}: the code isn't kept`, ![...box].some(([k, d]) => k.includes(got.code) || d.includes(got.code)));
  a.openIndustry('insurance'); S().resetDemo(); const r = await a.open(got.code); ok(`${x.key}: found again`, !!r.v, r.why); ok(`${x.key}: opens`, r.v && a.openVersion(r.v)); const now = look();
  for (const k of Object.keys(was)) ok(`${x.key}: the same ${k}`, was[k] === now[k], `\n   was ${was[k]}\n   now ${now[k]}`);
  ok(`${x.key}: the owner is made up again`, !/Yoel|Goldberger/.test(S().account.owner), S().account.owner); ok(`${x.key}: his field has something in it`, S().ownValues.length > 5); ok(`${x.key}: the counter counts`, /Dumpsters this week \d/.test(a.words('/')), a.words('/').match(/Dumpsters this week.{0,40}/)?.[0]);
  const l = S().lists.find((y) => y.many === 'Dumpsters'); ok(`${x.key}: its page`, /10 yard|20 yard|30 yard/.test(a.words(`/lists/${l.id}`)));
}
// a trade nobody made ready
S().fitBusiness({ name: 'Stern Garage Doors', owner: 'Yoel Goldberger', trade: 'Garage doors, me and two guys, Moishy and Chaim', services: [{ name: 'New door', price: 1450, minutes: 180 }, { name: 'New spring', price: 240, minutes: 60 }], board: { name: 'Doors', steps: ['Called', 'Measured', 'Price is out', 'Yes', 'Done', 'No'] }, staff: [{ name: 'Moishy Real', does: 'Doors' }], chats: [{ channel: 'sms', words: ['Real words of Yoel'] }] }, { anew: true });
await run('part.remove', { what: 'Marketing' }); const got = await a.takeHome([]), v = a.packVersion(), text = JSON.stringify(v); ok('own trade: nothing of him', !/Moishy|Yoel|two guys|Real/.test(text), text.slice(0, 500));
S().resetDemo(); const r = await a.open(got.code); ok('own trade: opens', r.v && a.openVersion(r.v)); ok('own trade: his services and steps', S().products.some((p) => p.name === 'New spring') && S().pipelines[0].stages.some((s) => s.name === 'Measured') && S().account.name === 'Stern Garage Doors'); ok('own trade: Marketing is out', !/Marketing/.test(a.words('/').split('Edit')[0]));
// what isn't there, and what somebody changed
ok('a wrong code', (await a.open('A'.repeat(22))).why === 'gone'); ok('no code', (await a.open('')).why === 'gone'); { const [k, d] = [...box].pop(); box.set(k, d.slice(0, -6) + 'AAAAAA'); ok('a changed file', (await a.open(got.code)).why === 'gone'); } ok('nonsense', !a.openVersion({ v: 1 }) && !a.openVersion(null));
// the close page: the sign that opens it goes along, and nothing goes out when nothing is kept
{ const out = []; a.real.use(async (o) => { out.push(o); return { ok: true }; }); a.useStore.getState().setAccount({ name: 'Stern Garage Doors', owner: 'Yoel Goldberger' });
  ok('close: by text', (await a.real.home('+18452387711', 'Yoel Goldberger', '')).ok && /^[\w-]{22}$/.test(out[0]?.version), JSON.stringify(out[0])); ok('close: that sign opens it', !!(await a.open(out[0]?.version ?? '')).v);
  await a.real.book({ name: 'Yoel Goldberger', phone: '+18452387711', email: 'yoel@goldstein.com', workers: '1', trade: 'x', system: 'x', at: 'x' }); ok('close: with the booking', /^[\w-]{22}$/.test(out[1]?.version), JSON.stringify(out[1])); const at = (await a.open(out[1]?.version ?? '')).v; ok('close: nothing of him in it', at && !/Yoel|Goldberger|2387711/.test(JSON.stringify(at)));
  a.keepWith({ save: async () => false, open: async () => ({ why: 'off' }) }); ok('close, switched off: no text', !(await a.real.home('+18452387711')).ok && out.length === 2); await a.real.book({ name: 'A B', phone: '+18452387711', email: 'a@b.co', workers: '1', trade: 'x', system: 'x', at: 'x' }); ok('close, switched off: the booking goes out all the same', out.length === 3 && !out[2].version, JSON.stringify(out[2])); }
a.keepWith({ save: async () => false, open: async () => ({ why: 'off' }) }); ok('switched off: no link', (await a.takeHome()) === undefined);
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
