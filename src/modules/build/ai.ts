/** What the AI writes into an email or onto a page: a whole one out of a sentence, other subjects, the same words shorter, warmer or as a list. */
import type { StoreState } from '@/store/useStore';
import { newRow, wordsOf, type Bit, type Row } from '@/data/bits';
import { newId } from '@/store/base';
import { mail as writeMail } from '../office/write';

const bit = (kind: Bit['kind'], x: Partial<Bit> = {}): Bit => ({ id: newId('bit'), kind, ...x }), cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1), low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w.charAt(0).toLowerCase() + w.slice(1) : w);
export type Tone = 'warm' | 'short' | 'formal';
/** How this business talks, as it stands under Brand Voice: the first of his words that says it. */
export const toneOf = (s: Pick<StoreState, 'brands'>): Tone => { for (const w of (s.brands.find((x) => x.main) ?? s.brands[0])?.tone ?? []) { if (w === 'Formal') return 'formal'; if (w === 'Short') return 'short'; if (/Friendly|Warm|neighbor|smile/.test(w)) return 'warm'; } return 'warm'; };
export interface Ask { idea: string; tone: Tone; picture: boolean; product: boolean; said: boolean; clock: boolean; again: number }
const FULL: [RegExp, string][] = [[/\bI'm\b/g, 'I am'], [/\bwe're\b/gi, 'we are'], [/\byou're\b/gi, 'you are'], [/\bit's\b/gi, 'it is'], [/\bdon't\b/gi, 'do not'], [/\bcan't\b/gi, 'cannot'], [/\bwe've\b/gi, 'we have'], [/\byou've\b/gi, 'you have'], [/\bthat's\b/gi, 'that is'], [/\bisn't\b/gi, 'is not'], [/\bdoesn't\b/gi, 'does not'], [/\bwon't\b/gi, 'will not'], [/\bthere's\b/gi, 'there is'], [/\bhere's\b/gi, 'here is']], SHORT: [RegExp, string][] = FULL.map(([r, w]) => [new RegExp(`\\b${w}\\b`, 'gi'), r.source.replace(/\\b/g, '')] as [RegExp, string]);
const keep = (from: string, to: string) => (from[0] === from[0]?.toUpperCase() && from[0] !== from[0]?.toLowerCase() ? cap(to) : to), put = (t: string, l: [RegExp, string][]) => l.reduce((x, [r, w]) => x.replace(r, (m) => keep(m, w)), t), sentences = (t: string) => t.match(/[^.!?\n]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [t];
/** The same words, another way. The greeting and the line at the end stay. */
export function reword(text: string, how: 'short' | 'warm' | 'formal' | 'list'): string {
  const parts = text.split(/\n{2,}/), hi = /^(hi|hello|dear)\b[^\n]*$/i.test(parts[0]?.trim() ?? '') ? parts.shift()! : '', end = parts.length > 1 && /^(thank|warm|best|kind|see you)/i.test(parts[parts.length - 1].trim()) ? parts.pop()! : '', body = parts.join('\n\n'), all = (w: string) => [hi, w, end].filter(Boolean).join('\n\n');
  if (how === 'short') { const l = sentences(body); return all(l.slice(0, Math.max(1, Math.ceil(l.length / 2))).join(' ').replace(/\b(really|very|just|actually|in order)\s+/gi, '')); }
  if (how === 'list') return sentences(body).map((x) => x.replace(/^[-•]\s*/, '').replace(/[.]$/, '')).filter((x) => x.length > 2).map(cap).join('\n');
  if (how === 'formal') return put(all(body), FULL).replace(/^Hi\b/, 'Good morning').replace(/!/g, '.');
  const w = put(all(body), SHORT).replace(/^(Dear|Good morning|Hello)\b/, 'Hi'); return /\b(glad|happy|good to)\b/i.test(w) ? w : hi ? w.replace(/\n\n/, '\n\nit\'s good to have you with us. ') : `We're glad you're here. ${w}`;
}
/** Other subjects for the same thing. */
export function subjects(idea: string, s: StoreState): string[] { const l = [0, 1, 2].flatMap((n) => { const m = writeMail(idea, s.account, s.products, n); return [m.subject, m.other]; }); return [...new Set([...l, '{first}, two minutes?', `From ${s.account.name}, before anybody else`])].slice(0, 6); }
/** A whole email: subject, the gray line, and its parts in the order one reads them. */
export function aiMail(a: Ask, s: StoreState): { subject: string; preview: string; rows: Row[]; body: string } {
  const idea = a.idea.trim() || s.products.find((p) => p.kind === 'service')?.name || s.account.trade, m = writeMail(idea, s.account, s.products, a.again), words = new Set(idea.toLowerCase().split(/\W+/).filter((w) => w.length > 3)), near = [...s.products].filter((p) => p.price > 0).sort((x, y) => { const n = (p: typeof x) => p.name.toLowerCase().split(/\W+/).filter((w) => words.has(w)).length; return n(y) - n(x); }), first = near[0], body = a.tone === 'warm' ? m.body : reword(m.body, a.tone), cut = body.search(/\n\n(?=thank)/i), up = cut > 0 ? body.slice(0, cut) : body, down = cut > 0 ? body.slice(cut).trim() : '', off = idea.match(/\d+ ?%|\$\d+/)?.[0], fact = /\boff\b|\bsale\b|discount|offer/i.test(idea) || !!off, r = s.reviews.filter((x) => x.rating === 5)[a.again % Math.max(1, s.reviews.filter((x) => x.rating === 5).length)], button = fact ? 'Take the offer' : /review/i.test(idea) ? 'Write a review' : /\bnew\b|open/i.test(idea) ? 'Take a look' : 'Pick a time', to = /review/i.test(idea) ? '/review' : '/book', head = m.subject.replace(/^\{first\},\s*/, '').replace(/, this week$/, '');
  const rows: Row[] = [newRow(1, [bit('logo', { align: a.again % 2 ? 'left' : 'center' })], { pad: 14 }), ...(a.picture ? [newRow(1, [bit('image', { src: first?.name ?? idea, high: 220, to })], { pad: 0 })] : []), newRow(1, [bit('head', { text: cap(head), align: a.again % 2 ? 'left' : 'center' }), ...(a.clock || (fact && s.timers.length) ? [bit('timer', { of: s.timers[0]?.id })] : []), bit('text', { text: up }), bit('button', { text: button, to, align: a.again % 2 ? 'left' : 'center', size: 16 })])];
  if (a.product && near.length > 1) rows.push({ ...newRow(2), cols: [[bit('product', { of: near[0].id, to: '/book' })], [bit('product', { of: near[1].id, to: '/book' })]] });
  if (a.said && r) rows.push(newRow(1, [bit('text', { text: `"${r.text}"`, italic: true, align: 'center', size: 17 }), bit('text', { text: r.author, align: 'center', bold: true })], { bg: '#f8fafc', pad: 18 }));
  rows.push(newRow(1, [...(down ? [bit('text', { text: down })] : []), bit('line'), bit('foot')])); const line = sentences(up.replace(/^hi[^\n]*\n+/i, ''))[0] ?? '';
  return { subject: a.tone === 'formal' ? m.subject.replace(/^\{first\},\s*/, (x) => x) : m.subject, preview: cap(low(line)).slice(0, 90), rows, body: wordsOf(rows) };
}
