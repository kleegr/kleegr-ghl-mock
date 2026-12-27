/**
 * A whole rule, written down by the thinking part as finished boxes (TALK, Dec 27, 2:30 AM). Before, it said the rule in English and our own reader took that apart a second time: "if it's my wife, let it ring" became a text "Hi, it ring".
 * Now nothing is read twice: what starts it, the conditions, the steps and every word stand in its order as they are. A second sentence of his ("Wednesday too", "not the plumber, the framer") is the same rule once more
 * with the change in it, and only the boxes that are different change in front of him. `node scripts/check-write.mjs`.
 */
import { framed } from '@/frame/parts';
import { minutesIn, STEP_LABEL, TRIGGERS } from '@/data/rules';
import { startOf, testOf } from '@/data/spoken';
import { nowIndustry } from '@/store/industry';
import type { Cond, ID, Step, StepKind, Trigger, TriggerKind, Workflow } from '@/types';
import { useStore } from '@/store/useStore';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { build } from './BuildWithAi';
import { justCame } from './comes';
import { lookAt, stands, usePlay } from './play';
import { hearSteps, stageNamed, staffNamed } from './understand';
import { inWords, plain } from './words';
import { condsOf, lateOf, startFrom } from './outline';

const str = (v: unknown, n = 400) => String(v ?? '').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/\s+/g, ' ').trim().slice(0, n), cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s), low = (s: string) => (/^[A-Z][a-z' ]/.test(s) && !/^I\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const id = (() => { let n = 0; return () => `st_w${Date.now().toString(36)}_${n++}`; })(), pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const list = (v: unknown): unknown[] => { if (Array.isArray(v)) return v; if (typeof v === 'string' && /^\s*\[/.test(v)) try { const x = JSON.parse(v); if (Array.isArray(x)) return x; } catch { /* words, then */ } return typeof v === 'string' ? v.split(/\s*;\s*/).filter(Boolean) : v && typeof v === 'object' ? [v] : []; };
/** Somebody of us, no name said. */ const US = /^(?:office|team|staff|crew|guys|men|workers?|drivers?|everybody|everyone|all|us|whoever\b.*|(?:my |the )?(?:secretary|manager|dispatcher|bookkeeper|foreman|super))$/i;
const ME = /^(?:me|i|myself|my ?self|him|himself|you|(?:the )?(?:owner|boss))$/i;
/** "The owner" is the one who stands here. For a contractor or a manager it's his customer. */ const isMe = (w: string) => ME.test(w) && !(/owner/i.test(w) && /construction|property|contractor|develop|roofing|flooring|painting|architect/.test(nowIndustry()?.key ?? ''));
/** What the order calls a step, and the box it is. */
const DO: Record<string, StepKind> = { text: 'sms', sms: 'sms', email: 'email', whatsapp: 'whatsapp', tell: 'notify', notify: 'notify', task: 'task', call: 'task', give: 'assign', assign: 'assign', book: 'appointment', appointment: 'appointment', link: 'book', invoice: 'invoice', bill: 'invoice', estimate: 'estimate', paper: 'document', sign: 'document', review: 'review', tag: 'tag', untag: 'untag', hold: 'tag', note: 'note', deal: 'deal.add', move: 'deal.move', ticket: 'ticket', ai: 'ai', draft: 'draft', stop: 'stop', ring: 'call', phoneai: 'agent', voicemail: 'voicemail', coupon: 'sms', charge: 'charge', wait: 'wait' };
const TALKS = new Set<StepKind>(['sms', 'email', 'whatsapp']), BY: Partial<Record<StepKind, string>> = { sms: 'Text', email: 'Email', whatsapp: 'WhatsApp' };

function box(o: Record<string, unknown>): Step[] {
  if (o.if !== undefined) {
    const raw = o.if as unknown, own: Partial<Cond> | undefined = typeof raw === 'object' && raw ? (raw as Cond) : undefined, words = str(own ? (raw as { words?: string }).words : raw, 120).replace(/^if\s+/i, '').replace(/[.?]+$/, ''), seen = own?.of ? (own as Cond) : testOf(words)?.test, late = own?.of ? undefined : lateOf(words), more = seen && seen.of !== 'custom' ? undefined : condsOf(words), read = late?.cond ?? (seen && seen.of !== 'custom' ? seen : more?.conds[0]?.of === 'ai' ? seen ?? more.conds[0] : more?.conds[0]), test: Cond = read && read.of && read.of !== 'custom' ? read : { of: 'custom', value: words };
    return [...(late ? [late.wait] : []), { id: id(), kind: 'if', label: cap(words) || STEP_LABEL.if, test, ...(!late && more && read === more.conds[0] && more.conds.length > 1 ? { tests: more.conds.slice(1), any: more.any } : {}), yes: boxes(o.yes ?? o.then), no: boxes(o.no ?? o.else ?? o.otherwise) }];
  }
  if (o.wait !== undefined) { const w = str(o.wait, 60), m = Number(w) || minutesIn(w) || 1440, answer = !!o.answer || /answer|repl|until/i.test(w); return [{ id: id(), kind: answer ? 'wait.reply' : 'wait', label: STEP_LABEL[answer ? 'wait.reply' : 'wait'], minutes: Math.max(1, Math.round(Math.min(m, 1_100_000))), ...(o.before ? { before: true } : {}) }]; }
  const deed = str(o.do ?? o.kind, 20).toLowerCase().replace(/[^a-z]/g, ''), kind = DO[deed], words = str(o.words ?? o.text ?? o.say), whom = str(o.who ?? o.to, 40).replace(/^(?:to )?(?:my |the |a )/i, ''), me = isMe(str(o.who ?? o.to, 40)), who = whom && !(/^(?:owners?|subs?|sub ?contractors?|suppliers?|vendors?|architects?|engineers?|customers?|clients?|tenants?|factory|bank|title company|hall)$/i.test(whom) && !me) ? staffNamed(whom) : undefined; if (!kind && /shift|worker|next|replace/i.test(str(o.do, 40)) && !/off/i.test(str(o.do, 40))) return [{ id: id(), kind: 'sms', label: STEP_LABEL.sms, name: 'Text the next one who is free', who: 'Tag: Free', text: words || 'Somebody can\'t come today. Can you take it? Write yes.' }];
  if (!kind) { const l = words ? hearSteps([words], []) : []; return l.length ? l : [{ id: id(), kind: 'task', label: STEP_LABEL.task, text: words || cap(str(o.do ?? o.kind, 40).replace(/[^a-z]+/gi, ' ').trim()) || 'Have a look at {first}' }]; }
  const make = (k: StepKind, more: Partial<Step> = {}): Step => ({ id: id(), kind: k, label: STEP_LABEL[k], ...(words ? { text: words } : {}), ...(who ? { userId: who } : {}), ...(o.what ? { what: str(o.what, 40) } : {}), ...more });
  if (deed === 'ring') return [make('call', { name: `It rings for ${whom && !me ? whom : 'him'}`.replace(/ him$/, ` ${(useStore.getState().users.find((u) => u.isCurrentUser)?.name ?? 'you').split(' ')[0]}`), text: '{name} is on the line' })];
  if (deed === 'phoneai') return [make('agent', { name: 'The phone AI picks up', text: words || 'Finds out what {first} needs, books him or takes a message' })]; if (deed === 'voicemail') return [make('voicemail', { name: 'The voicemail answers' })];
  if (deed === 'hold') return [make('tag', { name: 'It stays on hold', text: 'On hold' })];
  if (deed === 'call') return [make('task', { text: words || 'Call {first}' })];
  // somebody who isn't on the team and isn't the customer either: the framer, the hall, the family. He gets it by text, by his tag
  if ((kind === 'notify' && whom && !who && !me && !US.test(whom)) || (TALKS.has(kind) && whom && !who && !me && !US.test(whom) && !/^(?:customer|client|tenant|patient|\{first\}|them|everybody|all of them)s?$/i.test(whom))) { const by = TALKS.has(kind) ? kind : 'sms'; return [make(by, { name: `${BY[by]} the ${whom}`.replace(/\bthe (?=[A-Z])/, ''), who: `Tag: ${cap(whom)}` })]; }
  if (kind === 'notify' || (TALKS.has(kind) && (who || me || US.test(whom)))) return [make('notify', { ...(whom && !who && !me ? { name: `Tell the ${whom}`.replace(/the (?=everybody|everyone|all|us|whoever)/i, '') } : {}), ...(me ? { userId: useStore.getState().users.find((u) => u.isCurrentUser)?.id } : {}), text: words || 'Please have a look at {first}' })];
  if (kind === 'deal.move') return [make(kind, { text: stageNamed(words || str(o.to, 40)) ?? (words || str(o.to, 40)) })];
  // "the next broker in line": they take turns
  if (kind === 'assign' && !who && !me && /\b(?:next|turns?|in line|round|whoever|anybody|each|rotat\w*)\b/i.test(`${str(o.who ?? o.to, 60)} ${words}`)) { const l = useStore.getState().users.filter((u) => !u.isCurrentUser).slice(0, 8).map((u) => u.id); return [{ id: id(), kind, label: STEP_LABEL[kind], what: 'next', userIds: l }]; }
  return [make(kind)];
}
/** "A sub gets paid" is money that goes out: a bill to the customer is something else. */
const PAYS = /\b(?:sub|subs|subcontractors?|suppliers?|vendors?|workers?|drivers?|he|they|painter|crew)\b[^.]{0,30}\b(?:gets?|due to be|to be|be|is|are) paid\b|\bpay(?:ing|ment)? (?:to )?(?:a|the|him|them|my|every) ?(?:sub|supplier|vendor|worker|driver|crew)?\b/i;
const each = (l: Step[], f: (x: Step) => Step): Step[] => l.map((x) => { const y = f(x); return y.kind === 'if' ? { ...y, yes: each(y.yes ?? [], f), no: each(y.no ?? [], f) } : y; });
/** The evening before, and a day to wait for an answer: then he has been there already. */
const inTime = (l: Step[], t: Trigger): Step[] => { const m = t.minutes ?? 0; if (t.kind !== 'appointment.before' || !m) return l; const w = l.filter((x) => x.kind.startsWith('wait')), sum = w.reduce((n, x) => n + (x.minutes ?? 0), 0); return sum < m ? l : l.map((x) => (x.kind.startsWith('wait') ? { ...x, minutes: Math.max(30, Math.min(x.minutes ?? 60, Math.round(m / (w.length * 5 + 1) / 30) * 30)) } : x)); };
/** He wrote the wait himself, and the question brings one too: one is enough. */
const once = (l: Step[]): Step[] => l.filter((x, i) => !(x.kind.startsWith('wait') && l[i - 1]?.kind.startsWith('wait') && l[i + 1]?.kind === 'if' && x.minutes === l[i - 1].minutes));
const boxes = (v: unknown): Step[] => once(list(v).slice(0, 14).flatMap((x) => (typeof x === 'string' ? hearSteps([x], []) : x && typeof x === 'object' ? box(x as Record<string, unknown>) : [])));

const KINDS = new Set<string>(TRIGGERS.map((t) => t.kind)), LATE = /^(?:appointment\.before|invoice\.overdue|deal\.still|list\.date|birthday)$/;
/** What starts it. A thing nobody can see from here (rain, a check that bounced) starts with a tag that somebody puts on. */
function start(a: Args): { t: Trigger; blind: boolean } {
  const when = cap(str(a.when, 120).replace(/^(?:when(?:ever)?|if|as soon as|once)\s+/i, '').replace(/\.+$/, '')), s = str(a.start, 40), own = KINDS.has(s) ? (s as TriggerKind) : startOf(when)?.kind, phone = /\bcalls?\b|\bphone\b|\brings?\b/i.test(when) && !/\b(?:nobody|no one|missed|not) \b/i.test(when);
  const kind: TriggerKind = own && !(own === 'call.missed' && phone && !KINDS.has(s)) ? own : phone ? 'ivr' : 'tag.added', m = Number(a.minutes) || minutesIn(when), only = str(a.only, 60) || (kind === 'tag.added' ? when : ''), stage = kind === 'deal.stage' && only ? stageNamed(only) : undefined;
  // "on Tuesday", "over 10,000": not only in its name, it really starts only then
  const only1 = kind === 'tag.added' || kind === 'clock' ? [] : startFrom(when, []).conds.filter((c) => c.of !== 'ai' && !(c.of === 'amount' && LATE.test(kind)));
  return { t: { id: id(), kind, ...(only1.length ? { filters: only1 } : {}), label: when || 'Something happens', ...(LATE.test(kind) ? { minutes: m ?? 1440 } : {}), ...(kind === 'deal.stage' ? (stage ? { only: stage } : {}) : only ? { only } : {}) }, blind: kind === 'tag.added' && !/\btag/i.test(when) };
}

const same = (a: Step, b: Step) => a.kind === b.kind && (a.text ?? '') === (b.text ?? '') && a.label === b.label && a.userId === b.userId && a.minutes === b.minutes && a.who === b.who && a.name === b.name;
/** The new boxes on the places of the old ones: what stayed the same keeps its box, what's different is in `fresh`. */
function onto(old: Step[], neu: Step[], fresh: ID[]): Step[] {
  const left = [...old], take = (f: (o: Step) => boolean) => { const i = left.findIndex(f); return i < 0 ? undefined : left.splice(i, 1)[0]; }, got = neu.map((n) => take((o) => same(o, n)));
  return neu.map((n, i) => { const o = got[i] ?? take((x) => x.kind === n.kind); if (!got[i]) fresh.push(o?.id ?? n.id); return { ...n, id: o?.id ?? n.id, ...(n.kind === 'if' ? { yes: onto(o?.yes ?? [], n.yes ?? [], fresh), no: onto(o?.no ?? [], n.no ?? [], fresh) } : {}) }; });
}
const count = (l: Step[]): number => l.reduce((n, x) => n + 1 + count(x.yes ?? []) + count(x.no ?? []), 0);
/** The one that was built last, or the one with that name. */
function old(a: Args): Workflow | undefined { const l = useStore.getState().workflows, q = str(a.name, 80).toLowerCase(), near = l.find((w) => w.id === usePlay.getState().near) ?? l.find((w) => w.id === usePlay.getState().open); return l.find((w) => q && w.name.toLowerCase() === q) ?? (/^(?:y|true|change)/i.test(str(a.change)) ? near : undefined); }

export const write: Command = {
  name: 'automation.write', does: 'builds a rule that runs by itself, box by box in front of him, exactly as you write it down; and changes the one that stands there when you write it down again with change. A draft until he says switch it on',
  needs: {
    name: 'three or four of his words', when: 'what starts it, one short sentence with his days, hours, amounts and limits: "A call comes in on Tuesday"',
    start: `the kind of start. Every call that comes in: ivr. A call nobody picked up: call.missed. By the clock, every day, week or month: clock. Else one of ${['contact.created', 'tag.added', 'message.in', 'form.submitted', 'appointment.booked', 'appointment.before', 'appointment.noshow', 'appointment.done', 'appointment.cancelled', 'deal.created', 'deal.stage', 'deal.won', 'deal.lost', 'deal.still', 'invoice.sent', 'invoice.paid', 'invoice.overdue', 'estimate.sent', 'estimate.accepted', 'document.signed', 'review.received', 'list.date', 'birthday', 'job.status', 'visit.status', 'ticket.created'].filter((k) => KINDS.has(k)).join(', ')}. Something Kleegr can't see by itself (rain, a check that bounced, a picture that's missing): tag.added`,
    steps: 'a list of boxes, in his order: {"do":"text","words":"the whole text to the customer"} (also whatsapp, email) · {"do":"text","to":"the framer","words":"..."} for somebody who is not on the team · {"do":"tell","who":"me or a name on the team","words":"what they hear"} · {"do":"task","who":"...","words":"..."} · {"wait":"2 days"} · {"wait":"2 days","answer":true} until he answers · {"if":"a short sentence that is true or not: It\'s over $4,000","yes":[boxes],"no":[boxes]} · ring (who: whose phone rings) · phoneai (words: what the phone AI says) · voicemail · hold · book · link · invoice (a bill to the customer, never money that goes out to somebody) · {"do":"assign","who":"the next one in line"} · estimate · paper · review · tag · move (words: the step on his board) · ticket · note · stop',
    'only?': 'the tag, the step on the board or the list it starts with', 'minutes?': 'so long before or so late, in minutes', 'change?': 'yes: this is the rule that stands there, once more, whole, with what he wants different', 'on?': 'yes, only when he said to switch it on',
  },
  async run(a: Args, c: Ctx) {
    const { t, blind } = start(a), out_ = PAYS.test(`${str(a.name)}. ${str(a.when)}`), steps = inTime(each(boxes(a.steps), (x) => (out_ && x.kind === 'invoice' ? { id: x.id, kind: 'task', label: STEP_LABEL.task, text: 'Everything is there, pay {first}' } : x)), t); if (!steps.some((x) => !x.kind.startsWith('wait'))) throw new Problem('What should happen then?'); const was = old(a), st = useStore.getState, on = a.on === undefined ? undefined : /^(?:y|on|true)/i.test(str(a.on)), name = cap(str(a.name, 60)) || t.label;
    const says = (w: Workflow) => `"${w.name}", ${w.status === 'published' ? "it's on" : 'a draft, not switched on yet'}: ${plain(inWords(w, st()))}${blind ? `. Kleegr can't see that by itself: it starts when somebody puts the tag "${t.only}" on, or another program tells it` : ''}`;
    if (was) {
      const fresh: ID[] = [], first = was.triggers?.[0], moved = !first || first.label !== t.label || first.kind !== t.kind, next = onto(was.steps ?? [], steps, fresh); { const more = t.label.toLowerCase().split(/[^a-z0-9$]+/).filter((x) => !(first?.label ?? '').toLowerCase().includes(x)).join(' '); if (moved && !fresh.length && first?.kind === t.kind && count(next) === count(was.steps ?? []) && /\b(?:email|text|texts|whatsapp|call|calls|voicemail|first|then|send|task)\b/.test(more)) throw new Problem('That stands only in the words of the start now, and nothing in the boxes does it. What should the steps be?'); }
      if (!moved && !fresh.length && count(next) === count(was.steps ?? []) && on === undefined && /^(?:y|true|change)/i.test(str(a.change))) throw new Problem("That's word for word the rule that stands there already, so what he just said isn't in it. What should be different?"); usePlay.setState({ near: was.id }); await c.go(`/automations/workflow/${was.id}`); st().setFocus('workflow', was.id);
      st().updateWorkflow(was.id, { steps: next, triggers: [{ ...t, id: first?.id ?? t.id }, ...(was.triggers ?? []).slice(1)], stopOnReply: was.stopOnReply }); const at = [...(moved ? [first?.id ?? t.id] : []), ...fresh].slice(0, 6), mid = framed() ? 1.3 : undefined;
      for (const x of at) { if (c.signal.aborted) break; justCame(x); lookAt(x, mid); await pause(520); } if (on !== undefined) { if (on) await stands(was.id, true, c.signal); else st().switchWorkflow(was.id, false); }
      const w = st().workflows.find((x) => x.id === was.id)!; return { did: `changed: ${moved ? `it starts when ${low(t.label)} now. ` : ''}${says(w)}`, point: { id: at[0] ?? was.id } };
    }
    const made = await build({ name, trigger: t, steps, remarks: [], goesOn: steps.some((x, i) => x.kind === 'if' && i < steps.length - 1) }, t.label, async (x) => { usePlay.setState({ near: x }); await c.go(`/automations/workflow/${x}`); st().setFocus('workflow', x); }, { name, on: !!on, pace: count(steps) > 6 ? 300 : 380, signal: c.signal });
    usePlay.setState({ near: made }); const w = st().workflows.find((x) => x.id === made); if (!w) throw new Problem('It was stopped in the middle.'); return { did: `rule ${says(w)}`, point: { id: made } };
  },
};
