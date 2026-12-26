/** Which automations he means, in his words: one, some or all of them. The commands and the pieces ask here, nowhere else. */
import { allSteps, TRIGGERS } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { StepKind, Workflow } from '@/types';
import { useCanvas } from '@/canvas/state';
import type { Ctx } from '@/assistant/types';
import { thing } from '@/tools/things';
import { choose } from '@/tools/which';
import { keptOf } from './kept';
import { usePlay } from './play';
import { inWords } from './words';

const S = useStore.getState, low = (v: unknown) => String(v ?? '').trim().toLowerCase().replace(/[.!?]+$/, '');
const bare = (q: string) => q.replace(/^(please\s+)?(the|that|this|those|these|my|our|all(?= the| my| of)|all of)\s+/, '').replace(/^(the|my|our|them)\s+/, '').replace(/\s*(rules?|workflows?|automations?)$/, '').trim();
/** The one that's open, or stood there last. */
export function openOne(l = S().workflows): Workflow | undefined { const s = S(), p = usePlay.getState(); return (useCanvas.getState().on ? l.find((w) => w.id === p.near) : undefined) ?? l.find((w) => w.id === p.open) ?? l.find((w) => s.focus?.kind === 'workflow' && w.id === s.focus.id); }

const DOES: [RegExp, StepKind[]][] = [[/\b(texts?|sms|messages?)\b/, ['sms', 'whatsapp']], [/\be-?mails?\b/, ['email']], [/\bwhats ?app/, ['whatsapp']], [/\btasks?\b/, ['task']], [/\binvoices?|bills?\b/, ['invoice']], [/\b(reviews?)\b/, ['review']], [/\btags?\b/, ['tag', 'untag']]];
const text = (w: Workflow) => `${w.name} ${w.trigger} ${(w.triggers ?? []).map((t) => `${t.label} ${TRIGGERS.find((x) => x.kind === t.kind)?.group ?? ''}`).join(' ')}`.toLowerCase();
const SAME: [RegExp, RegExp][] = [[/miss|pick(s|ed)? up/, /miss|picks? up/], [/remind|day before/, /remind|before|tomorrow/], [/appointment|calendar|visit/, /appointment|visit|calendar|tomorrow/], [/money|pay|bill|invoice|owe|late/, /invoice|bill|paid|late|money/], [/review|star/, /review|star/], [/quiet|follow|answer|price|estimate|quote/, /price|estimate|quote|answer|quiet|follow/], [/birthday/, /birthday/], [/website|form|sign/, /website|form|sign/]];

