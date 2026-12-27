// A man alone and a few people, in every trade: it stays small, and nothing breaks because a list or a board isn't there (src/data/industries/deep/small.ts). ONLY=bakery, PEOPLE=1.
import { app } from './lib/app.mjs';
import { ok, end } from './lib/load.mjs';
const RealDate = Date, off = +new RealDate('2026-12-30T16:00:00Z') - RealDate.now();
globalThis.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(RealDate.now() + off); } static now() { return RealDate.now() + off; } };
const { useStore, words, openSized, whatClashes, hisNumbers, nowIndustry, INDUSTRIES, SHELF } = await app({ openSized: '@/store/sized', whatClashes: '@/store/industry', hisNumbers: '@/store/industry', nowIndustry: '@/store/industry', INDUSTRIES: '@/data/industries', SHELF: '@/data/industries/made/shelf' });
const S = useStore.getState, half = process.env.HALF, all = [...INDUSTRIES.map((x) => x.key), ...Object.keys(SHELF).map((k) => `own-${k}`)].filter((k, i) => (!process.env.ONLY || process.env.ONLY.split(',').some((o) => k === o || k === `own-${o}`)) && (!half || i % 4 === Number(half)));
for (const key of all) for (const people of process.env.PEOPLE ? [Number(process.env.PEOPLE)] : [1, 2, 4]) {
  let r; try { r = openSized({ does: key, people }); } catch (e) { ok(`${key}, ${people}: opens`, false, e.message); continue; } const s = S(), team = s.users.length;
  ok(`${key}, ${people}: small`, r?.size === 'small' && s.plan.size === 'small'); ok(`${key}, ${people}: as many people as he said`, team === people, `${team}: ${s.users.map((u) => u.name).join(', ')}`); ok(`${key}, ${people}: few boards`, s.pipelines.length <= (people > 1 ? 2 : 1), s.pipelines.length); ok(`${key}, ${people}: few lists`, s.lists.length <= 4 && s.lists.length > 0, s.lists.length);
  try { whatClashes(); hisNumbers(); } catch (e) { ok(`${key}, ${people}: his numbers`, false, e.message); }
  if (people !== 2) for (const p of ['/', '/special', '/opportunities', '/calendars', '/settings/staff', '/automations', ...s.lists.slice(0, 1).map((l) => `/lists/${l.id}`)]) { let w = ''; try { w = words(p); } catch (e) { w = `BROKEN ${e.message}`; } ok(`${key}, ${people}: ${p} draws`, w.length > 200 && !/BROKEN|undefined|NaN|\[object|Something went wrong/.test(w), (w.match(/.{0,60}(?:BROKEN|undefined|NaN|\[object|Something went wrong).{0,120}/) ?? [w.slice(0, 120)])[0]); }
  void nowIndustry;
}
end('The small ones');
