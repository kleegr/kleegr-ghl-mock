/**
 * WHAT NOBODY HAS READY: a list, a rule or a board that only his business needs, made in front of him with the assistant's own orders (part.make, automation.make, board.add), so it's as real as everything else: with lines in it, and it can be opened,
 * changed and taken back. The deep model orders them (deep.ts); the one that's needed most, a day that runs out and nobody hears it, is made here without it.
 */
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import type { Hands } from '../index';
import type { Choice, Make } from './decide';

const S = useStore.getState, up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1), same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
/** The id of it, when it's there. */
export const thereIs = (m: Pick<Make, 'kind' | 'name'>): string | undefined => { const s = S(); return m.kind === 'object' ? s.lists.find((x) => same(x.many, m.name) || same(x.one, m.name))?.id : m.kind === 'automation' ? s.workflows.find((x) => same(x.name, m.name))?.id : s.pipelines.find((x) => same(x.name, m.name))?.id; };
export const menuOfMake = (m: Make): string[] => { const id = thereIs(m); return m.kind === 'object' ? (id ? [`/lists/${id}`] : []) : m.kind === 'automation' ? ['/automations?tab=workflows'] : ['/opportunities']; };
/** Makes them one after the other. What's there already (he cut in, and it goes on) isn't made twice. true = all of them stand there. */
export async function makes(l: Make[], h: Hands): Promise<boolean> {
  for (const m of l) { if (thereIs(m)) continue; const r = await h.run(m.run, m.args); if (!r.ok || !thereIs(m)) return false; if (m.cards?.length) await fills(m, h); }
  return l.every((m) => !!thereIs(m));
}
/** A board without a card shows nothing: some of his own customers go on it, spread over the steps. */
async function fills(m: Make, h: Hands): Promise<void> {
  const p = S().pipelines.find((x) => x.id === thereIs(m)); if (!p) return; const steps = [...p.stages].sort((a, b) => a.order - b.order), who = people(m.cards!.length);
  for (const [i, line] of m.cards!.entries()) { const [name, much] = line.split('|').map((x) => x.trim()); if (!name) continue; S().addOpportunity({ name, contactId: who[i]?.id ?? '', pipelineId: p.id, stageId: steps[Math.min(steps.length - 1, i % Math.max(1, steps.length - 1))].id, monetaryValue: Number((much ?? '').replace(/[^\d.]/g, '')) || 0 }); await h.wait(220); }
}
/** So many of his customers, the ones with a street first. */
const people = (n: number): Contact[] => { const l = S().contacts, a = l.filter((c) => c.street); return [...a, ...l.filter((c) => !a.includes(c))].slice(0, n); };

/** What runs out, by its own word. */
const THING = /\b(inspection|licen[sc]e|permit|insurance|policy|contract|agreement|warranty|certificate|registration|lease|passport|visa|id card|medical card|card|sticker|membership|paper|document|deadline|court date)(?:s|es)?\b/i, DUE = /\brenew\w*|\bexpir\w*|\br[ua]n(?:s|ning)? out\b|\blaps\w+|\bdeadlines?\b|\bend(?:s|ed)?\b|\bdue\b|\bon time\b|\bforg[eo]t\w*|\btoo late\b/i;
/** Whose it is, when it's one of his own people and no customer. */ const HIS = /\b(?:the |my |our |his |her )?(aides?|nurses?|drivers?|workers?|guys?|teachers?|subs?|employees?|cleaners?|men|staff|technicians?)\b/i, SERVICE = /\b(trucks?|vans?|cars?|machines?|buses|bus|trailers?|forklifts?|elevators?)\b.{0,40}\b(?:repair|service|oil|maintenance|inspection)\b.{0,24}\b(?:late|forg[eo]t\w*|never|too)\b|\b(?:repair|service|oil change|maintenance)\b.{0,30}\b(?:late|forg[eo]t\w*)\b/i, YEARLY = /\b(?:yearly|annual|monthly) (service|visit|check|cleaning|tune ?-?up)s?\b/i;
const many = (w: string) => (/y$/.test(w) ? w.replace(/y$/, 'ies') : /s$/.test(w) ? w : `${w}s`), days = [9, 24, 41, 66, 95, 140], /* never a Saturday */ said = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), day = (d: number) => { const t = Date.now() + d * 864e5; return said(new Date(t).getDay() === 6 ? t + 864e5 : t); }, /** The last full days of work: no Friday and no Saturday. */ back = (n: number) => { let t = Date.now(); for (let i = 0; i < n; i++) do t -= 864e5; while (new Date(t).getDay() > 4); return said(t); }, an = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const taken = (name: string) => S().lists.some((l) => same(l.many, name)) || S().pipelines.some((l) => same(l.name, name)), /** His people, the ones who go out first: the list he has of them, or whoever works outside. The office comes last. */
  team = (): { name: string }[] => { const l = S().lists.find((x) => /^(?:our people|aides?|workers?|guards?|nurses?|drivers?|teachers?|technicians?|the crew|crews?)$/i.test(x.many) && x.rows.length > 2), own = l?.rows.map((r) => String(r.values[l.fields[0].id] ?? '')).filter((x) => /^\S+ \S+/.test(x)).slice(0, 6) ?? []; if (own.length > 2) return own.map((name) => ({ name })); const u = S().users.filter((x) => !x.isCurrentUser && x.role !== 'admin'); return [...u.filter((x) => x.field), ...u.filter((x) => !x.field)].slice(0, 6); };
