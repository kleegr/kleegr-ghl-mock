/**
 * "Call Klein and ask if tomorrow at 9 is good": what's really said on the phone then. "Is tomorrow at 9 good for you?" And "tell him his estimate is ready" is "Your estimate is ready."
 * What it can't turn around it asks in a way that's always right: "I wanted to ask if ...". Only what the call is about ("the estimate") is no sentence, then the call finds its own words (people/reasons.ts).
 */
import { openLine } from '@/data/hours';
import { toHim } from './order';

const up = (t: string) => t.replace(/^./, (x) => x.toUpperCase()), end = (t: string, by: string) => (/[.!?]$/.test(t) ? t : `${t}${by}`), base = (v: string) => (v === 'has' ? 'have' : v === 'does' ? 'do' : v === 'goes' ? 'go' : v.replace(/(?<=ch|sh|ss|x)es$/, '').replace(/ies$/, 'y').replace(/s$/, ''));
const HE = '(?:he|she|they)', GOOD = /^(?:good|ok(?:ay)?|fine|better|all right|alright|possible|convenient)$/i;
/** He, and a word that does something: "he wants to come" asked to his face. `w`: "when", "what time", or nothing. */
function toFace(t: string, w = ''): string | undefined {
  const m = t.match(new RegExp(`^${HE}(?:'s| is| are)( .+)$`, 'i')); if (m) return `${w} are you${m[1]}`;
  const n = t.match(new RegExp(`^${HE} (can|could|will|would|should|did)( .+)?$`, 'i')); if (n) return `${w} ${n[1].toLowerCase()} you${n[2] ?? ''}`;
  const o = t.match(new RegExp(`^${HE} (got|received|saw|sent|paid|signed|found|had|made|\\w+ed)( .+)?$`, 'i')); if (o) return /^(?:got|received|saw|sent|had|made|found)$/i.test(o[1]) ? `${w} did you ${({ got: 'get', received: 'receive', saw: 'see', sent: 'send', had: 'have', made: 'make', found: 'find' } as Record<string, string>)[o[1].toLowerCase()]}${o[2] ?? ''}` : `${w} have you ${o[1]}${(o[2] ?? '').replace(/^ already\b/i, '')}`;
  const p = t.match(new RegExp(`^${HE} (?:still )?([a-z]+s|need|want|have|come)( .+)?$`, 'i')); return p ? `${w} do you ${/ still /i.test(t) ? 'still ' : ''}${base(p[1].toLowerCase())}${p[2] ?? ''}` : undefined;
}
/** What our side says on the phone, when he said what to ask or to tell. */
export function saysFor(about: string): string | undefined {
  let t = about.trim().replace(/^["\u201c]+|["\u201d]+$/g, '').replace(/^(?:please |just )?(?:to )?(?:ask|check|find out|see)(?: with)?(?: (?:him|her|them))?(?= (?:if|whether|when|what|where|who|how|why)\b) /i, '').replace(/^(?:please |just )?(?:to )?(?:tell|let|say)(?: to)?(?: (?:him|her|them))?(?: know)?(?: that)? /i, '').replace(/^that /i, '').trim(); if (!t) return undefined;
  if (/^["\u201c]/.test(about.trim()) || /\?$/.test(t)) return end(up(t), '.'); let m: RegExpMatchArray | null; t = t.replace(/[.\s]+$/, '');
  if ((m = t.match(/^(?:if|whether) (.+)$/i))) {
    const x = m[1], f = toFace(x); if (f) return end(up(toHim(f.trim())), '?'); const n = x.match(/^(we|i) (can|could|should|may) (.+)$/i); if (n) return end(up(toHim(`${n[2].toLowerCase()} ${n[1] === 'i' ? 'I' : n[1].toLowerCase()} ${n[3]}`)), '?');
    const k = x.match(/^(.+?) (?:works?|is working)(?: for (?:him|her|them))?$/i); if (k) return `Does ${k[1]} work for you?`;
    const b = x.match(/^((?:(?!\b(?:is|are|was|were)\b).)+) (is|are|was|were) (.+?)(?: (?:for|with) (?:him|her|them))?$/i); if (b) return end(up(toHim(`${b[2].toLowerCase()} ${b[1]} ${b[3]}`)) + (GOOD.test(b[3]) ? ' for you' : ''), '?'); return `I wanted to ask if ${toHim(x)}.`;
  }
  if ((m = t.match(/^(when|where|why|how(?: (?:much|many|long|soon|often|big|old)(?: \w+)?)?|what(?: (?:time|day|kind|size|color)(?: of \w+)?)?|who|which \w+) (.+)$/i))) { const f = toFace(m[2], m[1]); return f ? end(up(toHim(f)), '?') : `I wanted to ask ${m[1].toLowerCase()} ${toHim(m[2])}.`; }
  return t.split(' ').length > 2 && /\b(?:is|are|was|were|has|have|had|can|can't|will|won't|came|come|comes|we're|we'll|we|he|she|they|i|i'm|needs?|wants?|owes?|should|must|don't|doesn't|didn't|isn't|aren't|there's|it's)\b/i.test(t) ? end(up(toHim(t)), '.') : undefined;
}

/** They ask something back on the phone: a straight answer, and never past it. What it doesn't know it says, and somebody writes. */
const BACK: [RegExp, string][] = [
  [/how long is that good/i, 'It\'s good for thirty days.'], [/who comes/i, 'Somebody from our team, about an hour. You get a text with the name before.'], [/how long|be longer/i, 'About an hour, and we call before we come.'], [/change the day/i, 'No, the day stays the same.'], [/go through|sure (?:this time|now)|is (?:it|that) sure/i, 'Yes, it stands here in front of me.'], [/back on my card/i, 'Three to five days, and then it stands there.'],
  [/receipt/i, 'Yes, it comes by email in a minute.'], [/send me the paper|in writing|copy/i, 'Yes, I send you the link by text, right now.'], [/include everything|in the price/i, 'Yes, everything is in it. You have it in writing.'], [/price change/i, 'A little, and you get it in writing before.'], [/bring/i, 'Only yourself. The rest is here.'], [/same place/i, 'Yes, the same place.'], [/water or power|which side/i, 'We look at it when we\'re there.'],
  [/color/i, 'Yes, the one you picked.'], [/one enough/i, 'Yes, one is enough.'], [/other day|instead|in the morning/i, 'There is. I send you two hours by text, and you pick one.'], [/when (?:could|will|can|is)|^when\?/i, 'This week. You get the exact hour by text.'], [/what comes next/i, 'We do our part, and you hear from us the same day.'], [/how much|cost|price/i, 'You get the price in writing, before anything starts.'], [/^(?:good, )?(?:and )?you\?/i, 'Very good, thank you.'],
];
export function backTo(q: string, a: { hours: Parameters<typeof openLine>[0] }): string { const w = q.split(/(?<=[.!?])\s+/).filter((x) => /\?$/.test(x)).pop()?.replace(/^(?:one question: |about )/i, '') ?? ''; return !w ? '' : /how late|are you open|when do you (?:open|close)/i.test(w) ? `We're open ${openLine(a.hours)}.` : BACK.find(([r]) => r.test(w))?.[1] ?? 'I ask the office, and you get a text in a minute.'; }
