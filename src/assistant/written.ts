/**
 * What a command reports, for somebody who READS it (one page, ONE.md: "Correct English, no odd sentences"). The report itself is made for the voice, which says it in its own words: "INV-1033, Joel Klein, The work, $1,200, sent, due Jan 10, went out
 * with a button to pay". Written down it's "Joel Klein has your bill for $1,200, with a button to pay." Nothing is added here that isn't in the report. What no line here knows stays as it is, as a whole sentence.
 */
import { useStore } from '@/store/useStore';
import { asksBack, forGlass, NOPE } from './glass';
import { opens } from './stands';

type Say = (m: RegExpMatchArray) => string;
/** Whoever stands in front of it is the one whose Kleegr this is: he never hears that name about himself. */ const me_ = (): string => useStore.getState().users.find((u) => u.isCurrentUser)?.name ?? '';
const DAY = '(?:today|tomorrow|(?:next )?(?:sun|mon|tues|wednes|thurs|fri|satur)day|[a-z]{3,9} \\d{1,2})(?:,? \\d{4})?(?: at [\\d:]+ [ap]m)?', on = (d: string) => (/^(?:today|tomorrow|next)\b/i.test(d) ? d : `on ${d}`), r = (s: string) => new RegExp(s, 'i'), of = (n: string) => `${n}\u2019s`;
const L: [RegExp, Say][] = [
  /* what the thinking part reads off a page is nothing for him (PLAYED.md 33) */ [/^it's open now\b|\bheadings:|\bbuttons and tabs:/i, () => opens()],
  /* the report is about him, and here he reads it himself */ [/^his (?:whole )?kleegr stands there/i, () => 'There it is: your Kleegr, the size of your company.'],
  [r('^it\'s ringing at (.+?)\\. (?:he|she|they) talks? (?:himself|herself|themselves) now'), (m) => `Calling ${m[1]}.`],
  [r('^it\'s ringing at (.+?)\\.'), (m) => `Calling ${m[1]}.`],
  [r('^the call is over\\b'), () => 'The call is over.'],
  [r('^(text|whatsapp|e-?mail) to ([^:]+): "([\\s\\S]*)"$'), (m) => `${m[2]} got your ${/^w/i.test(m[1]) ? 'WhatsApp' : m[1].toLowerCase()}: \u201c${m[3]}\u201d`],
  [r(`^(.+?) is now (${DAY}), was (${DAY})`), (m) => `${m[1]} is ${on(m[2])} now, not ${m[3]}.`],
  [r(`^(.+?), (${DAY}), is cancelled`), (m) => `Cancelled: ${m[1]}, ${m[2]}.`],
  [r(`^(.+?), (${DAY}), (.+?), with (\\w+), was (${DAY})`), (m) => `${m[1]} is ${on(m[2])} now, with ${m[4]}.${/got a text/.test(m.input ?? '') ? ` ${m[1].split(' ')[0]} got a text about it.` : ''}`],
  [r(`^JOB-\\d+ for (.+?), (${DAY}), (.+?), with (\\w+)`), (m) => `${m[4]} goes to ${m[1]} ${on(m[2])}: ${m[3]}.${/got a text/.test(m.input ?? '') ? ` ${m[1].split(' ')[0]} got a text about it.` : ''}`],
  [r('^(.+?) is away (.+?), nobody gets booked there'), (m) => `${m[1]} is away ${m[2]}. Nobody gets booked there.`],
  [r(`^([^,:"]+), (${DAY}), ([^,]+)$`), (m) => `${m[1]} is on your calendar for ${m[2]}.`],
  [r('^(.+?) is in, [\\d() -]{7,}'), (m) => `${m[1]} is added to your customers.`],
  [r('^(.+?) is in, wants: (.+?)\\.?$'), (m) => `${m[1]} is one of your customers now. ${m[2]}.`],
  [r('^REQ-\\d+, ([^:]+): (.+?)\\. New$'), (m) => `A new request from ${m[1]}: ${m[2]}.`],
  [r('^(.+?) is in, (.+?)\\. No money'), (m) => `${m[1]} is in, ${m[2]}.`],
  [r('^([^.]+?) is open\\. (?:Came from[^.]*\\. )?(?:.*?\\b(Next: [^.]+)\\.)?'), (m) => `Here\u2019s ${m[1]}.${m[2] ? ` ${m[2]}.` : ''}`],
  [r('^it stands on (.+?) now: "([\\s\\S]*)"$'), (m) => `It\u2019s on ${of(m[1])} page now: \u201c${m[2]}\u201d`],
  [r('^([^.]+?) is (\\$[\\d,.]+), (?:\\d+ (?:minutes?|hours?)|[^,]+)$'), (m) => `\u201c${m[1]}\u201d costs ${m[2]} now.`],
  [r('^tag "(.+?)" on (.+)$'), (m) => `${m[2]} has the tag \u201c${m[1]}\u201d now.`],
  [r('^(.+?) belongs to (.+?) now'), (m) => `${m[2]} takes care of ${m[1]} now.`],
  [r('^([^:,"]+): (phone|e-?mail|address|name|company|birthday) (.+)$'), (m) => `${of(m[1])} ${m[2].toLowerCase()} is ${m[3]} now.`],
  [r('^(\\d+|all) (.+?) moved to ([^.:]+?)(?:: ([^.]+))?\\.(?: (.+?) stood there already\\.)?'), (m) => { const n = m[5] ? m[5].split(/,| and /).filter((x) => x.trim()).length : 0; return `${m[1]} ${m[2]} moved to \u201c${m[3]}\u201d${m[4] ? `: ${m[4]}` : ''}.${n ? ` ${/^\d+\b/.test(m[5]) ? m[5].match(/^\d+/)![0] : n} stood there already.` : ''}`; }],
  [r('^(.+), (\\$[\\d,.]+), [^,]+, won$'), (m) => `Won: ${m[1]}, ${m[2]}.`],
  [r('^(.+), (\\$[\\d,.]+), [^,]+, lost$'), (m) => `Marked as lost: ${m[1]}, ${m[2]}.`],
  [r('^INV-\\d+, ([^,]+), .+?, (\\$[\\d,.]+) came in, (\\$[\\d,.]+) still open'), (m) => `${of(m[1])} ${m[2]} is in. ${m[3]} is still open.`],
  [r('^changed: ([^."]+?)(?: now)?\\.'), (m) => `Changed: ${m[1]}.`],
  [r('^INV-\\d+, ([^,]+), (.+), (\\$[\\d,.]+), paid\\b'), (m) => `${of(m[1])} bill for ${m[3]} is paid.`],
  [r('^INV-\\d+, ([^,]+), (.+), (\\$[\\d,.]+), sent\\b'), (m) => `${m[1]} has your bill for ${m[3]}, with a button to pay.`],
  [r('^INV-\\d+, ([^,]+), (.+), (\\$[\\d,.]+), a draft'), (m) => `The bill for ${m[1]} is ready: ${m[2]}, ${m[3]}. It isn\u2019t sent yet.`],
  [r('^EST-\\d+, ([^,]+), (.+), (\\$[\\d,.]+), sent\\b'), (m) => `${m[1]} has your price: ${m[2]}, ${m[3]}.`],
  [r('^EST-\\d+, ([^,]+), (.+), (\\$[\\d,.]+), a draft'), (m) => `The price for ${m[1]} is ready: ${m[2]}, ${m[3]}. It isn\u2019t sent yet.`],
  [r('^all (\\d+) invoices are reminded'), (m) => `All ${m[1]} got a reminder.`],
  [r('^reminder to 1: (.+?) (\\$[\\d,.]+)$'), (m) => `${m[1]} got a reminder for ${m[2]}.`],
  [r('^reminder to (\\d+): (.+)$'), (m) => `${m[1]} got a reminder: ${m[2]}.`],
  [r('^(.+), (\\$[\\d,.]+), ([^,.$]+)$'), (m) => `${m[1]}, ${m[2]}, stands at \u201c${m[3]}\u201d now.`],
  [r('^to do for ([^:]+): (.+?), (today|tomorrow|[^,]+)$'), (m) => `It\u2019s on ${m[1] === me_() ? 'your' : of(m[1])} list for ${m[3]}: ${m[2]}.`],
  [r('^#?\\d+, [^:]+: (.+), new, (.+?) has it$'), (m) => `${m[2] === me_() ? 'It\u2019s on your list' : `${m[2]} takes care of it`}: ${m[1]}.`],
  [r('^done: (.+)$'), (m) => `Checked off: ${m[1]}.`],
  [r('^taken back\\. It all stands'), () => 'Taken back. It\u2019s the way it was before.'],
  [r('^(.+, .+) (?:is|are) gone$'), (m) => `Deleted: ${m[1]}.`],
  [r('^rule (".+?"), a draft'), (m) => `${m[1]} is built. It isn\u2019t switched on yet.`],
  [r('^rule (".+?")'), (m) => `${m[1]} is on now.`],
  [r('^(".+?") is (on|off)$'), (m) => `${m[1]} is ${m[2]} now.`],
  [r('^only when: the ai says no: (.+?)\\?+\\.'), (m) => `Not for ${m[1]}. For everybody else it stays as it is.`],
  [r('^the post for (.+?) is out: "([\\s\\S]*?)"'), (m) => `It\u2019s out on ${m[1]}: \u201c${m[2]}\u201d`],
  [r('^the status is out: "([\\s\\S]*?)"'), (m) => `Your Status is out: \u201c${m[1]}\u201d`],
  [r('^(.+?) (?:is|are) your .+?, (?:it was|they were) there already'), (m) => `You have that already: ${m[1]}, in your menu.`],
  [r('^(.+?) stands? in the menu\\b'), (m) => `${m[1]} has a page of its own now, in your menu.`],
  [r('^the (form|survey) ".*?" asks: (.+)$'), (m) => `The ${m[1]} is ready. It asks: ${m[2]}.`],
  [r('^answer to (.+?), \\d stars?: "([\\s\\S]*)"$'), (m) => `${m[1]} has an answer now: \u201c${m[2]}\u201d`],
  [r('^change, (.+?), (\\$[\\d,.]+), is on (.+?) to sign'), (m) => `The change is on ${m[3]} to sign: ${m[1]}, ${m[2]}.`],
  [r('^blocked: (.+?)(?: at [\\d:]+ [ap]m)?, (.+?)\\. Nobody can book it'), (m) => `${m[1][0].toUpperCase()}${m[1].slice(1)} is blocked, nobody can book it.`],
  [r('^open: (.+)$'), (m) => `Your hours now: ${m[1]}.`],
];
/** 9:00 AM is 9 AM, and it's a whole sentence. */
const tidy = (t: string) => { const x = t.trim().replace(/\bhis (?=(?:whole |own )?(?:kleegr|company|business|office|phone number)\b)/gi, (m) => (m[0] === 'H' ? 'Your ' : 'your ')).replace(/\b(\d{1,2}):00 ([AP]M)\b/g, '$1 $2').replace(/ Say "[^"]*" (?:to|and) [^.]*\.$/i, '').replace(/([.?!])\.$/, '$1').replace(/^[a-z]/, (c) => c.toUpperCase()); return !x || /[.!?\u201d"]$/.test(x) ? x : `${x}.`; };
/** What these give back is the answer to him, in whole sentences. No other tool's words get onto the glass. */ const ANSWERS = /^ask\.numbers$/;
/** '' = the report has no sentence for him yet: then the thinking part's own words stand there, or what the page shows. */
export function written(did: string, name = ''): string { const d = did.trim().replace(/\s+/g, ' ').replace(/\s*\((?:True, say it|The lines behind it|Say it)\b[\s\S]*$/i, '');
  if (name === 'deal.change') { const m = d.match(/^(.+), (\$[\d,.]+), [^$]+$/); if (m) return forGlass(tidy(`${m[1]}: ${m[2]} now.`)); }
  for (const [q, say] of L) { const m = d.match(q); if (m) return forGlass(tidy(say(m))); } return ANSWERS.test(name) && !/^\W*[{[]/.test(d) ? forGlass(tidy(d.split('\n')[0])) : ''; }
/** Several of them, one behind the other: "is ready, it isn't sent yet" and then "has your price" is one thing, and no sentence ends twice. */
export function allOf(did: string[]): string { return did.filter((x, i) => !(/isn\u2019t sent yet\.?$/.test(x) && did.slice(i + 1).some((y) => /\bhas your (?:price|bill)\b/.test(y)))).map((x) => x.trim().replace(/([.?!\u201d"])\.$/, '$1')).map((x) => (/[.!?\u201d"]$/.test(x) ? x : `${x}.`)).join(' '); }
/** One of them, whole: what happened in a sentence of ours, or what it asks him back. Never what the tool wrote for the thinking part. */
export const resultOf = (r: { ok: boolean; did: string; say: string; looks?: boolean }, name = ''): string => (r.ok ? written(r.did, name) || (r.looks ? opens() : 'Done.') : asksBack(r.say) || NOPE);
