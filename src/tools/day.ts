/**
 * His whole day in one sentence: "move everything tomorrow to Monday", "cancel everything today, I'm sick", "I'm running an hour late", "push everybody back half an hour", "remind
 * everybody about tomorrow", "move my nine o'clock to eleven", "give everything Yossi has tomorrow to Luis". Every owner says one of them every week. The commands for it stood there
 * already (calendar.move-day, calendar.shift, job.move, message.send), only nobody led his words to them. `node scripts/check-whole-day.mjs`, 24 trades.
 */
import { useStore } from '@/store/useStore';

export interface DayOrder { name: string; args: Record<string, unknown> }
const WEEK = '(?:sun|mon|tues|wednes|thurs|fri|satur)day', DAY = `(?:today|tomorrow|(?:this |next |on )?${WEEK}|next week)`;
const ALL = '(?:everything|every ?(?:body|one)|(?:all|every)(?: (?:of )?(?:(?:my|the|our|these|his) )?(?:appointments?|jobs?|visits?|meetings?|stops?|calls|people|customers?|patients?|clients?))?|(?:my|the|our) (?:whole |entire |full )?(?:day|calendar|schedule)|the whole (?:day|thing)|them all)';
const LONG = '((?:about |like |maybe )?(?:an? (?:half )?hour|half an? hour|a half hour|an hour and a half|(?:one|two|three|1|2|3) hours?|(?:ten|fifteen|twenty|thirty|forty|forty.five|\\d{1,3}) ?(?:minutes?|mins?|min)|a (?:few|couple of) minutes))';
/** Why, in front of it or behind it: "I'm sick, ...", "..., I'm not feeling good". */
const WHY = "(?:(?:listen|ok(?:ay)?|oy|look|hey|sorry|so|please|now|and|kleegr)[,. ]+)*(?:(?:i'?m|i am|i|we'?re|my \\w+ (?:is|are|has|have)|the \\w+ (?:is|are)|it'?s|something) [^,.]{2,48}[,.] ?(?:so |please |can you |could you |just )*)?";
const re = (body: string) => new RegExp(`^${WHY}(?:please |can you |could you |just |go |let'?s |i (?:want|need) (?:you )?to |we (?:have|need) to |i have to )*${body}(?:,? (?:please|for me|right away|now|ok(?:ay)?|because .{2,60}|i'?m [^,.]{2,40}|i can'?t [^,.]{2,40}))?[.! ]*$`, 'i');
const clean = (d?: string) => (d ?? '').replace(/^on /i, '').trim();

const MOVE = re(`(?:move|push|reschedule|switch|shift|put|bring|change) (?:${ALL}(?: (?:i have|we have|that'?s|there is))?(?: (?:from|for|on|of))? ?(${DAY})?|(?:all of )?(${DAY})) (?:over |off )?(?:to|until|till|for|on) (${DAY})`);
const CLEAR = re(`(?:cancel|clear|call off|empty|wipe|free up|take off) (?:out )?(?:${ALL}(?: (?:i have|we have|that'?s|there is))?(?: (?:from|for|on|of))? ?(${DAY})?|(?:all of )?(${DAY}))`);
const LATE = new RegExp(`^(?:(?:listen|ok(?:ay)?|oy|look|hey|sorry|so|kleegr)[,. ]+)*(?:i'?m|i am|we'?re|we are|i'?ll be|i will be|we'?ll be) (?:running |gonna be |going to be |already |stuck[^,.]{0,30}[,.]? (?:i'?m |i'?ll be )?)*${LONG} (?:late|behind)(?: today)?(?:,? (?:tell|text|let) (?:them|everybody|everyone|the customers)(?: all)?(?: know)?)?[.! ]*$`, 'i');
const PUSH = re(`(?:move|push|shift|make|start) ${ALL}(?: (?:from|for|on|of))? ?(${DAY})?(?: back| over| out)?(?: by)? ${LONG}(?: (later|back|earlier|up))?`);
const TELL = re(`(?:remind|text|write|message|send) ${ALL}(?: (?:who|that)(?:'s| is| are)? (?:comes?|coming|has|have|is|are|booked)(?: (?:a job|an appointment|in|on the calendar))?)?(?: (?:for|on|about|of))? (${DAY})(?: (?:a )?(?:reminder|about it))?(?:,? (?:that|to say(?: that)?|and (?:say|tell them)(?: that)?|saying(?: that)?) (.{4,120}))?`);
const REMIND = re(`(?:remind ${ALL} (?:about|for|of) (?:tomorrow|their appointments? tomorrow|the appointments? tomorrow)|send (?:out )?(?:the )?reminders? (?:for|to ${ALL}(?: for| about)?) tomorrow|send ${ALL} (?:for |who comes )?tomorrow a reminder)`);
const HOUR = re(`(?:move|push|reschedule|change|switch) (?:my|the) (\\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::?(\\d\\d))? ?(?:o'?clock|am|pm|a\\.m\\.|p\\.m\\.)?(?: (?:appointment|job|meeting|visit|one|patient|customer|call))?(?: (?:from |on |for )?(today|tomorrow|${WEEK}))? to (.{1,30}?)`);
const HIS = re(`(?:give|hand|pass) (?:everything|all|all the (?:jobs|work)|the jobs|whatever) (?:that )?(\\w+) (?:has|got|does|is doing)(?: (${DAY}))? (?:over )?to (\\w+)`);

