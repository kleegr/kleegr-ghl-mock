/**
 * Whatever Kleegr has, he can take somebody there and point at it. The knowledge base knows about 540 things, each with its page and with how it's done in the words that stand on the screen
 * (knowledge/README.md). Out of one of those cards this makes a show: he goes to the page and says what it is, and for every sentence of "how" he points at the button it names, and opens the
 * window when there's one behind it. He only looks and opens: nothing is written, sent, saved or taken away on the way.
 */
import type { Card } from '@/know';
import { ACTIONS } from '@/data/moreSteps';
import { STARTS } from '@/data/starts';
import { useStore } from '@/store/useStore';
import map from './map.json';
import { NAV, SETTINGS_NAV, type NavPage } from '@/components/shell/nav';
import { dots, inside } from './rows';
import { TAKES } from './steps';
import type { Show, Step } from './play';

interface Stands { b: string[]; f: string[]; o?: Record<string, { b: string[]; f: string[]; p?: number }> }
const MAP: Record<string, Stands> = { ...(map as unknown as Record<string, Stands>) }; { const of = (p: string) => MAP[p]?.o?.['Create Agent']; for (const [k, p] of [['@voice', '/ai/voice'], ['@chat', '/ai/conversation']]) { const x = of(p); if (x) MAP[k] = x; } }
/** Pressed in the middle of a look around it would end it: it saves, sends, closes or goes somewhere else. */
const ENDS = /^(?:save|create$|cancel|close|back$|apply|done|next|submit|add$|sign|call\b|book\b|copy|download|export|print|refresh|preview|test\b|start\b|turn (?:on|off)|switch|yes|no$|ok$|send|clear|undo|redo)/i;
const DULL = /^(?:new|your|name|open|page|here|what|when|with|this|that|then|them|give|pick|text|time|edit|more|list|date|call|send|press|every|write|under|there|after|first|other|which|where)$/i;
/** "Knowledge Base What it answers from" is called Knowledge Base in a sentence. How many letters of the name stand in it, and where. */
function stands(name: string, sentence: string, field = false): { at: number; n: number } | undefined {
  const low = sentence.toLowerCase();
  const w = name.replace(/\s*\(\d+\)$|\s+\d+$/, '').trim().split(/\s+/);
  for (let i = Math.min(w.length, 7); i > 0; i--) {
    const x = w.slice(0, i).join(' ').replace(/[*:,]+$/, ''); if (x.length < 4 || x.split(' ').every((y) => y.length < 4 || DULL.test(y)) || (i === 1 && (DULL.test(x) || !/^[\p{Lu}\d+]/u.test(x)))) continue;
    const at = i > 1 || (field && x.length > 4) ? low.indexOf(x.toLowerCase()) : sentence.indexOf(x); if (at < 0) continue; const before = sentence[at - 1], after = sentence[at + x.length]; if ((before && /[\p{L}\p{N}]/u.test(before)) || (after && /[\p{L}\p{N}]/u.test(after))) continue;
    return { at, n: x.length };
  }
  return undefined;
}
/** "Open a customer", "In the automation": he goes in there first, and what's meant stands inside. */
const S = useStore.getState, AGENT = /\bopen the agent\b|\bunder (?:boundaries|human handover|deploy|actions)\b|\btest (?:agent|audio)\b/i, INSIDE: { key: string; at: RegExp; on: RegExp; go: () => Step[] }[] = [
  { key: '@contact', at: /^\/contacts$/, on: /\b(?:open|on|in|press|pick|to) (?:on )?(?:a|the|his|your|any|that|one) (?:customer|person)\b|customer's page|\bopen (?:him|one)\b/i, go: () => [{ press: () => document.querySelector<HTMLElement>('[data-tour="contacts.row"]') ?? undefined, say: 'I open one of them.', maybe: true }] },
  { key: '@deal', at: /^\/opportunities$/, on: /\b(?:press on|open|on) (?:a|the|any|one) (?:card|deal|job|opportunity)\b/i, go: () => { const d = S().opportunities.find((x) => x.pipelineId === S().pipelines[0]?.id && x.status === 'open'); return d ? [{ press: { id: d.id }, say: 'I open one.' }] : []; } },
  { key: '@workflow', at: /^\/automations$/, on: /\bin the automation\b|\badd (?:new )?trigger\b|\bpress \+|\ban automation\b|\btrigger\b/i, go: () => [{ press: 'automations.addButton', say: 'I begin a new one.' }, { press: 'Start from Scratch' }] },
  { key: '@voice', at: /^\/ai\/voice$/, on: AGENT, go: () => [{ press: 'Create Agent', say: 'I open one.' }] }, { key: '@chat', at: /^\/ai\/conversation$/, on: AGENT, go: () => [{ press: 'Create Agent', say: 'I open one.' }] },
  { key: '@form', at: /^\/sites$/, on: /\b(?:in|open) (?:the|a|your) form\b|\bforms, open it\b/i, go: () => [{ press: 'form.new', say: 'I open one.' }] },
];
/** "Commerce > Transactions": the page that stands under that name in the menu, the last one of the way that has one. */
let ways: Map<string, string> | undefined;
function way(s: string): { path: string; name: string } | undefined {
  if (!ways) { ways = new Map(); const w = ways, puts = (p: NavPage, over: string[]) => { for (const o of over) for (const l of [p.label, p.label.replace(/ Settings$/, '')]) { const k = `${o}>${l}`.toLowerCase(); if (!w.has(k)) w.set(k, p.path); } for (const c of p.children ?? []) puts(c, [p.label, ...over]); }; for (const g of [...NAV, SETTINGS_NAV]) for (const p of g.pages) puts(p, [g.label]); }
  const m = s.match(/(?:[\p{Lu}][\p{L}\p{N}&'/ ]{1,34} > )+[^.,:;(]{2,34}/gu); if (!m) return undefined; let out: { path: string; name: string } | undefined;
  for (const x of m) { const l = x.split(' > ').map((y) => y.trim().replace(/^(?:Or|By hand|In|Under|Then|Also) /, '')); for (let i = 1; i < l.length; i++) for (let j = 0; j < i; j++) { const n = l[i].split(' '); for (let k = Math.min(4, n.length); k > 0; k--) { const f = ways.get(`${l[j]}>${n.slice(0, k).join(' ')}`.toLowerCase()); if (f && (MAP[f] || MAP[f.split('&')[0]])) { out = { path: f, name: n.slice(0, k).join(' ') }; break; } } } if (out) return out; }
  return out;
}
const OPEN = /\b(?:open|press(?: on)?|pick|choose) (?:the|a|an|it|one|your|that|any|his|him|at one)\b(?! (?:qr|link|small|arrow|dots|plus|button|sign|gear))|\bin (?:the|a|your) (?:visit|job|bill|invoice|paper|sale|event|order|course|product|payment|estimate|request|store|ticket|template|agent|page|editor|record)\b|\bat one\b/i, DOT = /\bdots\b|\bsmall arrow\b/i;
/** Words that stand in any sentence: they mean the button only where he's told to press it. */
const PLAIN = /^(?:conversations?|contacts?|voice|phone|group|update|business|owner|details|notes?|tasks?|services?|email|description|title|users?|calendars?|payments?|jobs?|invoices?|customers?|messages?|texts?|pages?|value|status|amount|image|picture|video|form|name|photo|days?|language|product|products|location|number|type|start|end|board|list|table)$/i;
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** What he says there: the sentence, or the piece of it the button stands in. Never the way through the menu. */
function saying(s0: string, at: number): string | undefined {
  const s = s0.replace(/\+ (?=\p{Lu})/gu, '');
  const t = s.replace(/["“”]/g, '').replace(/,?\s*\bthen the steps\b[.]?\s*$/i, '.').replace(/^\.$/, '').trim(); if (!t) return undefined; /* for whoever reads the card, and nothing one could see */ if (/ > /.test(t)) { const rest = t.split(/(?<=[^>]), /).filter((x) => !/ > /.test(x)).join(', '); return rest && words(rest) > 2 && words(rest) < 15 && !/^then the steps\b/i.test(rest) ? rest[0].toUpperCase() + rest.slice(1).replace(/[^.?!]$/, '$&.') : undefined; }
  if (words(t) < 16) return t; let from = 0; for (const p of s.split(/(?<=[,;:])\s+/)) { if (at < from + p.length + 1) { const x = p.replace(/["“”]/g, '').replace(/[,;:]$/, '').trim(); if (/^then the steps\b/i.test(x)) return undefined; return words(x) > 2 && words(x) < 16 ? `${x[0].toUpperCase()}${x.slice(1)}${/[.?!]$/.test(x) ? '' : '.'}` : undefined; } from += p.length + 1; } return undefined;
}
/** "Add trigger > Form submitted, then Send SMS": he builds the start of that one in front of him, with the real names in both lists. It's an example, afterwards it's gone. */
const inIt = (l: string[], t: string) => l.map((n) => ({ n, at: / /.test(n) ? t.toLowerCase().indexOf(n.toLowerCase()) : t.search(new RegExp(`(?<![\\p{L}])${n.replace(/[^\p{L}\p{N} ]/gu, '.')}(?![\\p{L}])`, 'u')) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at || b.n.length - a.n.length);
function builds(how: string): Step[] {
  const m = how.match(/\b(?:add (?:new )?trigger|trigger|starts? it)\b:?\s*>?\s*([^.]*)/i), plus = how.search(/\bpress \+|\+ >/i), start = m && inIt(STARTS.map((x) => x.real), m[1])[0], rest = m ? how.slice((m.index ?? 0) + m[0].length) : plus >= 0 ? how.slice(plus) : '', act = inIt(ACTIONS.flatMap(([, l]) => l.filter((x) => !x.needs).map((x) => x.real)), rest)[0];
  if (!start && !act) return []; const st = start?.n ?? 'Contact created';
  return [{ press: 'automations.addButton', say: 'Create workflow.' }, { press: 'Start from Scratch' }, { press: 'automations.addTrigger', say: 'First: what starts it?' }, { press: st, say: start ? `${st}.` : 'For example, somebody new comes in.' }, { press: 'Save', maybe: true }, ...(act ? [{ press: 'automations.add', say: 'Then: what should happen?' }, { press: act.n, say: `${act.n}.` }] : [])];
}
export function tour(c: Card): Step[] {
  if (!c.at?.startsWith('/') || /^(?:no|build|soon)$/.test(c.has ?? '')) return []; /* what isn't there isn't shown as if it were */ const top = c.at, of = (x: string) => MAP[x] ?? MAP[x.split('&')[0]] ?? MAP[x.split('?')[0]]; let at = top, page = MAP[at] ?? MAP[at.split('&')[0]] ?? MAP[at.split('?')[0]]; const hello = c.say.split(/(?<=[.?!])\s+/), steps: Step[] = [{ go: at, say: words(hello[0]) < 5 && hello[1] ? `${hello[0]} ${hello[1]}` : hello[0] }]; let here: { b: string[]; f: string[] } | undefined = page, deep = false; const been = new Set<string>();
  if (/^\/automations(?:\?tab=workflows)?$/.test(top)) { const b = builds(c.how); if (b.length) return [...steps, ...b, ...(hello.length > 1 && steps[0].say === hello[0] ? [{ talk: true as const, say: hello.slice(1).join(' ') }] : [])]; }
  if (page) for (const s of c.how.split(/(?<=[.?!])\s+/)) {
    if (steps.length > 6 || !here) break;
    const w = way(s); if (w && w.path.split('&')[0] !== at.split('&')[0] && steps.length < 5 && of(w.path) && !(steps.length === 1 && top.includes('tab=') && w.path.split('?')[0] === top.split('?')[0]) && !(w.path.split('?')[0] === at.split('?')[0] && !w.path.includes('?'))) { if (steps.length === 1 && /^(?:\/settings\/(?:business|phones|staff)|\/contacts|\/conversations|\/productivity|\/)$/.test(at)) steps[0] = { go: w.path, say: steps[0].say }; else steps.push({ go: w.path, say: saying(s, 0) ?? `${w.name}.` }); at = w.path; page = of(at); here = page; deep = false; }
    if (at.startsWith('/automations')) { const b = builds(s); if (b.length) { steps.push(...b); break; } }
    const into = deep ? undefined : INSIDE.find((x) => x.at.test(at.split('?')[0]) && x.on.test(s) && MAP[x.key]); if (into) { const go = into.go(); if (go.length) { steps.push(...go); here = MAP[into.key]; deep = true; } }
    const list = !deep && !into && (OPEN.test(s) || (DOT.test(s) && !dots(at))) ? inside(at) : undefined, end = !deep && !into && !list && DOT.test(s) ? dots(at) : undefined, x0 = list ?? end; if (x0) { const f = new Set(x0.f); /* only when something behind it is named, or the sentence is about opening one */ if (list || [...x0.b, ...x0.f].some((n) => stands(n, s, f.has(n)))) { steps.push({ press: x0.press, say: list ? 'I open one of them.' : 'The dots at the end.', maybe: true }); here = x0; deep = true; } }
    const fields = new Set(here.f), l = [...here.b, ...here.f].filter((n) => !been.has(n)).flatMap((n) => { const x = stands(n, s, fields.has(n)); return x && !(PLAIN.test(s.slice(x.at, x.at + x.n)) && !/(?:press|tab|under|open|click|tap|switch on|set|add|choose|pick|fill|look at|in|the|then|or|>|\+|["“:,])\s*$/i.test(s.slice(0, x.at)) && !/^\s*>/.test(s.slice(x.at + x.n))) && !(x.at < 3 && / >/.test(s.slice(x.at + x.n, x.at + x.n + 2))) /* that's the way there, not a button */ ? [{ name: n, ...x }] : []; }).sort((a, b) => a.at - b.at || b.n - a.n), two = l.filter((x, i) => !l.slice(0, i).some((y) => x.at < y.at + y.n)).slice(0, 2);
    two.forEach((x, i) => { been.add(x.name); const o: { b: string[]; f: string[]; p?: number } | undefined = deep ? undefined : page!.o?.[x.name], opens = o && !TAKES.test(x.name) && !ENDS.test(x.name), say = (i ? undefined : saying(s, x.at)) ?? (words(x.name) < 4 ? `${x.name.replace(/[*:]+$|\s*\(?\d+\)?$/g, '').trim()}.` : undefined); steps.push(opens ? { press: { text: x.name }, say, maybe: true } : { look: x.name, say, maybe: true }); if (opens) { here = o; deep = true; } });
  }
  if (page && !steps.some((x) => 'look' in x || 'press' in x)) { /* "make a campaign": the page's own button for a new one, whatever it's called */
    const ms = [...c.how.matchAll(/\b(make|create|add|new|put|write|start|upload|import|connect|copy|export|print)\b/gi)].map((x) => x[1].toLowerCase()), l = page.b.filter((x) => !/folder/i.test(x)), starts = (w: string) => l.find((x) => new RegExp(`^(?:\\+ ?)?(?:${w})\\b`, 'i').test(x)), m = ms.find((x) => starts(x)) ?? ms.find((x) => /make|create|add|new|write|start/.test(x)), b = m && (starts(m) ?? starts('new|create|add|make|start'));
    if (b) { const says = c.how.split(/(?<=[.?!])\s+/).map((x) => saying(x, 0)).find((x) => x && new RegExp(`\\b${m}\\b`, 'i').test(x)) ?? `${b.replace(/^\+ ?/, '')}.`; steps.push(page.o?.[b] && !ENDS.test(b) ? { press: { text: b }, say: says, maybe: true } : { look: b, say: says, maybe: true }); }
  }
  if (steps.length === 1) steps.push({ look: { text: c.name.split(',')[0] }, say: hello.slice(1).join(' ') || undefined, maybe: true });
  return steps;
}
/** A card as a show. */
export const asShow = (c: Card): Show | undefined => { const steps = tour(c); return steps.length ? { key: c.id, only: true, title: c.name, asks: /^$/, steps: () => steps, did: () => `he saw where "${c.name}" stands${c.limits ? `. Say no more than is true: ${c.limits}` : ''}` } : undefined; };
