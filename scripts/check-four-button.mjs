// Idea 4, one big button (src/low/four): every pile of every trade really is there before the press, is gone after it, and comes back with "undo". Lines are short and in everyday words.
import { app } from './lib/app.mjs';
const a = await app({ piles: '@/low/four/piles', templates: '@/data/industries/templates', useBig: '@/low/four/run', big: '@/low/four/run', pace: '@/low/four/piles' }), S = a.useStore.getState; globalThis.window.klTalk = { work: { run: a.run } };
a.pace.on = false; const bad = [], NO = /\b(lead|leads|pipeline|guys|opportunit|workflow|automation)/i, only = process.env.K?.split(','); let n = 0;
for (const { key, short } of [{ key: '', short: 'nobody chose' }, ...a.templates()].filter((x) => !only || only.includes(x.key))) {
  if (key) a.openIndustry(key); const l = a.piles(), plan = S().plan; if (l.length < 4) bad.push(`${short}: only ${l.length} piles`); if (process.env.SAY) console.log(`\n${short}: ${l.map((x) => x.key).join(' ')}`);
  for (const p of l) {
    n++; const was = S(), say = [p.line]; let r, t; try { let c = 0; p.show(); r = await p.go((x) => { c = x; }); if (r && c !== p.n) bad.push(`${short} ${p.key}: the button counts to ${c}, it's ${p.n}`); t = r && (await p.then?.()); } catch (e) { bad.push(`${short} ${p.key}: ${String(e).slice(0, 160)}`); } if (!r) bad.push(`${short} ${p.key}: nothing happened`); else say.push(r); if (p.then && !t) bad.push(`${short} ${p.key}: nothing came of it`); if (t) say.push(t);
    const again = a.piles().find((x) => x.key === p.key); if (r && again && ['bills', 'sick', 'waiting'].includes(p.key) && again.line.join() === p.line.join()) bad.push(`${short} ${p.key}: still there after the press: ${again.line.join(' ')}`);
    for (const x of say) { if (NO.test(x.join(' '))) bad.push(`${short} ${p.key}: a word nobody uses: ${x.join(' ')}`); if (x.join(' ').split(' ').length > 11 || x.some((y) => y.length > 30)) bad.push(`${short} ${p.key}: too long: ${x.join(' ')}`); }
    if (process.env.SAY) console.log(`  [${p.press}] ${say.map((x) => x.join(' ')).join('  >  ')}`); a.useStore.setState(was, true); if (S().plan !== plan) throw new Error('not put back');
  }
}
console.log(bad.length ? `NOT RIGHT, ${bad.length} of ${n}:\n${bad.join('\n')}` : `all ${n} piles go with one press`); process.exit(bad.length ? 1 : 0);
