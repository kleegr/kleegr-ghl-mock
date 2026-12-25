/**
 * A real AI may take his sentence apart into what starts it, the waits, the conditions, the steps and who does each one. It only says what the pieces are:
 * the boxes, the names of the team and the board are put together here, the same way as without it. No AI, too slow, or something odd in its answer: our own reader does it.
 */
import { type Deed, goodText, type Heard, type Node, readRule, startOf, type Test, testLabel } from '@/data/spoken';
import { TRIGGERS } from '@/data/rules';
import { people } from '@/people/think';
import { useStore } from '@/store/useStore';
import type { TriggerKind } from '@/types';
import { around, planOf, type Plan } from './understand';

export type RuleThink = (prompt: string) => Promise<string>;
export const ruleBrain = { think: null as RuleThink | null, use(f: RuleThink | null) { this.think = f; } };

const DEEDS: Deed[] = ['text', 'email', 'whatsapp', 'tell', 'task', 'give', 'book', 'link', 'invoice', 'estimate', 'paper', 'review', 'tag', 'untag', 'note', 'deal', 'move', 'ticket', 'ai', 'stop'], TESTS: Test['of'][] = ['answered', 'paid', 'says', 'stars', 'amount', 'booked', 'signed', 'us', 'new', 'closed', 'done', 'source', 'tag', 'custom'];
/** What the AI is asked. The whole account it needs stands in here. */
export function ruleAsk(said: string): string {
  const s = useStore.getState(), a = around();
  return `A business owner says what should happen by itself in his system. Take it apart. Answer with one JSON object and nothing else.
The business: ${s.account.name}. The owner: ${a.owner} ("me", "I"). On the team: ${a.team.join(', ')}. The steps on the board: ${s.pipelines[0]?.stages.map((x) => x.name).join(', ')}.
He said: "${said.replace(/"/g, "'")}"
{"when": what starts it, his words, short, "start": one of ${TRIGGERS.map((t) => t.kind).join(' ')}, "minutes": only for "so long before" or "so late", "closed": true only when it's about nights or closed hours, "steps": [...], "leftOut": [whole short sentences to him: what Kleegr can't do by itself in this, and what happens instead]}
A step is one of:
{"do": "${DEEDS.join('|')}", "who": a name on the team when somebody of us does or hears it, "words": "...", "what": only for an invoice: "Deposit, 30%"}
{"wait": minutes, "answer": true when it waits for his answer, "before": true for "so long before the appointment"}
{"if": {"of": "${TESTS.join('|')}", "value": "<4" for stars, ">500" for amount, "yes", "no" or a word for says, "not": true or false}, "yes": [steps], "no": [steps]}
Keep every wait, every condition and every person he said, in his order. "If he still doesn't answer" stands inside the yes of the first "didn't answer", after another wait. "Unless" is an if. "Instead" means only one of the two happens. "Call him" is a task for a person, "Call {first}". "Call Yossi" or "tell me" is "tell" with who.
The words of a text to a customer are always a whole good text that you write to him, in the "we" of the business, never his order repeated: "text him right away" becomes "Hi {first}, we got it. What can we do for you?". Fill-ins: {first} {business} {when} {amount} {pay} {service} {address} {hours} {phone}. The words for the team say who did what and what to do: "Didn't answer us. Please call."
What only a person can do is a task, and it stands in leftOut: a card, flowers, a cake, a picture of the work, changing his address. "Ask me first", "show me before it goes out", "after Rivky says yes": no invoice, estimate or text goes out by itself, it's a task for that person, "Look at the invoice for {first}, then send it". "The first time he pays": {"if": {"of": "tag", "value": "paid before", "not": true}} and inside first {"do": "tag", "words": "paid before"}. "Quiet for a day" is a day without an answer. A tag is only its name: "put the tag good customer on him" is "good customer". Anything he said that isn't in the steps stands in leftOut, always.
Short, warm, plain English. No emoji. Nothing he didn't ask for.`;
}

