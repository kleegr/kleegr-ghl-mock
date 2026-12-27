/** One visitor plays with everything. Then it starts over. Nothing of him may be left in any store, and nothing may bring it back: not in the same trade, not in another one. SHOW=1 prints what's compared. */
import { execFile } from 'node:child_process';
import { load, ok, end } from './lib/load.mjs';
const PAIRS = [['staffing', 'construction'], ['construction', 'staffing'], ['staffing', 'home'], ['home', 'home'], ['staffing', 'staffing']], job = process.env.JOB;
// the clock belongs to the whole process, so each pair gets its own, all at the same time
if (!job) { const outs = await Promise.all([...PAIRS.keys(), 'own'].map((j) => new Promise((done) => execFile(process.execPath, [process.argv[1]], { env: { ...process.env, JOB: String(j) } }, (_, out, err) => done(out + err))))); for (const out of outs) { const [, r, w] = out.match(/: (\d+) right, (\d+) wrong/) ?? [0, 0, 1]; if (+w || process.env.SHOW) console.log(out.trim()); for (let i = 0; i < +r; i++) ok('', true); for (let i = 0; i < +w; i++) ok('see above', false); } end('starting over'); }
globalThis.window ??= globalThis; const m = await load(`
  export { useStore } from '@/store/useStore'; export { openIndustry, nowIndustry } from '@/store/industry'; export * as watching from '@/modules/watch/director'; export { useLive, askMany, start as people, be } from '@/people/live'; export { useCall, callOut } from '@/people/call'; export { people as pace } from '@/people/think';
  export { useLater } from '@/components/talk/later'; export { useShell } from '@/components/shell/useShell'; export { useMore, useRules } from '@/modules/calendars/more'; export { usePlay } from '@/modules/automations/play'; export { useWeek, startWeek } from '@/modules/automations/week'; export * as tale from '@/modules/automations/history'; export { askShift } from '@/modules/special/acts';`);
const S = m.useStore.getState, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), W = m.watching;
const STORES = { store: m.useStore, watch: W.useWatch, live: m.useLive, call: m.useCall, later: m.useLater, shell: m.useShell, calendars: m.useMore, rules: m.useRules, play: m.usePlay, week: m.useWeek };
/** Every value, without the times: those belong to now. */
const LET = new Set(['demoRevision', 'visitor', 'lastTick', 'toasts', 'page', 'narrow', 'tiny']);
const flat = (v, path = '', out = new Map()) => { if (typeof v === 'function') return out; if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) if (path.includes('.') || !LET.has(k)) flat(x, `${path}.${k}`, out); if (Array.isArray(v)) out.set(`${path}.length`, v.length); return out; } out.set(path, typeof v === 'string' ? v.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z?/g, '<time>') : typeof v === 'number' && v > 1.5e12 ? '<time>' : v); return out; };
const all = () => { const out = new Map(); for (const [k, st] of Object.entries(STORES)) flat(st.getState(), k, out); return out; };
/** What each trade looks like when nobody was there yet. */
const clean = {}; for (const t of ['home', 'staffing', 'construction']) { if (t === 'home') { S().addTask({ title: 'zz' }); S().resetDemo(); } /* what nobody touched is fresh already and isn't made anew */ else m.openIndustry(t); clean[t] = all(); }
const same = (what, t) => { const now = all(), bad = []; for (const [k, v] of now) if (!Object.is(clean[t].get(k), v)) bad.push(`${k}: ${JSON.stringify(clean[t].get(k))} is now ${JSON.stringify(v)}`); for (const k of clean[t].keys()) if (!now.has(k)) bad.push(`${k} is gone`); if (process.env.SHOW) console.log(what, now.size, 'values'); ok(what, !bad.length, `\n    ${bad.slice(0, +(process.env.MANY ?? 12)).join('\n    ')}${bad.length > 12 ? `\n    and ${bad.length - 12} more` : ''}`); };

