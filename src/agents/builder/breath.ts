/**
 * PEOPLE SAY IT ALL IN ONE BREATH: "We're a mortgage broker, there's nine of us, the files sit because the borrower didn't send the bank statements and nobody reminds him." What he does, how many they are and what bothers him
 * stand in one sentence. Here it's taken apart, and only what bothers him comes out, short and in his own words, so that it can be said back to him.
 */
import { knownHurt, short } from './helps';

/** Words between the words. */
const FILL = /\b(?:um+|uh+|you know|i mean|basically|actually|honestly|listen|look|believe me|(?:to|i'?ll|i'll) tell you the truth|the truth is|let me tell you|i can't (?:even )?tell you how (?:many times|often|much))\b,?\s*/gi;
/** "The main problem is": whatever comes behind it bothers him, that's sure. */
const SURE = /^(?:and |but |so )*(?:the|my|our) (?:main |biggest |real |only |big )?(?:problem|issue|trouble|headache|thing)(?: (?:we have|i have|by us|here|today))? is(?: that)?,?\s+|^(?:and |but )*what (?:bothers|kills|drives) (?:me|us)(?: \w+)? is(?: that)?,?\s+/i;
const WHO = "the|my|our|your|a|an|nobody|no one|everybody|everyone|somebody|someone|they|he|she|it|it's|i|i'm|i'll|we|we're|you|people|customers?|clients?|contractors?|tenants?|parents?|patients?|half|most|by the time|when|whenever|if|every|sometimes|then|there's|there|collecting|deliveries";
const CUT = new RegExp(`,\\s+(?:(?:and|but|so|then|because)\\s+)?|\\s+(?:and|but|so)\\s+(?=(?:then\\s+)?(?:${WHO})\\s+(?:\\S+\\s+){2})`, 'i');
const STARTS = new RegExp(`^(?:${WHO})\\b|^(?:all|in|at|on|last|this)\\b.*\\b(?:i|we|they|he|she|you|people|it)\\b|^\\w+(?: \\w+)? (?:is|are|was|were|gets?|goes|comes?)\\b`, 'i');
/** It hangs on what he said before it: "nobody reminds him", "half of it gets lost". */
const LEANS = /^(?:nobody|no one|they|he|she|it|half|then|i'm always|i am always|i have to|by the time|nothing)\b/i;
/** "Rent collection, I have a girl that does nothing else." */ const ALL_DAY = /\b(?:does|do|doing) nothing else\b|\ball day long\b|\bfull time just\b/i;
/** What he does and has is no trouble. */
const DOES = /^(?:(?:hi|hey|yeah|so|well|ok|okay|now|right now)[\s,]+)*(?:me and |it's a |it's an |there's |(?:i|we)(?:'m|'re| am| are| do| have| got| run| own| make| sell| import| manufacture| build| lease| fix| install| clean| rent| cater)\b)/i, BUT = /\b(?:nobody|never|always|can't|don't|didn't|doesn't|forg[eo]t|lose|losing|chasing|hard time|too (?:much|many|late|long))\b/i;
const long = (w: string) => w.trim().split(/\s+/).length;

/** One piece of what he said, and the word that ties it to the one before. */
interface Bit { w: string; tie: string }
function bits(line: string): Bit[] {
  const out: Bit[] = []; let tie = ''; const cut = new RegExp(`(${CUT.source})`, 'gi'); let at = 0;
  for (const m of line.matchAll(cut)) { const w = line.slice(at, m.index).trim(); if (w) out.push({ w, tie }); tie = m[0].match(/\b(?:and|but|so|because|then)\b/i)?.[0].toLowerCase() ?? ','; at = m.index! + m[0].length; } const rest = line.slice(at).trim(); if (rest) out.push({ w: rest, tie });
  return out.reduce((l: Bit[], x) => { const was = l[l.length - 1]; if (was && long(was.w) < 5 && /^(?:the|my|our) /i.test(was.w)) {
    /* "the tenants, they drive the super crazy" */ if (/^(?:they|he|she|it)\s/i.test(x.w)) { was.w = `${was.w} ${x.w.replace(/^\S+\s+/, '')}`; return l; }
    /* "the medical forms, half of them come the day before" */ const m = x.w.match(/^(half|most|some|all|none) of (?:them|it)\s+/i); if (m) { was.w = `${m[1]} of ${was.w} ${x.w.slice(m[0].length)}`; return l; } } l.push({ ...x }); return l; }, []);
}
/** The sentences in it that say what goes wrong, each at most seventeen words. */
export function breath(text: string): string[] {
  const out: string[] = [];
  for (const line of short(text).replace(FILL, '').split(/(?<=[.!?;])\s+/)) {
    if (/\?\s*$/.test(line)) continue; const l = bits(line.replace(/[.!;]+$/, ''));
    for (let i = 0; i < l.length; i++) {
      const sure = SURE.test(l[i].w), one = l[i].w.replace(SURE, '').replace(/^like\s+/i, ''); const next = l[i + 1]; if (next && ALL_DAY.test(next.w) && !DOES.test(one)) { out.push(`${one}, ${next.w}`); i++; continue; } if (DOES.test(one) && !BUT.test(one)) continue;
      const both = next && (!DOES.test(next.w) || BUT.test(next.w)) ? `${one}${next.tie === ',' ? ',' : ` ${next.tie}`} ${next.w}` : '', leans = !!next && (LEANS.test(next.w) || /\b(?:it|them)$/i.test(next.w));
      const joins = !!both && long(both) < 19 && long(one) > 2 && STARTS.test(one) && knownHurt(both) && (leans || (!knownHurt(next.w) && !knownHurt(one)) || (long(one) < 5 && !knownHurt(one)));
      /* "every shift is a headache, somebody doesn't show up": one thing, said twice */ const twice = !!both && next!.tie === ',' && long(both) < 12 && knownHurt(one) && knownHurt(next!.w);
      if (joins || twice) { out.push(both); i++; } else if (long(one) > 2 && long(one) < 19 && (sure || knownHurt(one))) out.push(one);
    }
  }
  return out;
}
