/**
 * "Build me an automation." "Make me a list." "Send something." "Show me a report." "Another one." He wants one and says no word about which. Then it comes out of his own trade and out of what he told (data/ideas), another one every time,
 * also for the next one who stands there. Nothing is fixed here: whoever adds an order that needs an example takes it from there too.
 */
import { visitor } from '@/agents';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { works } from './works';
import { ordersOf, pickIdea, usedIdea, type Idea, type IdeaKind } from '@/data/ideas';

const KINDS: [RegExp, IdeaKind][] = [[/\b(?:coupons?|discounts?|codes?)\b/i, 'coupon'], [/\bdash ?boards?\b/i, 'dashboard'], [/\b(?:web ?sites?|web ?pages?|landing pages?|funnels?)\b|\bpages?\b(?! of my own)/i, 'page'], [/\b(?:auto\w*|work ?flows?|rules?|by itself)\b/i, 'automation'], [/\b(?:e-?mails?|newsletters?|campaigns?)\b/i, 'email'], [/\b(?:texts?|messages?|sms|whats ?apps?|broadcasts?|blast)\b/i, 'text'], [/\b(?:reports?|numbers|statistics|stats|analytics)\b/i, 'report'], [/\b(?:forms?|questionnaires?|surveys?)\b/i, 'form'], [/\b(?:posts?|social|instagram|facebook)\b/i, 'post'], [/\b(?:boards?|pipelines?|steps|stages)\b/i, 'board'], [/\b(?:fields?)\b/i, 'field'], [/\b(?:lists?|objects?|tables?|trackers?|pages? of my own)\b/i, 'list']];
export const kindIn = (w: string): IdeaKind | undefined => KINDS.find(([r]) => r.test(w))?.[1];
/** What he told so far, only his own words. */
const told = () => { const n = visitor.get().notes; return [...n.hurts, n.does].filter(Boolean).join('. '); };

let last: { kind: IdeaKind; at: number } | undefined;
/** The one for him, now, and what makes it. Looking changes nothing. */
export function ideaFor(kind: IdeaKind, said = '', /** the same words another way: a post as a Status */ as = ''): { idea: Idea; orders: { name: string; args: Record<string, string> }[]; sees: string } | undefined {
  const idea = pickIdea(kind, said, told()); if (!idea) return undefined; const [a = ''] = idea.parts, clean = a.replace(/^\[[^\]]*\]\s*/, '');
  const sees = { automation: `a rule for his own trade gets built, "${idea.name}". It starts like this: ${clean}`, list: `a list of his own, "${idea.name}", with ${a.replace(/: [^;]+/g, '').replace(/; /g, ', ')}`, text: `one text to ${idea.name === 'all' ? 'everybody' : idea.name}, each with his own name in it: "${a}"`, email: `an email to ${idea.name === 'all' ? 'everybody' : idea.name}, "${a}"`, report: `the answer to "${idea.name}", counted from what stands in there`, form: `a form, "${idea.name}", that asks: ${a}`, post: `a post about ${idea.name}: "${a}"`, board: `a board of his own, "${idea.name}": ${a}`, field: `a new field on every customer, "${idea.name}"`, coupon: `the code ${idea.name}, ${a} off, for ${idea.parts[1]}`, dashboard: `one more dashboard, "${idea.name}", with ${a}`, page: `a web page for ${idea.name}` }[idea.kind];
  return { idea, orders: as === 'status.post' ? [{ name: as, args: { words: a, when: 'now' } }] : ordersOf(idea), sees: as === 'status.post' ? `"${a}"` : sees };
}
/** It was there: the next one is another one. */
export const ideaDone = (i: Idea): void => { usedIdea(i); last = { kind: i.kind, at: Date.now() }; };

