/**
 * One order, and his whole system stands the way he works (Chaim, Dec 25, 1:29 PM: "while I'm talking he's actually accomplishing stuff for me"): who gets somebody new,
 * who sees what, where the leads come from, which program it goes to. Each one says in short lines what really stands there now (`made`), and "take that back" takes all of it back.
 */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { Big, str, yes } from '@/assistant/rows';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { names } from '@/assistant/which';
import type { Made } from '@/canvas/built';
import { AROUND, TOWNS } from '@/data/people';
import { nobodyKnows, programOf, type Program } from '@/data/industries/programs';
import { wantsOf } from '@/data/industries/dress';
import { newWants } from '@/people/first-words';
import { testLabel } from '@/data/spoken';
import { stateIn, inPlace } from '@/data/conds';
import { lastSaid } from '@/assistant/ask/head';
import { areas, person, team } from '@/modules/settings/commands';
import { APPS } from '@/modules/settings/Apps';
import { BOOKS, connectedOf, GOES, PROCESSORS } from '@/modules/payments/lib/billing';
import { haveTeam, newPeople } from '@/store/industry';
import { givenOut, noted, whoseTurn } from '@/store/leads';
import type { ID, Step, Trigger, User } from '@/types';
import { fullName } from '@/utils';

const first = (u: User) => u.name.split(' ')[0], and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
let k = 0; const step = (x: Omit<Step, 'id'>): Step => ({ id: `s_lead_${Date.now().toString(36)}_${++k}`, ...x });
export const RULE = 'New leads, who gets them';
const TURN = /\b(in turn|turns?|round|rotat\w*|even(ly)?|equal(ly)?|one (after|by|to) (the other|one|each)|(to )?each|share[ds]?|split|every ?(body|one)|all of (them|us)|whoever(?:'s| is) next|next one)\b/i, ME = /^(me|myself|i|the owner|all to me|to me)$/i, REST = /^(they|them|it|that|new|somebody( new)?|the )?(rest|others?|everything( else)?|every ?(body|one)( else)?|all( the)?( others| new)?( leads?| ones?)?|(all )?(the )?(new )?(leads?|ones?|customers?|calls?)|anything else|otherwise)$|^(they|them|it|that|somebody new|new)( all)?$/i;

/** Who sells here, when he doesn't say names: the ones with the job he said, else the office, else whoever there is. */
function sellers(c: Ctx, said: string): User[] {
  const s = c.store(), all = s.users.filter((u) => !u.isCurrentUser), w = said.toLowerCase(), title = all.filter((u) => u.title && w.includes(u.title.toLowerCase().replace(/s$/, ''))), sells = all.filter((u) => /\b(loan officer|officer|sales|agent|broker|advisor|estimator|rep|consultant|recruiter|producer|attorney|lawyer|coach|planner)/i.test(u.title ?? '')), office = all.filter((u) => !u.field);
  const l = title.length ? title : sells.length > 1 ? sells : office.length ? office : all; return l.length ? l : s.users.filter((u) => u.isCurrentUser);
}
/** "Ari", "Ari and Shaya", "in turn", "me", "the loan officers". */
function takers(c: Ctx, said: string): User[] {
  const w = said.replace(/^(it )?(goes|go|should go|is|are)\s+/i, '').replace(/^to\s+/i, '').trim(), me = c.store().users.find((u) => u.isCurrentUser)!; if (ME.test(w)) return [me];
  const l = w.split(/;|,|\band\b/i).map((x) => x.replace(TURN, ' ').replace(/\b(between|among|the|with|to|always|only|them|goes|go)\b/gi, ' ').replace(/\s+/g, ' ').trim()).filter(Boolean), hit = l.map((x) => { if (ME.test(x)) return me; try { return person(c, x); } catch { return undefined; } });
  if (l.length && hit.every(Boolean)) return [...new Map(hit.map((u) => [u!.id, u!])).values()]; if (TURN.test(w) || !l.length || sellers(c, w).some((u) => u.title && w.toLowerCase().includes(u.title.toLowerCase().replace(/s$/, '')))) return sellers(c, w);
  const no = l[hit.findIndex((x) => !x)]; person(c, no); return [];
}
type Test = NonNullable<Step['test']>;
/** "From Monsey", "over a million", "from Facebook", "refinance": what it goes by. */
function ruleOf(c: Ctx, said: string): Test {
  const s = c.store(), w = said.replace(/^(whoever|everybody|everyone|all|the ones?|leads?|people|new ones?|anything|every)\b/i, '').replace(/^\s*(who|that|which)?\s*(is|are|comes?|came|wants?|asks?|asked|calls?|needs?|about|for|with)?\s*(?:about|for)?\s*/i, '').trim(), low = w.toLowerCase(), n = num(low.replace(/\$/g, ''));
  const town = [...new Set([...TOWNS.map((t) => t[0]), ...AROUND.map((t) => t[0]), ...s.contacts.map((x) => x.town ?? '')])].filter(Boolean).find((t) => new RegExp(`(?<![a-z])${t.toLowerCase()}(?![a-z])`).test(low)); if (town) return { of: 'town', value: town }; const state = stateIn(w); if (state) return { of: 'town', value: state };
  if (n !== undefined && /over|more|above|under|less|below|big|\d|million|thousand/.test(low) && !/\b(one|two|three)\b$/.test(low)) return { of: 'amount', value: `${/under|less|below|small/.test(low) ? '<' : '>'}${n}` };
  const src = [...new Set([...s.contacts.map((x) => x.source), ...WHERE.map((x) => x.name)])].filter(Boolean).find((x) => low.includes(x.toLowerCase())); if (src) return { of: 'source', value: src };
  const tag = [...new Set(s.contacts.flatMap((x) => x.tags))].find((t) => low === t.toLowerCase()); if (tag) return { of: 'tag', value: tag };
  const about = low.replace(/\b(the|a|an|from|leads?|customers?|ones?|jobs?|loans?|calls?|of|in)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (!about) throw new Problem('Which ones go to whom?'); return { of: 'about', value: about };
}
interface Plan { rules: { test: Test; to: User[] }[]; rest: User[] }
function planOf(c: Ctx, how: string): Plan {
  const rules: Plan['rules'] = []; let rest: User[] | undefined;
  // "Monsey to Ari, refinance to Shaya and the rest in turn"
  const parts = how.split(/;|,|\band\b(?=[^,;]*\b(?:to|goes|go|rest|others)\b)/i).map((x) => x.trim()).filter(Boolean), clause = /^(.+?)\s+(?:(?:always|should|all|only)\s+)*(?:goes?\s+|go\s+)?to\s+(.+)$/i, plain = /^(.+?)\s+(?:gets?|goes?|go|takes?|has|for)\s+(.+)$/i, left: string[] = [];
  for (const p of parts) {
    const m = p.match(clause) ?? p.match(plain), r = p.match(/^(?:and )?(the rest|the others?|everything else|every ?(?:body|one) else|otherwise)\s+(?:go(?:es)? )?(.+)$/i); if (r) { rest = takers(c, r[2]); continue; }
    if (m && REST.test(m[1].trim())) { rest = takers(c, m[2]); continue; } if (!m || TURN.test(m[1])) { left.push(p); continue; }
    // "Ari gets Monsey"
    const turned = /\b(gets?|takes?|has)\b/i.test(p) && !/\bto\b/i.test(p) ? [m[2], m[1]] : [m[1], m[2]]; rules.push({ test: ruleOf(c, turned[0]), to: takers(c, turned[1]) });
  }
  if (left.length) rest = takers(c, left.join(', ')); return { rules, rest: rest ?? (rules.length ? sellers(c, '') : takers(c, 'in turn')) };
}
const give = (to: User[], what: 'lead' | 'next'): Step => step({ kind: 'assign', what, label: 'Assign to user', ...(to.length > 1 || what === 'next' ? { userIds: to.map((u) => u.id) } : { userId: to[0].id }) });
const said = (to: User[]) => (to.length > 1 ? `in turn to ${names(to.map(first), 3)}` : to[0].isCurrentUser ? 'to you' : `to ${to[0].name}`);

/* ── where leads come from ── */
/** `app`: a ready connection of the real one (settings/Apps.tsx). `own`: Kleegr's own, nothing has to be connected. Neither: our team sets it up with him. */
export const WHERE: { name: string; hears: RegExp; app?: string; own?: boolean }[] = [
  { name: 'Facebook', hears: /face ?book|\bfb\b|meta/i, app: 'facebook' }, { name: 'Instagram', hears: /instagram|insta/i, app: 'instagram' }, { name: 'Google', hears: /google(?! ?sheet)|ad ?words|\bads?\b|lsa/i, app: 'leads' }, { name: 'LinkedIn', hears: /linked ?in/i, app: 'linkedin' }, { name: 'Website', hears: /web ?site|web page|landing|\bform\b|online|my site/i, own: true }, { name: 'WhatsApp', hears: /whats ?app/i, app: 'whatsapp' },
  { name: 'Phone call', hears: /phone|calls?\b|call in/i, own: true }, { name: 'Referral', hears: /referr|word of mouth|mouth|recommend|friends?|realtor|neighbou?r/i, own: true }, { name: 'Walk-in', hears: /walk|street|store/i, own: true }, { name: 'Google Sheet', hears: /sheet|excel|list i (buy|bought)/i, app: 'sheets' },
];
/** "Me and two guys" is two, "me, my brother and a secretary" too. He himself never counts. */
const heads = (w: string) => w.toLowerCase().replace(/\ba couple( of)?\b/g, 'two').replace(/\ba dozen\b/g, 'twelve').split(/,|;|\band\b|\bplus\b|\bwith\b/).map((x) => x.replace(/\b(me|myself|i|us|we|are|have|there'?s|there are|it'?s)\b/g, ' ').trim()).filter(Boolean).reduce((t, x) => t + (num(x) ?? (/^(an?|my|one|the|our) |^(brother|wife|son|partner|father|helper|secretary)/.test(x) ? 1 : 0)), 0);
/** One name for the only one who works for him, when he said none. */
const helper = (c: Ctx) => c.store().users.find((u) => !u.isCurrentUser)?.name ?? 'Yossi Landau';
/** "Me and my brother": he gets a brother's name, with the family name of the one who owns it, till he says it himself. */
const KIN: [RegExp, string[]][] = [[/\b(brother|father|dad|son|husband|nephew|uncle)\b/i, ['Mendy', 'Ari', 'Shaya', 'Dovid']], [/\b(wife|sister|mother|mom|daughter|niece|aunt)\b/i, ['Chaya', 'Rivky', 'Mindy', 'Leah']]];
const kin = (c: Ctx, words: string): string[] => { const s = c.store(), last = (s.users.find((u) => u.isCurrentUser)?.name ?? '').split(' ').slice(1).join(' '), used = new Set(s.users.filter((u) => u.isCurrentUser).map((u) => first(u))), out: string[] = []; for (const w of words.split(/,|;|\band\b/i)) { const k = KIN.find(([r]) => r.test(w)), n = k?.[1].find((x) => !used.has(x)); if (n) { used.add(n); out.push(`${n} ${last || 'Landau'}`); } } return out; };
const appOn = (c: Ctx, id: string) => c.store().connections.some((x) => x.id === id && x.on);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const commands: Command[] = [
  { name: 'team.set', does: 'who works with him, the whole team at once: "I have six loan officers", "it\'s just me", "me and two guys, Moshe and Ari". They stand there with their own customers and days. One more person: staff.new', needs: { 'people?': 'how many work for him, a number; 0 = just him', 'names?': 'when he said them, with ; between', 'what?': 'his word for them: loan officers, guys, secretaries' }, screen: '/settings/staff',
    async run(a: Args, c: Ctx) {
      const w = str(a.people), l = str(a.names).split(/;|,|\band\b/i).map((x) => x.trim()).filter((x) => x && !ME.test(x)).map(Big), alone = /\b(just|only) (me|him|myself|he|you)\b|^(me|alone|none|nobody|no ?one|no|0|zero|myself|himself)$|by (my|him)self|\balone\b/i.test(w), n = alone ? 1 : Math.max(heads(w) - (/\bwe(?: are|'re)\b/i.test(w) && heads(w) > 1 ? 1 : 0), l.length); if (!alone && !n) throw new Problem('How many are you?');
      // "one guy" is one who works for him, he alone is said in words
      const one = !alone && n === 1, his = alone ? [] : kin(c, `${w}, ${str(a.what)}`), what = his.length && KIN.some(([r]) => r.test(str(a.what))) ? '' : str(a.what), r = haveTeam(one ? 1 : n, { what: what || undefined, names: l.length ? l : his.length === n ? his : one ? [helper(c)] : undefined }), said = Math.round(n), s = c.store();
      // whoever got new leads and isn't there any more: the ones who are there now get them
      const rule = s.workflows.find((x) => x.name === RULE), here = new Set(s.users.map((u) => u.id)), ids = sellers(c, '').map((u) => u.id), fix = (x: Step): Step => (x.kind !== 'assign' ? { ...x, ...(x.yes ? { yes: x.yes.map(fix) } : {}), ...(x.no ? { no: x.no.map(fix) } : {}) } : x.userIds ? { ...x, userIds: ids } : x.userId && !here.has(x.userId) ? { ...x, userId: undefined, userIds: ids } : x); if (rule?.steps) s.updateWorkflow(rule.id, { steps: rule.steps.map(fix) });
      const team = c.store().users.filter((u) => !u.isCurrentUser), new_ = alone ? [] : team.slice(-r.n);
      return { did: `${alone ? 'just him now, nobody else stands there: every customer, day and task is his' : `${r.n} ${r.n === 1 ? r.one : r.many}: ${names(new_.map((u) => u.name), 6)}`}${said > r.n && !alone ? `. He said ${said}, ${r.n} are shown, the rest fits the same way` : ''}. There now: ${r.made.map((x) => x.say).join(', ')}`, made: r.made.map((x) => ({ say: x.say, path: x.path, id: x.id })), point: new_[0] ? { id: new_[0].id, text: new_[0].name } : undefined };
    } },
  { name: 'lead.to', does: 'who gets somebody new, for good: his people in turn, one of them, he himself, or by a rule. "They go round", "all to me", "Monsey to Ari, refinance to Shaya, the rest in turn". The new ones that stand there now are given out too', needs: { how: 'in his words', 'after?': '"5 minutes" = nobody of us wrote or called by then, it goes to the next one', 'off?': 'yes = no rule any more' }, screen: '/opportunities',
    async run(a: Args, c: Ctx) {
      const s = c.store(), old = s.workflows.find((w) => w.name === RULE); if (yes(a.off)) { if (!old) throw Problem.already('There\'s no rule for new leads.'); s.removeWorkflow(old.id); return { did: 'no rule for new leads any more, whoever answers has it' }; }
      const plan = planOf(c, str(a.how) || 'in turn'), every = [...new Map([...plan.rules.flatMap((r) => r.to), ...plan.rest].map((u) => [u.id, u])).values()], min = str(a.after) && !/^(no|none|never)/i.test(str(a.after)) ? Math.max(1, Math.round((num(str(a.after).replace(/[a-z]+$/i, '').trim()) ?? num(str(a.after)) ?? 5) * (/hour/i.test(str(a.after)) ? 60 : /day/i.test(str(a.after)) ? 1440 : 1))) : 0, wide = plan.rest.length > 1 ? plan.rest : every.length > 1 ? every : sellers(c, '');
      const slow = plan.rules.some((r) => r.test.of === 'about' || r.test.of === 'amount'), late: Step[] = min && wide.length > 1 ? [step({ kind: 'wait', label: `Wait ${min} minutes`, minutes: min }), step({ kind: 'if', label: testLabel({ of: 'us', not: true }), test: { of: 'us', not: true }, yes: [give(wide, 'next'), step({ kind: 'notify', label: 'Tell the team', text: `Nobody called in ${min} minutes, so it went on to the next one.` })], no: [] })] : [];
      const tree = plan.rules.reduceRight<Step[]>((no, r) => [step({ kind: 'if', label: testLabel(r.test), test: r.test, yes: [give(r.to, 'lead')], no })], [give(plan.rest, 'lead')]), steps = [...(slow ? [step({ kind: 'wait', label: 'Wait a moment', minutes: 0.02 })] : []), ...tree, ...late], triggers: Trigger[] = [{ id: `t_lead_${Date.now().toString(36)}`, kind: 'contact.created', label: 'A new customer is added' }];
      if (old) s.updateWorkflow(old.id, { steps, triggers, status: 'published', stopOnReply: false }); else { const w = s.addWorkflow({ name: RULE, triggers, steps, on: true, hours: null }); c.store().updateWorkflow(w.id, { stopOnReply: false }); }
      // the ones who stand in the first step now are given out the same way
      const id = c.store().workflows.find((w) => w.name === RULE)!.id, b = s.pipelines[0], fresh = c.store().opportunities.filter((o) => o.pipelineId === b.id && o.stageId === b.stages[0].id && o.status === 'open'), got = new Map<ID, number>(), given: ID[] = [];
      for (const o of [...fresh].reverse()) { const p = c.store().contacts.find((x) => x.id === o.contactId); if (!p) continue; const r = plan.rules.find((x) => (x.test.of === 'town' ? inPlace(p, x.test.value) : x.test.of === 'source' ? p.source === x.test.value : x.test.of === 'tag' ? p.tags.includes(x.test.value!) : x.test.of === 'amount' ? (x.test.value![0] === '>' ? o.monetaryValue > +x.test.value!.slice(1) : o.monetaryValue < +x.test.value!.slice(1)) : `${o.name} ${(p.notes ?? []).map((n) => n.body).join(' ')}`.toLowerCase().includes(x.test.value!.replace(/(ing|es|s|e)$/, '')))), to = r?.to ?? plan.rest, u = to.length > 1 ? whoseTurn(c.store(), to.map((x) => x.id)) : to[0].id; if (!u) continue; c.patch({ prefs: noted(c.store(), p.id, u), contacts: c.store().contacts.map((x) => (x.id === p.id ? { ...x, ownerId: u } : x)), conversations: c.store().conversations.map((v) => (v.contactId === p.id ? { ...v, assignedTo: u } : v)), opportunities: c.store().opportunities.map((x) => (x.id === o.id ? { ...x, ownerId: u } : x)) }); got.set(u, (got.get(u) ?? 0) + 1); given.push(o.id); await wait(60); }
      const name = (x: ID) => first(c.store().users.find((u) => u.id === x)!), rules = plan.rules.map((r) => `${testLabel(r.test)}: ${said(r.to)}`), rest = `${rules.length ? 'the rest' : 'somebody new goes'} ${said(plan.rest)}`;
      const made: Made[] = [...plan.rules.map((r): Made => ({ say: `${r.test.of === 'about' ? Big(r.test.value!) : testLabel(r.test)} goes to ${r.to.length > 1 ? 'them in turn' : r.to[0].isCurrentUser ? 'you' : first(r.to[0])}`, path: `/automations/${id}` })), { say: plan.rest.length > 1 ? `${rules.length ? 'The rest go' : 'New leads go'} round, one to each` : `${rules.length ? 'The rest go' : 'New leads go'} to ${plan.rest[0].isCurrentUser ? 'you' : first(plan.rest[0])}`, path: `/automations/${id}` }, ...(given.length ? [{ say: `${given.length} new ${given.length === 1 ? 'one is' : 'ones are'} given out`, path: '/opportunities', ids: given }] : []), ...(late.length ? [{ say: `No call in ${min} min: on to the next`, path: `/automations/${id}` }] : [])];
      return { did: `${[...rules, rest].join('. ')}${late.length ? `. Nobody called in ${min} minutes: it goes on to the next one` : ''}${given.length ? `. The ${given.length} that stand in ${b.stages[0].name} are given out: ${[...got].map(([u, n]) => `${name(u)} ${n}`).join(', ')}` : ''}`, made, point: given[0] ? { id: given[0] } : undefined };
    } },
  { name: 'team.sees', does: 'who sees what, for the whole team at once: each one only his own customers, or everybody everything; who is the manager and sees all of it; what is hidden from them. One person alone: staff.may', needs: { what: '"only their own" or "everything"', 'manager?': 'who sees everybody\'s', 'hide?': 'what the others don\'t see: money, reports; ; between' }, screen: '/settings/staff',
    run(a: Args, c: Ctx) {
      const s = c.store(), l = s.users.filter((u) => !u.isCurrentUser); if (!l.length) throw new Problem('It\'s only you here, you see everything.'); const own = !/^(everything|all|every\w*|the same)$/i.test(str(a.what).replace(/^(each one|they|everybody)( sees?)? /i, '')) && /own|their|only|his|each/i.test(str(a.what) || 'own'), boss = str(a.manager) ? team(c, str(a.manager)) : [], hide = str(a.hide) ? areas(str(a.hide)) : undefined, his = lastSaid();
      // "Me, I see everything": that's him, and nobody else gets more than before
      if (!own && !hide && !boss.length && /^(?:and |but |no,? |yes,? )*(?:me\b|i\b|myself\b|for me\b)|\bi (?:see|want to see|have to see|can see)\b|\bonly me\b/i.test(his) && !/\b(?:everybody|everyone|they|them|all of (?:us|them)|the team|we)\b/i.test(his)) throw Problem.already('You see everything, always. The others stay the way they are.');
      for (const u of l) { const m = boss.some((x) => x.id === u.id), now = c.store().rights.find((r) => r.id === u.id)?.off ?? []; c.store().setRights(u.id, { only: m ? false : own, ...(m ? { off: [] } : hide ? { off: [...new Set([...now, ...hide.ids])] } : !own && !hide ? { off: [] } : {}) }); } const rest = l.filter((u) => !boss.some((x) => x.id === u.id));
      const made: Made[] = [...(rest.length ? [{ say: own ? `${rest.length === 1 ? first(rest[0]) : 'Each one'} sees only their own` : `${rest.length === 1 ? first(rest[0]) : 'Everybody'} sees everything`, path: '/settings/staff' }] : []), ...boss.map((u): Made => ({ say: `${first(u)} sees everybody's numbers`, path: `/settings/staff/${u.id}?tab=rights`, ids: [u.id] })), ...(hide && rest.length ? [{ say: `${Big(hide.names.join(', '))}: hidden from them`, path: '/settings/staff' }] : [])];
      return { did: `${rest.length ? `${and(rest.map(first))} ${rest.length === 1 ? 'sees' : 'see'} ${own ? 'only their own customers, jobs and days' : 'everything'}${hide ? `, not ${hide.names.join(', ')}` : ''}` : ''}${boss.length ? `. ${and(boss.map(first))} ${boss.length === 1 ? 'sees' : 'see'} everybody's` : ''}. He himself sees everything`, made, point: { id: rest[0]?.id ?? boss[0].id } };
    } },
  { name: 'lead.from', does: 'where his leads come from ("I get them from Facebook", "from Zillow", "my website"): that stands connected, and one drops in from it right away: into the first step, to whoever gets it, with the first text out', needs: { source: 'one, or several with ; between', 'about?': 'what the new one wants, in the trade\'s words' }, screen: '/opportunities',
    async run(a: Args, c: Ctx) {
      const l = str(a.source).split(/;|,|\band\b/i).map((x) => x.replace(/^(my|the|from|a|some|mostly|mainly)\s+/i, '').trim()).filter(Boolean); if (!l.length) throw new Problem('Where do they come from?'); const made: Made[] = [], said: string[] = [];
      for (const w of l.slice(0, 3)) {
        const known = WHERE.find((x) => x.hears.test(w)), name = known?.name ?? Big(w), app = known?.app && APPS.find((x) => x.id === known.app), had = app ? appOn(c, app.id) : true; if (app && !had) c.store().setConnection(app.id, true);
        const s0 = c.store(), who = newPeople(1, str(a.about))[0], b = s0.pipelines[0], sells = s0.products.filter((p) => p.price > 0 && !/deposit|fee|gift|late/i.test(p.name)), mine = newWants(s0.plan.kit), on = (mine.length ? mine : Object.values(wantsOf(s0.plan.kit) ?? {}).map((x) => x[0]).filter((x) => x.length < 36)), want = str(a.about) || on[s0.contacts.length % Math.max(1, on.length)] || sells[0]?.name || 'a price', price = sells.find((p) => p.name.toLowerCase() === want.toLowerCase())?.price ?? s0.opportunities.find((o) => o.name.endsWith(`, ${want}`))?.monetaryValue;
        const p = s0.addContact({ firstName: who.firstName, lastName: who.lastName, phone: who.phone, email: who.email, source: name, tags: who.tags }); c.store().updateContact(p.id, { town: who.town, street: who.street, zip: who.zip, spot: who.spot, customFields: who.customFields }); c.store().addContactNote(p.id, `From ${name}. Asks about: ${want}.`);
        const deal = c.store().addOpportunity({ name: `${who.lastName}, ${want[0].toLowerCase()}${want.slice(1)}`, contactId: p.id, pipelineId: b.id, stageId: b.stages[0].id, monetaryValue: price ?? 0, status: 'open', source: name }); c.store().revealDeal(deal.id); c.store().tick(); await focus(c, 'opportunity', deal.id, { id: deal.id });
        for (let i = 0; i < 12 && !givenOut(c.store()).some(([x]) => x === p.id) && c.store().workflows.some((x) => x.name === RULE && x.status === 'published'); i++) { await wait(120); c.store().tick(); } await wait(400);
        const s = c.store(), got = s.users.find((u) => u.id === givenOut(s).find(([x]) => x === p.id)?.[1]), talk = s.conversations.find((v) => v.contactId === p.id), wrote = talk && s.messages.some((m) => m.conversationId === talk.id && m.direction === 'outbound'); if (!wrote) s.write(p.id, `Hi ${p.firstName}, this is ${got && !got.isCurrentUser ? `${first(got)} from ${s.account.name}` : s.account.name}. You asked ${known && /Phone|Walk|Refer/.test(name) ? 'us' : `on ${name}`} about ${want[0].toLowerCase()}${want.slice(1)}. Is now a good time to call you?`, { auto: RULE });
        made.push(...(app ? [{ say: `${name} is connected`, path: '/settings/integrations', ids: [app.id] }] : known?.own ? [] : [{ say: `Leads from ${name} land here`, path: '/contacts', ids: [p.id] }]), { say: `${fullName(p)} came in from ${name}`, path: '/opportunities', ids: [deal.id] }, ...(got ? [{ say: `${first(got)} has it, it was ${first(got)}'s turn`.replace(/, it was .*$/, c.store().workflows.find((x) => x.name === RULE)?.steps?.some((x) => x.userIds && x.userIds.length > 1) ? ', next in turn' : ''), path: '/opportunities', ids: [deal.id] }] : []), { say: `The first text to ${p.firstName} is out`, path: '/conversations', ids: [p.id] });
        said.push(`${app ? `${name} ${had ? 'was' : 'is'} connected` : known?.own ? `${name}: that's in Kleegr itself, nothing to connect` : `${name}: ${programOf(w)?.line ?? 'if they send their leads out, our team hooks it up with him, then one from there lands just like this.'}`.replace(/\.$/, '')}. ${fullName(p)} came in from ${name}, asks about ${want[0].toLowerCase()}${want.slice(1)}${got ? `, goes to ${got.name}` : ''}, and the first text is out`);
      }
      return { did: said.join('. '), made };
    } },
  { name: 'program.connect', does: 'the program he works with already, does it go together ("we use Encompass", "I have QuickBooks", "can it talk to my system?"). Only true words, they stand in the list: ready, through a connecting service, our team can build it, only if the maker agrees, or no. Never promise a day or a price', needs: { name: 'the program\'s name the way he said it, several with ; between', 'keep?': '"yes" when he wants to keep his, though Kleegr has the same itself' }, screen: '/settings/integrations',
    async run(a: Args, c: Ctx) {
      const l = str(a.name).split(/;|,|\band\b/i).map((x) => x.replace(/^(my|the|our|a)\s+/i, '').trim()).filter(Boolean); if (!l.length) throw new Problem('Which program is it?'); const made: Made[] = [], said: string[] = [], keeps = yes(a.keep);
      for (const w of l) {
        const x: Program = programOf(w) ?? nobodyKnows(Big(w)), name = x.name, line = keeps && x.keep ? x.keep : x.line, card = PROCESSORS.includes(name), app = APPS.find((p) => p.name === name || p.is?.includes(name)), book = /^(?:QuickBooks Online|Xero|Wave)$/.test(name) ? BOOKS.find((b) => name.startsWith(b)) : undefined;
        // nobody here knows it: the page shows that it isn't in the list, and says the same true sentence
        if (x.state === 'unknown' && (!x.has || keeps)) { const path = `/settings/integrations?q=${encodeURIComponent(name)}`; await c.go(path); said.push(`${name}: ${line}`); made.push({ say: `${name}: nobody here knows that one yet`.slice(0, 44), path }); continue; }
        // Kleegr does that itself: he may not need his any more, and there it stands
        if (x.has && !keeps) { await c.go(x.at); said.push(`${name}: he doesn't need it for that. ${line}`); made.push({ say: `${x.has}: that's in Kleegr already`, path: x.at }); continue; }
        if (x.state === 'no') { await c.go(x.at); said.push(`${name}: ${line}`); made.push({ say: `${name}: ${/file/.test(line) ? 'the list comes in as a file' : 'here is what works instead'}`, path: x.at }); continue; }
        // a list out of Excel comes in as a file, nothing to switch on
        if (x.state === 'team' && !x.has && x.at !== '/settings/integrations') { await c.go(x.at); said.push(`${name}: ${line}`); made.push({ say: `${name}: the list comes in here`, path: x.at }); continue; }
        if (x.state === 'ready') {
          const s = c.store(); if (app) s.setConnection(app.id, true); if (book) s.setAccount({ billing: { ...s.account.billing, books: { to: book, since: s.account.billing?.books?.to === book ? s.account.billing.books.since : new Date().toISOString() } } }); if (card) s.setAccount({ billing: { ...s.account.billing, connected: [...new Set([...connectedOf(s.account), name])] } }); const n = s.invoices.filter((v) => v.status !== 'draft').length;
          made.push({ say: app || book ? `${name} is connected` : `${name}: that's a ready one`, path: book || card ? x.at : app ? '/settings/integrations' : x.at, ids: app ? [app.id] : undefined }, ...(book ? [{ say: `${n} bills go over by themselves`, path: '/payments?tab=books' }] : [])); if (!app || card) await c.go(x.at);
          said.push(app || book ? `${name} is connected, that's a ready one: ${book ? GOES[book] : line.replace(/^Yes[.,] */, '')}` : `${name}, that's a ready one: ${line}`); continue;
        }
        const over = goesOver(c), on = x.state === 'team', title = on ? `Switch ${name} on, with the Kleegr team` : `Question for the Kleegr team: ${name}`, was = c.store().tasks.find((y) => y.status === 'open' && y.title === title), t = was ?? c.store().addTask({ title, description: `What should go over: ${over.join(', ')}.${on ? '' : ' Not connected.'}`, dueDate: new Date(Date.now() + 864e5).toISOString() } as Parameters<ReturnType<Ctx['store']>['addTask']>[0]); await c.go('/tasks'); await focus(c, 'task', t.id, { id: t.id });
        made.push({ say: on ? `${name}: our team switches it on` : `${name}: a question for our team`, path: '/tasks', ids: [t.id] }); said.push(on ? `${name}: ${line} It stands on his task list, not switched on yet. No day and no price` : `${name}: ${line} It stands on his task list as a question for our team, not connected. No day and no price`);
      }
      return { did: said.join('. ').replace(/([.!?])\. /g, '$1 '), made, point: made.length ? undefined : { text: Big(l[0]) } };
    } },
];
/** What there is to send over, in his trade's words: the customer, the step, the papers. */
function goesOver(c: Ctx): string[] { const s = c.store(), one = s.contacts[0]?.customFields.type ? String(s.contacts[0].customFields.type).toLowerCase() : 'the customer'; return [one === 'the customer' ? one : `the ${one}`, `the step on ${s.pipelines[0].name}`, ...(s.papers.length ? ['the papers'] : []), 'the notes']; }
