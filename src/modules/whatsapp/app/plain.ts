/**
 * People don't talk the way a computer would like. Here what he said is put into the words the engine reads for sure
 * ("Klein wants to come Monday at 4" is "Put Klein in for Monday at 4"), and a few things are heard that only make sense on WhatsApp.
 */
import type { Message } from '@/types';
import type { useStore } from '@/store/useStore';
import { num } from '@/assistant/num';
import { look } from '@/assistant/people';

type S = ReturnType<typeof useStore.getState>;
const DAY = '(?:(?:next |this )?(?:sunday|monday|tuesday|wednesday|thursday|friday)|today|tomorrow)';
const NUM = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|grand';
const cap = (w: string) => (w ? w[0].toUpperCase() + w.slice(1) : w);
const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The people who work here, as a piece of a pattern. A customer with the same first name goes first. */
export function crew(s: S): string { const l = s.users.filter((u) => !u.isCurrentUser), l2 = l.flatMap((u) => [u.name, u.name.split(' ')[0]]).sort((a, b) => b.length - a.length); return l2.length ? `(?:${l2.map(esc).join('|')})` : '(?!)'; }
export const personIn = (w: string, s: S) => (w.trim().split(/\s+/).length <= 3 ? look(w.replace(/^(mr|mrs|ms|the)\.? /i, '').trim(), s.contacts).hit : undefined);

export function plain(words: string, s: S): string {
  const T = crew(s); let t = words.replace(new RegExp(`\\b(?:an? )?(?:(?:${NUM})(?:[ -](?:and )?)?)+(?= ?(?:dollars|bucks)\\b)`, 'gi'), (x) => String(num(x) ?? x)).replace(/\s+/g, ' ').trim(), m: RegExpMatchArray | null; const is = (r: string) => (m = t.match(new RegExp(r, 'i')));
  if (is(`^(.{2,30}?) (?:wants|would like|needs|asked|is going|likes) to come (?:in |over |by )?((?:on )?${DAY}\\b.*?)(?:,? (?:so |and )?(?:put|write|book|schedule) (?:it|him|her|them|that)\\b.*)?$`) && personIn(m![1], s)) t = `Put ${m![1]} in for ${m![2].replace(/^on /i, '')}`;
  else if (is(`^(.{2,30}?) (?:is coming|comes)(?: in)? ((?:on )?${DAY}\\b.*?\\bat\\b.*?)(?:,? (?:so |and )?(?:put|write|book|schedule) .*)?$`) && !/^(who|when|what)/i.test(t) && personIn(m![1], s)) t = `Put ${m![1]} in for ${m![2].replace(/^on /i, '')}`;
  else if (is(`^(?:set|get|make) (?:me |us )?(?:up )?an? (?:meeting|appointment) (?:with|for) (.{2,30}?) ((?:on |for )?${DAY}\\b.*)$`)) t = `Put ${m![1]} in for ${m![2].replace(/^(on|for) /i, '')}`;
  else if (is('^(?:send|give|write|make|do) (.{2,30}?) an? (?:new )?(?:bill|invoice) (?:for|of|over) (.*)$') && personIn(m![1], s)) t = `Make a bill for ${m![1]}, ${m![2]}`;
  else if (is('^ask (.{2,30}?) for an answer$')) t = `Write ${m![1]}: did you have a chance to look at it? A yes or a no is enough`;
  else if (is(`^give (${T}) (?:a |the )?(?:task|job|reminder|note)(?: to)? (.*)$`)) t = `Remind ${m![1]} to ${m![2]}`;
  else if (is(`^(?:tell|ask|have|get|let|text|write) (${T}) (?:he |she |they )?(?:to|should|has to|have to|needs to|need to|must) (.*)$`)) t = `Remind ${m![1]} to ${m![2]}`;
  else if (is('^(?:add|make|put|write|leave|save) an? note (?:to|for|on|about|with) (.{2,40}?)(?:\'s (?:page|card))?(?: that|:|,| saying) (.*)$')) t = `Write down on ${m![1]} that ${m![2]}`;
  else if (is(`^(?:i'?m|i am|we'?re|we are|i'?ll be|i will be) (?:off|closed|out|away|not (?:here|in|available|working|open)|busy|on vacation) (?:on |for )?(${DAY}.*)$`)) t = `Block ${m![1]}`;
  else if (is(`^(?:i can'?t|i don'?t|i won'?t) (?:work|make it|come in|be in)(?: in)? (?:on )?(${DAY}.*)$`)) t = `Block ${m![1]}`;
  else if (is('^(?:who|what|when)(?:\'s| is| are) (?:my |the |our )?first (?:customer|client|appointment|job|one|meeting|visit|patient|table|order)s?(?: for)? ?(today|tomorrow)?\\??$')) t = `What do I have ${m![1] ?? 'tomorrow'}`;
  else if (is(`^(?:do i have |is there |anything |something |what about |what'?s (?:on )?(?:for )?)(?:anything |something )?(?:on |for )?(today|tomorrow|${DAY})\\??$`)) t = `What do I have ${m![1]}`;
  else if (is('^(?:what\'?s (?:going on|up|new|happening|the story)|how are things|what about|tell me about|what do (?:you|we) (?:know|have) (?:about|on)|where are we|show me|pull up|find|look up)(?: with| about)? (.{2,30}?)\\??$') && personIn(m![1], s)) t = `Who is ${m![1]}?`;
  return t;
}

