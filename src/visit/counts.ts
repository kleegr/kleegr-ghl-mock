// "How much did I make this week?", "how many calls did I miss?", "who is my best customer?": he wants a number, and it stands in his Kleegr. It's counted there in the same second
// (modules/ai/ask.ts, what Ask AI writes without its head), one sentence, and the page the number comes from. Until Dec 25, 8 PM "How many calls did I miss today?" was answered with "Here
// you read and answer every customer". Only questions that the counting surely reads right are in here; every other one goes on as before.
import { asking } from '@/assistant/asks';
import { answer } from '@/modules/ai/ask';
import { anyAsk } from '@/modules/ai/askAny';
import { ownAsk } from '@/modules/ai/askOwn';
import { onlyThese } from '@/parts/these';
import { useStore } from '@/store/useStore';

export interface Count { /** What was asked, for "and last week?" */ q: string; path: string; line: string; /** A customer it's about: his page opens. */ who?: string; /** His own list: only the lines it speaks of stand there. */ these?: () => void }
/** What he asks, what the counting may have understood, how it's asked there (his own words when nothing stands here), and the page. */
const L: [RegExp, string, string?, string?][] = [
  [/\bbest customer\b|\b(?:who|which customer|what customer)\b.*\b(?:pays?|paid|spends?|spent|buys?|bought)\b.*\b(?:most|best|biggest)\b/i, 'best', 'Who is my best customer?'],
  [/\bwhat did i miss\b|\bmiss(?:ed)?\b.*\bcalls?\b|\bcalls?\b.*\bmiss(?:ed)?\b/i, 'calls'], [/\bhow many (?:phone )?calls\b|\bwho called\b|\b(?:did|has) (?:any(?:body|one)|some(?:body|one)) call(?:ed)?\b|\bany calls\b/i, 'calls'],
  [/\bhow much (?:money )?(?:did|do|have|has|am|are|is) (?:i|we|came|come|coming)\b.*\b(?:ma(?:k(?:e|ing)|de)|earn\w*|took|take|in|sold|sell)\b|\bhow much (?:money )?(?:came|comes|is coming) in\b|\bhow much (?:money )?(?:did|do) (?:i|we) (?:make|sell|earn|take in)\b/i, 'income', undefined, '/reporting'],
  [/\bwhat (?:did|do) (?:i|we) sell\b.*\bmost\b|\bbest ?seller\b|\bwhat sells (?:the )?(?:most|best)\b/i, 'sells'], [/\b(?:how many|any) new (?:customers|clients|leads|people)\b|\bnew (?:customers|leads) (?:this|today|last)\b/i, 'new'],
  [/\bhow much\b.*\b(?:owes?|outstanding|open bills)\b/i, 'owe'], [/\bhow many (?:customers|clients|contacts|people) (?:do|have) (?:i|we)\b/i, 'which', 'How many customers do I have?'], [/\bhow many jobs\b/i, 'jobs'],
  [/\bhow(?:'s| is| was) (?:the |my )?business\b|\bhow (?:are|did) (?:we|i) do(?:ing)?\b/i, 'how', 'How is business?'], [/\bcame (?:in )?from (?:google|facebook|instagram|the website|my website|yelp)\b/i, 'source'], [/\bnext appointment\b|\bhow many appointments\b/i, 'appointments'],
  [/\bwho (?:works|worked|did|does|sells|sold) (?:the )?most\b/i, 'team'], [/\bwho (?:didn'?t|did not|hasn'?t|never) (?:come|came|been) back\b|\bwho haven'?t (?:i|we) seen\b/i, 'quiet'], [/\bhow many\b.*\bwait(?:s|ing)?\b/i, 'waiting'],
];
/** The same number the way somebody says it. */
const SAID: [RegExp, string][] = [[/^1 call missed (.+?)\.$/, 'You missed one call $1.'], [/^(\d+) calls missed (.+?)\.$/, 'You missed $1 calls $2.'], [/^(\d+) calls? (.+?), (\d+) missed\.$/, 'You had $1 calls $2, and missed $3.'], [/^(\d+ appointments? .+)$/, 'You have $1'], [/^(\d+ customers in all\.)$/, 'You have $1'], [/^(\d+ new customers? .+)$/, 'You got $1'], [/^(\d+) customers were quiet for (\d+) days\.$/, '$1 customers haven\'t been here for $2 days.'], [/, 0 new customers\.$/, '.'], [/, 0 appointments and visits done/, ''], [/^([^ ,]+)[^,]*, in the last (\d+) days: .*done, (\$[\d,]+) won\.$/, '$1 brought in the most, $3 in the last $2 days.'], [/^([^ ,]+)[^,]*, in the last (\d+) days: (\d+) .*done\.$/, '$1 did the most, $3 in the last $2 days.'], [/^(.+) brings in the most: (\$[\d,.]+?)\.?$/, '$1 brings in the most, $2.']];
/** What wants a name or a day and no sum: his own lists first ("Whose lock ends?"), then what every owner asks ("Is Yossi free tomorrow?", "What's late?"). */
const SUM = /\bhow much (?:money )?(?:did|do|have|has) (?:i|we)\b(?!.*\b(?:spen[dt]|parts?)\b)|\bhow much (?:money )?(?:came|comes)\b|\bhow many (?:calls|appointments|new)\b/i, SEES = /^(?:(?:ok(?:ay)?|so|and|now|please|yes)[, ]+)*(?:show me|let me see|i want to see|can i see|give me)\b/i, SHORT = /^(?:who|what|which) \w+\W*$|^(?:and |so )?(?:is|are|am|when is|when's|can) \w+ (?:free|available|busy|open)\b|^(?:did|has) (?:every(?:body|one)|any(?:body|one)|all of them) \w+/i;
function names(words: string): Count | undefined {
  const w = words.replace(/[’`]/g, "'").trim(), q = asking(w) || (SHORT.test(w) ? w : '') || (SEES.test(w) && w.split(' ').length < 12 && /\b(?:who|whose|which|what|where|when)\b/i.test(w) ? w : ''); if (!q || /^\W*(?:(?:and|so|but) )?(?:is|does|can|will|would|could) (?:it|this|that|kleegr)\b|\bwho can sign\b|\byou\b|\bus(?:e|es|ing|ed) (?:it|this|that|kleegr)\b|\bhow many \w+ (?:already )?us(?:e|es|ing)\b/i.test(w) || SUM.test(q) || w.split(/\s+/).length > 16) return undefined; const s = useStore.getState(), a = anyAsk(q, s), x = a?.topic === 'free' ? undefined : ownAsk(q, s); /* "Is Yossi free?" is about him, not about a room */
  if (x) return { q, path: `/lists/${x.list.id}`, line: x.say, these: () => onlyThese(x.list.id, x.ids, x.own.q.replace(/\?$/, ''), x.to) }; return a ? { q, path: a.path, line: a.say, these: () => onlyThese(undefined, [], '', a.to ?? []) } : undefined;
}
let last: { q: string; topic: string; path?: string; at: number } | undefined;
/** The number he asked for. Nothing: it's no such question, or it isn't sure what he means. */
/** "How do I see whose lock ends?" is the question behind it, "how do I know how much I made?" too. */
const INSIDE = /^(?:(?:ok(?:ay)?|so|and|but|now)[, ]+)*(?:how (?:do|can|could|would|will) (?:i|we)|where (?:do|can) (?:i|we)|can (?:i|we)) (?:see|know|find out|check|tell)\s+((?:who|whose|which|what|how much|how many)\b.*)$/i;
export function counts(said: string): Count | undefined {
  const inside = said.replace(/[’`]/g, "'").trim().match(INSIDE)?.[1], words = inside ? `${inside[0].toUpperCase()}${inside.slice(1)}`.replace(/^How much (?:money )?(?:i|we) (?:made|make|took in|earned|sold)\b/i, 'How much did I make').replace(/^How much did I make\W*$/, 'How much did I make this week?').replace(/^What my (\w+) (?:did|do|are doing)\b/i, 'What did my $1 do') : said;
  { const x = names(words); if (x) return x; }
  const w = words.replace(/[’`]/g, "'").trim(), hit = L.find(([r]) => r.test(w)), again = !hit && last && Date.now() - last.at < 90_000 ? last : undefined; if (!hit && !again) return undefined; const q = asking(w, !!again); if (!q) return undefined;
  const s = useStore.getState(), topic = hit?.[1] ?? again!.topic, a = answer(hit?.[2] ?? (/\bwhat did i miss\b/i.test(w) ? 'How many calls did I miss today?' : q), s, again?.q); if (a.topic !== topic || !a.open) return undefined; if (again && !/\b(?:week|month|year|today|yesterday|sunday|monday|tuesday|wednesday|thursday|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(w)) return undefined;
  const one = SAID.reduce((t, [r, to]) => t.replace(r, to), a.say.split(/(?<=[.!])\s+(?=[A-Z0-9$])/)[0]), c = a.open.focus?.[0] === 'contact' ? s.contacts.find((x) => x.id === a.open!.focus![1]) : undefined, line = topic === 'best' && c ? `Your best customer is ${one.replace(/\.$/, '').replace(/\.\d\d(?= )/, '')}.` : one; if (line.split(' ').length > 16 || !/\d|\bone\b|Nobody|No |Nothing/.test(line)) return undefined;
  const path = hit?.[3] ?? again?.path ?? a.open.path; last = { q: again ? `${again.q} ${w}` : q, topic, path, at: Date.now() }; return { q, path, line, ...(c ? { who: `${c.firstName} ${c.lastName}`.trim() } : {}) };
}
