/**
 * The second and the third change of the same rule (CHECK, Dec 27, 5:25 AM). What he takes back goes and the rest stays whole; what's missing after a change is asked about, never called done;
 * "stop the minute he renews" stands before everything that comes after a wait. `node scripts/check-keeps.mjs`.
 */
import { Problem } from '@/assistant/types';
import { minutesIn } from '@/data/rules';
import { newId } from '@/store/base';
import type { Step } from '@/types';

/** One box in half a line, for a question back. */
const line1 = (x: Step): string => { const t = (x.text ?? '').trim(); return `${(x.name || x.label || x.kind).toLowerCase()}${t ? ` "${t.length > 60 ? `${t.slice(0, 57)}...` : t}"` : ''}`; };
export const every = (l: Step[]): Step[] => l.flatMap((x) => [x, ...every(x.yes ?? []), ...every(x.no ?? [])]);
const waits = (x: Step) => x.kind.startsWith('wait'), deed = (x: Step) => x.kind !== 'if' && !waits(x) && x.kind !== 'stop';

/** "remove it", "take that back", "forget the factory thing": that takes something out, whatever the order is called. The rest of it says which. */
export function takesBack(words: string): { which: string } | undefined {
  const q = words.trim().toLowerCase().replace(/[.!]+$/, '').replace(/^(?:please |ok(?:ay)?,? |no,? |actually,? |you know what,? )+/, ''); if (!q) return undefined; if (/^(?:gone|out|nothing|none|no longer|not any ?more|no more|away)$/.test(q)) return { which: '' };
  const m = q.match(/^(?:remove|delete|forget(?: about)?|drop|cancel|undo|scrap|lose|skip|leave out|leave|take out|take away|take|get rid of|never ?mind)\b\s*(.*)$/); if (!m) return undefined;
  const rest = m[1].replace(/\s*\b(?:out|away|off|back|again|altogether|completely)$/, '').replace(/^(?:the|that|this|my|it|them)\b\s*/, '').replace(/^(?:whole )/, '').replace(/^(?:thing|part|bit|rule|exception|case|if|condition|question|step|one|about|with|for)s?\b\s*/, '').replace(/\s*\b(?:thing|part|bit|exception|case|condition|question|step|stuff|business)s?$/, '').trim();
  if (rest.split(/\s+/).filter(Boolean).length > 5) return undefined; return { which: rest };
}
/** Is that something this rule has, or only "that"? "Delete all my campaigns" is an order of its own. */
export const inIt = (w: { steps?: Step[]; triggers?: { label: string }[] } | undefined, words: string): boolean => { const b = takesBack(words); if (!b || !w) return false; if (!b.which) return true; const t = `${(w.triggers ?? []).map((x) => x.label).join(' ')} ${every(w.steps ?? []).map((x) => `${x.label} ${x.text ?? ''} ${x.name ?? ''} ${x.test?.value ?? ''} ${(x.tests ?? []).map((y) => y.value ?? '').join(' ')}`).join(' ')}`.toLowerCase(); return !/^(?:all|every|everything|each|any)\b/.test(b.which) && b.which.split(/\W+/).filter((y) => y.length > 2 && !/^(?:the|and|for|with|all|my|our|his|her|from)$/.test(y)).some((y) => new RegExp(`\\b${y.replace(/s$/, '')}`).test(t)); };
/** The question goes, the way everybody goes stays: "it's a factory: call him, otherwise a text" becomes the text; "only for new ones" becomes everybody. */
export function unasked(l: Step[], id: string): { steps: Step[]; stays: Step[] } | undefined {
  const i = l.findIndex((x) => x.id === id); if (i >= 0) {
    const x = l[i], yes = x.yes ?? [], no = x.no ?? [], not = !!x.test?.not || /^(?:it's not|not |isn't|he isn't|nobody|it's no )/i.test(x.label ?? ''), others = l.some((y, j) => j !== i && deed(y)), stays = yes.length && no.length ? (not ? yes : no) : no.length ? no : others ? [] : yes;
    return { steps: [...l.slice(0, i), ...stays, ...l.slice(i + 1)], stays };
  }
  for (const [j, x] of l.entries()) for (const b of ['yes', 'no'] as const) { const r = unasked(x[b] ?? [], id); if (r) return { steps: l.map((y, n) => (n === j ? { ...y, [b]: r.steps } : y)), stays: r.stays }; }
  return undefined;
}
/** "Stop the minute he renews", written as the last box: it stops nothing there. It belongs in front of everything that comes after a wait. */
export function stopsInTime(l: Step[]): Step[] {
  const last = l[l.length - 1], rest = l.slice(0, -1), only = (x?: Step) => !!x && x.kind === 'if' && !!x.yes?.length && x.yes.every((y) => y.kind === 'stop') && !x.no?.length; if (!only(last) || !rest.some(waits)) return l;
  const copy = (): Step => ({ ...last, id: newId('st'), yes: [{ ...last.yes![0], id: newId('st') }] }), out: Step[] = []; let first = true;
  for (const [i, x] of rest.entries()) { out.push(x); if (waits(x) && rest[i + 1] && !waits(rest[i + 1]) && !(rest[i + 1].kind === 'if' && rest[i + 1].label === last.label)) { out.push(first ? last : copy()); first = false; } }
  return first ? l : out;
}
/** What stood there and is gone in the new writing. */
export const goneIn = (was: Step[], next: Step[]): Step[] => {
  const now = every(next).filter(deed), left = [...now], key = (x: Step) => `${x.kind} ${(x.text ?? '').trim().toLowerCase()}`, open = every(was).filter(deed).filter((x) => { const i = left.findIndex((y) => key(y) === key(x)); if (i >= 0) left.splice(i, 1); return i < 0; });
  return open.filter((x) => { const i = left.findIndex((y) => y.kind === x.kind); /* another text in its place is a change, and nothing lost */ if (i >= 0) left.splice(i, 1); return i < 0; });
};
/** His own word takes something out, or puts one thing in the place of another. */
const OUT = /\b(?:forget|remove|delete|drop|without|no more|any ?more|instead|rather|only|just|stop|don'?t|do not|never|skip|leave (?:out|it out|that out)|take (?:out|off|away|back|it|that|the)|cancel|not (?:an?|the|any)|simpler?|shorter|from scratch|start over|enough)\b/i;
export function nothingLost(was: Step[], next: Step[], said: string, sure: boolean): void {
  const l = goneIn(was, next); if (!l.length || !said || sure || OUT.test(said.replace(/\u2019/g, "'"))) return;
  throw new Problem(`A change writes the whole rule again, and in this one ${l.length === 1 ? 'is something' : `are ${l.length} things`} missing that ${l.length === 1 ? 'was' : 'were'} there: ${l.slice(0, 3).map(line1).join('; ')}. He didn't take ${l.length === 1 ? 'that' : 'those'} out. Write it again with everything that stood there and the new one next to it: an {"if"} with both ways, "yes" for the one and "no" for the other. When it has its own day or its own start, it's a rule of its own: a new name and no "change".`);
}
/** "90 days before a home lease ends, or 180 before a store's": one rule has one day. */
const SPAN = /\b(\d+|an?|one|two|three|four|five|six|ten|thirty|sixty|ninety|a hundred(?: and (?:twenty|eighty))?) (?:hours?|days?|weeks?|months?) (?:before|after|ahead)\b/gi;
export function oneDay(when: string): void { const l = [...when.matchAll(SPAN)].map((x) => x[0].toLowerCase()); if (new Set(l).size > 1 && /\bor\b|\band\b|;|,/.test(when)) throw new Problem(`"${when}" are two times, and a rule has one. Leave the one that stands there as it is, and write the other time as a rule of its own: a new name, no "change", and an {"if"} for whom it's meant.`); }
/** "When a store skips two weeks: wait two weeks, then call": the start already waited. The same span right behind it goes, or he'd call after four. */
export function onceOnly(l: Step[], when: string): { steps: Step[]; span?: number } {
  const m = when.match(/\b((?:\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fourteen|thirty|sixty|ninety) (?:hours?|days?|weeks?|months?))\b(?! (?:before|after|ahead|from|later|notice))/i), span = m && !/\bevery $/i.test(when.slice(0, m.index)) ? minutesIn(m[1]) : undefined; if (!span) return { steps: l };
  let hit = false; const front = (x: Step[]): Step[] => { const a = x[0]; if (!a) return x; if (a.kind === 'wait' && a.minutes === span && !a.until && !a.window && !a.test && !a.before && x.length > 1) { hit = true; return x.slice(1); } return a.kind === 'if' ? [{ ...a, yes: front(a.yes ?? []), no: front(a.no ?? []) }, ...x.slice(1)] : x; }, steps = front(l); return { steps, span: hit ? span : undefined };
}
/** A rule whose only deed is "stop" does nothing: it guards no other rule. */
export function doesSomething(l: Step[]): void { if (l.length && !every(l).some(deed) && every(l).some((x) => x.kind === 'stop')) throw new Problem("That rule would do nothing: \"stop\" only ends this one rule, it holds back nobody else's messages or work. Say in \"tell\" in one honest sentence what one rule can't do, and build the part that can be done: an {\"if\"} in front of the message itself, or a word to him when it happens."); }
/** Switched on only when he says so. */
export const saysOn = (said: string): boolean => !said || /\b(?:on|live|start|activate|go|yes|yep|yeah|sure|ok(?:ay)?|do it|run|publish|turn|switch|let'?s|use it|perfect|great)\b/i.test(said);
