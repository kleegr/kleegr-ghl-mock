// The big ones (src/data/industries/deep): every sum counted again, from what stands in the store and not from the model. ONLY=construction, SHOW=1.
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const RealDate = Date, off = +new RealDate('2026-12-30T16:00:00Z') - RealDate.now();
globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } };
const { useStore, run, words, openSized, sizeOf, partsNow, whatClashes, hisNumbers, nowIndustry, valueOf } = await app({ openSized: '@/store/sized', sizeOf: '@/store/sized', partsNow: '@/store/sized', whatClashes: '@/store/industry', hisNumbers: '@/store/industry', nowIndustry: '@/store/industry', valueOf: '@/data/sums' });
const S = useStore.getState, cent = (n) => Math.round(n * 100) / 100, sum = (l, f) => cent(l.reduce((a, x) => a + (Number(x[f]) || 0), 0)), same = (a, b) => Math.abs(a - b) < 0.006;
const rows = (many) => { const l = S().lists.find((x) => x.many === many); if (!l) { ok(`a list "${many}"`, false); return []; } return l.rows.map((r) => ({ id: r.id, ...Object.fromEntries(l.fields.map((f) => [f.name, valueOf(l, r, f)])) })); };
const bill = (no) => S().invoices.find((v) => v.number === no), by = (l, k) => l.reduce((m, x) => m.set(x[k], [...(m.get(x[k]) ?? []), x]), new Map());
const eq = (what, a, b) => ok(what, same(a, b), `${a} is not ${b}`);
/** A card on a board that belongs to a line of a list has its sum. */
const cards = (board, list, field) => { const p = S().pipelines.find((x) => x.name === board); if (!p) return ok(`a board "${board}"`, false); const l = rows(list), c = S().opportunities.filter((o) => o.pipelineId === p.id && o.customFields?.row); ok(`${board}: cards that belong to a line`, c.length > 2, c.length); for (const o of c) { const r = l.find((x) => x.id === o.customFields.row); ok(`${board}: ${o.name} has its line`, !!r); if (r) eq(`${board}: ${o.name}`, o.monetaryValue, Number(r[field]) || 0); } };

