/** What the AI can do on the page where one automation is watched: start one, slow it down, stop it, point at what just happened. */
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import type { TriggerKind, Workflow } from '@/types';
import { useStore } from '@/store/useStore';
import { crowdAnswers } from '@/store/watch';
import { usd } from '@/store/base';
import { paperOf, startOf, things, useWatch, watch, watchable, type Thing, type Tile } from './director';
import { isYes } from './tiles';

const str = (v: unknown) => String(v ?? '').trim();
const all = () => things(useStore.getState(), useWatch.getState());
const WAYS: [RegExp, TriggerKind][] = [[/miss|didn'?t pick|nobody (picks|answers)/, 'call.missed'], [/paid|pays|payment/, 'invoice.paid'], [/sign(s|ed)? up|sign-?up|form|website/, 'form.submitted'], [/yes to|says yes|estimate|quote|price/, 'estimate.accepted'], [/text|writ|whatsapp|message/, 'message.in']];
/** "A worker can't come", "the one with the reminder", "somebody signs up": the automation he means. */
function which(words: string): Workflow | undefined {
  const w = words.toLowerCase(), s = useStore.getState(), l = watchable(s), parts = (x: Workflow) => `${x.name} ${x.show?.label ?? ''} ${x.show?.now ?? ''}`.toLowerCase().replace(/[^a-z' ]/g, ' ').split(' ').filter((y) => y.length > 3 && !/^(somebody|something|customer|worker|comes?|from|with|that)$/.test(y));
  if (!w) return l[0]; const exact = s.workflows.find((x) => x.name.toLowerCase() === w || x.show?.label?.toLowerCase() === w); if (exact) return exact;
  const near = [...l, ...s.workflows].map((x) => ({ x, n: parts(x).filter((y) => w.includes(y.slice(0, 6))).length + (x.show && /can'?t|sick|cancel|not coming|no.?show/.test(w) && /can'?t/.test(`${x.show.now}`) ? 3 : 0) + (x.show && /change|sink|else|mind/.test(w) && /else|change/.test(`${x.show.now} ${x.name}`) ? 3 : 0) })).sort((a, b) => b.n - a.n)[0]; if (near?.n > 1) return near.x;
  const kind = WAYS.find(([re]) => re.test(w))?.[1]; return l.find((x) => !x.show && x.triggers?.[0]?.kind === kind) ?? l.find((x) => x.triggers?.[0]?.kind === kind) ?? (near?.n ? near.x : undefined);
}
const say = (l: Thing[]) => l.map((x) => x.did.replace(/\s+/g, ' ').slice(0, 70)).join('; ');
const SPOT: [RegExp, Tile][] = [[/calendar|appointment|time|day/, 'calendar'], [/plumb|electric|other one|sub\b/, 'mate'], [/deal|pipeline|board|job|card/, 'board'], [/order|list|places|seats|change/, 'list'], [/eight|asked|who can|answers/, 'crowd'], [/client|draft|waits|send/, 'draft'], [/paper|document|sign/, 'papers'], [/task|to.?do/, 'tasks'], [/owner|notif|bell|alert/, 'bell'], [/bill|invoice|paid|deposit/, 'invoices'], [/review|star/, 'reviews'], [/ticket/, 'tickets'], [/text|message|conversation|whatsapp/, 'talk'], [/contact|customer|note|tag|worker/, 'contacts']];

export const commands: Command[] = [
  { name: 'watch.open', does: 'starts one automation in front of his eyes: left the person who sets it off, right, live and all at the same time, everything it does. When he asks what happens when somebody signs up, writes, calls and nobody picks up, says yes to a price, pays, can\'t come or changes his mind, or how much runs by itself. Also for a rule you just made', needs: { 'start?': 'what sets it off in his words, or the name of a rule', 'who?': 'who does it', 'words?': 'what that person writes, or what he signs up for', 'me?': 'yes, when it\'s the visitor himself: then who is his first name and he answers on the phone himself' }, screen: '/watch',
    async run(a: Args) {
      const words = `${str(a.start)} ${str(a.words)}`.trim(), w = which(words); if (!w) throw new Problem('Nothing here starts from that yet. We can make a rule for it, it takes a sentence.');
      const l = await watch.start({ workflowId: w.id, who: str(a.who) || undefined, words: str(a.words) || undefined, me: /yes|true/i.test(str(a.me)) }); const p = useWatch.getState(); if (!l.length) { if (p.phase !== 'waits') throw new Problem('That one was stopped. Start it again?'); const run = useStore.getState().runs.find((r) => r.workflowId === w.id && r.contactId === p.contactId); return { did: `"${w.name}" is running for ${p.who.split(' ')[0]}. First it waits${run ? `, ${(run.log[run.log.length - 1]?.did ?? '').replace(/^./, (x) => x.toLowerCase())}` : ''}. The days go by in a moment` }; }
      const secs = Math.max(1, Math.round(p.took / 1000)), more = w.show?.price ? `. Now he says the price: ${w.show.price.map(usd).join(', ')} stand there to press` : l.some((x) => x.tile === 'crowd') ? '. The answers come in now, he presses Take on the one he wants' : '';
      return { did: `${p.who.split(' ')[0]} did it, and ${l.length} things happened by themselves in ${secs} second${secs === 1 ? '' : 's'}: ${say(l)}${more}`, point: { text: `${l.length} things` } };
    } },
  { name: 'watch.pace', does: 'slows down, stops, goes on, starts again, or jumps to the next day, while he watches an automation. "Slower", "wait", "once more", "and tomorrow?"', needs: { do: 'slower, normal, stop, go on, again, or next' }, looks: true,
    async run(a: Args) {
      const d = str(a.do).toLowerCase(), w = useWatch.getState(); if (!w.since && !/slow|normal|fast/.test(d)) throw new Problem('Nothing is running there yet. Should somebody sign up?', { name: 'watch.open', args: { start: 'somebody signs up' } });
      if (/slow/.test(d)) { watch.slow(true); return { did: 'it goes slower now' }; } if (/normal|fast/.test(d)) { watch.slow(false); return { did: 'it goes at its own speed again' }; }
      if (/again|once more|repeat/.test(d)) { const l = await watch.again(); return { did: `once more, ${l.length} things: ${say(l)}` }; }
      if (/next|tomorrow|day|week|later/.test(d)) { if (w.phase !== 'waits') throw new Problem(w.phase === 'pick' ? 'First he picks one, then the days go on.' : 'Nothing more is due after this.'); const n = all().length; watch.onward(); for (let i = 0; i < 90 && ['waits', 'time'].includes(useWatch.getState().phase); i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 1500)); const l = all().slice(n), t = new Date(); return { did: `it's ${t.toLocaleDateString('en-US', { weekday: 'long' })}, ${t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })} there now${l.length ? `, and by itself: ${say(l)}` : ''}` }; }
      const on = /go|on|continue|play/.test(d) && !/stop|wait|hold|pause/.test(d); watch.stop(!on); return { did: on ? 'it goes on' : 'it stands still' };
    } },
  { name: 'watch.what', does: 'looks what stands on the watching page right now and points at one thing: what the automation made, who answered, what waits for him. "What\'s that?", "where\'s the task?", "who can come?"', needs: { 'which?': 'the text, the calendar, the deal, the order, the task, the note, the paper, who can come, the client, the plumber' }, looks: true,
    run(a: Args) {
      const w = useWatch.getState(), s = useStore.getState(), l = all(), ask = str(a.which).toLowerCase(), tile = ask ? SPOT.filter(([re]) => re.test(ask)).map(([, t]) => t).find((t) => l.some((x) => x.tile === t)) : undefined; if (!w.since) throw new Problem('Nothing ran there yet. Should somebody sign up?', { name: 'watch.open', args: { start: 'somebody signs up' } });
      const crowd = s.crowds.find((k) => k.contactId === w.contactId && +new Date(k.at) >= w.since), can = crowd && !crowd.taken ? crowdAnswers(crowd, s).filter((x) => isYes(x.answer)).map((x) => s.contacts.find((c) => c.id === x.id)?.firstName) : [], open = crowd && !crowd.taken ? `. ${can.length ? `${can.join(' and ')} can come` : 'Nobody said yes yet'}, he picks one` : useWatch.getState().phase === 'pick' ? '. The price is still his to say' : '';
      if (ask && !tile) throw new Problem(`That wasn't part of it. What happened: ${say(l)}`); const mine = tile ? l.filter((x) => x.tile === tile) : l; return { did: `${say(mine)}${!tile || tile === 'crowd' ? open : ''}`, point: tile ? `watch.${tile}` : undefined };
    } },
  { name: 'watch.price', does: 'he says what the change costs: the paper with that sum goes to the customer\'s phone, he signs, and everything behind it follows', needs: { sum: 'the price, a number' },
    async run(a: Args) {
      const n = Number(str(a.sum).replace(/[^\d.]/g, '')), w = useWatch.getState(); if (!n) throw new Problem('What does it cost?'); if (w.phase !== 'pick' || paperOf(useStore.getState(), w)) throw new Problem('There\'s no price open right now.');
      const p = watch.price(n); if (!p) throw new Problem('There\'s no price open right now.'); for (let i = 0; i < 140 && !useStore.getState().papers.find((x) => x.id === p.id)?.signedAt; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 1200));
      const l = all().filter((x) => +new Date(x.at) >= +new Date(p.createdAt)); return { did: `${usd(n)} on paper, on his phone${l.some((x) => x.did === 'Signed') ? `, and signed. ${say(l.filter((x) => !/^(The paper|Signed)/.test(x.did)))}` : '. It waits for his signature'}`, point: document.querySelector('[data-tile]') ? 'watch.papers' : undefined };
    } },
];
/** For the first words: what can be watched here. */
export const canWatch = (c: Pick<Ctx, 'store'>) => watchable(c.store()).map((x) => x.show?.label ?? startOf(x)?.label ?? x.name);
