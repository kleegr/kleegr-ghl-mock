/** "Create with AI": a knowledge base out of what stands in the account and the words he writes. Nothing is made up. */
import type { Knowledge, SitePage } from '@/types';
import { useStore, type StoreState } from '@/store/useStore';

const low = (w: string) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w), clock = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
const INSURED: Record<string, string> = { home: 'home insurance', auto: 'auto insurance', umbrella: 'umbrella insurance', life: 'life insurance', business: 'business insurance', workers: 'insurance for the workers', building: 'insurance for a building' };
/** "a kitchen", "an oil change", "monthly books": the way one says it in the middle of a sentence. Nothing for a name that is half a sentence already ("Come and look", "Door, hang"). */
export function one(name: string, trade = ''): string | undefined {
  const n = low(name); if (/insur/i.test(trade) && INSURED[n]) return INSURED[n]; if (/^(a|an|the)\b/.test(n)) return n; if (!/^[a-z'-]+( [a-zA-Z'-]+){0,2}$/.test(n) || / (or|and|for|on|it|in|at) /.test(n) || /^(come|comes|somebody|something|i|we|you|your|my|make|sell|find|what|no|same|new|first|free|pick|call|send|bring|order|look|rent|upstairs|tomorrow|buying|tires|clips|valves|walk|two|late|open|rush|front|garden|hole|accident|certificate|color|family)\b/.test(n)) return undefined;
  return (/(ing|work|help|care|books|[^s]s)$/.test(n) && !/(filling|fitting)$/.test(n)) ? n : `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`;
}
/** What a customer asks about a service: "What comes with a kitchen?", 'What is "Come and look"?' */
export const asksOf = (name: string, trade?: string) => { const x = one(name, trade); return /\?$/.test(name) ? name : x ? `What comes with ${x}?` : `What is "${name}"?`; };
/** "How much is a bathroom?", "How much are monthly books?", "Your name on the box, how much is it?" */
export const priceOf = (name: string, trade?: string) => { const x = one(name, trade); return x ? `How much ${/[^s]s$/.test(x) && !/^an? /.test(x) ? 'are' : 'is'} ${x}?` : `${name}, how much is it?`; };
type Pair = { q: string; a: string; from: Knowledge['from'] };
/** What stands on these pages: the services with what's said about them, and his own texts. */
export function readPages(s: StoreState, pages: SitePage[]): Pair[] {
  const out: Pair[] = [];
  for (const p of pages) for (const b of p.blocks) {
    if (b.kind === 'services') for (const x of s.products.filter((y) => y.kind === 'service' && y.about && (!b.serviceIds?.length || b.serviceIds.includes(y.id)))) out.push({ q: asksOf(x.name, s.account.trade), a: x.about!, from: 'website' });
    if (b.kind === 'text' && b.title && b.text) out.push({ q: b.title, a: b.text, from: 'website' });
    if (b.kind === 'hours') out.push({ q: 'When are you open?', a: hours(s), from: 'website' });
  }
  return out.filter((x, i) => out.findIndex((y) => y.q.toLowerCase() === x.q.toLowerCase()) === i);
}
export function hours(s: StoreState): string {
  const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], h = s.account.hours, same = (a: number, b: number) => JSON.stringify(h[a]) === JSON.stringify(h[b]), out: string[] = [];
  for (let i = 0; i < 7;) { let j = i; while (j < 6 && same(i, j + 1)) j++; const x = h[i]; if (x) out.push(`${D[i]}${j > i ? ` to ${D[j]}` : ''}, ${clock(x[0])} to ${clock(x[1])}`); i = j + 1; } return `We're open ${out.join('. ')}.`;
}
/** Adds what isn't there yet. How many came in. */
export function putPairs(base: string, l: Pair[]): number {
  let n = 0; for (const x of [...l].reverse()) { const s = useStore.getState(); if (s.knowledge.some((k) => (k.base ?? 'kb_1') === base && k.q.toLowerCase() === x.q.toLowerCase())) continue; s.addKnowledge(x.q, x.a, x.from, base); n++; } return n;
}
export interface Take { services: boolean; business: boolean; website: boolean }
/** A name out of his own words: "everything about our warranty" → "Our warranty". */
export function nameFrom(words: string): string {
  const w = words.replace(/\s+/g, ' ').trim().replace(/^(please )?(make|create|build|write|i (want|need)|we need)?\s*(me )?(a |an |the |one )?(new )?(knowledge base|base|one)?\s*(about|for|with|on|of)?\s*(everything|all)?\s*(about|on)?\s*/i, '').split(/[.!?\n]/)[0].trim(), short = w.length > 44 ? w.slice(0, 44).replace(/\s+\S*$/, '') : w; return short ? short[0].toUpperCase() + short.slice(1) : '';
}
/** Questions and answers in his words ("Do you ...? Yes, ...") stand as such, the rest stays one text. */
export function buildBase(words: string, take: Take, name = ''): { id: string; pairs: number; text: boolean } {
  const s = useStore.getState(), pairs: Pair[] = [], text: string[] = [];
  for (const line of words.split(/\n+/).map((x) => x.trim()).filter(Boolean)) { const m = line.match(/^([^?]{6,}\?)\s*(.{2,})$/); if (m) pairs.push({ q: m[1], a: m[2], from: 'faq' }); else text.push(line); }
  const facts = text.filter((x) => x.split(' ').length > 5 || text.length > 1), a = s.account, base = s.addBase(name.trim() || nameFrom(text[0] ?? pairs[0]?.q ?? '') || 'New knowledge base');
  if (take.business) pairs.push({ q: 'Where are you?', a: `${a.street}, ${a.town}, ${a.state} ${a.zip}.`, from: 'faq' }, { q: 'When are you open?', a: hours(s), from: 'faq' }, { q: 'How can I reach you?', a: `Call ${a.phone} or write to ${a.email}.`, from: 'faq' });
  if (take.services) for (const x of s.products.filter((p) => p.kind === 'service')) { const long = x.minutes ? `It takes about ${x.minutes >= 60 ? ((h) => `${h} ${h === 1 ? 'hour' : 'hours'}`)(Math.round(x.minutes / 30) / 2) : `${x.minutes} minutes`}.` : ''; pairs.push({ q: asksOf(x.name, s.account.trade), a: [x.about && `${x.about.replace(/[.]$/, '')}.`, long, x.price ? `It's $${x.price.toLocaleString('en-US')}.` : ''].filter(Boolean).join(' ') || `${x.name} is one of our services.`, from: 'faq' }); }
  const pages = s.pages.filter((p) => p.published); if (take.website) { pairs.push(...readPages(s, pages)); s.updateBase(base.id, { links: pages.map((p) => p.id) }); }
  if (facts.length) useStore.getState().addDoc({ base: base.id, kind: 'text', title: useStore.getState().bases.find((b) => b.id === base.id)!.name, text: facts.join('\n\n') });
  return { id: base.id, pairs: putPairs(base.id, pairs.filter((x, i) => pairs.findIndex((y) => y.q.toLowerCase() === x.q.toLowerCase()) === i)), text: facts.length > 0 };
}