export type Own = { kind: 'group'; words: string } | { kind: 'status'; words: string; instead?: boolean } | { kind: 'answered'; id: string } | { kind: 'said'; id: string } | { kind: 'hello'; part?: string };
/** Things for WhatsApp alone: a word to the team's group, a Status, "did Klein answer". */
export function own(w: string, s: S): Own | undefined {
  const T = crew(s), m = (r: string) => w.match(new RegExp(r, 'i')); let x: RegExpMatchArray | null;
  if ((x = m('^(?:post|put up|put|make|write|add|share|upload)(?: it| this)?(?: up)?(?: on)?(?: an?| the| my| our)?(?: new)?(?: whats ?app)? status(?: update)?(?: that| saying| about| with|:|,)* (.{3,})$'))) return { kind: 'status', words: line(x[1]) };
  if ((x = m('^(?:post|put|write|share) (.{3,}?) (?:on|to|in|as)(?: my| our| the| an?)?(?: whats ?app)? status$'))) return { kind: 'status', words: line(x[1]) };
  if ((x = m('^(?:tell|let|text|write|message|send)(?: to| a message to)? (?:all (?:of )?(?:my |our |the )?|every )(?:customers?|clients?|people|contacts|patients|families|tenants)(?: know)?(?: that|:|,)? (.{3,})$') ?? m('^(?:tell|let|text|write|message)(?: to)? (?:them all|all of them|everybody|everyone|the whole world)(?: know)?(?: that|:|,)? (.{3,})$')) && !/\b(ow(e|es|ing)|pay|paid|bills?|invoices?)\b/i.test(w)) return { kind: 'status', words: line(x[1]), instead: true };
  if ((x = m(`^(?:tell|let|text|write|message|send)(?: to| in)? (?:(?:my|our|the) )?(?:team|guys|crew|workers|office|group|staff|everybody (?:in|at|on) (?:the |my |our )?(?:office|team|work|shop|crew))(?: chat)?(?: know)?(?: that|:|,)? (.{2,})$`))) return { kind: 'group', words: line(x[1].replace(/^to (?=[a-z])/i, 'please ')) };
  if ((x = m(`^(?:tell|let|text|write|message|send)(?: to| a message to)? (${T})(?: a message)?(?: know)?(?: that|:|,)? (?!(?:to|should|must|has to|he should|she should) )(.{2,})$`))) return { kind: 'group', words: `${x[1].split(' ')[0]}, ${line(x[2], true)}` };
  if ((x = m('^(?:did|has) (.{2,30}?) (?:already )?(?:answer|answered|reply|replied|write back|written back|text back|texted back|get back to (?:us|me)|write|text)(?: yet| already| me| us)*\\??$'))) { const p = personIn(x[1], s); if (p) return { kind: 'answered', id: p.id }; }
  if ((x = m('^(?:what did (.{2,30}?) (?:say|write|want|answer|ask|text)(?: me| us)?(?: about.*)?|what did (?:we|i|you) (?:talk|write|speak) (?:about )?(?:with|to) (.{2,30}?)|(?:read|show|give)(?: me)? (?:the |my )?(?:last |newest )?(?:message|text|chat|whats ?app)s? (?:from|with|of) (.{2,30}?))\\??$'))) { const p = personIn(x[1] ?? x[2] ?? x[3], s); if (p) return { kind: 'said', id: p.id }; }
  if ((x = m('^(?:hello|hi|hey|shalom|good (morning|afternoon|evening))[ ,.!]*(?:there|ask ai|kleegr)?[.!]*$'))) return { kind: 'hello', part: x[1]?.toLowerCase() };
  return undefined;
}
/** "that i'm late" is "I'm late." */
const line = (w: string, low?: boolean) => { const t = w.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ').trim(); return low ? t : cap(t); };
export const lastFrom = (s: S, contactId: string, his?: boolean): Message | undefined => { const ids = new Set(s.conversations.filter((c) => c.contactId === contactId).map((c) => c.id)); return s.messages.filter((m) => ids.has(m.conversationId) && !m.event && !m.draft && !m.deleted && m.channel !== 'call' && (!his || m.direction === 'inbound')).sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt)).pop(); };

/** "By two days", "a week later": how many working days, and the words for it. */
export function byDays(t: string): { n: number; words: string } | undefined {
  const m = t.match(/\b(?:by |for )?(a couple of|a few|an?|one|two|three|four|five|six|\d+) (?:more |extra )?(?:working |business )?(day|week)s?(?: (later|earlier|sooner|back|ahead))?\b/i); if (!m) return undefined;
  const k = ({ a: 1, an: 1, 'a couple of': 2, 'a few': 3 } as Record<string, number>)[m[1].toLowerCase()] ?? num(m[1]) ?? Number(m[1]); if (!k || k > 60) return undefined; const back = /\b(earlier|sooner|forward|ahead)\b/i.test(t);
  return { n: k * (m[2].toLowerCase() === 'week' ? 7 : 1) * (back ? -1 : 1), words: `by ${m[1]} ${m[2]}${k > 1 ? 's' : ''}${back ? ' earlier' : ''}` };
}
/** That day at the same hour, the way the engine reads it. Never on a Saturday. */
export function later(iso: string, days: number): string { const d = new Date(iso); d.setDate(d.getDate() + days); if (d.getDay() === 6) d.setDate(d.getDate() + (days < 0 ? -1 : 1)); return `${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; }
