/**
 * Ask for it and it comes (lane 9). He says it his own way ("the thing where they sign"), and that piece stands there: at once, without the brain. Below it stand
 * three words that lead on. "What else can it do?" = three good things he hasn't seen yet, never a list. leads.ts asks this first; what isn't sure goes to the brain.
 */
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { pieces } from '@/canvas/list';
import { canvas, useCanvas } from '@/canvas/state';
import { FEATURES, type Feature } from './table';
import { meant, ready } from './understand';

export type { Feature } from './table';
export const DEMO = 'Free demo', ELSE = 'Something else';
/** "What else can it do?", also when he only says "more". */
const MORE = /\b(what|anything|show me|got|is there|there'?s) (else|more)\b|\b(anything|something) else\W*$|\bwhat (all )?(can|does|could) (it|you|this|kleegr|this thing|the system) (all )?(do|have)\W*$|\bwhat do you (do|have|got)( here)?\W*$|\b(show|surprise) me (something|anything|more|around|what (you|it) (can|got|have|has)( do)?)?\W*$|^\W*(more|next|and\?*|another one|and now|what now|go on)\W*$/i;
/** An order with a name, a day or an amount in it: that's for the brain, it does it and the piece comes with it. */
const ORDER = /^(ok(ay)?,? |so |and |now |please |yeah,? )*(put|book|text|send|call|write|tell|make|add|move|change|cancel|give|mark|remind|ask|open|pull|take|find|show)\b|\b(can|could|would) you (put|book|text|send|call|write|tell|make|add|move|change|cancel|give|mark|remind|ask|open|pull|take|find|show)\b/i;
const DETAIL = /\$ ?\d|\b\d{1,2}(:\d\d)? ?(am|pm|o'?clock)\b|\b\d{2,}\b|\b(tomorrow|tonight|sunday|monday|tuesday|wednesday|thursday)\b/i;
const S = useStore.getState;
const named = (w: string) => { const t = ` ${w.toLowerCase().replace(/[^a-z ]/g, ' ')} `; return S().contacts.some((c) => c.lastName.length > 3 && t.includes(` ${c.lastName.toLowerCase()} `)) || S().users.some((u) => t.includes(` ${u.name.split(' ')[0].toLowerCase()} `)); };

/** What stood there already, and what was offered: by feature. */
const seen = new Set<string>(), offered = new Set<string>(); let who: unknown;
const of = (piece: string) => FEATURES.filter((f) => f.pieces[0] === piece || f.pieces.includes(piece));
function saw() { if (S().visitor !== who) { who = S().visitor; seen.clear(); offered.clear(); } for (const x of useCanvas.getState().stands) for (const f of of(x.name)) seen.add(f.key); }

/** Which piece that is today. near = the thing itself isn't built yet, this only comes close. */
function piece(f: Feature): { name: string; near: boolean } | undefined { const all = pieces(); for (const p of f.pieces) { if (p[0] === '@') return { name: p, near: false }; const near = p[0] === '~', name = near ? p.slice(1) : p; if (all.has(name)) return { name, near }; } return undefined; }
const built = (f?: Feature): f is Feature => { const p = f && piece(f); return !!p && !p.near && p.name[0] !== '@'; };
const by = (key: string) => FEATURES.find((f) => f.key === key);

/** The best ones first, for who stands there. Three of them, and each out of another corner. */
const GOOD: Record<'outside' | 'office' | 'store' | 'staffing', string[]> = {
  outside: ['phoneai', 'onway', 'sign', 'import', 'review', 'side', 'field_day', 'auto', 'owes', 'booking', 'claude', 'rights', 'ad', 'datein', 'fill', 'portal', 'chatai', 'page', 'stale', 'status', 'task', 'books', 'logo', 'social', 'form', 'weekaway'],
  office: ['phoneai', 'datein', 'sign', 'claude', 'import', 'booking', 'side', 'owes', 'chatai', 'portal', 'auto', 'ticket', 'rights', 'books', 'report', 'task', 'many', 'review', 'morning', 'ownlist', 'knows', 'stale', 'logo', 'form', 'weekaway'],
  store: ['phoneai', 'many', 'review', 'booking', 'store', 'chatai', 'status', 'side', 'import', 'social', 'owes', 'auto', 'ad', 'chatbox', 'logo', 'claude', 'rights', 'datein', 'page', 'task', 'event', 'clock', 'books', 'staff', 'weekaway'],
  staffing: ['fill', 'phoneai', 'import', 'side', 'ownlist', 'auto', 'owes', 'claude', 'datein', 'sign', 'rights', 'stale', 'books', 'task', 'chatai', 'form', 'review', 'staff', 'morning', 'logo', 'weekaway'],
};
const KIND: Record<string, keyof typeof GOOD> = { staffing: 'staffing', insurance: 'office', accounting: 'office', 'law-firm': 'office', mortgage: 'office', 'real-estate': 'office', 'medical-dental': 'office', 'property-management': 'office', retail: 'store', 'e-commerce': 'store', 'salon-spa': 'store', restaurant: 'store' };
const good = () => GOOD[KIND[nowIndustry()?.key ?? ''] ?? 'outside'].map((k) => by(k)).filter(built);
/** n of them he hasn't seen, none from a corner that's in `not` already. */
function pickOut(n: number, not: string[] = []): Feature[] {
  saw(); const areas = new Set(not), out: Feature[] = [], l = good(), fresh = l.filter((f) => !seen.has(f.key)), left = fresh.filter((f) => !offered.has(f.key)), rest = FEATURES.filter((f) => built(f) && !seen.has(f.key) && !offered.has(f.key) && !l.includes(f));
  const take = (from: Feature[], other: boolean) => { for (const f of from) if (out.length < n && !out.includes(f) && !(other && areas.has(f.area))) { areas.add(f.area); out.push(f); } };
  take(left, true); take(left, false); take(rest, true); take(rest, false); take(fresh, false); take(l, false); return out;
}

export const asks = {
  ready,
  /** The feature he means, when it's sure and stands in the code. */
  hears(words: string): Feature | undefined { if (ORDER.test(words) && (DETAIL.test(words) || named(words))) return undefined; const m = meant(words), f = m.sure ? by(m.keys[0]) : undefined; return f && piece(f) ? f : undefined; },
  /** Not sure: the three it could be. For when there's nobody to ask, the internet is away. */
  maybe(words: string): Feature[] { return meant(words).keys.map(by).filter((f): f is Feature => !!f && !!piece(f)).slice(0, 3); },
  /** "What else can it do?" */
  else: (words: string) => MORE.test(words),
  /** Three good things he hasn't seen yet, by the words he can press. */
  three(): string[] { const l = pickOut(3); l.forEach((f) => offered.add(f.key)); return l.map((f) => f.name); },
  /** What fits below the one that stands there: two that lead on, and a door. */
  after(f?: Feature): string[] {
    saw(); const out: Feature[] = []; let k = f?.next; for (let i = 0; i < 8 && k && !out.length; i++) { const n = by(k); if (n && built(n) && !seen.has(n.key) && n !== f) out.push(n); k = n?.next; }
    out.push(...pickOut(2 - out.length, [...(f ? [f.area] : []), ...out.map((x) => x.area)]).filter((x) => !out.includes(x))); return [...out.slice(0, 2).map((x) => x.name), seen.size >= 3 && seen.size % 2 ? DEMO : ELSE];
  },
  named: (say: string) => FEATURES.find((f) => f.name === say), of: (p: string) => of(p)[0], key: by,
  /** What's said before it comes. Nothing, when only something near it comes. */
  says: (f: Feature) => (piece(f)?.near ? '' : f.say),
  /** It comes, big and alone. */
  async show(f: Feature): Promise<boolean> { const p = piece(f); if (!p || p.name[0] === '@') return false; saw(); seen.add(f.key); try { return (await canvas.show(p.name)).ok; } catch { return false; } },
  /** The command behind it, when it's no piece: "take that back". */
  does: (f: Feature) => { const p = piece(f)?.name; return p?.[0] === '@' ? p.slice(1) : ''; },
  /** For ASKED.md and the check: which piece would come. */
  piece: (f: Feature) => piece(f),
};
if (typeof window !== 'undefined') Object.assign(window, { klAsks: asks });
