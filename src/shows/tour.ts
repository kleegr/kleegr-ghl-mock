/**
 * Whatever Kleegr has, he can take somebody there and point at it. The knowledge base knows about 540 things, each with its page and with how it's done in the words that stand on the screen
 * (knowledge/README.md). Out of one of those cards this makes a show: he goes to the page and says what it is, and for every sentence of "how" he points at the button it names, and opens the
 * window when there's one behind it. He only looks and opens: nothing is written, sent, saved or taken away on the way.
 */
import map from './map.json';
import { TAKES } from './steps';
import type { Show, Step } from './play';

export interface Card { id: string; page: string; name: string; say: string; how: string; at: string; has?: string; ask?: string; limits?: string; what?: string }
interface Stands { b: string[]; f: string[]; o?: Record<string, { b: string[]; f: string[]; p?: number }> }
const MAP = map as unknown as Record<string, Stands>, CARDS = Object.values(import.meta.glob('../know/cards.json', { eager: true }) as Record<string, Card[] | { default: Card[] }>).flatMap((x) => (Array.isArray(x) ? x : x.default));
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
    const fields = new Set(here.f), l = [...here.b, ...here.f, ...(deep ? page.b : [])].filter((n) => !been.has(n)).flatMap((n) => { const x = stands(n, s, fields.has(n)); return x ? [{ name: n, ...x }] : []; }).sort((a, b) => a.at - b.at || b.n - a.n), two = l.filter((x, i) => !l.slice(0, i).some((y) => x.at < y.at + y.n)).slice(0, 2);
    two.forEach((x, i) => { been.add(x.name); const o: { b: string[]; f: string[]; p?: number } | undefined = deep ? undefined : page.o?.[x.name], opens = o && !TAKES.test(x.name) && !ENDS.test(x.name), say = (i ? undefined : saying(s, x.at)) ?? (words(x.name) < 4 ? `${x.name.replace(/[*:]+$/, '').trim()}.` : undefined); steps.push(opens ? { press: { text: x.name }, say, maybe: true } : { look: x.name, say, maybe: true }); if (opens) { here = o; deep = true; } });
  }
  if (steps.length === 1) steps.push({ look: { text: c.name.split(',')[0] }, say: hello.slice(1).join(' ') || undefined, maybe: true });
  return steps;
}
export const cardOf = (id: string): Card | undefined => CARDS.find((c) => c.id === id.trim().toLowerCase());
/** A card as a show. */
export const asShow = (c: Card): Show | undefined => { const steps = tour(c); return steps.length ? { key: c.id, only: true, title: c.name, asks: /^$/, steps: () => steps, did: () => `he saw where "${c.name}" stands${c.limits ? `. Say no more than is true: ${c.limits}` : ''}` } : undefined; };

const bare = (s: string) => s.toLowerCase().replace(/[’`]/g, "'").split(/[^\p{L}\p{N}']+/u).filter((w) => w.length > 2 && !/^(?:the|and|for|you|your|can|how|does|what|with|that|this|show|see|have|has|are|get|got|our|who|when|where|from|kleegr|want|need|like|make|let|please|about|them|they|there|would|could|will|just)$/.test(w)).map((w) => w.replace(/(?:ing|ed|es|s)$/, ''));
let often: Map<string, number> | undefined;
/** The card his question is about, by the ways people ask for it. Nothing sure: nothing. */
export function cardFor(q: string, all: Card[] = CARDS): Card | undefined {
  if (!all.length) return undefined; const t = [...new Set(bare(q))]; if (!t.length) return undefined; if (!often || all !== CARDS) { often = new Map(); for (const c of all) for (const w of new Set([...bare(c.name), ...bare(c.ask ?? '')])) often.set(w, (often.get(w) ?? 0) + 1); }
  let best: Card | undefined, top = 0; for (const c of all) { const n = new Set(bare(c.name)), a = new Set(bare(c.ask ?? '')); let k = 0, hit = 0; for (const w of t) { const r = 1 / Math.sqrt(often.get(w) ?? 1e9); if (n.has(w)) { k += r * 1.7; hit++; } else if (a.has(w)) { k += r; hit++; } } k *= hit / t.length; if (k > top) { top = k; best = c; } }
  return top > 0.16 ? best : undefined;
}