/** One piece of what he said: "the reminders", "whatever is off", "Missed call". */
function some(q: string, l: Workflow[]): Workflow[] {
  const s = S(), b = bare(q), named = l.filter((w) => low(w.name) === q || low(w.name) === b); if (named.length) return named; /* its own name goes before anything the words could mean: "It came broken" */ if (!b || /^(it|this|that|this one|that one|one)$/.test(b)) { const o = openOne(l); return o ? [o] : []; }
  if (/^(all|every|everything|everybody|each|any|both|them|those|these|all of (them|it)|whole)\b/.test(q) && !/\b(on|off|draft|that|which|with|about|for|in)\b/.test(q.replace(/^all of them|^all/, ''))) { const rest = bare(q.replace(/^(all|every|everything|each|any|both|them|those|these)( of)?( them| it)?\b/, '').trim()); if (!rest) return l; const f = some(rest, l); return f.length ? f : []; }
  if (/\b(switched off|off|drafts?|not (switched )?on|sleep)\b/.test(b)) return l.filter((w) => w.status === 'draft');
  if (/\b(switched on|on|published|running|live|active)\b/.test(b) && !/\bon (the|a) (web|phone)/.test(b)) return l.filter((w) => w.status === 'published');
  if (/^(new(est)?|last|latest)( (one|made))?$/.test(b)) return [...l].sort((x, y) => (y.createdAt ?? '').localeCompare(x.createdAt ?? '')).slice(0, 1);
  if (/\b(empty|broken|not finished|needs? (a )?(look|review))\b/.test(b)) return l.filter((w) => w.needsReview || !w.triggers?.length || !w.steps?.length);
  const n = b.match(/^(?:first|top)\s+(two|three|four|five|\d+)$/); if (n) return l.slice(0, ({ two: 2, three: 3, four: 4, five: 5 } as Record<string, number>)[n[1]] ?? Number(n[1]));
  const k = keptOf(s), dir = b.match(/\b(?:in|from) (?:the )?(?:folder )?["“]?([^"”]+?)["”]?(?: folder)?$/)?.[1], folder = dir && k.folders.find((f) => f.toLowerCase() === dir || f.toLowerCase().includes(dir)); if (folder) return l.filter((w) => k.of[w.id] === folder);
  const exact = l.filter((w) => w.name.toLowerCase() === b); if (exact.length) return exact; const part = l.filter((w) => w.name.toLowerCase().includes(b)); if (part.length) return part;
  const sends = b.match(/\b(?:sends?|with|has|have|makes?|asks? for|writes?)\b\s+(?:an?\s+)?(.+)$/)?.[1], kinds = sends && DOES.find(([re]) => re.test(sends))?.[1]; if (kinds) return l.filter((w) => allSteps(w.steps).some((x) => kinds.includes(x.kind)));
  const about = b.replace(/^.*\b(about|for|that|which|when|of)\b\s+/, ''), words = about.split(/\W+/).filter((x) => x.length > 2 && !/^(the|one|ones|and|that|goes?|out|with|customers?)$/.test(x)).map((x) => x.replace(/s$/, '')), hits = l.map((w) => ({ w, n: words.filter((x) => text(w).includes(x)).length })).filter((x) => x.n); if (hits.length) { const most = Math.max(...hits.map((x) => x.n)); if (most * 2 >= words.length) return hits.filter((x) => x.n === most).map((x) => x.w); /* half of what he said, at least: one word out of a long sentence is nobody's name */ }
  const like = SAME.find(([re]) => re.test(b)); return like ? l.filter((w) => like[1].test(text(w))) : [];
}
/** True when he means one of them: not "all", not "the reminders", not "A and B". */
export const oneOnly = (words: unknown) => { const q = low(words); return !q || (!/^(all|every|both|each|any|those|these|them|whatever|whichever)\b|\b(rules|workflows|automations|ones|drafts|reminders|everything|all of)\b|;|\band\b|\b(on|off)$/.test(q)); };

/** Everything he means, best first. Empty = there's none like that. `one` = he can only mean one of them. */
export function those(words: unknown, l = S().workflows, one = oneOnly(words)): Workflow[] {
  let q = low(words); const named = q ? l.filter((w) => low(w.name) === q) : []; if (named.length) return one ? named.slice(0, 1) : named; const but = q.match(/^(.*?)\s*,?\s*\b(?:but not|except(?: for)?|all but|besides|without|other than)\s+(.+)$/); const not = but ? those(but[2], l, false) : []; if (but) q = but[1].trim() || 'all';
  const cut = /;/.test(q) ? q.split(/\s*;\s*/) : l.some((w) => w.name.toLowerCase() === bare(q)) ? [q] : q.split(/\s*,\s*(?:and\s+)?|\s+and\s+(?:also\s+)?(?:the\s+)?/), whole = cut.length > 1 ? some(q, l) : [];
  const found = whole.length && cut.length > 1 && !/;/.test(q) && whole.some((w) => w.name.toLowerCase().includes(bare(q))) ? whole : cut.filter(Boolean).length ? cut.filter(Boolean).flatMap((x) => some(x, l)) : some('', l);
  let out = [...new Map(found.map((w) => [w.id, w])).values()].filter((w) => !not.includes(w)); if (!out.length && String(words ?? '').trim()) try { const y = choose(thing('rule')!, String(words), { store: S } as Ctx, l).rows as Workflow[]; out = y; one = false; } catch { /* there's none like that */ } if (!one || out.length < 2) return out;
  const words2 = bare(q).split(/\W+/).filter((x) => x.length > 2), score = (w: Workflow) => (w === openOne(l) ? 2 : 0) + words2.filter((x) => w.name.toLowerCase().includes(x.replace(/s$/, ''))).length * 10 + words2.filter((x) => inWords(w, S()).toLowerCase().includes(x)).length + (w.status === 'published' ? 1 : 0) + (w.show ? -3 : 0); return [...out].sort((x, y) => score(y) - score(x)).slice(0, 1);
}