/** A list with days in it, and a rule that watches them. `rows`: who or what | the day comes by itself. */
function watched(name: string, first: string, one: string, rows: string[], o: { say: string; rule: string; text?: string; who?: boolean }): Choice {
  const l = rows.slice(0, 6).map((r, i) => `${r} | ${day(days[i])} | ${i < 2 ? 'Soon' : 'Good'}`).join('; ');
  const make: Make[] = [{ run: 'part.make', kind: 'object', name, args: { name, kind: 'list', fields: `${first}; ${o.who ? 'Customer: customer; ' : ''}${one}: date; Stands at: Good, Soon, Asked for`, rows: l } }, { run: 'automation.make', kind: 'automation', name: o.rule, args: { name: o.rule, when: `30 days before ${one}`, steps: `tell the team; ${o.text ? `text: ${o.text}; wait 3 days; ` : ''}make a task`, on: 'yes' } }];
  return { id: `make:${name}`, kind: 'object', name, say: o.say, page: '/automations?tab=workflows', menu: [], words: [first, ...(o.who ? ['Customer'] : []), one, 'Stands at'], make, idea: { name, why: 'Every one with its day, and nobody has to remember it.' } };
}
/** "An inspection runs out and nobody told me": a page with every one of them and its day, and a rule that watches the days. */
export function runsOut(hurt: string): Choice | undefined {
  const sv = hurt.match(SERVICE); if (sv) { const w = (sv[1] ?? 'machines').toLowerCase().replace(/^bus$/, 'buses'), l = S().lists.find((x) => new RegExp(`^${w.replace(/e?s$/, '')}`, 'i').test(x.many)), rows = l ? l.rows.map((r) => String(r.values[l.fields[0].id] ?? '')).filter(Boolean) : ['1', '2', '3', '4', '5', '6'].map((n) => `${up(w.replace(/e?s$/, ''))} ${n}`), name = `Service of the ${w}`; return taken(name) ? undefined : watched(name, 'Which one', 'Next service', rows, { say: 'Every one with the day of its next service. A month before, your people hear it.', rule: 'Before a service is due' }); }
  const yr = hurt.match(YEARLY); if (yr && !taken('Next service')) return watched('Next service', 'Where', 'Next service', people(6).map((c) => `${c.street ?? `${c.firstName} ${c.lastName}`} | ${c.firstName} ${c.lastName}`), { who: true, say: 'Every customer with the day of the next one. A month before, he gets a text and picks a time.', rule: 'Before the next service', text: 'Hi {first}, it\'s almost time for your service. Which day is good for you?' });
  const m = hurt.match(THING); if (!m || !DUE.test(hurt)) return undefined; const one = m[1].toLowerCase().replace(/ce$/, (x) => (/^licen/.test(m[1].toLowerCase()) ? 'se' : x)), his = (hurt.match(HIS)?.[1] ?? (/\b(?:osha|safety|guard|cdl)\b/i.test(hurt) ? 'workers' : undefined))?.toLowerCase(), plain = up(many(one)), base = his ? `${plain} of the ${/s$|^men$|^staff$/.test(his) ? his : `${his}s`}` : plain, name = taken(base) ? `When ${one === 'insurance' ? 'the insurance' : many(one)} end` : base; if (taken(name)) return undefined;
  if (/deadline|court date/.test(one)) return watched(name, 'What', 'Day', S().opportunities.filter((o) => o.status === 'open').flatMap((o) => { const c = S().contacts.find((x) => x.id === o.contactId); return c?.lastName ? [`${o.name.replace(/[|;]/g, ' ')} | ${c.firstName} ${c.lastName}`] : []; }).slice(0, 6), { who: true, say: 'Every one with its day. A month before, and again if nobody did it, your people hear it.', rule: `Before ${an(one)} ${one}` });
  const rule = `Before ${an(one)} ${one} runs out`; if (his) return watched(name, 'Who', 'Runs out', team().map((u) => u.name), { say: 'Everybody with the day it runs out. A month before, the office hears it.', rule });
  return watched(name, 'Where', 'Runs out', people(6).map((c) => `${c.street ?? `${c.firstName} ${c.lastName}`} | ${c.firstName} ${c.lastName}`), { who: true, say: 'Every one with its day. A month before, your people hear it and the customer gets a text.', rule, text: `Hi {first}, your ${one} runs out in 30 days. When is a good time to talk?` });
}
/** "The guys forget to write down the hours": a page for them, and every afternoon it asks. */
export function hoursOf(hurt: string): Choice | undefined {
  if (!/\bhours\b/i.test(hurt) || !/\bforg[eo]t\w*|\bnever\b|n't\b|\bnot\b|\bon paper\b|\bchas\w*|\blate\b/i.test(hurt) || taken('Hours')) return undefined; const l = team(), jobs = S().opportunities.slice(0, 6).map((o) => o.name.replace(/[|;]/g, ' ')), rows = l.map((u, i) => `${u.name} | ${back(1 + (i % 2))} | ${[8, 9, 7.5, 8, 10, 6][i]} | ${jobs[i] ?? ''}`).join('; ');
  const make: Make[] = [{ run: 'part.make', kind: 'object', name: 'Hours', args: { name: 'Hours', kind: 'list', fields: 'Who; Day: date; Hours: number; On which job', rows } }, { run: 'automation.make', kind: 'automation', name: 'Every day at 4, your hours', args: { name: 'Every day at 4, your hours', when: 'every day at 4 PM', steps: 'tell the team: Write down your hours for today, please. It takes ten seconds.', on: 'yes' } }];
  return { id: 'make:Hours', kind: 'object', name: 'Hours', say: 'Who, which day, how long and on which job. Every day at four it asks them, so you don\'t have to.', page: '/automations?tab=workflows', menu: [], words: ['Who', 'Day', 'Hours', 'On which job'], make, idea: { name: 'Hours', why: 'Every day at four it asks them, not you.' } };
}
