/** Columns the AI fills out of a sentence ("who has kids", "what do they want next"), and colors by a rule in his own words. What it says is read out of the talk, the notes, the fields, the deals and the bills of that customer, never made up. */
import type { Contact, ID } from '@/types';
import type { AiColumn, ColorRule } from '@/data/more/people';
import { crowd } from '@/assistant/whom';
import { spoken } from '@/store/base';
import { round } from '@/store/cardRules';
import { dueOf } from '@/store/money';
import type { StoreState } from '@/store/useStore';
import { scoreOf } from './score';

const tiny = (w: string, n = 64) => { const x = w.replace(/\s+/g, ' ').trim(); return x.length > n ? `${x.slice(0, n - 1).replace(/[\s,.]+\S*$/, '')}...` : x; }, NONE = 'Not said yet';
interface Known { said: string[]; notes: string[]; all: string[] }
let kept: { on: unknown[]; map: Map<ID, Known> } | null = null;
/** Everything he ever said and everything that was written down about him, the newest first. */
function known(s: StoreState): Map<ID, Known> {
  const on = [s.messages, s.conversations, s.calls, s.contacts]; if (kept && kept.on.every((x, i) => x === on[i])) return kept.map; const whose = new Map(s.conversations.map((v) => [v.id, v.contactId])), map = new Map<ID, Known>(s.contacts.map((c) => { const notes = (c.notes ?? []).map((n) => n.body); return [c.id, { said: [], notes, all: [...notes, ...Object.entries(c.customFields).filter(([k, v]) => v !== '' && !/^(followers|timezone|phone_type|leadScore|dnd )/.test(k)).map(([k, v]) => `${k}: ${v}`)] }]; }));
  for (const m of [...s.messages].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))) if (m.direction === 'inbound' && !m.event && !m.draft && m.channel !== 'call' && m.body) map.get(whose.get(m.conversationId) ?? '')?.said.push(m.body); for (const k of s.calls) { const x = map.get(k.contactId); if (x) { if (k.voicemailTranscript) x.said.push(k.voicemailTranscript); for (const l of k.lines ?? []) if (l.who === 'caller') x.said.push(l.text); } }
  for (const x of map.values()) x.all.unshift(...x.said); kept = { on, map }; return map;
}
const KIDS = /\b(my|our|her|his|the|two|three|four|five|\d+)?\s*(kids?|child(ren)?|sons?|daughters?|baby|babies|boys?|girls?|bar mitzvah|bas mitzvah|playgroup|diapers|stroller)\b/i;
/** What stands in this column for this customer. */
export function readFor(s: StoreState, asks: string, c: Contact): string {
  const w = asks.toLowerCase(), k = known(s).get(c.id) ?? { said: [], notes: [], all: [] }, first = (r: RegExp) => k.all.find((x) => r.test(x)), open = s.opportunities.filter((o) => o.contactId === c.id && o.status === 'open').sort((a, b) => b.monetaryValue - a.monetaryValue)[0], bills = s.invoices.filter((v) => v.contactId === c.id), owes = bills.filter((v) => v.status === 'sent' || v.status === 'overdue').reduce((n, v) => n + dueOf(v), 0), meet = s.appointments.filter((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], step = open && s.pipelines.flatMap((p) => p.stages).find((x) => x.id === open.stageId)?.name, ask = k.said.find((x) => /\?/.test(x));
  if (/\b(kids?|child|children|sons?|daughters?|famil)/.test(w)) { const x = first(KIDS); return x ? `Yes: "${tiny(x, 56)}"` : NONE; }
  if (/\b(next|want|need|looking for|asks? for|expects?|waiting for)\b/.test(w)) return meet ? `${meet.title}, ${spoken(meet.startTime)}` : ask ? `An answer: "${tiny(ask, 52)}"` : open ? `${tiny(open.name.split(', ').slice(1).join(', ') || open.name, 40)}, stands at "${step}"` : owes ? `To pay ${round(owes)}` : 'Nothing open';
  if (/\b(owe|money|paid|spent|spend|worth|bought)\b/.test(w)) { const paid = bills.filter((v) => v.status === 'paid').reduce((n, v) => n + v.total, 0); return /owe/.test(w) ? (owes ? `${round(owes)} open` : 'Nothing') : paid || owes ? `${round(paid)} paid${owes ? `, ${round(owes)} open` : ''}` : 'Nothing bought yet'; }
  if (/\b(happy|mood|angry|upset|feel|satisfied|unhappy)\b/.test(w)) { const bad = first(/\b(angry|upset|still waiting|nobody|third time|disappoint|not happy|complain|broken|wrong|terrible|late again)\b/i), good = first(/\b(thank|great|love|perfect|happy|beautiful|amazing|wonderful)\b/i); return bad ? `Not happy: "${tiny(bad, 48)}"` : good ? `Happy: "${tiny(good, 52)}"` : k.said.length ? 'Calm, nothing special' : NONE; }
  if (/\b(hot|likely|buy|serious|ready|chance|interested|close)\b/.test(w)) { const n = scoreOf(s, c.id) + (open ? 10 : 0) + (meet ? 10 : 0) + (ask ? 5 : 0); return n >= 30 ? 'Very likely' : n >= 12 ? 'Maybe' : 'Not now'; }
  if (/\b(reach(ed)?|contact(ed)?|prefers?|text or call|best (way|time)|when to call)\b/.test(w)) { const n = k.notes.find((x) => /\b(call|text|after|before|email|whatsapp|door|ring)\b/i.test(x)); if (n) return tiny(n); const v = s.conversations.find((x) => x.contactId === c.id); return v ? `By ${({ sms: 'text', email: 'email', whatsapp: 'WhatsApp', webchat: 'the website chat', instagram: 'Instagram', facebook: 'Facebook', telegram: 'Telegram', call: 'phone' } as Record<string, string>)[v.channel]}` : c.phone ? 'By phone' : NONE; }
  if (/\b(last|said|wrote|latest)\b/.test(w)) return k.said[0] ? `"${tiny(k.said[0])}"` : NONE;
  if (/\b(language|speaks?|yiddish|spanish|hebrew|english)\b/.test(w)) { const x = first(/\b(yiddish|spanish|hebrew|russian|habla|gracias|hola)\b/i); return x ? (/spanish|habla|gracias|hola/i.test(x) ? 'Spanish' : /yiddish/i.test(x) ? 'Yiddish' : /hebrew/i.test(x) ? 'Hebrew' : 'Russian') : k.said.length ? 'English' : NONE; }
  if (/\b(from|found|heard|came)\b/.test(w)) return c.source || NONE; if (/\b(sum|short|about|who (is|are)|describe|story)\b/.test(w)) return tiny([c.tags.slice(0, 2).join(', '), c.town, open && `${open.name.split(', ').slice(1).join(', ') || open.name} at "${step}"`, owes && `owes ${round(owes)}`].filter(Boolean).join(', '), 80) || NONE;
  // anything else: the words of the question looked for in everything he said
  const words = w.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter((x) => x.length > 3 && !/^(what|which|does|have|they|them|their|with|that|this|when|where|there|about|from|like|customer|customers|people|everybody|anybody|somebody|already|ever|would)$/.test(x)).map((x) => x.replace(/(ing|ers?|ed|es|s)$/, '')), hit = words.length ? k.all.find((x) => words.some((y) => y.length > 2 && x.toLowerCase().includes(y))) : undefined; return hit ? `"${tiny(hit)}"` : NONE;
}
const cells = new WeakMap<object, Map<string, string>>();
/** The cell: what somebody wrote in goes first, then what it reads. Read once for each state of the talks. */
export function cellOf(s: StoreState, col: AiColumn, c: Contact): string { const own = col.said?.[c.id]; if (own !== undefined) return own; let m = cells.get(s.messages); if (!m) { m = new Map(); cells.set(s.messages, m); } const key = `${col.id}|${col.asks}|${c.id}|${c.lastActivityAt}|${c.notes?.length ?? 0}|${s.opportunities.length}|${s.invoices.length}|${s.appointments.length}`; let v = m.get(key); if (v === undefined) { v = readFor(s, col.asks, c); m.set(key, v); } return v; }
export const nameFor = (asks: string) => { const w = asks.trim().replace(/[?.!]+$/, '').replace(/^(please |a column |one |with |that says |that shows |show me |tell me |write )+/i, '').replace(/^(who|which (one|customers?|people)?) (has|have|is|are)\s+/i, '').replace(/^(what|when|how|where)('s| do| does| did| is| are)?( (they|he|she|the customer|customers|people))?\s+/i, (m) => (/next/.test(asks) ? '' : m)); const x = (w || asks).split(/\s+/).slice(0, 4).join(' '); return x.charAt(0).toUpperCase() + x.slice(1); };

/* ---------- colors ---------- */
export const TINTS: [hex: string, name: string][] = [['#fef0c7', 'Yellow'], ['#fee4e2', 'Red'], ['#d1fadf', 'Green'], ['#d1e0ff', 'Blue'], ['#ebe9fe', 'Purple'], ['#ffead5', 'Orange'], ['#fce7f6', 'Pink'], ['#eaecf0', 'Gray']];
export const tintNamed = (w: string) => TINTS.find(([, n]) => w.toLowerCase().includes(n.toLowerCase()))?.[0];
export const READY = ['owes us', 'late with the money', 'vip', 'quiet for 30 days', 'new this week', 'more than 20 points'];
/** Who fits the words. "more than 20 points" goes by the score, the rest by the words everybody uses for customers. */
export function fitting(s: StoreState, words: string): Contact[] { const w = words.trim(); if (!w) return []; const p = w.match(/(more|over|above|at least|less|under|below)?\s*(?:than )?(-?\d+)\s*(?:or (more|less) )?points/i); if (p) { const n = Number(p[2]), low = /less|under|below/i.test(`${p[1] ?? ''}${p[3] ?? ''}`), eq = /at least/i.test(p[1] ?? '') || !!p[3] || !p[1]; return s.contacts.filter((c) => { const x = scoreOf(s, c.id); return low ? (eq ? x <= n : x < n) : eq ? x >= n : x > n; }); } try { return crowd(s, w); } catch { return []; } }
let tints: { on: unknown[]; map: Map<ID, string> } | null = null;
/** The color of every customer who has one. The first rule that fits wins. */
export function tintsOf(s: StoreState): Map<ID, string> { const on = [s.colorRules, s.contacts, s.invoices, s.appointments, s.messages, s.scoreRules]; if (tints && tints.on.every((x, i) => x === on[i])) return tints.map; const map = new Map<ID, string>(); for (const r of s.colorRules as ColorRule[]) if (r.on) for (const c of fitting(s, r.words)) if (!map.has(c.id)) map.set(c.id, r.color); tints = { on, map }; return map; }
