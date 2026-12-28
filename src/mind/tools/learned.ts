/** What he told about himself. It lands on the card, and the moment it says what he does, all of Kleegr is that business. MIND keeps this file. */
import { fit, stopFit } from '@/assistant/fit';
import { openTrade } from '@/assistant/ready';
import { door } from '@/data/industries/made/link';
import { madeOf } from '@/data/industries/made/now';
import { useStore } from '@/store/useStore';
import { atOnce } from '@/utils/atOnce';
import { visitor } from '@/agents';
import { beside } from '@/agents/profile/card';
import { talks } from '@/agents/profile/talk';
import { bare, goodsIn, mayTurn, storeOf, tradeFor, vague } from '@/agents/profile/whose';
import { industryOf } from '@/data/industries';
import { mind, useMind } from '../mind';
import type { Him, Tool, ToolCtx } from '../types';

interface Args { how?: string; does?: string; sells?: string; size?: string; trouble?: string; uses?: string; name?: string; company?: string }
const clean = (s?: string, n = 80): string => { const t = String(s ?? '').replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim().slice(0, n); return t && !/^(?:none|unknown|n\/a|not (?:said|known)|\?+)$/i.test(t) ? t[0].toUpperCase() + t.slice(1) : ''; };
const each = (s?: string): string[] => String(s ?? '').split(/[,;]| and /).map((x) => clean(x, 40)).filter(Boolean);
const adds = (was: string[], more: string[], first = false): string[] => { const l = more.filter((x) => !was.some((y) => y.toLowerCase() === x.toLowerCase())); return (first ? [...l, ...was] : [...was, ...l]).slice(0, 5); };
export const tool: Tool<Args> = {
  name: 'learned', silent: 'said',
  description: 'He told you something about himself or his business. Only his own words, only what is new. At once and without a word, together with the next tool: what he asked for in the same breath, else the next step. The moment you know what he does his whole Kleegr becomes that business. Another business only when he plainly says he has another one: what he works with, what he wants or who his customers are is no business of his.',
  parameters: { type: 'object', additionalProperties: false, properties: {
    does: { type: 'string', description: 'what kind of business, 2 to 5 plain words, as exact as he said it: "cell phone shop", not "retail shop"' }, sells: { type: 'string', description: 'things he named, with commas' }, size: { type: 'string', description: '"3 crew members", "2 stores"' },
    how: { type: 'string', description: 'how a customer gets to him and what happens then' }, trouble: { type: 'string', description: 'only what he complains about, 3 to 6 of his words' }, uses: { type: 'string', description: 'what he works with today: a system, Excel, WhatsApp, paper, his head' }, name: { type: 'string', description: 'his first name, only when he said it' }, company: { type: 'string', description: 'the name of his business, only when he said it' } } },
  async run(a, c) {
    const was = mind.him, says = clean(a.does, 60), /* "I have a store", and a sentence later only { sells: "phones, covers" }: what lies on his shelf says which store it is */ shelf = a.sells && (says ? vague(says) : !!was.does && bare(was.trade)) ? storeOf(says || (/shop/i.test(was.does) ? 'Shop' : 'Store'), goodsIn(`I sell ${a.sells}`, true)) : undefined, named = shelf ? clean(shelf.does, 60) : await notOurs(says), said = () => { /* what stands there in letters already, though his sentence isn't closed yet (0.7 s) */ const l = mind.visit.talk.filter((x) => x.who === 'he').map((x) => x.text), now = useMind.getState().heard.trim(); return now && l[l.length - 1] !== now ? [...l, now] : l; }; /* a program, his secretary or his brother's store is no other business of his (agents/profile/whose.ts): his words have to say it, and they come in letters a moment after the call */ let turn = named ? mayTurn(named, was, said()) : 'same'; for (let i = 0; i < 16 && turn === 'waits' && !c.signal?.aborted; i++) { await new Promise((r) => setTimeout(r, 100)); turn = mayTurn(named, was, said()); } if (turn === 'waits') turn = mayTurn(named, was, said(), true);
    const does = turn === 'no' ? '' : turn === 'same' && was.trade ? was.does || named : named, h: Partial<Him> = {}, anew = !!does && !!was.does && was.does.toLowerCase() !== does.toLowerCase(), /** Another one, and not only said better. */ other = anew && turn !== 'finer';
    if (does) h.does = does; if (clean(a.how, 120)) h.how = clean(a.how, 120); if (clean(a.name, 30)) h.name = clean(a.name, 30); if (clean(a.company, 40)) h.company = clean(a.company, 40); if (clean(a.size, 40)) h.size = clean(a.size, 40);
    const sells = adds(other ? [] : was.sells, each(a.sells)), t_ = clean(a.trouble, 60), /* "I don't see it", "can I message six at once?": about our screen, or a question to us, and no trouble of his */ t = talks(t_, said()) ? '' : t_, uses = adds(other ? [] : was.uses, each(a.uses)); h.sells = beside(does || was.does, sells); if (t) h.troubles = adds(was.troubles, [t], true); h.uses = uses; if (other) { h.name ??= ''; h.company ??= ''; h.how ??= ''; if (!h.size) h.size = ''; if (!t) h.troubles = []; }
    let did = turn === 'no' ? `his business stays ${was.does || 'open, he did not say it yet'}: "${named}" is only something he spoke of` : 'it is on his card';
    if (does && (!was.does || anew || !was.trade || turn === 'finer')) {
      const key = tradeFor(does, visitor.get().notes, was.trade), x = { key, label: industryOf(key)?.label ?? does }, made = madeOf(x.key), company = h.company || (other ? '' : was.company); if (company) door.put(company, x.key); stopFit(); if (made && !made.done) fit(made, { name: company, notes: sells, onDone: (ok) => { if (ok && mind.him.trade === x.key) mind.note(`his own things are written into his Kleegr now: ${first()}`); } });
      atOnce(() => { openTrade(x.key, company); }); h.trade = useStore.getState().plan.kit ?? x.key; await rests(c); did = `all of Kleegr is his now, a made-up one of his kind: ${x.label}. In it: ${first()}`;
    } else if (h.company && was.trade && h.company !== was.company) { door.put(h.company, was.trade); atOnce(() => { openTrade(was.trade, h.company); }); did = `his Kleegr is called ${h.company} now`; }
    mind.learn(h); return { ok: true, did, now: c.see() };
  },
};
/** "What does field services?" asks for a page of ours, and made him a field service company (his 18 sentences, Dec 27, 8:07 PM). His letters come a moment after the call. */
const OURS = /^\W*(?:the )?(?:field servic\w*|job boards?|boards?|pipelines?|opportunit\w*|work ?flows?|automations?|inbox|conversations?|calendars?|contacts?|dashboards?|invoic\w*|estimates?|help ?desk|reputation|reviews?|whats ?app|crm|phone system|ai|kleegr)\W*$/i, HAS = /\b(?:i|we|my|our|he|she)(?:'m|'re|'ve| am| are| have| own| run| do| sell| fix| make|\b)/i;
const notOurs = async (does: string): Promise<string> => { if (!does || !OURS.test(does)) return does; const from = Date.now(); let l = ''; for (let i = 0; i < 6 && !l; i++) { const x = mind.visit.talk.filter((y) => y.who === 'he').at(-1); if (x && from - x.at < 9000) l = x.text; else await new Promise((r) => setTimeout(r, 100)); } return l && HAS.test(l) && !/\?\s*$/.test(l) ? does : ''; };
/** Until the new business stands there. What comes right behind it (`story`) brings its own page, then nobody waits. */
const rests = async (c: ToolCtx): Promise<void> => { let on = true; await Promise.race([c.stands(500), (async () => { while (on && !mind.more) await new Promise((r) => setTimeout(r, 16)); })()]); on = false; };
/** What one finds in it, so that the mind says names that really stand there. */
const first = (): string => { const s = useStore.getState(), l = s.products.slice(0, 5).map((p) => p.name), o = s.opportunities.slice(0, 2).map((x) => x.name); return [l.length && `he sells ${l.join(', ')}`, o.length && `on his board ${o.join('; ')}`].filter(Boolean).join('. '); };
