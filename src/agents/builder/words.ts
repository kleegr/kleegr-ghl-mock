/** How the builder talks: what a thing is called in the middle of a sentence, what a rule of his does, and one line for "We can also do this". Everything in plain words, as he'd say it to somebody at his table. */
import type { Kind } from '@/assistant/plan';
import { manyOf } from '@/assistant/size';
import { useStore } from '@/store/useStore';
import type { Notes } from '../index';

export type Named = { kind: Kind | 'inbox'; name: string };
export const low = (t: string) => (/^(?:I\b|[A-Z]{2}|WhatsApp|QuickBooks|Google|Excel)/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)), up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1), end = (t: string) => t.trim().replace(/[\s.,;!]+$/, '');
export const and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']; export const spell = (n: number) => NUM[n] ?? n.toLocaleString('en-US');

/** "projects", "bills from subs", "all orders": a plain word for many things, and nothing else can stand behind "your". */
const PLAIN = /^(?:all |every |big |open |new |wholesale |special |service |running |our )?(?:[a-z]+ )?[a-z]+(?<!s)s(?: (?:from|at|of|for|to|on|before) [a-z ]+)?$/i, NOT = /^(?:what|where|who|how|when|which|hours|places|asked|missing|between|on|in|before|trucks,)\b|,/i;
/** The thing in the middle of a sentence, and whether it's many: "your nine projects", "a board called "Buying"". */
export function called(p: Named, n: Notes): { t: string; many: boolean } {
  switch (p.kind) { case 'inbox': return { t: 'one inbox for everything', many: false }; case 'automation': return { t: `"${p.name}"`, many: false }; case 'sees': return { t: 'who sees what', many: false }; case 'report': return { t: 'one page only for you', many: false }; case 'agent': return { t: 'somebody who always picks up the phone', many: false }; case 'bill': return { t: 'your bills', many: true }; case 'calendar': return { t: 'your calendar', many: false }; case 'form': return { t: `a form, "${p.name}"`, many: false }; default: }
  if (NOT.test(p.name) || !PLAIN.test(p.name)) return { t: `${p.kind === 'pipeline' ? 'a board' : 'a page'} called "${p.name}"`, many: false }; const name = low(p.name), many = manyOf(), here = useStore.getState().lists.find((l) => l.many === p.name)?.rows.length, told = /^(?:stores|offices|homes|locations|branches|buildings)$/.test(name) ? n.size.places : name === many.many || /^(?:projects|trucks|loans|files|cases)$/.test(name) ? n.size.jobs : undefined, count = told && told === here ? told : 0; /* only a number that's really on the page */
  return { t: `${/^all /.test(name) ? name.replace(/^all /, 'all your ') : `your ${count > 1 ? `${spell(count)} ` : ''}${name}`}`, many: true };
}
/** In front of each one, and never the same words twice. */
const OPEN: ((t: string, many: boolean) => string)[] = [(t) => `First, ${t}.`, (t) => `Now I'm adding ${t}.`, (t) => `You probably want this one too: ${t}.`, (t) => `Next, ${t}.`, (t, m) => `And here ${m ? 'come' : 'comes'} ${t}.`, (t) => `One more: ${t}.`];
const BECAUSE: ((q: string, t: string, many: boolean) => string)[] = [(q, t, m) => `You said "${q}". So here ${m ? 'are' : 'is'} ${t}.`, (q, t) => `And "${q}", you told me. For that I'm adding ${t}.`, (q, t, m) => `"${q}": that's what ${t} ${m ? 'are' : 'is'} for.`];
/** `i`: which piece it is. `q`: which of the ones that answer something he said. */
export function sentence(p: Named & { say: string; because?: string }, i: number, q: number, n: Notes): string {
  const { t, many } = called(p, n); if (p.because) return `${BECAUSE[Math.min(q, 2)](p.because, t, many)} ${p.say}`;
  if (p.kind === 'report') return `And the last one is only for you: ${low(p.say.replace(/^(?:And )?this page is only for you:\s*/i, ''))}`; if (p.kind === 'sees') return `Now, who sees what. ${p.say}`; return `${OPEN[i % OPEN.length](t, many)} ${p.say}`;
}

