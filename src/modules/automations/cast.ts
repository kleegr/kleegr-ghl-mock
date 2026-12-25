/** Which automation he means, and with whom it's tried: somebody it could really happen to. */
import { useStore } from '@/store/useStore';
import type { Contact, ID, Workflow } from '@/types';
import { wants } from './play';
import { wentOut } from './words';
import { STEP_LABEL } from '@/data/rules';

const S = useStore.getState;
/** Who stands on the next day of that list: the ones who get it first. `ahead`: only whom that text still reaches in time, 60 days before is 60 days before. */
export function nextOnes(w: Workflow, s = S(), inTime = false): { ids: ID[]; day: string } | undefined {
  const t = w.triggers?.find((x) => x.kind === 'list.date' && x.only); if (!t) return undefined;
  for (const l of s.lists) {
    const f = l.fields.find((x) => x.type === 'date' && x.name === t.only), who = l.fields.find((x) => x.type === 'customer'); if (!f || !who) continue; const said = l.fields.find((x) => x.name === 'Said');
    const from = Date.now() + (inTime ? (t.minutes ?? 0) * 6e4 : 0), ahead = l.rows.filter((r) => +new Date(String(r.values[f.id])) > from && (!said || r.values[said.id] === 'Yes')).sort((a, b) => +new Date(String(a.values[f.id])) - +new Date(String(b.values[f.id]))); if (!ahead.length) continue;
    const day = String(ahead[0].values[f.id]).slice(0, 10); return { ids: [...new Set(ahead.filter((r) => String(r.values[f.id]).slice(0, 10) === day).map((r) => String(r.values[who.id])))], day: new Date(`${day}T12:00`).toLocaleDateString('en-US', { weekday: 'long' }) };
  }
  return undefined;
}

/** `rather`: the one it was about last. When it could happen to him it's him, else the one it fits best. */
export function somebody(w: Workflow, rather?: ID): Contact {
  const s = S(), t = w.triggers?.[0], kind = t?.kind ?? '', low = Number(`${t?.only ?? ''} ${t?.label ?? ''}`.match(/\b[1-4]\b/)?.[0] ?? 0), now = Date.now(), ok = (id?: ID) => s.contacts.some((c) => c.id === id && !c.dnd), best = (l: ID[]) => (rather && l.includes(rather) ? rather : l.find(ok));
  const stage = kind === 'deal.stage' ? s.pipelines.flatMap((p) => p.stages).find((x) => x.name.toLowerCase() === (t?.only ?? '').toLowerCase())?.id : undefined, deals = s.opportunities.filter((o) => o.status === 'open' && ok(o.contactId));
  const id = stage ? best(deals.filter((o) => o.stageId === stage).sort((a, b) => +new Date(a.updatedAt ?? a.createdAt) - +new Date(b.updatedAt ?? b.createdAt)).map((o) => o.contactId))
    : kind.startsWith('estimate') ? best(s.estimates.filter((e) => e.status === 'sent').map((e) => e.contactId))
      : kind.startsWith('invoice') ? best(s.invoices.filter((v) => v.status === 'overdue' || v.status === 'sent').sort((a, b) => Number(b.status === 'overdue') - Number(a.status === 'overdue')).map((v) => v.contactId))
        : kind.startsWith('appointment') ? best(s.appointments.filter((x) => x.status === 'confirmed' && !x.blocked && +new Date(x.startTime) > now + (t?.minutes ?? 0) * 6e4 && !s.appointments.some((y) => y.contactId === x.contactId && y.status === 'confirmed' && +new Date(y.startTime) > now && +new Date(y.startTime) < +new Date(x.startTime))).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)).map((x) => x.contactId))
          : /^review/.test(kind) && low ? best(s.reviews.filter((x) => x.contactId && x.rating <= Math.max(3, low)).sort((x, y) => Math.abs(x.rating - low) - Math.abs(y.rating - low)).map((x) => x.contactId!))
            : best((nextOnes(w, s, true) ?? nextOnes(w))?.ids ?? []);
  return s.contacts.find((c) => c.id === (id ?? (ok(rather) ? rather : undefined))) ?? s.contacts.find((c) => !c.dnd) ?? s.contacts[0];
}

const ABOUT: [RegExp, RegExp][] = [
  [/miss|pick(s|ed)? up|nobody (picks|answers)/i, /^call\.missed/], [/\b(price|estimate|quote|quiet|disappear|no answer|follow)/i, /^(deal\.stage|estimate\.sent)/], [/\b(bill|invoice|money|owe|late|pay)/i, /^invoice\.overdue/],
  [/\b(before|remind|tomorrow|appointment|show)/i, /^(appointment\.before|list\.date)/], [/\b(sign(s|ed)? up|website|form)/i, /^form/], [/\b(review|stars?)\b/i, /^(appointment\.done|job|review)/], [/\b(writes?|text|message)\b/i, /^message/],
];
/** How well three boxes of it tell the story: it starts, it waits, a text goes out. */
function tells(w: Workflow): number {
  const t = w.triggers?.[0], [a, b] = w.steps ?? [], waits = (x?: { kind: string; minutes?: number }) => !!x?.kind.startsWith('wait'), says = (x?: { kind: string }) => !!x && wentOut(STEP_LABEL[x.kind as keyof typeof STEP_LABEL]); if (!a) return -9;
  return (w.status === 'published' ? 4 : 0) + (waits(a) && says(b) ? ((a.minutes ?? 0) >= 1440 && (a.minutes ?? 0) <= 10080 ? 12 : 6) : says(a) && waits(b) ? (!wants(a.text) ? 3 : (b.minutes ?? 0) >= 1440 ? 7 : 5) : t?.minutes && says(a) ? (b ? 6 : 5) : 0) + (/^(deal\.stage|estimate)/.test(t?.kind ?? '') && waits(a) ? 3 : 0) + (w.show ? -4 : 0);
}
/** "Estimate, no answer", "the missed call one", "the price". Without a word: the one that shows it best. */
export function ruleFor(words?: unknown): Workflow | undefined {
  const l = [...S().workflows].sort((a, b) => tells(b) - tells(a)), q = String(words ?? '').trim().toLowerCase().replace(/^(the|a|an|my|that|this) /, '').replace(/ (rule|automation|workflow)$/, ''); if (!q) return l[0];
  const same = l.find((w) => w.id === words) ?? l.find((w) => w.name.toLowerCase() === q) ?? (/\s/.test(q) ? l.find((w) => w.name.toLowerCase().includes(q)) : undefined); if (same) return same;
  const kind = ABOUT.find(([re]) => re.test(q))?.[1], hit = kind && l.find((w) => w.triggers?.some((t) => kind.test(t.kind))); if (hit) return hit;
  const parts = q.split(/\W+/).filter((x) => x.length > 3), near = l.map((w) => ({ w, n: parts.filter((x) => `${w.name} ${w.trigger}`.toLowerCase().includes(x.replace(/s$/, ''))).length })).sort((a, b) => b.n - a.n)[0]; return near?.n ? near.w : undefined;
}
