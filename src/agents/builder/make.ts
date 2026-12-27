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
const THING = /\b(inspection|licen[sc]e|permit|insurance|policy|contract|agreement|warranty|certificate|registration|lease|passport|visa|id card|medical card|sticker|membership)(?:s|es)?\b/i, DUE = /\brenew\w*|\bexpir\w*|\br[ua]n(?:s|ning)? out\b|\blaps\w+|\bdeadlines?\b|\bended?\b|\bdue\b|\bon time\b|\bforg[eo]t\w*/i;
const many = (w: string) => (/y$/.test(w) ? w.replace(/y$/, 'ies') : `${w}s`);
/** "An inspection runs out and nobody told me": a page with every one of them and its day, and a rule that watches the days. */
export function runsOut(hurt: string): Choice | undefined {
  const m = hurt.match(THING); if (!m || !DUE.test(hurt)) return undefined; const one = m[1].toLowerCase().replace(/ce$/, (x) => (/^licen/.test(m[1].toLowerCase()) ? 'se' : x)), name = up(many(one)), days = [9, 24, 41, 66, 95, 140], day = (d: number) => new Date(Date.now() + d * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  if (S().lists.some((l) => same(l.many, name))) return undefined; const rows = people(6).map((c, i) => `${c.street ?? `${c.firstName} ${c.lastName}`} | ${c.firstName} ${c.lastName} | ${day(days[i])} | ${i < 2 ? 'Soon' : 'Good'}`).join('; '), a = /^[aeiou]/.test(one) ? 'an' : 'a';
  const make: Make[] = [{ run: 'part.make', kind: 'object', name, args: { name, kind: 'list', fields: 'Where; Customer: customer; Runs out: date; Stands at: Good, Soon, Asked for', rows } }, { run: 'automation.make', kind: 'automation', name: `Before ${a} ${one} runs out`, args: { name: `Before ${a} ${one} runs out`, when: '30 days before Runs out', steps: `tell the team; text: Hi {first}, your ${one} runs out in 30 days. When is a good time for us to come?; wait 3 days; make a task`, on: 'yes' } }];
  return { id: `make:${name}`, kind: 'object', name, say: 'Every one with its day. A month before, your people hear it and the customer gets a text.', page: '/automations?tab=workflows', menu: [], words: ['Where', 'Customer', 'Runs out', 'Stands at'], make, idea: { name, why: 'Every one with its day, and nobody has to remember it.' } };
}