const S = useStore.getState, NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const field = () => S().visits.length > 0;
const late = (t: string) => t.replace(/^(?:about|like|maybe) /i, '').replace(/^an? half hour|^a half hour/i, 'half an hour').replace(/^a (?:few|couple of) minutes/i, '10 minutes').replace(/\bmins?\b/i, 'minutes').replace(/forty.five/i, '45');
/** What stands at that hour, today or on the day he says: exactly one, or it isn't this. */
function at(hour: string, minutes: string | undefined, on: string): { who: string } | undefined {
  const h = Number(hour) || NUM.indexOf(hour.toLowerCase()), s = S(), base = new Date(); if (!h) return undefined; if (/tomorrow/i.test(on)) base.setDate(base.getDate() + 1); else if (new RegExp(WEEK, 'i').test(on)) for (let i = 0; i < 8; i++) { base.setDate(base.getDate() + 1); if (base.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() === on.toLowerCase()) break; }
  const l = s.appointments.filter((a) => { const d = new Date(a.startTime); return !a.blocked && a.status !== 'cancelled' && d.toDateString() === base.toDateString() && (d.getHours() % 12 || 12) === h && (minutes === undefined || d.getMinutes() === Number(minutes)); }), c = l.length === 1 ? s.contacts.find((x) => x.id === l[0].contactId) : undefined;
  return c && { who: `${c.firstName} ${c.lastName}`.trim() };
}
/** What he ordered for a whole day, or nothing when it isn't that. */
export function dayOrder(words: string): DayOrder[] | undefined {
  const w = words.replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim(); if (w.length > 170 || /\?$/.test(w) && !/^(?:can|could|would|will) you\b/i.test(w)) return undefined; const x = w.replace(/\?$/, ''); let m: RegExpMatchArray | null;
  if ((m = x.match(LATE))) return [{ name: 'calendar.shift', args: { which: 'all today', by: `${late(m[1])} later`, tell: 'yes' } }];
  if ((m = x.match(PUSH)) && !/^them all$/i.test(m[0])) return [{ name: 'calendar.shift', args: { which: `all ${clean(m[1]) || 'today'}`, by: `${late(m[2])} ${/earlier|up/i.test(m[3] ?? '') ? 'earlier' : 'later'}`, tell: 'yes' } }];
  if ((m = x.match(REMIND))) return [{ name: 'message.send', args: { who: 'everybody tomorrow', words: 'See you tomorrow! If it doesn\'t work, just write back.', sure: 'yes' } }];
  if ((m = x.match(TELL)) && (m[2] || /remind/i.test(m[0]))) return [{ name: 'message.send', args: { who: `everybody ${clean(m[1])}`, words: m[2] ? m[2][0].toUpperCase() + m[2].slice(1) : `See you ${clean(m[1])}! If it doesn't work, just write back.`, sure: 'yes' } }];
  if ((m = x.match(MOVE))) { const from = clean(m[1] ?? m[2]) || 'today', to = clean(m[3]); return from.toLowerCase() === to.toLowerCase() ? undefined : [{ name: 'calendar.move-day', args: { from, to, sure: 'yes' } }]; }
  if ((m = x.match(CLEAR))) { const from = clean(m[1] ?? m[2]) || (/\b(?:day|calendar|schedule)\b/i.test(m[0]) || /\bsick|not (?:feeling|coming)|can'?t (?:come|work|make)/i.test(m[0]) ? 'today' : ''); return from ? [{ name: 'calendar.move-day', args: { from, sure: 'yes' } }] : undefined; }
  if ((m = x.match(HOUR))) { const y = at(m[1], m[2], m[3] ?? ''), day = clean(m[3]); return y && /\d|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)\b|day|tomorrow/i.test(m[4]) ? [{ name: 'calendar.move', args: { who: y.who, when: /day|tomorrow/i.test(m[4]) ? m[4] : `${day || 'today'} at ${m[4]}` } }] : undefined; }
  if ((m = x.match(HIS)) && field()) { const one = (n: string) => S().users.find((u) => u.name.replace(/^Dr\. /, '').split(' ')[0].toLowerCase() === n.toLowerCase()), a = one(m[1]), b = one(m[3]); return a && b && a !== b ? [{ name: 'job.move', args: { who: `all of ${a.name.split(' ')[0]}'s jobs${m[2] ? ` ${clean(m[2])}` : ''}`, with: b.name } }] : undefined; }
  return undefined;
}
