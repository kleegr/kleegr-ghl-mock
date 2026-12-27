/**
 * The people in his life who do something in his business: "my wife does the bills", "I have one bookkeeper", "my brother answers the phones". It isn't an order and it isn't nothing
 * either (demo-system/HIS-ASKS.md, 4: he uses everything he hears). That person is in, on the real staff page, and sees exactly that part. "My brother is a plumber" and "my wife
 * should see this" are nobody who works here. Words only; walk.ts does it. `node scripts/check-senses.mjs`.
 */
import { useStore } from '@/store/useStore';

export type Part = 'bills' | 'messages' | 'schedule' | 'papers' | 'everything';
export interface Whose { /** As it stands on the list: "My wife". */ name: string; /** As she says it: "Your wife". */ your: string; title: string; part: Part }
const KIN = 'wife|husband|son(?:-| )in(?:-| )law|son|daughter|brother(?:-| )in(?:-| )law|brother|sister|father|mother|cousin|nephew|partner|friend', JOB = 'book ?keeper|secretary|receptionist|office manager|office girl|assistant|manager|driver|accountant|dispatcher|processor|girl in the office|lady in the office';
const PARTS: [Part, RegExp][] = [['bills', /\b(?:bills?|billing|invoic\w*|books|payments?|money|collect\w*|checks|numbers|finances?)\b/], ['messages', /\b(?:phones?|calls?|whats ?apps?|texts?|messages?|e?mails?|customers?|clients?|answer\w*|picks? up)\b/], ['schedule', /\b(?:schedul\w*|calendar|appointments?|deliver\w*|driv\w*|who goes where|dispatch\w*)\b/], ['papers', /\b(?:papers?|paper ?work|documents?|contracts?|files?)\b/], ['everything', /\b(?:everything|the (?:whole )?office|it all|all of it|the business)\b/]];
const OF: [RegExp, Part][] = [[/book ?keeper|accountant/, 'bills'], [/secretary|receptionist|assistant|girl|lady/, 'messages'], [/driver|dispatcher/, 'schedule'], [/processor/, 'papers'], [/manager/, 'everything']];
/** What that person sees, in the words of the staff page: what stays on, and what goes off. */
export const SEES: Record<Part, { hide: string; show: string; says: string }> = {
  bills: { show: 'bills', hide: 'customers; calendar; chats; reports; marketing; website; board; tasks; automation; tickets; phone; schedule', says: 'sees only the bills' },
  messages: { show: 'chats; customers; phone', hide: 'money; reports; marketing; website; board; automation; settings', says: 'sees every message' },
  schedule: { show: 'schedule; calendar', hide: 'money; reports; chats; marketing; website; board; automation; settings', says: 'sees only the schedule' },
  papers: { show: 'customers; tasks', hide: 'money; reports; marketing; website; automation; settings', says: 'sees no money' },
  everything: { show: 'money; customers; calendar; chats; board; tasks', hide: '', says: 'sees what you see' },
};
/** What it understood of it, for the gate: who, that he does something, and what. */
export const WHOSE = [new RegExp(`\\b(?:${KIN}|${JOB})\\b|\\b(?:always|only|usually|still|does|do|makes?|writes?|sends?|handles?|takes? care of|answers?|picks?(?: up)?|runs?|doing|in charge of|responsible for|works?|keeps?|manages?|sits|full ?time|part ?time|good|one|just|has|down|over|out|all|girl|lady|office)\\b`), ...PARTS.map(([, r]) => r)];
export function whose(words: string): Whose | undefined {
  const w = words.toLowerCase().replace(/[’`]/g, '\'').replace(/[.!?,;]+/g, ' ').replace(/\s+/g, ' ').trim(); if (w.split(' ').length > 16 || /\b(?:should|wants? to see|look|come|is a|was a|has a|called me|told me|used to|need an?|looking for|computer)\b/.test(w)) return undefined;
  const cap = (t: string) => t[0].toUpperCase() + t.slice(1), made = (who: string, part: Part): Whose => { const n = who.replace(/ in the office/, '').replace(/bookkeeper|book keeper/, 'bookkeeper'); return { name: `My ${n}`, your: `Your ${n}`, title: new RegExp(`^(?:${JOB})$`).test(who) ? cap(n) : { bills: 'Bills', messages: 'Messages', schedule: 'Schedule', papers: 'Papers', everything: 'Partner' }[part], part }; };
  const does = w.match(new RegExp(`\\b(?:my|our|the) (${KIN}|${JOB}) (?:always |only |usually |still )?(?:does|do|makes?|writes?|sends?|handles?|takes? care of|answers?|picks?|runs?|is (?:doing|on|in charge of|responsible for)|works? (?:on|in|with)|keeps?|has|manages?|sits)\\b(.*)$`));
  if (does) { const part = PARTS.find(([, r]) => r.test(`${does[0].slice(does[0].indexOf(does[1]) + does[1].length)}`))?.[0]; return part && !/\b(?:never|not|forgets?)\b/.test(does[2]) ? made(does[1], part) : undefined; }
  const by = words.replace(/[’`]/g, '\'').trim().match(/^(?:(?:and|so|but|now|then),? )?(\p{Lu}[\p{L}'-]{2,}) (?:always |only |usually |still )?(?:does|makes|writes|sends|handles|takes care of|answers|is (?:doing|in charge of|responsible for)|manages)\b(.*)$/u);      // "Yossi does the bills"
  if (by && !/^(?:everything|anything|nothing|something|anybody|\w+s|all|money|work|office|family|team|staff|everybody|nobody|somebody|everyone|someone|kleegr|he|she|it|this|that|who|what|which|how|when|where|why|the|my|our)$/i.test(by[1]) && !/\b(?:never|not|forgets?|me|us|my)\b/.test(by[2].toLowerCase())) { const part = PARTS.find(([, r]) => r.test(by[2].toLowerCase()))?.[0], s = useStore.getState(); if (part && !s.contacts.some((c) => c.lastName === by[1])) { const u = s.users.find((x) => !x.isCurrentUser && x.name.split(' ')[0] === by[1]); return { name: u?.name ?? by[1], your: by[1], title: made('friend', part).title, part }; } }
  const has = w.match(new RegExp(`\\b(?:i|we)(?:'ve| have| got| have got)? (?:only |just )?(?:got |have )?(?:a|an|one) (?:full ?time |part ?time |good )?(${JOB})\\b(.*)$`)) ?? w.match(new RegExp(`^(?:it'?s )?(?:only |just )?me and (?:my|a|one) (${JOB}|${KIN})\\b(.*)$`));
  if (!has || /\b(?:don'?t|doesn'?t|never|no)\b/.test(w)) return undefined; return made(has[1], PARTS.find(([, r]) => r.test(has[2]))?.[0] ?? OF.find(([r]) => r.test(has[1]))?.[1] ?? 'everything');
}
