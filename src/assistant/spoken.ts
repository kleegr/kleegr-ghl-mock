/**
 * What he means, out of the way he says it. Chaim, Dec 27, 8:51 AM: "um how the pipeline ... you make everything to be ... in the ... first ... stage". People look for a word, say one twice, and put themselves right in the middle of the
 * sentence: "Text Klein that we're coming at two, no, at three". Whoever reads that by plain rules sends Klein "at two, no, at three" (HIS-ASKS 35: "It waits for the end and does the whole one. It never does the first half").
 * Only what's read by plain rules goes through here. Whoever thinks gets his own words. `sure` is false when he took something back and it isn't plain what: then nothing is done by plain rules.
 */
const UMS = /[\s,.;-]*(?<![\w'])(?:u+m+|u+h+(?!-)|e+r+m*|h+m+|e+h+m*|you know what i mean|what'?s (?:his|her|its|their|the) name(?: again)?|what do (?:you|they) call (?:it|him|her|that)|how do (?:you|i) (?:say|call|put) (?:it|that|this)|how should i say(?: it)?|the thing,? what'?s it called)(?![\w'])[\s,.;-]*/gi;
const TWICE = /(?<![\w'])(the|to|a|an|and|in|of|on|with|for|from|my|our|his|her|i|we|he|she|they|you|is|it|that i|i want|i need|can you|so|at|if|when)(?:[\s,.-]+\1(?![\w']))+/gi, TWOFOLD = /(?<![\w'])(?!(?:one|two|three|four|five|six|seven|eight|nine|zero|that|had|no)\b)([a-z]{3,})(?:[\s,.-]+\1(?![\w']))+/gi;
const NUM = '(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|half)', NUMS = `(?:\\$?\\d[\\d,.:]*k?(?![\\w])|(?:a (?=hundred|thousand|million|dozen))?${NUM}(?:(?:[ -]| and (?=a half|${NUM}))(?:${NUM}|a half))*)`;
const UNITS = "(?:dollars?|bucks|percent|%|o'?clock|[ap]\\.?m\\.?(?![\\w])|hours?|minutes?|days?|weeks?|months?|years?|people|guys|men|workers|stores?|projects?|jobs?|pieces|boxes|units?|apartments?|trucks?|times|tickets?)";
const DAY = '(?:(?:sun|mon|tues|wednes|thurs|fri|satur)days?|shabbos|today|tomorrow|tonight|yesterday|next week|this week|next month)(?: (?:morning|afternoon|evening|night))?', PART = '(?:(?:every|each) (?:single )?(?:morning|evening|afternoon|night|day|week|month|year)|at night|in the (?:morning|afternoon|evening|night)|on weekends?|on the weekend|during (?:lunch|the day|the night)|after hours|(?:before|after) (?:lunch|work))';
/** What can stand for something else of its own kind, the plainest first. */
const KINDS: [string, string][] = [
  ['which', '(?:the |that |this )?(?:first|second|third|last|next|other|top|bottom|middle|bigger|smaller|big|small|new|old|red|green|blue|yellow|late|open)(?: (?:one|ones|card|job|bill|step|stage|line|column|box))?(?![\\w])|(?:that|this) one'],
  ['day', `(?:(?:on|for|by|until|till|from) )?(?:(?:this|next|every|the coming) )?${DAY}(?![\\w])`], ['number', `(?:(?:at|around|about|by|until|till|for|before|after) )?(?:half an hour|an? (?:hour|week|month|day|year)(?: and a half)?|${NUMS})(?: (?:in the (?:morning|afternoon|evening)|${UNITS}))?(?![\\w])`], ['part', PART],
];
const WHEN = `(?:${KINDS[1][1]}|${PART})`, NOUN = '(?:(?:to|in|into|on|for|from|with) )?(?:the|my|our|his|her|their) [a-z]{3,}(?: [a-z]{4,})?', PERSON = "(?:(?:to|for|with|from) )?(?:(?:Mr|Mrs|Ms|Dr)\\.? )?\\p{Lu}[\\p{L}'-]+(?: \\p{Lu}[\\p{L}'-]+)*";
const STRONG = "(?:no,? wait|wait,? no|no,? no|no,? sorry|sorry,? no|no,? actually|actually,? no|no,? i mean(?:t)?|or rather|i mean(?:t)?|scratch that|make (?:that|it)|hold on|let'?s say|better)", WEAK = '(?:no|wait|sorry|actually|rather)';
/** The place where he takes it back. A bare "no" only behind a comma or a stop: "Tell him no, we can't" is what he wants said. */
const BACK = new RegExp(`(?:[\\s,.;-]+${STRONG}|\\s*[,.;-]+\\s*${WEAK})(?:[\\s,.;-]+(?:no|wait|sorry|actually|i mean|it'?s|make (?:that|it)|rather))*(?<end>[,.;-]*)\\s+`, 'gi');
const VERB = /^(?:please )?(?:show|open|text|send|call|put|add|make|book|move|delete|cancel|remind|give|tell|write|change|take|find|sort|mark|assign|post|print|bill|charge|email|answer|let|build|create|hide|turn|leave|keep|ask|forget|bring|close|copy|rename|whatsapp)\b/i, NOTNAME = /^(?:I|I'm|I'll|I've|OK|Okay|Excel|Kleegr|Google|WhatsApp|AI|The|A|An|My|Our|His|Her|Please|Yes|No|And|So|But|Then|Now)$/;
const tidy = (w: string) => w.replace(/\s+([,.;?!])/g, '$1').replace(/([,.;])(?:\s*[,;.])+/g, '$1').replace(/\s{2,}/g, ' ').replace(/^[\s,.;-]+/, '').replace(/[\s,;-]+$/, '').trim();
/** The last thing of that kind in what he said before. */
const lastOf = (r: string, w: string, flags = 'giu') => { let hit: RegExpMatchArray | undefined; for (const m of w.matchAll(new RegExp(`(?<![\\w$'])(?:${r})`, flags))) hit = m; return hit; };
const name_ = (w_: string) => { const w = w_.replace(VERB, (x) => x.toLowerCase()), l = [...w.matchAll(new RegExp(PERSON, 'gu'))].filter((m) => { const p = m[0].replace(/^(?:to|for|with|from) /, ''); return !NOTNAME.test(p) && !new RegExp(`^${DAY}$`, 'i').test(p); }); return l[l.length - 1]; };

export function spoken(said: string): { w: string; sure: boolean } {
  let w = said.replace(/[\u2018\u2019]/g, "'").replace(/\s*(?:\u2026|\.{2,})\s*/g, ' ').replace(/\s*[\u2014\u2013]\s*/g, ', '); const plain = w; w = w.replace(UMS, (m: string, ...x: unknown[]) => { const at = x[x.length - 2] as number, all = x[x.length - 1] as string; return /[.;]\s*$/.test(m) && at ? '. ' : at && /,/.test(m) && /^(?:he|she|they|we|i|it)\b/i.test(all.slice(at + m.length)) ? ', ' : ' '; }).replace(TWICE, '$1').replace(TWOFOLD, '$1'); let sure = true;
  w = w.replace(/\b(make|put|set|turn|move|open|show|send|call|text) ((?:the|my|his|her|our) [a-z]+)[\s,.-]+\1 (?:it|them|him|her) /gi, '$1 $2 '); /* "Make the, how do you say, the board, make it only show the late ones" */
  for (let i = 0; i < 4; i++) {
    const m = [...tidy_(w).matchAll(BACK)].find((x) => x.index! > 3), all = tidy_(w); if (!m) break; const a = all.slice(0, m.index).replace(/[\s,.;-]+$/, ''), b = all.slice(m.index! + m[0].length), strong = new RegExp(STRONG, 'i').test(m[0]) || /[,.;-]\s*$/.test(m[0]);
    const put = (x: RegExpMatchArray, y: string, unit = '') => { const after = a.slice(x.index! + x[0].length).match(/^ ([a-z']+)/i)?.[1], again = !!after && b.slice(y.length).match(/^ ([a-z']+)/i)?.[1]?.toLowerCase() === after.toLowerCase(); /* "Klein owes me, no, Stern owes me two thousand" */ const pre = x[0].match(/^(?:to|in|into|on|for|from|with|at|by|until|till|around|about|before|after) /i)?.[0] ?? '', own = /^(?:to|in|into|on|for|from|with|at|by|until|till|around|about|before|after) /i.test(y); return `${a.slice(0, x.index)}${own ? '' : pre}${y}${unit}${again ? '' : a.slice(x.index! + x[0].length)}${b.slice(y.length).replace(/^[,;]\s+(?=(?:to|and|for|with|on|at|in|that)\b)/i, ' ')}`; };
    let to = '';
    for (const [k, r] of KINDS) { const y = b.match(new RegExp(`^(?:${r})`, 'iu'))?.[0]; if (!y) continue; let x = lastOf(r, a); if (!x && k === 'day') x = lastOf(PART, a); if (!x && k === 'part') x = lastOf(WHEN, a); if (!x) continue; if (k === 'number' && /^one$/i.test(x[0])) continue; const u = k === 'number' && !new RegExp(UNITS, 'i').test(y) ? x[0].match(new RegExp(` ${UNITS}$`, 'i'))?.[0] ?? '' : ''; to = put(x, y, u); break; }
    if (!to) { const y = b.match(new RegExp(`^${PERSON}(?:'s)?`, 'u'))?.[0], x = y && !NOTNAME.test(y) ? name_(a) : undefined; if (x && y) to = put(x, y); }
    if (!to) { const f = b.match(/^[a-z']+/i)?.[0], x = f && lastOf(`${f}(?![\\w'])`, a); if (x) to = `${a.slice(0, x.index)}${x.index ? b : b.replace(/^./, (y) => y.toUpperCase())}`; /* "he likes, no, he hates phone calls": he begins that part again */ }
    if (!to && VERB.test(b)) { const who = name_(a)?.[0].replace(/^(?:to|for|with|from) /, '').replace(/'s$/, ''); to = who ? b.replace(/\b(?:him|her|them)\b/i, who) : b; /* "Call Klein, no, text him" */ }
    if (!to) { const y = b.match(new RegExp(`^${NOUN}(?=$|[,.;])`, 'u'))?.[0], x = y ? lastOf(NOUN, a, 'gu') : undefined; if (x && y && x.index! + x[0].length >= a.length - 1) to = put(x, y); }
    if (!to) { if (strong) sure = false; break; } w = to;
  }
  w = w.replace(/^((?:(?:ok(?:ay)?|so|now|and|please)[, ]+)*)take ((?:the|that|this|my) .{2,40}?),? and (move|put|send|give|mark|delete|copy|close|cancel) (?:it|that|him|her)\b/i, '$1$3 $2'); /* "Take the second one and move it to done" is one order */
  w = tidy(w); return w && w !== tidy(plain) ? { w, sure } : { w: said, sure };
}
const tidy_ = (w: string) => w.replace(/\s+([,.;?!])/g, '$1').replace(/\s{2,}/g, ' ').trim();
