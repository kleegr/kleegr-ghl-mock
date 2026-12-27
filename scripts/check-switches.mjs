// Idea 2, "switch it on" (src/low/two): every switch of every trade, both boards, pressed: something really happens in his Kleegr, one whole short sentence says it, and nobody had to ask the AI. KIT=a,b SHOW=1
import { app } from './lib/app.mjs';
const T_ = globalThis.setTimeout; globalThis.setTimeout = (f, ms = 0, ...a) => T_(f, ms > 100 ? ms / 10 : ms, ...a); globalThis.cancelAnimationFrame ??= () => {}; globalThis.requestAnimationFrame ??= (f) => T_(f, 16);
const quiet = console.error; console.error = () => {}; console.warn = () => {};
const a = await app({ board: '@/low/two/board', useBoard: '@/low/two/board', boards: '@/low/two/switches', useAlone: '@/frame/alone', templates: '@/data/industries/templates', people: '@/people/think' }, { all: true }), S = a.useStore.getState, wait = (ms) => new Promise((r) => T_(r, ms)); a.people.pace = 0.02; globalThis.kleegrPeople?.start?.(); let asks = 0;
globalThis.window.klTalk = { work: { run: a.run }, get: () => ({ state: 'rest' }), memory: { turns: [], does: true }, type: () => { asks++; } }; a.useAlone.setState({ mode: 'his', left: 0 });
const LISTS = ['messages', 'conversations', 'opportunities', 'jobs', 'visits', 'appointments', 'invoices', 'payments', 'tasks', 'reviews', 'papers', 'estimates', 'contacts', 'calls', 'tickets', 'lists', 'workflows', 'products', 'users'], shot = () => LISTS.map((k) => JSON.stringify(S()[k]?.length > 400 ? S()[k].length : S()[k])); let right = 0; const bad = [];
for (const { key, short } of a.templates().filter((x) => !process.env.KIT || process.env.KIT.split(',').includes(x.key))) for (const side of [0, 1]) {
  a.openIndustry(key); a.board.dark(''); a.useBoard.setState({ side }); await wait(30);
  for (const x of a.boards()[side]) {
    const was = shot(), log = []; const off = a.useBoard.subscribe((s) => { if (s.line && log.at(-1) !== s.line) log.push(s.line); }); a.board.press(x); const t0 = performance.now(); let did = ''; while (performance.now() - t0 < 9000 && !(did = a.useBoard.getState().did[x.key])) await wait(40); const ms = Math.round(performance.now() - t0); await wait(120); off(); const now = shot(), moved = LISTS.filter((_, i) => was[i] !== now[i]);
    const why = [!a.useBoard.getState().on[x.key] && 'the light is off', !did && 'nothing was done', !moved.length && 'nothing changed in his Kleegr', !log.length && 'nothing is said', log.some((y) => /undefined|\{|NaN/.test(y)) && 'a hole in the sentence', asks && 'it asked the AI'].filter(Boolean); asks = 0;
    if (why.length) bad.push(`${short}, ${x.name}: ${why.join(', ')}: ${log.join(' / ').slice(0, 160)}`); else right++; if (process.env.SHOW) console.log(`${why.length ? 'X ' : '  '}${short} | ${x.name} | ${ms} ms | ${did} | ${log.join(' / ')} | ${moved.join(',')}`.slice(0, 260)); a.board.press(x); await wait(380);
  }
}
console.error = quiet; console.log(bad.length ? `NOT RIGHT, ${bad.length} of ${right + bad.length}:\n${bad.join('\n')}` : `all ${right} switches do what they say, without the AI`); process.exit(bad.length ? 1 : 0);