const PROOF = {
  construction() {
    const p = rows('Projects'), pay = by(rows('Payments'), 'Job'), ch = by(rows('Changes'), 'Job'), subs = by(rows('Subs on the projects'), 'Job'), sb = rows('Bills from subs'), po = by(rows('Coming in'), 'Job'), hrs = by(rows('Hours of our crews'), 'Job'); ok('14 projects', p.length === 14, p.length);
    for (const x of p) {
      const j = x.Job, y = pay.get(j) ?? [], out = y.filter((r) => r['Stands at'] !== 'Later'), yes = (ch.get(j) ?? []).filter((c) => c['Stands at'] === 'Signed'), mine = sb.filter((b) => b.Job === j);
      eq(`${j}: signed changes`, sum(yes, 'Price'), x.Changes); eq(`${j}: all payments are the whole price`, sum(y, 'Amount'), x['All together']); eq(`${j}: work done is the whole price`, sum(y, 'Work done'), x['All together']); eq(`${j}: held back comes back`, sum(y, 'He holds back'), 0); eq(`${j}: billed`, sum(out, 'Amount'), x.Billed); eq(`${j}: paid`, sum(y.filter((r) => r['Stands at'] === 'Paid'), 'Amount'), x.Paid); eq(`${j}: owes`, sum(out.filter((r) => r['Stands at'] !== 'Paid'), 'Amount'), x['Owes us']); eq(`${j}: still to bill`, sum(y.filter((r) => r['Stands at'] === 'Later'), 'Amount'), x['Still to bill']);
      for (const r of out) { const v = bill(r.Bill); ok(`${j}, ${r.Part}: a real bill`, !!v && v.contactId === r.Customer, r.Bill); if (v) { eq(`${j}, ${r.Part}: the bill`, v.total, r.Amount); ok(`${j}, ${r.Part}: stands the same`, v.status === { Paid: 'paid', Sent: 'sent', Late: 'overdue' }[r['Stands at']], `${v.status} ${r['Stands at']}`); } }
      eq(`${j}: subs`, sum(mine, 'Work'), x['Subs until now']); eq(`${j}: material`, sum((po.get(j) ?? []).filter((o) => o['Stands at'] === 'Here'), 'Amount'), x['Material until now']); eq(`${j}: our people`, sum(hrs.get(j) ?? [], 'Cost'), x['Our people until now']); ok(`${j}: we don't lose money`, x['We should keep'] > 0 && x['Cost until now'] < x.Budget, `${x['We should keep']} ${x['Cost until now']} ${x.Budget}`);
      for (const s of subs.get(j) ?? []) { const b = mine.filter((r) => r.Sub === s.Sub && r['What for'].startsWith(s.Work)); eq(`${j}: ${s.Work} billed`, sum(b, 'Work'), s['Billed us']); eq(`${j}: ${s.Work} paid`, sum(b.filter((r) => r['Stands at'] === 'Paid'), 'To pay'), s['We paid']); eq(`${j}: ${s.Work} held back`, sum(b, 'We hold back'), s['We hold back']); ok(`${j}: ${s.Work} not over`, s['Still comes'] >= -0.01, s['Still comes']); }
    }
    for (const b of sb) eq(`${b.Number}: to pay`, b.Work - b['We hold back'], b['To pay']);
    const paid = rows('Insurance of the subs'), all = rows('Subs on the projects'); for (const i of paid) eq('what he got this year', sum(all.filter((s) => s.Sub === i.Who), 'We paid'), i['We paid him this year']);
    cards('Where each project stands', 'Projects', 'All together'); cards('Changes', 'Changes', 'Price'); cards('Bills from subs', 'Bills from subs', 'To pay');
    for (const d of S().papers.filter((x) => /^Change CO-/.test(x.title))) { const c = rows('Changes').find((r) => d.title.includes(r.Number)); ok(`${d.title}: its change`, !!c && c.Customer === d.contactId); if (c) eq(d.title, d.value, c.Price); }
  },
};
const want = process.env.ONLY?.split(',');
ok('one man', sizeOf({ people: 1 }) === 'small'); ok('five people, one store', sizeOf({ people: 5, places: 1 }) === 'small'); ok('twelve people', sizeOf({ people: 12 }) === 'middle'); ok('sixty people', sizeOf({ people: 60 }) === 'big'); ok('four stores', sizeOf({ places: 4 }) === 'big'); ok('fourteen projects', sizeOf({ jobs: 14 }) === 'big'); ok('nothing said', sizeOf({}) === 'middle'); ok('one man, ten small jobs', sizeOf({ people: 1, jobs: 10 }) === 'small');
for (const key of Object.keys(PROOF).filter((k) => !want || want.includes(k))) {
  const r = openSized({ does: key, people: 60, places: 4, jobs: 14, runs: 'spreadsheets', said: 'I never know where each job stands. The changes get lost.' }), s = S();
  ok(`${key}: opens big`, r?.size === 'big' && nowIndustry().size === 'big' && nowIndustry().key === key); if (!r) continue; PROOF[key]();
  // every part he hears about really stands there
  const parts = partsNow(), deep = nowIndustry().deep; ok(`${key}: all its parts stand there`, parts.length === deep.parts.length, deep.parts.filter((p) => !parts.some((q) => q.id === p.id)).map((p) => p.name).join(', ')); ok(`${key}: his words bring it up first`, !!r.parts[0].because, r.parts[0].name); for (const p of parts) ok(`${key}: ${p.name} has words`, p.words.length > 1, p.words.join());
  for (const m of deep.boss) { const l = s.lists.find((x) => x.many === m.list); ok(`${key}: boss, ${m.name}`, !!l && (!m.field || l.fields.some((f) => f.name === m.field)) && (!m.by || l.fields.some((f) => f.name === m.by))); }
  // nothing broken anywhere in it
  const bad = JSON.stringify({ ...s, plan: 0 }).match(/.{40}\b(?:undefined|NaN|null null|\[object)\b.{20}/g)?.filter((x) => !/"[a-zA-Z]+":null/.test(x)) ?? []; ok(`${key}: no broken words`, !bad.length, bad.slice(0, 3).join(' | '));
  const people = new Set(s.contacts.map((c) => c.id)); for (const l of s.lists) for (const f of l.fields.filter((x) => x.type === 'customer')) ok(`${key}: ${l.many}, ${f.name}`, l.rows.every((q) => !q.values[f.id] || people.has(q.values[f.id])));
  for (const l of s.lists) for (const f of l.fields.filter((x) => x.type === 'choice')) { const no = l.rows.map((q) => q.values[f.id]).filter((v) => v && !f.options.includes(v)); ok(`${key}: ${l.many}, ${f.name} is one to pick`, !no.length, [...new Set(no)].join()); }
  const wd = s.appointments.filter((a) => new Date(a.startTime).getDay() === 6); ok(`${key}: nothing on Saturday`, !wd.length, wd.map((a) => a.title).join()); const c = whatClashes(); ok(`${key}: two to five things that don't go together`, c.length > 0 && c.length < 6, `${c.length}: ${c.map((x) => x.facts).join(' | ')}`);
  if (process.env.SHOW) { console.log(r.why, '\n', r.left); for (const p of r.parts) console.log(' -', p.name, p.page, p.words.join(' > '), p.because ?? ''); for (const n of hisNumbers()) console.log('  ', n.label, n.value, n.under); console.log(c.map((x) => x.facts).join('\n')); }
  for (const p of ['/', '/opportunities', '/contacts', '/payments?tab=invoices', '/documents', '/calendars', '/productivity?app=on', '/settings/staff', '/conversations', '/automations', ...s.lists.map((l) => `/lists/${l.id}`)]) { let w = ''; try { w = words(p); } catch (e) { w = `BROKEN ${e.message}`; } ok(`${key}: ${p} draws`, w.length > 300 && !/BROKEN|undefined|NaN|\[object/.test(w), (w.match(/.{0,40}(?:BROKEN|undefined|NaN|\[object).{0,80}/) ?? [w.slice(0, 80)])[0]); }
}
end('The big ones');
