/** What Kleegr can and can't, how long, how safe, what it works with: only what stands in the cards (src/know). MIND keeps this file, FACTS the facts. */
import { several, type Card } from '@/know';
import type { Tool } from '../types';

/** "What", "how", "who": no is no answer to that. */ const OPEN = /^\W*(?:(?:so|ok(?:ay)?|and|but|well|hey|hi|yes|yeah|no|now)[\s,]+)*(?:what|how|who|where|when|why|which)\b/i;
const HAS: Record<Card['has'], string> = { yes: 'yes, it is there', first: 'yes, after one thing is set up for him', switch: 'yes, our team switches it on', plan: 'yes, as an extra on some plans', soon: 'not yet', build: 'not by itself, our team can build it for him', no: 'no' };
/** For our own list "asked, and we didn't know" (END). */ const tellsOurs = () => (globalThis as { klAfter?: { missed?(k: 'no' | 'team'): void } }).klAfter?.missed?.('team');
export const tool: Tool<{ about: string }> = {
  name: 'know', description: 'Before you say what Kleegr can or cannot do, what it works with, how long it takes, how safe it is, what it is. Gives you the facts. Not for "how does it work" or "what is this about": that is story.',
  parameters: { type: 'object', additionalProperties: false, required: ['about'], properties: { about: { type: 'string', description: 'his question, whole, in his words' } } },
  async run({ about }, c) {
    if (/^\W*(?:so |and |but |okay |well )*how (?:does|do|would|will) (?:it|this|that|kleegr|all this|the system|they)(?: all)? work\W*$/i.test(String(about ?? ''))) return { ok: false, why: 'that wants to be seen, not told', instead: 'story start', now: c.see() };
    const l = several(String(about ?? ''), 3), top = l[0]?.s ?? 0, facts = l.filter((x) => x.s > top * 0.6).flatMap((x) => [`${x.c.name}: ${HAS[x.c.has]}. ${x.c.say}`, ...(x.c.limits ? [`Only when he asks for exactly that: ${x.c.limits}`] : [])]).slice(0, 5), at = l.find((x) => x.s > top * 0.8 && x.c.at?.startsWith('/') && x.c.has !== 'no')?.c.at;
    /* he asks about it, so he sees it: the page opens right here, nobody has to call another tool for it */ if (facts.length && at) await c.go(at).catch(() => undefined);
    return facts.length ? { ok: true, did: at ? 'looked it up, and the page for it stands there' : 'looked it up', facts, then: OPEN.test(String(about)) ? 'The answer first, in one short sentence.' : 'Yes or no is your first word, then one short sentence.', now: c.see() } : (tellsOurs(), { ok: false, why: 'nothing is written about that: our team right here knows it', now: c.see() });
  },
};
