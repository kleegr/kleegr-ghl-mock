/** "The ones over ten thousand that nobody has a task for": plain words become the same rules the hand picks in the filters and in a smart tag. */
import type { Opportunity } from '@/types';
import { num } from '@/assistant/num';
import { alike } from '@/parts/near';
import { COLORS, labelTitle, optionsOf, URGENT, type CardField, type Color, type Cond, type Facts } from '@/store/cardRules';
import type { SortBy } from '@/store/cards';

const ONE = 'zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|grand|million';
/** An amount: "$10,000", "10k", "ten thousand", "half a million". */
const N = `(\\$?\\s?\\d[\\d,.]*(?:\\s?(?:k|m|thousand|hundred|grand|million)\\b)?|(?:half )?(?:(?:a|an|and|${ONE})[\\s-]+)*(?:${ONE})\\b)`;
const rx = (s: string) => new RegExp(s.replace(/N_/g, N), 'i'), amount = (w: string) => num(w.replace(/(\d)\s?m\b/i, '$1 million'));
const UNIT: Record<string, number> = { day: 1, week: 7, month: 30, year: 365 };

export interface Heard { conds: Cond[]; any: boolean; /** Won, lost: he said so. */ status?: Opportunity['status'][]; /** Everything again. */ all: boolean; /** Another board than the first one. */ pipeline?: string; /** Words nobody made anything of. */ left: string }

const SMALL = /\b(show|me|us|only|just|the|a|an|ones?|that|which|who|whose|what|is|are|was|has|have|had|got|with|of|for|in|on|at|to|from|by|and|or|it|its|my|our|his|her|their|all|every(thing|body|one)?|cards?|deals?|jobs?|orders?|opportunit(y|ies)|quotes?|plans?|returns?|applicants?|customers?|people|please|now|again|still|there|this|these|those|stuff|things?|let|see|give|find|filter|mark|put|make|label|tag|color|colou?red|be|should|when|if|where|than|more|we|number|without|need(s|ed)?|wait(s|ing)?|came|do|does|s|i|he|she|they|can|you|want|look|looks?|any|step|stage)\b/gi;

