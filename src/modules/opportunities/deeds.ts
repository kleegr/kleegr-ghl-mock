/** What one does with jobs on the board: one of them, some or all, in his own words ("everything in New call", "Coleman and Katz", "all but Weiss"). */
import type { Args, Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { many, price, remember, sure, which, type Hits } from '@/assistant/which';
import { worker } from '@/assistant/hands/office';
import type { Opportunity, Pipeline, Stage } from '@/types';

const str = (v: unknown) => String(v ?? '').trim(), flat = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const WHICH = 'which ones, in his words: a name, "Coleman and Katz", "all", "everything in New call", "over 50000", "the oldest three", "all but Weiss"';
const boardOf = (c: Ctx, o?: Opportunity): Pipeline => { const s = c.store(); return s.pipelines.find((p) => p.id === (o?.pipelineId ?? s.boardView[0].pipeline)) ?? s.pipelines[0]; };
const jobs = (c: Ctx, a: Args) => which<Opportunity>('deals', a.which ?? a.who ?? a.deal, c);

/** The step he means: by its name, a word of it, "the last one", "the next step". */
function step(b: Pipeline, words: string, from?: Opportunity): Stage {
  const l = [...b.stages].sort((x, y) => x.order - y.order), w = flat(words).replace(/^(the|to|into|step|column|under)\s+/g, '').replace(/\s+(step|column)$/, ''), at = from ? l.findIndex((x) => x.id === from.stageId) : -1;
  if (/^(next|one further|further|forward|on)$/.test(w) && at >= 0) return l[Math.min(at + 1, l.length - 1)];
  if (/^(back|one back|previous|before)$/.test(w) && at >= 0) return l[Math.max(at - 1, 0)];
  if (/^(first|beginning|start)( one)?$/.test(w)) return l[0];
  if (/^(last|end)( one)?$/.test(w)) return l[l.length - 1];
  const there = l.slice(0, 5).map((x) => x.name).join(', ');
  if (!w || /^(one|one (step|column|place|spot)|together|the same( one| step| column)?)$/.test(w)) throw new Problem(`Into which one? There's ${there}.`);
  const hit = l.find((x) => flat(x.name) === w) ?? l.find((x) => ` ${flat(x.name)}`.includes(` ${w}`)) ?? l.find((x) => ` ${w} `.includes(` ${flat(x.name)} `)); if (hit) return hit;
  const has = w.split(' ').filter((x) => x.length > 3), near = l.map((x) => ({ x, n: has.filter((h) => flat(x.name).includes(h.slice(0, 5))).length })).sort((x, y) => y.n - x.n)[0]; if (near?.n) return near.x;
  throw new Problem(`There's no step called ${words}. There's ${there}. Should I make one?`, { name: 'board.step', args: { do: 'add', step: words } });
}
/** Does it to each of them. The first one has to be seen on the board, whatever is filtered. */
async function on(h: Hits<Opportunity>, c: Ctx, f: (o: Opportunity) => unknown, done: (what: string, n: number) => string, already?: string) {
  const was = c.store().boardView; if (h.list[0]) c.store().revealDeal(h.list[0].id); if (c.store().boardView !== was) await new Promise((r) => setTimeout(r, 60));
  remember('deals', h.list.map((x) => x.id)); return many(h, c, f, done, already);
}
const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

function end(a: Args, c: Ctx, status: 'won' | 'lost') {
  const h = jobs(c, a), why = str(a.why);
  return on(h, c, (o) => {
    if (o.status === status && !why) return;
    const l = [...boardOf(c, o).stages].sort((x, y) => x.order - y.order), st = l.find((x) => x.name.toLowerCase() === status) ?? l[l.length - (status === 'won' ? 2 : 1)];
    c.store().updateOpportunity(o.id, { status, ...(status === 'lost' && why ? { lostWhy: why } : {}), ...(st ? { stageId: st.id } : {}) });
  }, (what, n) => `${what} ${n === 1 ? 'is' : 'are'} ${status}${why && status === 'lost' ? `, because: ${why}` : ''}`, `They're ${status} already.`);
}

export const commands: Command[] = [
  { name: 'deal.move', does: 'moves jobs to another step of the board: one, some, or all of them at once', needs: { which: WHICH, step: 'a step that stands on the board, or "next", "back"' }, screen: '/opportunities',
    async run(a, c) {
      const h = jobs(c, a), words = str(a.step ?? a.to ?? a.stage), b = boardOf(c, h.list[0]), to = step(b, words, h.list[0]), going = /^(next|one further|further|forward|on|back|one back|previous|before)$/i.test(words);
      if (h.list.length === 1) { c.store().revealDeal(h.list[0].id); await c.hand.drag({ id: h.list[0].id }, { text: to.name }); }
      return on(h, c, (o) => { const t = going || o.pipelineId !== b.id ? step(boardOf(c, o), words, o) : to; if (t.id !== o.stageId) c.store().moveOpportunity(o.id, t.id); },
        (what, n) => (going && n > 1 ? `${what} went one step ${/back|prev|before/i.test(words) ? 'back' : 'on'}` : `${what} ${n === 1 ? 'stands' : 'stand'} in ${to.name} now`), `They're in ${to.name} already.`);
    } },
  { name: 'deal.change', does: 'changes the amount or the name of jobs, one, some or all: "ten percent off all of them", "make it 24000"', needs: { which: WHICH, 'amount?': 'the new amount, or "+5%", "10% off", "500 more"', 'what?': 'the new words on the card', 'with?': 'who has it now' }, screen: '/opportunities',
    run(a, c) {
      const h = jobs(c, a), u = a.with ? worker(c, str(a.with)) : undefined, m = str(a.amount ?? a.price), w = str(a.what); if (!m && !w && !u) throw new Problem('What should change, the amount or the name?'); if (m && price(100, m) === undefined) throw new Problem('What should it be?');
      return on(h, c, (o) => { const n = m ? price(o.monetaryValue, m)! : o.monetaryValue, name = w ? `${o.name.split(',')[0]}, ${w}` : o.name; if (n !== o.monetaryValue || name !== o.name || (u && u.id !== o.ownerId)) c.store().updateOpportunity(o.id, { monetaryValue: n, name, ...(u ? { ownerId: u.id } : {}) }); },
        (what, n) => {
          const l = c.store().opportunities, now = h.list.map((x) => l.find((y) => y.id === x.id)!).filter(Boolean);
          return n === 1 && now.length === 1 ? `${now[0].name}, ${dollars(now[0].monetaryValue)}${u ? `, ${u.name} has it` : ''}` : `${what} changed${m ? `, together ${dollars(now.reduce((t, x) => t + x.monetaryValue, 0))} now` : ''}${u ? `, ${u.name} has them` : ''}`;
        });
    } },
  { name: 'deal.give', does: 'gives jobs to one of his people, one, some or all', needs: { which: WHICH, to: 'who has them from now on' }, screen: '/opportunities',
    run(a, c) { const h = jobs(c, a), u = worker(c, str(a.to ?? a.with)); return on(h, c, (o) => { if (o.ownerId !== u.id) c.store().updateOpportunity(o.id, { ownerId: u.id }); }, (what) => `${u.name} has ${what} now`, `${u.name} has them already.`); } },
  { name: 'deal.copy', does: 'makes the same job once more', needs: { which: WHICH }, screen: '/opportunities',
    run(a, c) {
      const h = jobs(c, a), made = h.list.map((o) => c.store().addOpportunity({ name: `${o.name} (2)`, contactId: o.contactId, pipelineId: o.pipelineId, stageId: o.stageId, monetaryValue: o.monetaryValue, source: o.source })); remember('deals', made.map((x) => x.id));
      return { did: `${h.how} ${made.length === 1 ? 'stands' : 'stand'} there twice now`, ...(made.length === 1 ? { point: { id: made[0].id } } : {}) };
    } },
  { name: 'deal.delete', does: 'takes jobs off the board for good, one, some or all', needs: { which: WHICH, 'sure?': 'yes, when he said yes to it' }, screen: '/opportunities',
    run(a, c) { const h = jobs(c, a); sure(h, a.sure, (what) => `That takes ${what} off the board. Should I?`, { name: 'deal.delete', args: a }); return on(h, c, (o) => c.store().removeOpportunity(o.id), (what, n) => `${what} ${n === 1 ? 'is' : 'are'} gone`); } },
  { name: 'deal.won', does: 'jobs are won, one, some or all', needs: { which: WHICH }, screen: '/opportunities', run: (a, c) => end(a, c, 'won') },
  { name: 'deal.lost', does: 'jobs are lost, and why', needs: { which: WHICH, 'why?': 'too expensive, somebody was faster, went quiet, or his words' }, screen: '/opportunities', run: (a, c) => end(a, c, 'lost') },
  { name: 'deal.back', does: 'a job that was won or lost is open again', needs: { which: WHICH }, screen: '/opportunities',
    run: (a, c) => on(jobs(c, a), c, (o) => {
      if (o.status === 'open') return; const l = [...boardOf(c, o).stages].sort((x, y) => x.order - y.order), at = l.find((x) => x.id === o.stageId);
      c.store().updateOpportunity(o.id, { status: 'open', lostWhy: undefined, stageId: !at || /^(won|lost)$/i.test(at.name) || at === l[l.length - 1] ? l[0].id : at.id });
    }, (what, n) => `${what} ${n === 1 ? 'is' : 'are'} open again`, "They're open.") },
];
