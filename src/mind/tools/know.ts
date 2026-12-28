/** What Kleegr can and can't, how long, how safe, what it works with: only what stands in the cards (src/know). MIND keeps this file, FACTS the facts. */
import { several, type Card } from '@/know';
import type { Tool } from '../types';

const HAS: Record<Card['has'], string> = { yes: 'yes, it is there', first: 'yes, after one thing is set up for him', switch: 'yes, our team switches it on', plan: 'yes, as an extra on some plans', soon: 'not yet', build: 'not by itself, our team can build it for him', no: 'no' };
/** For our own list "asked, and we didn't know" (END). */ const tellsOurs = () => (globalThis as { klAfter?: { missed?(k: 'no' | 'team'): void } }).klAfter?.missed?.('team');
export const tool: Tool<{ about: string }> = {
  name: 'know', description: 'Before you say what Kleegr can or cannot do, what it works with, how long it takes, how safe it is, what it is. Gives you the facts.',
  parameters: { type: 'object', additionalProperties: false, required: ['about'], properties: { about: { type: 'string', description: 'his question, whole, in his words' } } },
  async run({ about }, c) {
    const l = several(String(about ?? ''), 3), top = l[0]?.s ?? 0, facts = l.filter((x) => x.s > top * 0.6).flatMap((x) => [`${x.c.name}: ${HAS[x.c.has]}. ${x.c.say}`, ...(x.c.limits ? [`But: ${x.c.limits}`] : [])]).slice(0, 5), at = l.find((x) => x.c.at && x.c.has !== 'no')?.c.at;
    return facts.length ? { ok: true, did: 'looked it up', facts, ...(at ? { say: `one sees it on ${at}` } : {}), now: c.see() }   : (tellsOurs(), { ok: false, why: 'nothing is written about that: our team right here knows it', now: c.see() });
  },
};
