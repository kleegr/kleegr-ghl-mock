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
  [r('^asked "([^"]+)"\\. it answers: "([^"]+)"'), (m) => `Asked: \u201c${m[1]}\u201d It answers: \u201c${m[2]}\u201d`],
  [r('^(.+?) and the ai wrote back and forth, .*?the last one: "([^"]+)"'), (m) => `The AI answered ${m[1]} by itself: \u201c${m[2]}\u201d`],
  [r('^(\\d+) are waiting: ([^:"]+):'), (m) => `${m[1]} people wait for an answer. ${m[2]} is first.`],
  [r(`^([^,]+), (${DAY}), .+?, with (\\w+), was with (\\w+)`), (m) => `${m[3]} goes to ${m[1]} ${on(m[2])} now, not ${m[4]}.`],
  [r(`^([^,]+), (${DAY}), .+?, with (\\w+), (\\d+ minutes?) drive`), (m) => `${m[3]} goes to ${m[1]} ${on(m[2])}, ${m[4]} away. That\u2019s the shortest drive.`],
  [r('^(.+), (\\$[\\d,.]+), .+?, lost, because: (.+)$'), (m) => `Marked as lost: ${m[1]}, ${m[2]}, ${m[3]}.`],
  [r('^(.+?), \\$[\\d,.]+, .+?, is marked urgent now'), (m) => `\u201c${m[1]}\u201d is marked urgent now, in red.`],
  [r('^"([^"]+)" for ([^,:]+), a draft'), (m) => `\u201c${m[1]}\u201d is ready for ${m[2]}. It isn\u2019t sent yet.`],
  [r('^INV-\\d+ for ([^,]+), .+?, (\\$[\\d,]+)(?:\\.00)?, sent with a button to pay'), (m) => `${m[1]} has your bill for ${m[2]}, with a button to pay.`],
  [r('^the agent on the phone: (?:done: )?(".+?" is one of its rules now)\\.'), (m) => `On the phone, ${m[1]}.`],
  [r('^the agent on the phone: (?:done: )?([^."]+)\\.'), (m) => `${m[1]}.`],
  [r('^one sees both sides, Kleegr and ([^.]+)\\. (.+?)\\.'), (m) => `Kleegr and ${m[1]}, side by side: ${m[2].replace(/\bINV-0*/g, 'bill ').replace(/\bstands in the room\b/, 'is in the room')}.`],
  [r('^ready answer "([^"]+)"'), (m) => `The answer \u201c${m[1]}\u201d is ready for next time.`],
  [r('^(".+?") he had already'), (m) => `You have that already: ${m[1]}.`],
  [r('^(\\d+) ready ones\\b'), (m) => `${m[1]} are ready to switch on.`],
  [r('^.+? did it, and (\\d+) things happened by themselves in (\\d+ seconds?)'), (m) => `One press, and ${m[1]} things happened by themselves in ${m[2]}.`],
  [r('^(\\d+) changed: ([^;]+)(?:;|$)'), (m) => `${m[1]} prices are new now. ${m[2]}, for example.`],
  [r('^([^:"]+?) gets it (.+?): "([^"]+)"'), (m) => `${m[1]} gets it ${/^(?:today|tomorrow|now)/i.test(m[2]) ? m[2] : `on ${m[2]}`}: \u201c${m[3].replace(/\{first\}/g, m[1].split(' ')[0])}\u201d`],
  [r('^gift card \\S+ for ([^,]+), (\\$[\\d,.]+), paid'), (m) => `${m[1]} has a gift card for ${m[2]}. The code went out by text.`],
  [r('^(\\d+ miles around [^:]+): '), (m) => `You take jobs up to ${m[1]} now.`],
  [r('^[^:"]+: yes\\. ([^.]+)\\.'), (m) => `Yes. ${m[1]}.`],
  [r('^([^:"]+): only he sees it'), (m) => `Only you see the mail in ${m[1]} now.`],
  [r('^(".+?") has (\\d+) lessons now'), (m) => `${m[1]} has ${m[2]} lessons now.`],
  [r('^[^"]+?, (?:on|off), says first "([^"]+)"'), (m) => `It picks up like this now: \u201c${m[1]}\u201d`],
  [r('^on whatsapp he said "([^"]+)", and the assistant answered: "([^"]+)"'), (m) => `You write: \u201c${m[1]}\u201d The answer: \u201c${m[2]}\u201d`],
  [r('^\\{([^}]+)\\} says "([^"]+)" now'), (m) => `\u201c${m[1]}\u201d says \u201c${m[2]}\u201d everywhere now.`],
  [r('^the ai writes the answer, he presses post'), () => 'The AI writes the answers to your reviews, and you press Post.'],
  [r('^(".+?") is there: he presses and talks'), (m) => `${m[1]} is there: one press, they talk, and the AI answers out loud.`],
  [r('^written: "([^"]+?[.!?:])(?: |")'), (m) => `It\u2019s written: \u201c${m[1].replace(/^(.+?) Hi \{first\},.*$/, '$1')}\u201d`],
  [r('^he\'s the customer now'), () => 'You\u2019re the customer now. Write something and see what comes back.'],
  [r('^left: ([^".]+)$'), (m) => `In your menu now: ${m[1]}.`],
  [r('^([^:"]+): by (e-?mail|text|phone|whatsapp)$'), (m) => `${m[1]} hears from you by ${m[2]} now.`],
  [r('^([^:"]+): gets no messages any ?more'), (m) => `${m[1]} gets no messages anymore.`],
  [r('^([^:"]+): only by phone, no messages'), (m) => `Only calls for ${m[1]} now, no messages.`],
  [r('^([^:"]+): (didn\'t come|came)$'), (m) => `${m[1]} ${m[2]}.`],
  [r('^a new folder "([^"]+)"'), (m) => `The folder \u201c${m[1]}\u201d is there.`],
  [r('^sent to (\\d+) (customers?)(?:,? [^:]+?)?: "([\\s\\S]*?)"'), (m) => `${m[1]} ${m[2]} got it: \u201c${m[3]}\u201d`],
  [r('^the board goes: ([^.]+)'), (m) => `Your new board: ${m[1].split(', ').filter((x) => !/^(?:won|lost)$/i.test(x)).join(', ')}.`],
  [r('^there\'s a field (".+?") on every (\\w+) now'), (m) => `${m[1]} stands on every ${m[2]} now.`],
  [r('^([A-Z][A-Z0-9]{2,}), (\\S+ off)\\b.*?, on\\b'), (m) => `The code ${m[1]} works now: ${m[2]}.`],
  [r('^the dashboard (.+?) is there, with (\\d+) cards?'), (m) => `\u201c${m[1]}\u201d is a dashboard of its own now.`],
  [r('^here it is: (.+?)\\.(?: |$)'), (m) => `Your page is there: ${m[1]}. Nobody sees it before you say so.`],
  [r('^(.+?) went the whole way in front of him: ([^.]+)\\.(?: (.+))?$'), (m) => `From \u201c${m[2].split(', ')[0]}\u201d to \u201c${m[2].split(', ').pop()}\u201d, that was ${m[1]}.${m[3] ? ` ${m[3]}` : ''}`],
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
/** What these give back is the answer to him, in whole sentences. No other tool's words get onto the glass. */ const ANSWERS = /^(?:ask\.numbers|idea\.show)$/;
/**
 * A report nobody wrote a line for: its first sentence, when that's plain English and about the thing itself. What talks about him to somebody else ("he had it already"), what tells the thinking part what to do, and what holds a code stays out:
 * then '' and the page speaks for itself. `node scripts/check-done.mjs` prints every one there is.
 */
