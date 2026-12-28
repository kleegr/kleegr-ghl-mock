/** What he told about himself. It lands on the card, and the moment it says what he does, all of Kleegr is that business. MIND keeps this file. */
import { fit, stopFit } from '@/assistant/fit';
import { openTrade, tradeFrom } from '@/assistant/ready';
import { door } from '@/data/industries/made/link';
import { madeOf } from '@/data/industries/made/now';
import { useStore } from '@/store/useStore';
import { atOnce } from '@/utils/atOnce';
import { mind } from '../mind';
import type { Him, Tool } from '../types';

interface Args { does?: string; sells?: string; size?: string; trouble?: string; uses?: string; name?: string; company?: string }
const clean = (s?: string, n = 80): string => { const t = String(s ?? '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim().slice(0, n); return t && !/^(?:none|unknown|n\/a|not (?:said|known)|\?+)$/i.test(t) ? t[0].toUpperCase() + t.slice(1) : ''; };
const each = (s?: string): string[] => String(s ?? '').split(/[,;]| and /).map((x) => clean(x, 40)).filter(Boolean);
const adds = (was: string[], more: string[], first = false): string[] => { const l = more.filter((x) => !was.some((y) => y.toLowerCase() === x.toLowerCase())); return (first ? [...l, ...was] : [...was, ...l]).slice(0, 5); };
export const tool: Tool<Args> = {
  name: 'learned', silent: 'said',
  description: 'He told you something about himself or his business. Only his own words, only what is new, and always beside your spoken answer. The moment you know what he does, call it: his whole Kleegr becomes that business. He is somebody else, or it was wrong: call it again with the right one.',
  parameters: { type: 'object', additionalProperties: false, properties: {
    does: { type: 'string', description: 'what kind of business, 2 to 5 plain words, as exact as he said it: "cell phone shop", not "retail shop"' }, sells: { type: 'string', description: 'things he named, with commas' }, size: { type: 'string', description: '"3 crew members", "2 stores"' },
    trouble: { type: 'string', description: 'what bothers him, 3 to 6 of his words' }, uses: { type: 'string', description: 'what he works with today' }, name: { type: 'string', description: 'his first name, only when he said it' }, company: { type: 'string', description: 'the name of his business, only when he said it' } } },
  async run(a, c) {
    const was = mind.him, does = clean(a.does, 60), h: Partial<Him> = {}, anew = !!does && !!was.does && was.does.toLowerCase() !== does.toLowerCase();
    if (does) h.does = does; if (clean(a.name, 30)) h.name = clean(a.name, 30); if (clean(a.company, 40)) h.company = clean(a.company, 40); if (clean(a.size, 40)) h.size = clean(a.size, 40);
    const sells = adds(anew ? [] : was.sells, each(a.sells)), t = clean(a.trouble, 60), uses = adds(was.uses, each(a.uses)); h.sells = sells; if (t) h.troubles = adds(was.troubles, [t], true); h.uses = uses; if (anew) { if (!h.size) h.size = ''; if (!t) h.troubles = []; }
    let did = 'it is on his card';
    if (does && (!was.does || anew || !was.trade)) {
      const x = tradeFrom(does), made = madeOf(x.key), company = h.company || (anew ? '' : was.company); if (company) door.put(company, x.key); stopFit(); if (made && !made.done) fit(made, { name: company, notes: sells, onDone: (ok) => { if (ok && mind.him.trade === x.key) mind.note(`his own things are written into his Kleegr now: ${first()}`); } });
      atOnce(() => { openTrade(x.key, company); }); h.trade = useStore.getState().plan.kit ?? x.key; await c.stands(500); did = `all of Kleegr is his now, a made-up one of his kind: ${x.label}. In it: ${first()}`;
    } else if (h.company && was.trade && h.company !== was.company) { door.put(h.company, was.trade); atOnce(() => { openTrade(was.trade, h.company); }); did = `his Kleegr is called ${h.company} now`; }
    mind.learn(h); return { ok: true, did, now: c.see() };
  },
};
/** What one finds in it, so that the mind says names that really stand there. */
const first = (): string => { const s = useStore.getState(), l = s.products.slice(0, 5).map((p) => p.name), o = s.opportunities.slice(0, 2).map((x) => x.name); return [l.length && `he sells ${l.join(', ')}`, o.length && `on his board ${o.join('; ')}`].filter(Boolean).join('. '); };