const LEAD = '(?:(?:ok(?:ay)?|so|and|now|then|please|pls|hey|well|yes|yeah|alright|great|good|nice|cool)[,!. ]+)*', ASK = '(?:(?:can|could|would|will) (?:you|it|kleegr|we) (?:also |just |please )?|(?:i|we)(?:\'d| would)? (?:want|need|like)(?: (?:you )?to)?(?: see)? ?|let\'?s |lets |let me see |go ahead and |just )?', DO = '(?:build|make|create|set up|give|write|send|show|do|add|post|design|prepare|invent|try|see|have)', ME = '(?: (?:me|us|him|them))?', ONE = '(?: (?:an?|one|some|any|the next|another|one more|a new|a different|something))*', NICE = '(?: (?:new|nice|good|small|little|quick|simple|cool|different|useful|own|custom|random|other|great|smart|kind of|more|one|of my own|of our own))*';
const WHAT = '(?:auto\\w*|work ?flows?|rules?|e-?mails?|newsletters?|campaigns?|e-?mail campaigns?|texts?|text messages?|messages?|broadcasts?|reports?|forms?|questionnaires?|(?:social )?posts?|(?:social media|instagram|facebook) posts?|boards?|pipelines?|fields?|custom fields?|lists?|objects?|custom objects?|trackers?|coupons?|discounts?|(?:coupon|discount) codes?|dash ?boards?|(?:web |landing )?pages?|web ?sites?)';
const END = '(?: (?:for (?:me|us|my (?:business|company|store|office|people|customers|team)|our (?:business|company|store|office)|this|a business like (?:mine|ours))|to (?:my|our|the|all(?: my| our| the)?|every\\w*|some|a few)(?: (?:my|our|the))?(?: ?(?:customers|clients|people|everybody|everyone|patients|tenants|parents|members|stores?))?|to every(?:body|one)|about (?:something|anything|my business)|please|now|here|too|also|right now|on it|of my own|of our own|by itself|to show me|as an example|for example|or something(?: like that)?))*';
const WANTS = '(?:(?:i|we)(?:\'d| would)? (?:want|need|like)|how about|what about|let\'?s have)'; const VAGUE = new RegExp(`^${LEAD}(?:${ASK}${DO}${ME}|${WANTS})${ONE}${NICE} ${WHAT}${END}[\\s.!?]*$`, 'i');
/** "Send something", "automate something", "post something": the verb says what. */
const VERB: [RegExp, IdeaKind][] = [[new RegExp(`^${LEAD}${ASK}(?:automate|automatize)(?: (?:something|anything|some things?|my business|it|stuff))?(?: for (?:me|us))?[\\s.!?]*$`, 'i'), 'automation'], [new RegExp(`^${LEAD}(?:what|which things?) (?:can|could|would|should) (?:you|it|kleegr|i|we) automate(?: (?:for (?:me|us|my business)|here|in my business))?[\\s.!?]*$`, 'i'), 'automation'], [new RegExp(`^${LEAD}${ASK}(?:send|text|write)(?: (?:me|us|them|every(?:body|one)|(?:all )?(?:my|our|the) (?:customers|clients|people|tenants|patients|parents|members)|to every(?:body|one)))?(?: (?:something|anything))?(?: to (?:every(?:body|one)|(?:all )?(?:my|our|the) (?:customers|clients|people|tenants|patients|parents|members)))?(?: out)?[\\s.!?]*$`, 'i'), 'text'], [new RegExp(`^${LEAD}${ASK}post(?: (?:something|anything))?(?: (?:on|to) (?:instagram|facebook|social(?: media)?))?(?: for (?:me|us))?[\\s.!?]*$`, 'i'), 'post']];
/** "Another one", "something else": of what came last, when that's not long ago. */
const AGAIN = new RegExp(`^${LEAD}${ASK}(?:${DO}${ME} )?(?:an?other(?: one)?|one more|a different one|something (?:else|different)|a new one|not (?:this|that) one|the next one|more like (?:this|that))(?: please| now)?[\\s.!?]*$`, 'i');
/** He wants one of something and doesn't say which: what of. */
export function vague(said: string): IdeaKind | undefined {
  const w = said.trim().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' '); if (w.split(' ').length > 14) return undefined; if (/^(?:how|why|where|when|who|does|do|is|are)\b/i.test(w)) return undefined;
  if (VAGUE.test(w) && !/\b(?:which|whose)\b/i.test(w) && !/^\W*(?:(?:ok(?:ay)?|so|and|now|please)[, ]+)*(?:show|see|let me see|give)\b.*s[\s.!?]*$/i.test(w)) return kindIn(w); if (AGAIN.test(w)) return last && Date.now() - last.at < 300_000 ? last.kind : undefined; return VERB.find(([r]) => r.test(w))?.[1];
}

const make = async (a: Args, c: Ctx) => {
  const said = String(a.what ?? ''), kind = kindIn(said) ?? last?.kind ?? 'automation', x = ideaFor(kind, String(a.about ?? '')); if (!x) throw new Problem('What should it be about?'); const all = works()?.commands, did: string[] = []; let point;
  for (const o of x.orders) { const m = all?.get(o.name); if (!m) continue; const args = m.needs && 'sure?' in m.needs ? { ...o.args, sure: 'yes' } : o.args, to = typeof m.screen === 'function' ? m.screen(args) : m.screen; if (to) await c.go(to); const r = await m.run(args, c); did.push(r.did); point = r.point; }
  if (!did.length) throw new Problem('What should it be about?'); ideaDone(x.idea); return { did: `${did.join('. ')}. It's one for his own trade, ${x.sees.replace(/^an? /, 'a ')}. Say in a few words of your own what it takes off him, and nothing more. "Another one" gives him a different one`, point };
};
export const commands: Command[] = [{ name: 'idea.make', does: 'HE WANTS ONE AND DOESN\'T SAY WHICH: "build me an automation", "make me a list", "send something", "show me a report", "another one". It picks one out of his own trade and of what bothers him, one that nobody saw yet, and makes it in front of him. Never think up a standard one for that yourself, and never the missed call. When he does say what should happen, write exactly that with automation.write and the others', needs: { what: 'automation, list, text, email, report, form, post, board, field, coupon, dashboard or page', 'about?': 'what he said about it or what bothers him, in his words' }, run: make }];