m.pace.pace = 0.02; const stop = m.people(), beat = setInterval(() => S().tick(), 1000);
const until = async (f, ms = 9000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await sleep(40); return f(); };
/** He does something in every corner. */
async function visit() {
  const s = S(), c = s.addContact({ firstName: 'Zz', lastName: 'Visitor', phone: '(845) 555-0000', email: '', source: 'Website', tags: ['zz'] }), w = s.workflows[0];
  s.updateWorkflow(w.id, { name: 'Zz workflow' }); s.updateStep(w.id, w.steps[0].id, { text: 'zz' }); s.addTask({ title: 'zz' }); s.write(c.id, 'zz text', {}); s.addAskTalk?.([{ who: 'you', text: 'zz' }]); s.askAdd?.([{ who: 'you', text: 'zz' }]);
  s.setAccount({ name: 'Zz business', color: '#ff0000' }); s.takeOut({ id: 'menu./reviews', name: 'Reviews', kind: 'menu', where: 'menu' }); s.setPace({ ms: 300, who: c.id }); s.setFocus('contact', c.id); s.setViewAs?.(s.users.at(-1).id); s.setHelpMode?.(true); s.openDashboard?.('zz');
  m.useStore.setState({ searchOpen: true, dialerOpen: true, askOpen: 'zz' }); m.useLater.setState({ list: [{ id: 'later_zz', contactId: c.id, body: 'zz later', channel: 'sms', at: Date.now() + 6e4 }] });
  m.useMore.setState({ of: { zz: {} }, groups: ['zz'] }); m.useRules.setState({ start: 3 }); m.useShell.setState({ changing: true, menuOver: true, column: 'zz' });
  void m.callOut(c.id, { about: 'zz' }); await sleep(120); m.useCall.setState({ open: true });
}
async function play() { const id = W.watchable(S())[0].id; void W.watch.start({ workflowId: id }); await until(() => ['pick', 'waits', 'done'].includes(W.useWatch.getState().phase)); const k = S().crowds[0]; if (k) W.watch.take(k.id, k.asked[0]); await sleep(300); return W.useWatch.getState(); }

for (const [first, then] of job === 'own' ? [] : [PAIRS[+job]]) {
  const go = (t) => (t === 'home' ? S().resetDemo() : m.openIndustry(t)), name = `${first}, then ${then}`; go(first); await visit(); const w = await play(); ok(`${name}: the first one saw something`, w.since > 0 && W.things(S(), w).length > 1, JSON.stringify(w).slice(0, 200));
  S().resetDemo(); if (then !== 'home') go(then); same(`${name}: everything is clean`, then); await sleep(2300); same(`${name}: two seconds later still`, then);
  await W.watch.again(); await until(() => ['pick', 'waits', 'done'].includes(W.useWatch.getState().phase)); const t = S(); ok(`${name}: Again is his own business`, then === 'home' ? !m.nowIndustry() : m.nowIndustry()?.key === then); ok(`${name}: Again brings nobody back`, !t.contacts.some((c) => c.firstName === 'Zz') && !t.workflows.some((x) => /^Zz/.test(x.name)) && t.contacts.length < clean[then].get('store.contacts.length') + 2); ok(`${name}: his own play runs`, W.things(S(), W.useWatch.getState()).length > 0);
  const wf = S().workflows[0], was = JSON.stringify(wf); m.tale.takeBack(wf.id); ok(`${name}: "Take back" has nothing of the last one`, JSON.stringify(S().workflows[0]) === was);
}

// his own doing stays when he presses Again
if (job === 'own') { m.openIndustry('staffing'); W.watch.pick(); const w = W.watchable(S())[0]; void W.watch.start({ workflowId: w.id }); await until(() => W.useWatch.getState().phase === 'pick'); const runs = S().runs.length; W.watch.leave(); await sleep(50);
  const c = S().addContact({ firstName: 'Own', lastName: 'Doing', phone: '(845) 555-0001', email: '', source: 'Phone', tags: [] }); S().write(c.id, 'I wrote this myself', {}); S().updateWorkflow(w.id, { name: 'My own name for it' }); const list = JSON.stringify(S().lists.map((l) => l.rows.length));
  W.useWatch.setState({ workflowId: w.id }); await W.watch.again(); await until(() => W.useWatch.getState().phase === 'pick'); const s = S(), v = s.conversations.find((x) => x.contactId === c.id);
  ok('Again leaves alone what he did himself', s.contacts.some((x) => x.id === c.id) && s.messages.some((x) => x.body === 'I wrote this myself') && v?.messageIds.every((id) => s.messages.some((x) => x.id === id)) && s.workflows.find((x) => x.id === w.id).name === 'My own name for it'); ok('and it runs a second time just the same', S().runs.length === runs && s.crowds.filter((k) => !k.taken).length === 1 && JSON.stringify(S().lists.map((l) => l.rows.length)) === list, `${S().runs.length} of ${runs}, ${s.crowds.length}`);
  const lost = [...S().messages.filter((x) => !S().conversations.some((y) => y.id === x.conversationId)).map((x) => `message ${x.id} ${x.body}`), ...S().conversations.filter((x) => !x.group && !S().contacts.some((y) => y.id === x.contactId)).map((x) => `talk ${x.id}`), ...S().conversations.flatMap((x) => x.messageIds.filter((id) => !S().messages.some((y) => y.id === id)).map((id) => `${x.id} names ${id}`))];
  ok('no message without its talk, no talk without its person', !lost.length, lost.slice(0, 6).join(' | ')); }
clearInterval(beat); stop(); end('starting over');