/** What a rule does, out of its own steps: "It sends a text, waits a day and tells the team, all by itself." */
const DOES: [RegExp, string][] = [[/^send (?:a )?(text|whats ?app|email)/i, 'sends a $1'], [/^send /i, 'sends it out'], [/^write (?:the|an?) answer|^write it/i, 'writes the answer'], [/^book/i, 'books a time'], [/^tell /i, 'tells your people'], [/^(?:make|add) (?:a )?task/i, 'gives somebody the task'], [/^start a deal|^put .* on the board/i, 'puts it on the board'], [/^open a ticket/i, 'keeps it open until it\'s done'], [/^(?:ask|send).*review/i, 'asks for a review'], [/^(?:make|send) (?:the |a )?(?:bill|invoice)/i, 'sends the bill'], [/^wait/i, ''], [/^call/i, 'calls them']];
export function doesOf(steps: string[]): string { const l = [...new Set(steps.map((w) => { const x = DOES.find(([r]) => r.test(w)), m = x && w.match(x[0]); return x && m ? x[1].replace('$1', (m[1] ?? '').toLowerCase()) : ''; }).filter(Boolean))].slice(0, 3); return l.length ? `It ${and(l)}, all by itself.` : 'It runs by itself, day and night. Nobody has to remember it.'; }

/** The rules every trade has, as he'd ask for them. The first one that fits its name. */
export const RULES: { is: RegExp; name: string; why: string }[] = [
  { is: /missed call|didn't get to the phone/i, name: 'A text for missed calls', why: 'Nobody picked up? The caller gets a text in the same minute.' }, { is: /review|good word|google|stars/i, name: 'More reviews on Google', why: 'The work is done, and they get a text with the link.' },
  { is: /no answer|no word|price (?:sent|is out)|bid is out/i, name: 'Ask again about a price', why: 'They didn\'t answer? It asks again by itself.' }, { is: /isn't paid|still open|is late|not paid/i, name: 'Reminders for open bills', why: 'Not paid? It reminds them, so you don\'t have to.' },
  { is: /tomorrow|day before|on the way/i, name: 'A text the day before', why: 'They know when you come, and nobody forgets.' }, { is: /didn't (?:show|come)|no.?show/i, name: 'When somebody doesn\'t show up', why: 'They get a text and pick a new time.' }, { is: /somebody new|new from the website|new writes/i, name: 'An answer for new customers', why: 'Somebody new writes, and gets an answer right away.' },
  { is: /needs? your yes|big sums/i, name: 'Big sums need your yes', why: 'Small things run without you. Big ones wait for you.' }, { is: /\bends\b|runs out|renew|expire/i, name: 'A warning before papers run out', why: 'It tells you in time, so nothing runs out.' }, { is: /birthday/i, name: 'A text on their birthday', why: 'Two words from you, and they remember you.' },
];
const KINDS: Partial<Record<Named['kind'], [string, string]>> = { inbox: ['One inbox for everything', 'Calls, texts, WhatsApp and email in one place.'], agent: ['Somebody answers at night', 'You can\'t pick up? It answers and tells you what it was.'], bill: ['Bills they pay by phone', 'The bill comes by text, and they pay with one tap.'], calendar: ['They book by themselves', 'They pick a free time without calling you.'], form: ['A form instead of paper', 'They fill it in on the phone, and it lands with you.'], sees: ['Who sees what', 'Everybody sees his own work. The prices stay with you.'], report: ['Your numbers every morning', 'One page, and you know how everything is doing.'] };
/** Four words, and one sentence. */
export function ideaOf(p: Named & { say: string }): { name: string; why: string } { const r = p.kind === 'automation' ? RULES.find((x) => x.is.test(p.name)) : undefined, k = KINDS[p.kind], l = p.say.split(/(?<=[.!?])\s+/); return r ? { name: r.name, why: r.why } : k ? { name: k[0], why: k[1] } : { name: p.name, why: /\?$/.test(l[0]) || l[0].split(' ').length < 4 ? l.slice(0, 2).join(' ') : l[0] }; }
