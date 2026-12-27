/**
 * Whatever Kleegr has, he can take somebody there and point at it. The knowledge base knows about 540 things, each with its page and with how it's done in the words that stand on the screen
 * (knowledge/README.md). Out of one of those cards this makes a show: he goes to the page and says what it is, and for every sentence of "how" he points at the button it names, and opens the
 * window when there's one behind it. He only looks and opens: nothing is written, sent, saved or taken away on the way.
 */
import type { Card } from '@/know';
import { useStore } from '@/store/useStore';
import map from './map.json';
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
    const x = w.slice(0, i).join(' ').replace(/[*:,]+$/, ''); if (x.length < 4 || (i === 1 && (DULL.test(x) || !/^[\p{Lu}\d+]/u.test(x)))) continue;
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
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
/** What he says there: the sentence, or the piece of it the button stands in. Never the way through the menu. */
function saying(s: string, at: number): string | undefined {
  const t = s.replace(/["“”]/g, '').trim(); if (/ > /.test(t)) { const rest = t.split(/(?<=[^>]), /).filter((x) => !/ > /.test(x)).join(', '); return rest && words(rest) > 2 && words(rest) < 15 ? rest[0].toUpperCase() + rest.slice(1).replace(/[^.?!]$/, '$&.') : undefined; }
  if (words(t) < 16) return t; let from = 0; for (const p of s.split(/(?<=[,;:])\s+/)) { if (at < from + p.length + 1) { const x = p.replace(/["“”]/g, '').replace(/[,;:]$/, '').trim(); return words(x) > 2 && words(x) < 16 ? `${x[0].toUpperCase()}${x.slice(1)}${/[.?!]$/.test(x) ? '' : '.'}` : undefined; } from += p.length + 1; } return undefined;
}
export function tour(c: Card): Step[] {
  if (!c.at?.startsWith('/') || /^(?:no|build|soon)$/.test(c.has ?? '')) return []; /* what isn't there isn't shown as if it were */ const at = c.at, page = MAP[at] ?? MAP[at.split('&')[0]] ?? MAP[at.split('?')[0]], hello = c.say.split(/(?<=[.?!])\s+/), steps: Step[] = [{ go: at, say: words(hello[0]) < 5 && hello[1] ? `${hello[0]} ${hello[1]}` : hello[0] }]; let here: { b: string[]; f: string[] } | undefined = page, deep = false; const been = new Set<string>();
  if (page) for (const s of c.how.split(/(?<=[.?!])\s+/)) {
    if (steps.length > 6 || !here) break;
    const into = deep ? undefined : INSIDE.find((x) => x.at.test(at.split('?')[0]) && x.on.test(s) && MAP[x.key]); if (into) { const go = into.go(); if (go.length) { steps.push(...go); here = MAP[into.key]; deep = true; } }
    const fields = new Set(here.f), l = [...here.b, ...here.f, ...(deep ? page.b : [])].filter((n) => !been.has(n)).flatMap((n) => { const x = stands(n, s, fields.has(n)); return x ? [{ name: n, ...x }] : []; }).sort((a, b) => a.at - b.at || b.n - a.n), two = l.filter((x, i) => !l.slice(0, i).some((y) => x.at < y.at + y.n)).slice(0, 2);
    two.forEach((x, i) => { been.add(x.name); const o: { b: string[]; f: string[]; p?: number } | undefined = deep ? undefined : page.o?.[x.name], opens = o && !TAKES.test(x.name) && !ENDS.test(x.name), say = (i ? undefined : saying(s, x.at)) ?? (words(x.name) < 4 ? `${x.name.replace(/[*:]+$/, '').trim()}.` : undefined); steps.push(opens ? { press: { text: x.name }, say, maybe: true } : { look: x.name, say, maybe: true }); if (opens) { here = o; deep = true; } });
  }
  if (steps.length === 1) steps.push({ look: { text: c.name.split(',')[0] }, say: hello.slice(1).join(' ') || undefined, maybe: true });
  return steps;
}
/** A card as a show. */
export const asShow = (c: Card): Show | undefined => { const steps = tour(c); return steps.length ? { key: c.id, only: true, title: c.name, asks: /^$/, steps: () => steps, did: () => `he saw where "${c.name}" stands${c.limits ? `. Say no more than is true: ${c.limits}` : ''}` } : undefined; };
