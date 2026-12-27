/**
 * "Let me build yours" (demo-system/EXPERIENCE.md, act 3): what he told about his business, and the four or five parts that get built out of it, with the words of his own trade.
 * Works for all 24 trades and for one nobody has a template for: the columns, the fields and the steps come out of what stands in the demo for that trade. `node scripts/check-plan.mjs`.
 */
import { linesOf } from '@/modules/automations/words';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { senses, weighs } from '@/visit/senses';
import { deepParts } from './fitsize';
import { count, sizeOf, type Size } from './size';
import type { Workflow } from '@/types';
import type { Turn } from './mind';

/** `sees`: who may see what. `report`: the numbers for the boss. Only a big business gets those (size.ts). */
export type Kind = 'pipeline' | 'object' | 'automation' | 'calendar' | 'form' | 'agent' | 'bill' | 'sees' | 'report';
export interface Part {
  id: string; kind: Kind; /** Its name on the page: "Service calls". */ name: string; /** The columns, the fields, the steps, the kinds of visits, the questions: at most six, each one short line. */ words: string[];
  /** The thought the voice says while it's being built. */ say: string; /** His own words it answers, when he said some. */ because?: string;
  /** The page it stands on, and what in the demo it is: whoever builds it can take that away before and bring it in piece by piece, with everything that's in it. */ page: string; from?: string; /** Out of a big business of its own (data/industries/deep): it brings its own words for what it's worth. */ deep?: boolean; /** What it's worth, when it isn't what such a part is usually worth: a list of dishes hangs on no customer. */ means?: string }
/** What he told so far. '' and none = he didn't say it. */
export interface Facts { trade: string; label: string; name: string; /** "4", "just me" */ team: string; /** How his customers reach him: calls, WhatsApp, texts, email, walk in. */ reach: string[]; /** What bothers him, by its place, with his own words. */ hurts: { place: string; words: string }[]; /** What he wants to see. */ asked: string[]; /** How big his business is, by what he said: a small one gets three parts, a big one six (size.ts). */ size?: Size }