/** `labels`: may he mean one of the labels? Not when a label is being made. */
export function hear(said: string, x: Facts, labels = true): Heard {
  let w = ` ${said.toLowerCase().replace(/[’`]/g, "'").replace(/[?!"]/g, ' ').replace(/\s+/g, ' ')} `; const conds: Cond[] = [], out: Heard = { conds, any: false, all: false, left: '' };
  const add = (field: string, op: Cond['op'], ...value: (string | number)[]) => { const c: Cond = { field, op, value: value.map(String) }; if (!conds.some((y) => JSON.stringify(y) === JSON.stringify(c))) conds.push(c); };
  /** Takes these words out and does something with them. */
  const eat = (r: RegExp, f: (m: RegExpMatchArray) => boolean | void) => { const m = w.match(r); if (m && f(m) !== false) { w = w.replace(m[0], ' | '); return true; } return false; };
  if (/^ *(show |give |let )?(me |us )?(them |it )?(all|everything|everybody|the whole (board|list)|the rest)( of (them|it))?( the)?( \w+)?( again| back| now| please)* *$/.test(w) || /\b(clear|reset|remove|take off|no) (the |all |all the )?filters?\b|\b(back to|show) (all|everything)\b(?! (urgent|over|under|from|with|without))/.test(w)) return { ...out, all: true };
  out.any = /\bor (?!(more|longer|less|so)\b)(?!(over|above|under|up)( and\b| with\b| *$))/.test(w);

  // ── a task, an appointment ──
  eat(/\b(without|with no|has no|have no|no|nobody has a|missing( a)?|haven't got a|don't have a|doesn't have a)\s+(an? |any )?(open |next )?(tasks?|to.?dos?)\b|\bnothing (to do|planned)\b/, () => add('task', 'empty'));
  eat(/\b(overdue|late|missed|past due|passed)\s+(tasks?|to.?dos?)\b|\b(tasks?|to.?dos?)( that| which)?( are| is)? (overdue|late|past due)\b|\boverdue\b/, () => add('task', 'over'));
  eat(/\b(tasks?|to.?dos?)( that| which)?( are| is)?( due)? today\b|\bdue today\b|\bsomething to do today\b/, () => add('task', 'today'));
  eat(/\b(without|with no|has no|have no|no)\s+(an? )?(next )?(appointments?|visits?|meetings?)\b/, () => add('appointment', 'empty')); eat(/\b(appointments?|visits?|meetings?) today\b/, () => add('appointment', 'today'));
  // ── the day he expects it ──
  eat(/\b(without|with no|has no|have no|no|missing)( an?)? (expected )?clos(e|ing) (date|day)s?\b/, () => add('close', 'empty'));
  eat(/\b(past|over|behind|missed|after)( (its|their|the))? (expected )?clos(e|ing) (date|day)s?\b|\bslipped\b/, () => add('close', 'over'));
  eat(/\b(?:(?:that |which )?(?:should |will |supposed to )?(?:clos(?:e|es|ing)|expected|due to close)(?: in| by)?) (today|tomorrow|this week|next week|this month|the next (\d+) (day|week)s?|in (\d+) (day|week)s?)\b/, (m) => { const d = new Date(), k = m[1], n = Number(m[2] ?? m[4] ?? 0) * (/week/.test(m[3] ?? m[5] ?? '') ? 7 : 1); if (k === 'today') add('close', 'today'); else add('close', 'next', n || (k === 'tomorrow' ? 1 : k === 'this week' ? 6 - d.getDay() || 6 : k === 'next week' ? 13 - d.getDay() : new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate())); });
  // ── how long ──
  eat(/\b(new|came in|created|since|from|in) (today|this morning)\b/, () => add('created', 'last', 1)); eat(/\b(new|came in|created|from|in)?\s*(this|the last|last|the past|past) week\b/, () => add('created', 'last', 7)); eat(/\b(new|came in|created|from|in)?\s*(this|the last|last|the past|past) month\b/, () => add('created', 'last', 30));
  const long = (n: string) => (/^\s*(an?|one)?\s*$/.test(n) ? 1 : amount(n));
  eat(rx(`\\b(?:new|came in|created|from|in|of|within)?\\s*(?:in )?the (?:last|past) (?:N_\\s+)(day|week|month)s?\\b`), (m) => { const n = long(m[1]); if (!n) return false; add('created', 'last', n * UNIT[m[2].toLowerCase()]); });
  const until = eat(rx(`\\b(?:less than|under|not even|at most|up to|shorter than)\\s+(?:N_|an?)\\s*(day|week|month|year)s?\\b`), (m) => { const n = long(m[1] ?? 'a'); if (!n) return false; add('days', 'less', n * UNIT[m[2].toLowerCase()]); });
  if (!until) eat(rx(`\\b(?:(?:standing|stands|stand|sitting|sits|sit|stuck|waiting|waits|wait|there|here|in (?:this|the same|one|a) (?:step|place|spot)|didn't move|haven't moved|hasn't moved|not moved|quiet|nothing happened|open)\\s+)*(?:(more than|longer than|over|above|at least|for|since|already|of)\\s+)*(?:N_|an?)\\s*(day|week|month|year)s?(?: or (?:more|longer))?\\b`), (m) => { const n = long(m[2] ?? 'a'); if (!n) return false; add('days', /more than|longer|over|above/.test(m[1] ?? '') && !/ or (more|longer)/.test(m[0]) ? 'more' : 'min', n * UNIT[m[3].toLowerCase()]); });
  if (!conds.some((c) => c.field === 'days')) eat(/\b(standing|sitting|stuck|waiting|stands?|sits?)( there| here)?( for)? (too )?(long|the longest|forever)\b|\bstuck\b|\btoo long\b/, () => { const t = x.tags.find((y) => y.id === 'label_long'); if (t) add('label', 'is', t.id); else add('days', 'min', 7); });
  // ── how much ──
  // "over fifty" on a builder's board is fifty thousand
  const worth = x.data.opportunities.map((o) => o.monetaryValue).filter(Boolean), full = (n: number) => (n > 0 && n < 1000 && worth.every((v) => v > n) && worth.some((v) => v > n * 1000) ? n * 1000 : n);
  const cond = (r: string, op: Cond['op']) => eat(rx(r), (m) => { const n = amount(m[1]); if (n === undefined) return false; add('value', op, full(n)); }), D = '(?:\\s?(?:dollars|bucks))?';
  const both = eat(rx(`\\b(?:between|from)\\s+N_${D}\\s+(?:and|to|up to)\\s+N_${D}`), (m) => { let a = amount(m[1]), b = amount(m[2]); if (a === undefined || b === undefined) return false; if (a < 1000 && b >= 1000 && b % 1000 === 0 && a < b / 1000) a *= 1000; if (a > b) [a, b] = [b, a]; add('value', 'min', a); add('value', 'max', b); });
  if (!both) {
    cond(`\\b(?:at least|from|starting at)\\s+N_${D}(?: (?:up|on))?(?! (?:street|road|avenue|lane))`, 'min') || cond(`\\bN_${D}\\s+(?:and|or)\\s+(?:more|up|over|above)\\b`, 'min') || cond(`\\b(?:over|above|more than|bigger than|higher than|worth more than|beyond|past|greater than)\\s+N_${D}`, 'more');
    cond(`\\b(?:at most|up to|no more than|not more than|max(?:imum)?)\\s+N_${D}`, 'max') || cond(`\\b(?:under|below|less than|smaller than|cheaper than|lower than)\\s+N_${D}`, 'less');
  }
  if (!conds.some((c) => c.field === 'value')) { eat(/\b(without|with no|no|missing)\s+(an? )?(amount|value|price)\b/, () => add('value', 'empty')); if (labels) eat(/\b(the )?big(gest)?( money)?( ones| jobs| deals)?\b|\bbig money\b/, () => { const t = x.tags.find((y) => y.id === 'label_big'); if (!t) return false; add('label', 'is', t.id); }); }
  // ── urgent, and his labels by their name or their color ──
  eat(/\b(not|isn't|aren't|except( for)?|without)( the)? urgent( ones)?\b/, () => (labels && x.tags.some((t) => t.id === URGENT) ? add('label', 'not', URGENT) : add('urgent', 'is', 'no')));
  eat(/\b(urgent(ly)?|emergenc(y|ies)|rush(ed)?|can't wait|cannot wait|on fire|burning|important|in a hurry)\b/, (m) => { if (/hurry/.test(m[0]) && x.fields.some((f) => f.id === 'tags' && optionsOf(f).some(([v]) => /hurry/i.test(v)))) { add('tags', 'is', optionsOf(x.field('tags')!).find(([v]) => /hurry/i.test(v))![0]); return; } if (labels && x.tags.some((t) => t.id === URGENT)) add('label', 'is', URGENT); else add('urgent', 'is', 'yes'); });
  if (labels) {
    for (const t of x.tags) { const n = labelTitle(t.name).toLowerCase().replace(/[….,$]/g, ' ').replace(/\s+/g, ' ').trim(); if (n.length > 2 && !/^\W*(over|standing|under)\b/.test(n)) eat(new RegExp(`(?<![\\w])${esc(n)}(?![\\w])`), () => add('label', 'is', t.id)); }
    for (const c of Object.keys(COLORS) as Color[]) eat(new RegExp(`\\b${c}( ones| label(ed)?s?| tags?)?\\b`), () => { const l = x.tags.filter((t) => t.color === c && t.on); if (!l.length) return false; add('label', 'is', ...l.map((t) => t.id)); });
  }
  // ── whose, from where, at which step ──
  eat(/\b(without|with no|no) (an? )?owner\b|\bnobody has\b/, () => add('owner', 'empty'));
  for (const u of x.data.users) for (const n of [u.name, u.name.split(' ')[0]]) if (eat(new RegExp(`(?<![\\w])${esc(n.toLowerCase())}('s|s')?(?![\\w])`), (m) => (n === u.name || m[1] || !x.data.contacts.some((c) => c.firstName === n || c.lastName === n) || /\b(only|has|what|for)\b/.test(w) ? add('owner', 'is', u.id) : false))) break;
  eat(/\b(mine|my own|only my|that i have|i have)\b/, () => { const me = x.data.users.find((u) => u.isCurrentUser); if (!me) return false; add('owner', 'is', me.id); });
  const near = (field: string, before = '') => { const f = x.field(field); if (f) for (const [v, l] of optionsOf(f).sort((a, b) => b[1].length - a[1].length)) { const n = l.replace(/ \([^)]*\)$/, '').toLowerCase(); if (n.length > 2 && eat(new RegExp(`${before}(?<![\\w])${esc(n)}s?(?![\\w])`), () => add(field, 'is', v))) { /* there may be another one */ } } };
  const st = (['won', 'lost', 'open', 'abandoned'] as const).filter((k) => eat(new RegExp(`\\b${k}\\b`), () => {})); if (st.length) out.status = st;
  if (st.some((k) => k === 'won' || k === 'lost')) for (const c of conds) if (c.field === 'created') c.field = 'updated';      // lost this month: that's when it was lost
  for (const p of x.data.pipelines.slice(1)) eat(new RegExp(`(?<![\\w])${esc(p.name.toLowerCase())}(?![\\w])`), () => { if (labels) out.pipeline = p.id; else add('pipeline', 'is', p.id); });
  near('stage'); near('source'); near('tags');
  // "who didn't answer my price": the steps where a price is out and nobody said yes yet
  const PRICE = '(?:prices?|estimates?|quotes?|offers?|proposals?|bids?)';
  if (!conds.some((c) => c.field === 'stage')) eat(new RegExp(`\\b(?:(?:did ?n'?t|have ?n'?t|has ?n'?t|never|nobody|no ?one|not) (?:yet )?(?:answer(?:ed)?|repl(?:y|ied)|sa(?:y|id) (?:yes|anything)|c[ao]me back)(?: (?:me|us|yet|to|on|about|for))* (?:my |our |the |a |his )?${PRICE}|(?:no |without an? |waits? for an? |waiting for an? )(?:answer|yes|reply) (?:to|on|about|for) (?:my |our |the |a )?${PRICE}|(?:got|has|have|with|sent|gave)(?: (?:them|him|her|out|my|our|the|a|an))* ${PRICE}|${PRICE}(?: (?:is|are|was|were|went|that|which|already|been|has|have))* (?:out|sent))\\b`), () => {
    const fits = (n: string) => (new RegExp(PRICE, 'i').test(n) && /\b(out|sent|given|gave|waits?|with (him|them|her))\b/i.test(n)) || /\b(think(s|ing)|decid|(letter|plan) is out|wait(s|ing)? for (a|his|her|their|the) (yes|answer))/i.test(n);
    const board = x.data.pipelines.find((p, i) => (labels || !i) && p.stages.some((y) => fits(y.name))); if (!board) return false; if (board !== x.data.pipelines[0]) out.pipeline = board.id; add('stage', 'is', ...board.stages.filter((y) => fits(y.name)).map((y) => y.id)); });
  // ── his own fields: "without a phone", "who works on Forklift", "where Waits for is Town" ──
  eat(/\b(without|with no|no|missing)( an?| the)? (phone|number|phone number|e-?mail|e-?mail address|business name|source)\b/, (m) => add(/mail/.test(m[3]) ? 'email' : /business/.test(m[3]) ? 'business' : /source/.test(m[3]) ? 'source' : 'phone', 'empty'));
  const own = x.fields.filter((f) => /^(own|row|c|o):/.test(f.id));
  for (const f of own) { const n = esc(f.name.toLowerCase()); eat(new RegExp(`\\b(without|with no|no|missing)( an?| the)? ${n}(?![\\w])`), () => add(f.id, 'empty')); if (f.kind === 'yesno') eat(new RegExp(`(?<![\\w])${n}(?![\\w])`), () => add(f.id, 'is', 'yes')); }
  const pairs = own.filter((f) => f.options && f.kind !== 'yesno').flatMap((f, i) => optionsOf(f).filter(([v]) => v.length > 2 && !/^\d|^(yes|no|nothing|none)$/i.test(v)).map(([v]) => ({ f, v, n: v.length - i / 100 }))).sort((a, b) => b.n - a.n);
  for (const { f, v } of pairs) if (!conds.some((c) => c.field === f.id)) eat(new RegExp(`(?<![\\w])(${esc(f.name.toLowerCase())}( is)? )?${esc(v.toLowerCase())}s?(?![\\w])`), () => add(f.id, 'is', v));
  out.left = w.replace(/\|/g, ' ').replace(SMALL, ' ').replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/(^|\s)'+|'+(\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  // two labels, two people, two sources: one of them is enough
  for (let i = 0; i < conds.length; i++) for (let j = conds.length - 1; j > i; j--) if (conds[i].field === conds[j].field && conds[i].op === 'is' && conds[j].op === 'is' && conds[i].field !== 'tags') { conds[i] = { ...conds[i], value: [...conds[i].value, ...conds[j].value] }; conds.splice(j, 1); }
  if (conds.length < 2) out.any = false;
  return out;
}
const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The field he means: "the phone number", "how much", "who has it". */
const ALSO: [string, RegExp][] = [['close', /\bclos(e|ing) (date|day)|expected\b/], ['value', /\b(value|amount|price|money|how much|dollars?|sum|total|cost)\b/], ['phone', /\b(phone|number|cell|mobile)\b/], ['email', /\be-?mail\b/], ['owner', /\b(owner|who has it|whose|who takes|initials|sales ?(man|person|rep))\b/], ['source', /\b(source|where (he|they|she) (came|come)s? from|came from)\b/], ['task', /\b(tasks?|to.?dos?|what.?s next)\b/], ['appointment', /\b(appointments?|visits?|meetings?)\b/], ['last', /\b(last (message|text)|messages?|what (he|they) wrote)\b/], ['days', /\b(days?|how long|standing|age)\b/], ['tags', /\btags?\b/], ['contact', /\b(contact|customer|client|name)\b/], ['business', /\b(business|company)\b/], ['created', /\b(created|came in|since when|date)\b/], ['updated', /\b(updated|changed)\b/], ['stage', /\b(stage|step)\b/], ['status', /\bstatus\b/], ['pipeline', /\b(pipeline|board)\b/], ['next', /\bnext step\b/]];
export function fieldMeant(words: string, x: Facts): CardField | undefined {
  const w = words.toLowerCase().replace(/\b(the|a|an|his|her|their|of|on|card|field)\b/g, ' ').replace(/\s+/g, ' ').trim(), l = x.fields.filter((f) => !f.hidden); if (!w) return undefined;
  const same = l.find((f) => f.name.toLowerCase() === w) ?? l.map((f) => ({ f, n: alike(w, f.name) })).sort((a, b) => b.n - a.n).find((y) => y.n > 0.85)?.f; if (same) return same;
  const id = ALSO.find(([, r]) => r.test(w))?.[0]; return (id && l.find((f) => f.id === id)) || l.map((f) => ({ f, n: alike(w, f.name) })).sort((a, b) => b.n - a.n).find((y) => y.n >= 0.5)?.f;
}
export const colorMeant = (words: string): Color | undefined => { const w = words.toLowerCase(), c = (Object.keys(COLORS) as Color[]).find((k) => new RegExp(`\\b${k}\\b`).test(w)); return c ?? (/\bgr[ea]y|black|silver\b/.test(w) ? 'gray' : /\bviolet|lilac\b/.test(w) ? 'purple' : /\bgold(en)?|amber\b/.test(w) ? 'yellow' : /\bturquoise|mint\b/.test(w) ? 'teal' : /\brose|magenta\b/.test(w) ? 'pink' : /\bnavy|light blue|sky\b/.test(w) ? 'blue' : /\blime\b/.test(w) ? 'green' : /\bcrimson|dark red|maroon\b/.test(w) ? 'red' : undefined); };
export function sortMeant(words: string): { by: SortBy; up: boolean } | undefined {
  const w = words.toLowerCase(); if (/\bclos(e|es|ing)\b|expected/.test(w)) return { by: 'close', up: !/last|latest|furthest/.test(w) }; if (/urgent|important|hurry/.test(w)) return { by: 'urgent', up: /last|bottom/.test(w) };
  if (/cheap|smallest|lowest|least money/.test(w)) return { by: 'value', up: true }; if (/value|amount|money|price|big|expensive|highest|worth|dollar/.test(w)) return { by: 'value', up: /low.* first|small/.test(w) };
  if (/long|stand|stuck|waiting|days/.test(w)) return { by: 'days', up: /short/.test(w) }; if (/name|alphabet|a to z/.test(w)) return { by: 'name', up: !/z to a/.test(w) };
  if (/update|changed|touched/.test(w)) return { by: 'updated', up: /old/.test(w) }; if (/oldest/.test(w)) return { by: 'created', up: true }; if (/new|latest|created|came in|usual|normal/.test(w)) return { by: 'created', up: false }; return undefined;
}