const OURS = /\b(?:ask|tell|say|offer|show) (?:him|them|it)\b|\b(?:he|him|himself|she|one sees|the visitor)\b|\b(?:his|her) (?:yes|own|whole)\b|\{|\}|undefined|\bnull\b|\b[A-Z]{2,4}-[A-Z0-9-]{3,}|\bthe agent on the phone:|https?:|\u2026|\.\.\./;
const VERB = /\w'(?:s|re|ll)\b|\b(?:stops?|shows?|counts?|does|do|stands?|lies|is|are|was|were|has|have|goes?|went|gone|gets?|got|can|works?|comes?|came|runs?|asks?|asked|keeps?|fits?|sees?|stays?|hears?|picks?|rings?|says?|speaks?|knows?|writes?|wrote|written|pays?|paid|waits?|looks?|looked|opens?|costs?|closed|called|brought|happened|put|sent|cut|gave|built|left|didn't|doesn't|[a-z]{3,}ed)\b/;
const PLAINER: [RegExp, string][] = [[/\bJOB-0*(\d+)\b/g, 'job $1'], [/\bINV-0*(\d+)\b/g, 'bill $1'], [/\bEST-0*(\d+)\b/g, 'price $1'], [/\bin his menu\b/gi, 'in your menu'], [/\bhis\b/g, 'your'], [/\b(?:it )?stands there\b/gi, 'is there'], [/\bstand there\b/gi, 'are there'], [/\b(?:stands|stand) (on|in|among) /gi, 'IS $1 '], [/\bwho-?ever\b/gi, 'whoever'], [/\bunscheduled, no day yet\b/i, 'no day yet'], [/\b(\d+)m\b/g, '$1 minutes'], [/\b1h\b/g, 'an hour'], [/\b(\d+)h\b/g, '$1 hours'], [/\bit lies in your files\b/, 'it\u2019s in your files'], [/, he only listens\b/, '']];
export function plainly(did: string): string {
  let t = did.trim().replace(/\s+/g, ' ').replace(/\s*\([^)]{60,}\)?/g, ''); for (const [q, w] of PLAINER) t = t.replace(q, w); t = t.replace(/(\S+) IS (on|in|among) /g, (_, a: string, b: string) => `${a} ${/(?:^(?:they|we|people|these|those)$|[^s]s$)/i.test(a) ? 'are' : 'is'} ${b} `);
  /* a point inside of a quote ends nothing */ let q = false, end = t.length; for (let i = 0; i < t.length; i++) { if (t[i] === '"') q = !q; else if (!q && /[.?!]/.test(t[i]) && (t[i + 1] === ' ' || i === t.length - 1) && !/\b(?:Mrs?|Dr|St|No|vs)$/.test(t.slice(0, i)) && !/[ :]\d$/.test(t.slice(0, i))) { end = i + 1; break; } } let x = t.slice(0, end); if (x.length > 125) { const h = x.split(/: |; /)[0]; if (h.length > 24 && h.length < 125 && /\b(?:is|are|has|have|goes|go|went|got|on|off|now|built|there|connected|sent|changed|moved|works?)\b/i.test(h)) x = h; else return ''; }
  if (x.length < 9 || OURS.test(x) || /: ,/.test(x) || x.split(' ').length < 3 || /^the call of\b/i.test(x) || x.split(' ').length < 5 && !VERB.test(x) && !/^[^:]{3,60}: \S+ \S+/.test(x)) return ''; return x.replace(/^"([^"]*)"/, '\u201c$1\u201d');
}
/** '' = the report has no sentence for him yet: then the thinking part's own words stand there, or what the page shows. */
export function written(did: string, name = ''): string { const d = did.trim().replace(/\s+/g, ' ').replace(/\s*\((?:True, say it|The lines behind it|Say it)\b[\s\S]*$/i, '');
  if (name === 'deal.change') { const m = d.match(/^(.+), (\$[\d,.]+), [^$]+$/); if (m) return forGlass(tidy(`${m[1]}: ${m[2]} now.`)); }
  for (const [q, say] of L) { const m = d.match(q); if (m) return forGlass(tidy(say(m))); } if (ANSWERS.test(name) && !/^\W*[{[]/.test(d)) return forGlass(tidy(did.trim().split('\n')[0])); const own = plainly(d); return own ? forGlass(tidy(own)) : ''; }
/** Several of them, one behind the other: "is ready, it isn't sent yet" and then "has your price" is one thing, and no sentence ends twice. */
export function allOf(did: string[]): string { return did.filter((x, i) => !(/isn\u2019t sent yet\.?$/.test(x) && did.slice(i + 1).some((y) => /\bhas your (?:price|bill)\b/.test(y)))).map((x) => x.trim().replace(/([.?!\u201d"])\.$/, '$1')).map((x) => (/[.!?\u201d"]$/.test(x) ? x : `${x}.`)).join(' '); }
/** One of them, whole: what happened in a sentence of ours, or what it asks him back. Never what the tool wrote for the thinking part. */
export const resultOf = (r: { ok: boolean; did: string; say: string; looks?: boolean }, name = ''): string => (r.ok ? written(r.did, name) || (r.looks ? opens() : 'Done.') : asksBack(r.say) || NOPE);