const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety', ONES = 'one|two|three|four|five|six|seven|eight|nine';
const COUNT = `(\\d{1,4}|(?:(?:a|${ONES}) )?hundred(?: and)?(?: (?:${TENS}|ten|eleven|twelve|fifteen|${ONES})\\b)?|(?:${TENS})(?:[- ](?:${ONES}))?|${ONES}|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)`, MEN = '(?:people|guys|men|workers|employees|agents|officers|brokers|cleaners|cooks|waiters|aides|therapists|tutors|mechanics|movers|electricians|plumbers|carpenters|painters|installers|stylists|sales ?(?:men|people)|bookkeepers|accountants|closers|adjusters|pharmacists|hygienists|helpers|foremen|dispatchers|barbers|bakers|trainers|coaches|designers|engineers|programmers|assistants|processors|attorneys|paralegals|operators|welders|roofers|drivers|techs?|technicians|girls|women|ladies|teachers|nurses|doctors|lawyers|of us|in the office|on the road|brothers|partners)';
const NOT = '(?!\\s*(?:-|hundred|thousand|dozen|or|%|dollars|years|months|days|hours|minutes|stores|locations|trucks|houses|homes|doors|units|apartments|buildings|calls|customers|clients|jobs|cars|o\'clock|am\\b|pm\\b))', SOFT = '(?:about |around |maybe |like |almost |over |only |just )?';
/** "They need ten more people" isn't about his team, and three hundred girls in a camp are no workers. */ const NOTHIS = /\b(?:needs?|send(?:s|ing)?|sent|want(?:s|ed)?|call(?:s|ing)?|find) (?:me |us |them |him |out )?(?:\S+ )?more\b|\b(?:camp|school|seminary|cheder|yeshiva|girls school)\b[^.?!]*\b(?:girls|women|ladies)\b/i;
const TEAM = [new RegExp(`\\b(?:we(?:'re| are)|there(?:'s| are))\\s+${SOFT}(?:a team of )?${COUNT}\\b${NOT}`, 'i'), new RegExp(`(?<!\\bfor (?:about |over )?)\\b${COUNT}\\s+(?:\\w+ )?${MEN}\\b(?!\\s+(?:called|call me|wrote|write me|asked|want|waited|wait|complained|came|didn|owe))`, 'i'), new RegExp(`^\\W*(?:(?:yes|yeah|so|like|maybe|about)[, ]+)*${COUNT}[.!]?$`, 'i')];
/** "Six managers and three drivers": some of his people. They add up, and count only while he didn't say how many they are. Subs are other companies, and managers say that there are many more: "6 project managers". */
const CHIEFS = new RegExp(`\\b${COUNT}\\s+((?:\\w+ )?(?:managers|foremen|supers|supervisors|estimators))\\b`, 'i'), SOME = new RegExp(`\\b${COUNT}\\s+(?:\\w+ )?(?:secretaries|clerks|packers|reps|helpers|drivers|officers|agents|brokers|nurses|doctors|teachers|lawyers|therapists|bookkeepers|movers|cleaners|cooks|waiters|aides|tutors|mechanics|(?:of us )?in the office|on the road|partners|brothers)\\b`, 'gi');
/** What runs out on a day: renewals, licenses, permits, policies. No phone and no bill, somebody has to be told before. */
const DUE = /\brenew\w*|\bexpir\w*|\blaps(?:e|es|ed|ing)\b|\b(?:licen[sc]\w*|polic(?:y|ies)|insuranc\w*|permits?|leases?|contracts?|certificat\w*|papers|warrant\w*|registrations?|inspections?)\b.{0,30}\br[ua]n(?:s|ning)? out\b|\bdeadlines?\b/i;
/** The voice asked what goes wrong by him: then one or two words are the whole answer ("Renewals.", "The phone."). */
const TROUBLED = /\b(?:bother|drives? you|crazy|hurt|hardest|worst|headache|trouble|problem|go(?:es)? wrong|annoy|hate|takes? (?:the most|all|up|too)|eats? up|get rid of|slip|los(?:e|ing)|fall(?:s|ing)? (?:through|between)|first thing|biggest)\w*\b[^?]*\?/i, EMPTY = /^(?:yes|yeah|yep|no|nah|nope|ok(?:ay)?|sure|nothing|everything|all of it|not really|hm+|what|why|good|fine|thanks?|thank you|you|me|maybe|nobody|hello|hi|i don'?t know|don'?t know|no idea|wait|stop|go on|next|skip.*|just looking|that|this|it|a lot|many things|who knows)$/i;
/** The place in his Kleegr that ends it. */
const placeOf = (w: string): string | undefined => (DUE.test(w) ? 'due' : senses(w)?.place);
/** "Only me and my partner see the prices" isn't about how many they are. */
const ALONE = /\bi\b[^.?!]{0,30}\balone\b|\b(?:just|only) me\b(?!\s+(?:and|sees?|knows?|has|gets|can|should)\b)|\bby myself\b|\bon my own\b|\bi'?m alone\b|\bi do (?:it all|everything) (?:myself|alone)\b|\bone man\b/i;
const REACH: [string, RegExp][] = [['WhatsApp', /\bwhats ?app\b/i], ['calls', /\b(?:calls?|calling|phone|ring(?:s|ing)?)\b/i], ['texts', /\btexts?\b|\bsms\b/i], ['email', /\be-?mails?\b/i], ['walk in', /\bwalk[- ]?ins?\b|\bcome (?:in|into)\b|\bthe door\b/i], ['the website', /\bwebsite|online\b/i], ['Instagram or Facebook', /\binstagram|facebook\b/i]];
/** An order or a question is no complaint: "show me who owes me" isn't his trouble. */
const ASKS = /^\W*(?:(?:ok(?:ay)?|so|and|please|yes|yeah|now)[, ]+)*(?:show|open|let me|let's|go|can|could|does|do you|is there|what|how|which|where|who|text|send|call|put|add|make|book)\b|\?\s*$/i;
/** He wants something done: who stands in there isn't who works for him, "put her in for tomorrow at two" is no team of two. */
export const ORDERS = /^\W*(?:(?:ok(?:ay)?|so|and|please|yes|yeah|now|just|can you|could you|i want to see|i want you to|let me see|let's)[, ]+)*(?:show|see|open|text|send|call|put|add|make|book|move|delete|cancel|remind|give|tell|write|change|take|find|sort|pay|mark|assign|post|print|bill|charge)\b(?! (?:it )?for (?:us|a company))/i;
const HURTS = /\b(?:nobody|no one|never|always|forgets?|forgot|miss(?:es|ed|ing)?|late|cancels?|lost|los(?:e|es|ing)|chas(?:e|ing)|headache|problem|trouble|mess|crazy|hard|worst|too (?:much|many|long)|does ?n[o']?t|do ?n[o']?t|can'?t|did ?n[o']?t|wait(?:s|ing)?|no idea|at night|all day|drives? me|nuts|hate|paper|by hand|myself|in my head|everywhere|spreadsheets?|excel|notebook|sticky)\b/i;
/** "Excel and WhatsApp" says what he uses, it's no complaint. */
const PROGRAMS = /^(?:excel|whats|app|whatsapp|quick|books|quickbooks|paper|and|or|a|on|in|with|google|sheets?|the|we|i|use|some|mostly|just|my|notebook|email|gmail|outlook|spreadsheets?)$/;
const tidy = (t: string) => t.trim().replace(/\s+/g, ' ').replace(/^\W+/, '').replace(/^(?:(?:so|and|well|yeah|yes|listen|look|you know(?: what)?|the thing is|honestly|like)[, ]+)+/i, '').replace(/[\s.,;!]+$/, '');

/** "Me and a helper", "with my son", "my wife does the front", "me and two pharmacists": counted with him. 0 = he didn't say it that way. */
export function withHim(t: string): number { /* the owners aren't the whole business: "me and my brother, we have a plumbing supply store" */ if (/\b(?:me|i) and my \w+(?:[ ,]+(?:so |uh |um )?)we (?:have|own|run|opened|started|bought)\b/i.test(t)) return 0; const m = t.match(new RegExp(`\\b(?:me|myself|i) and (?:(?:a|an|one|my) \\w+|(${COUNT}) \\w+)`, 'i')); if (m && !/\b(?:see|sees|only)\b/i.test(t)) return m[1] ? 1 + count(m[1].toLowerCase()) : 2; return /\b(?:with|and) my (?:son|brother|father|wife|husband|partner|daughter|sister)\b|\bmy (?:son|brother|father|wife|husband|daughter|sister) (?:does|works|helps|is (?:in|at|with))\b/i.test(t) && !new RegExp(`\\b${COUNT} ${MEN}\\b`, 'i').test(t) ? 2 : 0; }

export function facts(turns: Turn[], name = ''): Facts {
  const x = nowIndustry(), out: Facts = { trade: x?.key ?? '', label: x?.label ?? '', name, team: '', reach: [], hurts: [], asked: [] };
  for (let i = 0; i < turns.length; i++) {
    const t = turns[i]; if (t.who !== 'he') continue; const before = [...turns.slice(0, i)].reverse().find((y) => y.who === 'you')?.text ?? '', reached = /\b(?:reach|contact|get (?:to|hold of) you|find you|come to you|customers (?:call|write)|write (?:to )?you)\b/i.test(before.slice(-200));
    const few = withHim(t.text); if (ORDERS.test(t.text)) { /* not about him */ } else if (few) out.team = String(few); else if (ALONE.test(t.text)) out.team = 'just me'; else {
      const some = [...t.text.matchAll(SOME)].filter((y) => !/\bfor (?:about |over |like )?$/i.test(t.text.slice(0, y.index))).map((y) => count(y[1].toLowerCase())).filter((y) => !Number.isNaN(y)), chiefs = t.text.match(CHIEFS); let whole = '';
      for (const [k, r] of TEAM.entries()) { const m = t.text.match(r); if (!m || (NOTHIS.test(t.text.slice(Math.max(0, m.index! - 160), m.index! + m[0].length + 6)) && /\b(?:more|girls|women|ladies|people)\b/i.test(m[0])) || (k > 1 && !/\b(?:team|how many|people|alone|just you|workers|guys)\b/i.test(before.slice(-160)))) continue; const n = count(m[1].toLowerCase()); whole = Number.isNaN(n) ? m[1] : String(n); break; }
      /* two secretaries and six hundred children: that's nobody's whole team */ const crowd = new RegExp(`\\b(?:\\d{3,}|hundred|thousand)\\b[^.?!]{0,20}\\b(?:boys|girls|children|kids|students|families|apartments|units|patients|members|customers|accounts)\\b`, 'i').test(t.text), all_ = some.reduce((a, b) => a + b, 0), sum = crowd && all_ < 10 ? 0 : all_, had = count(out.team || 'x');
      if (some.includes(Number(whole)) || (chiefs && count(chiefs[1].toLowerCase()) === Number(whole))) whole = ''; if (whole) out.team = whole; else if (sum && !(had > sum) && !CHIEFS.test(out.team)) out.team = String(sum);
      if (chiefs && !whole && !(had > 5 && !CHIEFS.test(out.team))) out.team = `${count(chiefs[1].toLowerCase()) || chiefs[1]} ${chiefs[2].toLowerCase()}`;
    }
    if (reached || /\b(?:customers?|clients?|people|they|everybody|tenants|patients|parents) (?:\w+ )?(?:call|text|write|e-?mail|whats ?app|message|walk|come)/i.test(t.text)) for (const [n, r] of REACH) if (r.test(t.text) && !out.reach.includes(n)) out.reach.push(n);
    const trouble = TROUBLED.test(before.slice(-220));
    for (const s of t.text.split(/(?<=[.!?])\s+/)) {
      const w = tidy(s), n = w.split(' ').length; if (!w || !w.toLowerCase().split(/[^a-z]+/).some((y) => y && !PROGRAMS.test(y))) continue; const asks = ASKS.test(s), hurt = HURTS.test(w) || /^no[- ]?shows?$/i.test(w), answers = trouble && !asks && n < 5 && !EMPTY.test(w) && !/\d/.test(w) && !new RegExp(`\\b${COUNT}\\b`, 'i').test(w) && !/^(?:i'?m|we'?re|i am|we are|i do|we do|i have|we have|my name)\b/i.test(w); if (n < 3 && !answers && (asks || !hurt)) continue;
      const place = placeOf(w) ?? (asks ? ((x) => (x && x[1] >= 3 ? x[0] : undefined))(weighs(w)[0]) : answers ? '' : undefined); if (place === undefined) continue; if (asks) { if (!out.asked.includes(place)) out.asked.push(place); continue; }
      if (!hurt && !answers && !DUE.test(w)) continue; const same = out.hurts.find((y) => y.place === place && (place || (y.words.split(' ').length < 3 && w.toLowerCase().includes(y.words.toLowerCase())))); if (!same) out.hurts.push({ place, words: w }); else if (same.words.split(' ').length < 3 && n > same.words.split(' ').length) same.words = w; // "Renewals. I lose renewals."
    }
  }
  return out;
}

/** The same out of what the show knows (`c.knows` of a stop): what bothers him stands there sentence by sentence, with " / " between. */
export const planFor = (knows: Record<string, string>): Part[] => { const x = nowIndustry(); if (x?.deep) { const l = duePart(deepParts(knows), knows.hurts ?? ''); if (l.length > 2) return l; } const hurts = (knows.hurts ?? '').split(' / ').map((w) => w.trim()).filter(Boolean); return plan({ trade: x?.key ?? '', label: x?.label ?? '', name: knows.name ?? '', team: /^(?:just me|only me|1|one)$/i.test(knows.team ?? '') ? 'just me' : knows.team ?? '', reach: (knows.reach ?? '').split(/,\s*/).filter(Boolean), hurts: hurts.map((words) => ({ place: placeOf(words) ?? '', words })), asked: (knows.asked ?? '').split(/,\s*/).filter(Boolean), size: sizeOf(knows).sure ? sizeOf(knows).size : undefined }); };

/** Which part answers which trouble, the first one first. */
const ANSWERS: Record<string, Kind[]> = { night: ['agent', 'automation'], talk: ['agent', 'automation'], stand: ['pipeline'], forgot: ['automation'], due: ['automation', 'object'], tasks: ['automation', 'object'], price: ['automation', 'pipeline'], own: ['pipeline'], day: ['calendar'], sick: ['calendar'], owe: ['bill'], bill: ['bill'], week: ['bill'], paper: ['form'], people: ['object'], person: ['object'], steps: ['pipeline'], team: ['object'], helper: ['agent'], stars: ['automation'], site: ['form'], first: ['form'], today: ['calendar'], time: ['calendar'], program: ['object'], work: ['object'] };
/** Also in a big business: what runs out is answered by the rule that watches the day, not by the one everybody gets. */
function duePart(l: Part[], hurts: string): Part[] {
  const w = hurts.split(' / ').find((x) => DUE.test(x)), all = useStore.getState().workflows.filter((x) => !/paid|bill|invoice/i.test(x.name)), rule = w ? all.find((x) => /renew|runs? out|expire|\bends\b|before a date/i.test(x.name)) ?? all.find((x) => RULE.due.test(x.name)) : undefined, i = l.findIndex((p) => p.kind === 'automation'); if (!w || !rule || i < 0 || l[i].from === rule.id) return l;
  const because = w.trim(), part: Part = { ...l[i], name: rule.name, from: rule.id, page: '/automations?tab=workflows', words: linesOf(rule, useStore.getState()).filter((x) => !LITTLE.test(x)).map((x) => plain(x, 'Moshe')).slice(0, 5), say: `"${rule.name}" runs by itself. Nobody has to remember the day.`, because }; return [part, ...l.filter((_, k) => k !== i).map((p) => (p.because === because ? { ...p, because: undefined } : p))];
}
/** Which of his automations it is, by its name. */
const RULE: Record<string, RegExp> = { night: /no heat|no power|something (?:hurts|broke|happened)|water is coming|didn't come/i, talk: /do you have|is there a place|asks (?:about|for)|wants|can i bring|what time/i, price: /no answer|no word|open/i, own: /no answer|no word/i, forgot: /tomorrow|before|due|runs out|time for|ends/i, tasks: /tomorrow|due|runs out|ends|missing/i, due: /renew|runs? out|expire|\bends\b|\bdue\b|before a date|missing/i, stars: /after|done|picked|mazel|keys/i, owe: /isn't paid|late|due/i };
/** The columns behind the last good one are for what didn't work out. */
const LOST = /went (?:somewhere|elsewhere|to somebody|with somebody)|cancell?ed|fell through|not now|not this|didn'?t|doesn'?t want|not ours|not covered|said no|said not|we said no|stayed (?:where|with)|took something|gave it up|stopped|dropped|stays with it|called off|no other way|left us|nobody pays|^no$|not us|can't come|called again/i;
const small = (t: string) => (/^(?:I|WhatsApp|IRS)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)), cut = (t: string, n = 58) => (t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, '').replace(/[,;:. "]+$/, '')}...${t.slice(0, n).includes('"') ? '"' : ''}`);
/** A step in few words: "{first}" is one of his customers, and what only the real customer fills in ends the sentence. */
const plain = (t: string, who: string) => { const q = t.match(/^(.*?)\s*"(.*)"(.*)$/); if (!q) return cut(t.replace(/\{first\}/g, who).replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ')); const w = q[2].replace(/\{first\}/g, who), full = w.includes('{') ? w.slice(0, w.indexOf('{')).replace(/[\s,;:.(-]+$/, '') : w, open = full !== w; return full.split(' ').length < 3 ? q[1].trim() : cut(`${q[1].trim()}: "${full}${open ? '...' : ''}"`); };
/** Where the first one isn't what they do all day. */
const PIPE: Record<string, RegExp> = { 'home-services': /service calls/i, 'medical-dental': /new patients/i };

/** Steps of an automation nobody has to hear by name. */
export const LITTLE = /^(?:Add a tag|Remove a tag|Give to|Write a note|Update |If (?:is|was|are) )/i;
/** What hangs under the first list, in a big business: the changes of a project, the suppliers of a store. */
const UNDER: Record<string, RegExp> = { construction: /^changes$/i, retail: /^suppliers$/i };
/** What a big business can't do without: somebody has to say yes. */
const YES = /sign|approv|\byes\b|agree|okay/i;

export function plan(f: Facts): Part[] {
  const s = useStore.getState(), pipe = s.pipelines.find((p) => PIPE[f.trade]?.test(p.name)) ?? s.pipelines[0], who = s.contacts.find((c) => c.firstName && c.firstName.length < 9)?.firstName ?? 'Moshe', out: Partial<Record<Kind, Part>> = {}, first = f.hurts.find((h) => h.place)?.place ?? f.asked[0] ?? '';
  if (pipe) { const l = [...pipe.stages].sort((a, b) => a.order - b.order).map((x) => x.name), good = l.filter((x) => !LOST.test(x)).slice(0, 6); out.pipeline = { id: 'pipeline', kind: 'pipeline', name: pipe.name, words: good, page: '/opportunities', from: pipe.id, say: `Every one of your ${small(pipe.name)} gets a card. One look, and you know where each one stands.` }; }
  const names = new Set(s.pipelines.map((p) => p.name.toLowerCase())), list = s.lists.find((l) => !names.has(l.many.toLowerCase()) && l.fields.length > 2) ?? s.lists[0];
  if (list) { const w = list.fields.map((x) => x.name).filter((x) => x.length < 26).slice(0, 5); out.object = { id: 'object', kind: 'object', ...(list.fields.some((x) => x.type === 'customer') ? {} : { means: list.fields.some((x) => x.type === 'sum') ? 'It adds itself up. You open it, and you know what you need.' : 'One look, and you know what\'s there and what isn\'t. No Excel.' }), name: list.many, words: w, page: `/lists/${list.id}`, from: list.id, say: `${list.many}: only a business like yours has that, so it gets its own place.` }; }
  const cals = s.calendars.map((c) => c.name).filter((x) => !/^(?:office|for me|deadlines)$/i.test(x)).slice(0, 4); if (cals.length) out.calendar = { id: 'calendar', kind: 'calendar', name: 'Calendar', words: cals, page: '/calendars', say: 'They pick a time by themselves, and you never get two at the same hour.' };
  const lines = (w: Workflow) => linesOf(w, s).filter((x) => !LITTLE.test(x)).map((x) => plain(x, who).replace(/[,;:\s]+$/, '')).map((x) => (f.team === 'just me' ? x.replace(/^Tell the team\b/, 'Tell you') : x)).map((x) => (/^Write it, a person sends it/i.test(x) ? 'Write the answer, you only send it' : x)).slice(0, 5), rules = s.workflows.filter((w) => lines(w).length > 2), money = /^(?:owe|bill|week)$/.test(first) /* the bill does that already: then the one his trade needs most */, rule = (!money && RULE[first] && (rules.find((w) => RULE[first].test(w.name)) ?? (/^(?:night|talk)$/.test(first) ? rules.find((w) => w.triggers?.some((t) => t.kind === 'message.in')) : undefined))) || (f.size === 'big' && rules.find((w) => YES.test(w.name))) || rules[0];
  if (rule) { const w = lines(rule); out.automation = { id: 'automation', kind: 'automation', name: rule.name, words: w, page: '/automations?tab=workflows', from: rule.id, say: `"${rule.name}" runs by itself, day and night. Nobody has to remember it.` }; }
  out.agent = { id: 'agent', kind: 'agent', name: 'Answers the phone', words: ['Picks up when nobody can', 'Asks what it\'s about', 'Puts it in the calendar', 'Writes the customer a text', 'Tells you what happened'], page: '/ai/voice', say: 'You can\'t pick up? It answers, asks what it\'s about, and books it.' };
  out.bill = { id: 'bill', kind: 'bill', name: 'Getting paid', words: ['The bill goes out by itself', 'They pay with one tap', 'Not paid? A friendly reminder', 'Paid: it\'s marked, and they get a thank you'], page: '/payments?tab=invoices', say: 'The bill goes out by itself, they pay with one tap, and you don\'t chase anybody.' };
  const form = s.forms[0]; if (form) { const w = form.fields.map((x) => x.name).filter((x) => x && x.length < 40).slice(0, 5); if (w.length) out.form = { id: 'form', kind: 'form', name: form.name, words: w, page: '/sites?tab=forms', from: form.id, say: 'One form on the phone instead of paper, and it lands with the right customer.' }; }
  const deep: Part[] = []; if (f.size === 'big') {
    const l2 = s.lists.find((l) => UNDER[f.trade]?.test(l.many)) ?? s.lists.find((l) => l !== list && !names.has(l.many.toLowerCase()) && l.fields.length > 2); if (l2 && list) deep.push({ id: 'under', kind: 'object', name: l2.many, words: l2.fields.map((x) => x.name).filter((x) => x.length < 26).slice(0, 4), page: `/lists/${l2.id}`, from: l2.id, say: `And under each one hang its ${small(l2.many)}, with who said yes and when.` });
    const men = s.users.filter((u) => u.role !== 'admin' && u.sees !== 'all').length; deep.push({ id: 'sees', kind: 'sees', name: 'Who sees what', words: ['You see everything', 'The office sees customers and bills', men ? 'The men outside see their own work' : 'The others see their own work', 'And no prices'], page: '/settings/staff', from: s.users.find((u) => u.role !== 'admin' && u.sees !== 'all')?.id ?? s.users[1]?.id, say: 'Everybody sees his own work, and the prices stay with you.' });
    deep.push({ id: 'report', kind: 'report', name: 'Your numbers', words: ['What came in', 'What\'s still open', 'Where it comes from', 'Who did how much'], page: '/reporting', from: 'report', say: 'One page every morning, and you know how all of it is doing.' });
  }
  // what bothers him comes first and says so, then the backbone, then the rest: five parts, four when he works alone
  const order: Kind[] = []; const because: Partial<Record<Kind, string>> = {}; for (const h of f.hurts) { const k = (ANSWERS[h.place] ?? []).find((x) => out[x] && !because[x]); if (k) { because[k] = h.words; order.push(k); } } for (const a of f.asked) { const k = ANSWERS[a]?.[0]; if (k && out[k] && !order.includes(k)) order.push(k); }
  // Chaim named these three himself: a pipeline, a place for what only he has, something that runs by itself. They're always in it
  const three: Kind[] = ['pipeline', 'object', 'automation'], rest: Kind[] = [f.reach.includes('calls') || !f.reach.length ? 'agent' : 'bill', 'calendar', 'bill', 'agent', 'form'], hurts = order.filter((k) => because[k]), most = hurts.filter((k) => !three.includes(k)).length > 1 || (f.team && f.team !== 'just me' && hurts.length > 1) ? 5 : f.size === 'small' ? 3 : 4; // about fifteen seconds each: four are a minute
  const l = [...new Set([...hurts.slice(0, 1), 'pipeline' as Kind, ...hurts.slice(1), ...three, ...order, ...rest])].filter((k) => out[k]), must = l.filter((k) => three.includes(k) || because[k]), way = l.filter((k) => must.includes(k) || l.filter((x) => !must.includes(x)).indexOf(k) < most - must.length).slice(0, Math.max(most, must.length));
  const parts = way.map((k) => ({ ...out[k]!, ...(because[k] ? { because: because[k] } : {}) })); if (!deep.length) return parts;
  // big: the backbone, what hangs under it, who has to say yes, who sees what, the numbers. Six at most: calm, one after the other
  const keep = parts.filter((p) => p.because || three.includes(p.kind)), under = deep.filter((p) => p.id === 'under'), i = keep.findIndex((p) => p.kind === 'object') + 1; return [...keep.slice(0, i), ...under, ...keep.slice(i), ...deep.filter((p) => p.id !== 'under')].slice(0, Math.max(6, keep.length));
}
