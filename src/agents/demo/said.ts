/**
 * His own words in his demonstration (HIS-ASKS 13: eight facts told, at least five of them in it, and nothing told that he didn't say). His people, his name over the door and his size already stand in the case; here come the
 * things he said about his week: what he keeps it in today, what bothers him, and how many people, jobs and places it is. One more sentence at the scene where it fits, never two at one. What fits nowhere isn't said.
 */
import type { Notes } from '../index';
import type { Case } from './show';
import { allSaid } from './his';

const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const count = (n: number) => COUNT[n] ?? n.toLocaleString('en-US');
/** "in Excel", the way one says it after "today". */
const TODAY: [RegExp, string][] = [
  [/excel|spread ?sheet|google sheets?|\bsheets?\b/i, 'You told me it\'s in a spreadsheet today. Here nobody types it in.'], [/paper|notebook|white ?board|sticky|folder/i, 'You told me it\'s on paper today. Here it writes itself down.'],
  [/\bhead\b|memory|remember/i, 'You told me it\'s all in your head today. Here you can let go of it.'], [/e-?mail|outlook|gmail/i, 'You told me it\'s in your emails today. Here it stands where the work is.'], [/whats ?app|\btexts?\b|text messages/i, 'You told me it all sits in WhatsApp today. Your customers stay there, and your office has it here.'],
  [/phone|\bcalls?\b/i, 'You told me it all goes by phone today. This one didn\'t need a call.'],
];
/** Where what bothers him is taken care of: by whose scene, and what one can say about it there. */
const HURT: [RegExp, 'office' | 'boss' | 'out' | 'money', string][] = [
  [/don'?t (?:send|bring)|missing (?:papers|documents)|run after/i, 'office', 'Now they get asked, nicely, with one press.'], [/own (?:list|system|book|way|prices)|(?:every|each) (?:store|office|place)|two systems|different systems/i, 'office', 'Here all of them look at the same page.'],
  [/extra|change orders?|chang(?:e|es|ing)|never bill|not billed|approv|sign/i, 'boss', 'This one can\'t get lost.'],
  [/\bow(?:e|es|ing)\b|collect|\bpaid\b|\bpay|payments?\b|\bbills?\b|billing|invoice|money/i, 'money', 'Look, it\'s paid.'],
  [/through me|\bi do everything|(?:calls?|asks?|writes?|texts?) me\b|on me\b|only me|my yes|decid|no time|busy|chaos|crazy|overview|no idea|don'?t know (?:what|how)/i, 'boss', 'Now it\'s one question, and one press.'],
  [/where (?:they|my|everybody|the)|who'?s where|my (?:men|guys|crew|workers|drivers)|foreman|in the field|on the road|schedul|show up|late\b/i, 'out', 'You see it here, without calling anybody.'],
  [/answer|respon|call(?:s|ing)? back|miss(?:ed|ing)? (?:calls|messages)|calls|messages|whats ?app|lost|lose|losing|forget|forgot|fall|crack|follow|track|leads?\b|nobody knows|mix/i, 'office', 'This one can\'t get lost.'],
  [/papers?\b|documents?|files?\b|find/i, 'office', 'Here it stands in one place.'], [/stock|inventory|shelf|run out|order/i, 'boss', 'Here you hear it before it\'s gone.'],
];
const JOBS: [RegExp, string][] = [[/projects?\b/i, 'projects'], [/houses?\b/i, 'houses'], [/apartments?\b|units?\b/i, 'apartments'], [/patients?\b/i, 'patients'], [/loans?\b/i, 'loans'], [/jobs?\b|sites?\b/i, 'jobs']];
const PLACES: [RegExp, string][] = [[/stores?\b|shops?\b/i, 'stores'], [/offices?\b/i, 'offices'], [/warehouses?\b/i, 'warehouses'], [/cent(?:er|re)s?\b|clinics?\b/i, 'centers'], [/schools?\b/i, 'schools'], [/buildings?\b/i, 'buildings'], [/locations?\b|places?\b|branches/i, 'places']];

export function withHis(c: Case, n: Notes): Case {
  const acts = c.acts.map((a) => ({ ...a })), kind = (who: string) => c.people.find((p) => p.id === who)?.kind, more = new Map<string, string>(), all = allSaid(n);
  const add = (at: (a: (typeof acts)[number], i: number) => boolean, words: string) => { const a = acts.find((x, i) => !more.has(x.id) && at(x, i)); if (a) more.set(a.id, words); return !!a; };
  const is = { office: (a: { who: string }) => ['office', 'store', 'bills'].includes(kind(a.who) ?? ''), boss: (a: { who: string }) => kind(a.who) === 'boss', out: (a: { who: string }) => ['site', 'van'].includes(kind(a.who) ?? ''), money: (a: { id: string }) => /pay/.test(a.id) };
  // his size, once, at the very end
  const { people, jobs, places } = n.size, jobsName = JOBS.find(([w]) => w.test(all))?.[1], placeName = PLACES.find(([w]) => w.test(all))?.[1] ?? 'places', sizes = [places && places > 1 ? `${count(places)} ${placeName}` : '', jobs && jobs > 1 && jobsName && jobsName !== placeName ? `${count(jobs)} ${jobsName}` : '', people && people > 2 ? `${count(people)} people` : ''].filter(Boolean).slice(0, 2);
  const last = acts[acts.length - 1]; if (sizes.length) { last.say = last.say.match(/^.*?[.?!](?= |$)/)?.[0] ?? last.say; more.set(last.id, `With ${sizes.join(' and ')} it goes the same way every time.`); }
  // what bothers him, in his own words, the worst first
  for (const h of n.hurts.slice(0, 2)) { const w = h.trim().replace(/[.!]+$/, ''), k = /\bwait/i.test(w) ? (c.id === 'time' ? [/./, 'out', 'Here they know it before they leave the house.'] as const : [/./, 'office', 'This one got an answer right away.'] as const) : HURT.find(([x]) => x.test(w)); if (!k || w.length > 70) continue; if (!add(is[k[1]] as never, `You told me: "${w}." ${k[2]}`) && k[1] !== 'boss') add(is.boss as never, `You told me: "${w}." ${k[2]}`); }
  // what he keeps it in today
  const t = TODAY.find(([x]) => n.today.some((y) => x.test(y))); if (t) add((a) => is.office(a) || is.boss(a), t[1]);
  for (const a of acts) { const m = more.get(a.id); if (m) a.say = `${a.say} ${m}`; }
  return { ...c, acts };
}