const ORDER = /^(text|remind|tell|send|ask|call|answer|write|let|thank|message|notify)\s+(him|her|them|the (customer|client))\b/i;
/** Only what has the right shape comes in. */
function nodes(x: unknown, kind: TriggerKind | undefined, deep = 0): Node[] {
  if (!Array.isArray(x) || deep > 5) return [];
  return x.slice(0, 20).flatMap((o: Record<string, unknown>): Node[] => {
    if (!o || typeof o !== 'object') return [];
    const str = (v: unknown, n = 320) => (typeof v === 'string' && v.trim() ? v.replace(/\s*[\u2013\u2014]\s*/g, ', ').trim().slice(0, n) : undefined);
    if (typeof o.wait === 'number' && o.wait > 0) return [{ wait: Math.min(o.wait, 1_100_000), ...(o.answer === true ? { answer: true } : {}), ...(o.before === true ? { before: true } : {}) }];
    if (o.if && typeof o.if === 'object') { const t = o.if as Record<string, unknown>, of = TESTS.find((y) => y === t.of); if (!of) return nodes(o.yes, kind, deep + 1); const test: Test = { of, value: t.value === undefined || t.value === null ? undefined : String(t.value), not: t.not === true }; return [{ if: test, label: testLabel(test), yes: nodes(o.yes, kind, deep + 1), no: nodes(o.no, kind, deep + 1) }]; }
    const deed = DEEDS.find((y) => y === o.do); if (!deed) return []; let words = str(o.words); if (words && ['text', 'email', 'whatsapp'].includes(deed) && ORDER.test(words)) words = undefined;
    return [{ do: deed, who: str(o.who, 30), what: str(o.what, 40), words: words ?? (['text', 'email', 'whatsapp'].includes(deed) ? goodText(kind) : undefined) }];
  });
}
/** Its answer as pieces, or nothing when it can't be used. */
export function fromBrain(answer: string, said: string): Heard | null {
  const cut = answer.match(/\{[\s\S]*\}/)?.[0]; if (!cut) return null; let o: Record<string, unknown>; try { o = JSON.parse(cut) as Record<string, unknown>; } catch { return null; }
  const when = typeof o.when === 'string' ? o.when.slice(0, 160) : '', plain = readRule(said, around()), kind = TRIGGERS.find((t) => t.kind === o.start)?.kind, t = startOf(when) ?? plain.trigger, trigger = kind && (!t || t.kind !== kind) ? { id: t?.id ?? `trg_said_${Math.round(performance.now())}`, kind, label: '' } : t && { ...t }; if (!trigger) return null;
  if (typeof o.minutes === 'number' && ['appointment.before', 'invoice.overdue', 'deal.still', 'list.date', 'birthday'].includes(trigger.kind)) trigger.minutes = o.minutes; if (o.closed === true) trigger.closed = true;
  const l = nodes(o.steps, trigger.kind); if (!l.some((n) => !('wait' in n))) return null; const left = Array.isArray(o.leftOut) ? o.leftOut.filter((x): x is string => typeof x === 'string' && x.trim().length > 8).slice(0, 4).map((x) => x.replace(/\s*[\u2013\u2014]\s*/g, ', ').trim().slice(0, 220)) : []; return { when: when || plain.when, trigger, nodes: l, notes: left, ...(trigger.closed ? { anyHour: true } : {}), ...(plain.hours ? { hours: plain.hours } : {}) };
}
/** His sentence as a plan: by the AI when it's there and answers in time, otherwise by our own reader. */
export async function hearWell(said: string, ms = 6500): Promise<Plan> {
  const own = () => planOf(readRule(said, around())); if (!ruleBrain.think || people.ready) return own();
  try { const text = await Promise.race([ruleBrain.think(ruleAsk(said)), new Promise<string>((r) => setTimeout(() => r(''), ms))]), h = text && fromBrain(text, said); return h ? planOf(h) : own(); } catch { return own(); }
}
