/**
 * "Show me one from the start till he pays": one card of his goes over his own board, step by step, the bill goes out and gets paid. Nothing is told, all of it happens.
 */
import type { Args, Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { fullName, look } from '@/assistant/people';
import { usd } from '@/store/base';
import { stepsNow } from './things/board';
import { works } from './works';

const LEAD = '(?:(?:ok(?:ay)?|so|and|now|then|please|well|yes|great|good|nice)[,!. ]+)*';
const THROUGH = new RegExp(`^${LEAD}(?:(?:can|could|would) (?:you|i|we) )?(?:please )?(?:just )?(?:show|walk|play|run|take|let|give|see|(?:i |we )?(?:want|like|need) to see)\\b(?: me| us)?(?: see)?(?: through)? (.{0,60}?)\\s*(?:all the way )?(?:from (?:the )?(?:very )?(?:start|beginning|first \\w+|scratch|a|top)(?: on)?\\b.{0,24}\\b(?:to|till|til|until|through|'til)\\b.{0,40}|(?:the )?whole (?:way|thing|process|story)(?: (?:from|of|till|until|to).{0,40})?|start to (?:finish|end)|beginning to end)[\\s.!?]*$`, 'i');
/** Whom he wants to see, or '' when any will do. Nothing: he means something else. */
export function throughSaid(said: string): string | undefined {
  const m = said.replace(/[\u2018\u2019]/g, "'").trim().match(THROUGH); if (!m || said.split(/\s+/).length > 20) return undefined; const w = (m[1] || said.match(/\b(?:of|with|for) (\p{Lu}[\p{L}' -]+?)[\s.!?]*$/u)?.[1] || '').replace(/^(?:how )?(?:one|an?|the|any|some|my|our)\b\s*/i, '').replace(/\b(?:job|deal|card|order|customer|client|case|project|sale|one|example|lead|goes?|go|going|run|runs)\b/gi, '').replace(/\b(?:through|over|of)\b/gi, '').replace(/[,.]/g, '').trim(); if (/\b(?:video|tour|day|kleegr|system|demo|again|over)\b/i.test(w)) return undefined; return /^\p{Lu}/u.test(w) ? w : '';
}
/** A step at the end for the ones who didn't come: "Went somewhere else", "Not this year". */
const GONE = /\b(?:lost|no|not|stayed|kept|nephew|cancell?ed|called off|didn.t|never|else|elsewhere|himself|herself|themselves|refused|doesn.t|anymore|any more|nothing came|too expensive)\b/i;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms * ((globalThis as { kleegrPace?: number }).kleegrPace ?? 1)));

async function run(a: Args, c: Ctx) {
  const s = c.store(), all = works()?.commands, steps = stepsNow(c), board = s.pipelines.find((p) => p.stages.some((x) => x.id === steps[0]?.id)), move = all?.get('deal.move'), make = all?.get('invoice.make'), pays = all?.get('invoice.paid'), send = all?.get('invoice.send'), was = new Set(s.invoices.filter((v) => v.status === 'paid').map((v) => v.id)); if (!move || steps.length < 2) throw new Problem('There are no steps on the board yet.');
  const said = String(a.who ?? '').trim(), him = said ? look(said, s.contacts).hit : undefined, at = (o: { stageId: string }) => steps.findIndex((x) => x.id === o.stageId), alone = (id: string) => s.opportunities.filter((o) => o.contactId === id && o.status === 'open').length === 1;
  const open = s.opportunities.filter((o) => o.pipelineId === board?.id && o.status === 'open' && at(o) >= 0 && (o.monetaryValue ?? 0) > 0), card = (him && open.find((o) => o.contactId === him.id)) ?? [...open].filter((o) => alone(o.contactId) && s.contacts.some((x) => x.id === o.contactId && x.phone)).sort((x, y) => at(x) - at(y) || y.monetaryValue - x.monetaryValue)[0] ?? open[0], who = card && s.contacts.find((x) => x.id === card.contactId); if (!card || !who) throw new Problem('There\'s no card on the board to show it with. Should I make one?');
  const name = fullName(who), way = steps.slice(at(card) + 1).filter((x) => !GONE.test(x.name) && !s.opportunities.some((o) => o.stageId === x.id && o.status === 'lost')); await c.go('/opportunities'); await c.hand.point({ id: card.id, text: name }); await wait(500);
  for (const x of way) { if (c.signal.aborted) throw new Problem('It stopped there.'); /* a rule of his may have moved it there already */ const now = c.store().opportunities.find((o) => o.id === card.id); if (now && at(now) < steps.indexOf(x)) await move.run({ which: name, step: x.name }, c); await wait(450); }
  const due = () => c.store().invoices.filter((v) => v.contactId === who.id && (v.status === 'sent' || v.status === 'overdue')).sort((x, y) => Math.abs(x.total - card.monetaryValue) - Math.abs(y.total - card.monetaryValue))[0], old = due(), has = old && old.total > card.monetaryValue * 0.6; let bill = '';
  /* a house or a loan is no bill of his */ if (make && pays && card.monetaryValue < 150_000) { await c.go('/payments'); if (!has) { await make.run({ who: name, what: card.name.split(',').slice(-1)[0].replace(/^\s*\d[\d,]*\s+/, '').trim() || card.name, amount: String(card.monetaryValue), send: 'yes' }, c); await wait(900); } /* one that lay there half ready goes out now */ if (!due() && send && c.store().invoices.some((x) => x.contactId === who.id && x.status === 'draft')) { await send.run({ who: name }, c); await wait(900); } const v = due(), came = v ? undefined : c.store().invoices.find((x) => x.contactId === who.id && x.status === 'paid' && !was.has(x.id) && x.total > 0); if (came) bill = ` ${usd(came.total)} came in.`; if (v) { await pays.run({ who: name, how: v.total > 3000 ? 'bank' : 'card' }, c); const now = c.store().invoices.find((x) => x.id === v.id); if (now?.status === 'paid') bill = ` The bill for ${usd(now.total)} went out and is paid.`; } }
  return { did: `${name} went the whole way in front of him: ${[steps[at(card)], ...way].map((x) => x.name).join(', ')}.${bill}`, point: { text: name } };
}
export const commands: Command[] = [{ name: 'deal.through', does: 'shows ONE from the start till the money is in: "show me one from the start till he pays", "walk me through a whole job". A card goes over his own board step by step, the bill goes out and gets paid. It really plays, don\'t only talk about it', needs: { 'who?': 'only when he names somebody' }, screen: '/opportunities', run }];
