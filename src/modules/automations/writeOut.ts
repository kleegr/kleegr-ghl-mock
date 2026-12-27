/** The other way round of outline.ts: an automation that stands, written down in one line, so that the AI sees all of it and writes it again with what's different. */
import { hourly as clockWord, listed, NTH } from '@/data/conds';
import { spell, STEP_LABEL } from '@/data/rules';
import { testLabel } from '@/data/spoken';
import { useStore } from '@/store/useStore';
import type { Cond, Step, Workflow } from '@/types';

const name = (id?: string) => useStore.getState().users.find((u) => u.id === id)?.name.split(' ')[0], nr = (v = '') => Number(v.replace(/[^\d.]/g, '')).toLocaleString('en-US');
export function condOut(c: Cond): string {
  const n = !!c.not, v = c.value ?? '', is = n ? 'not ' : '';
  switch (c.of) {
    case 'day': return `${n ? "it's not" : "it's"} ${c.nth ? `the ${NTH[c.nth]} ` : ''}${listed(v).join(' or ')}${c.nth ? ' of the month' : ''}`; case 'month': return `${is}in ${listed(v).join(' or ')}`; case 'closed': return n ? "we're open" : "we're closed"; case 'amount': return `amount ${(v[0] === '<') !== n ? 'under' : 'over'} ${nr(v)}`; case 'tag': return `${is}tagged ${v}`; case 'new': return n ? 'not a new customer' : 'new customer';
    case 'time': { const m = v.match(/^([<>]?)(\d\d:\d\d)(?:-(\d\d:\d\d))?$/); return !m ? testLabel(c) : m[3] ? `${is}between ${clockWord(m[2])} and ${clockWord(m[3])}` : `${is}${m[1] === '<' ? 'before' : 'after'} ${clockWord(m[2])}`; }
    case 'ai': return n ? testLabel(c) : `AI: ${v}`; case 'says': return `${n ? "doesn't say" : 'says'} "${v}"`; case 'answered': return n ? 'no answer' : 'answered'; case 'paid': case 'signed': case 'booked': case 'done': return `${is}${c.of}`; case 'again': return `${is}ordered again`; case 'source': return `${is}from ${v}`; case 'town': return `${is}lives in ${v}`; case 'stage': return `${is}stage ${v}`; case 'pressed': return `${is}pressed ${v}`; case 'owner': return `${is}assigned to ${v}`;
    case 'stars': return `${/^<=?/.test(v) ? 'less than' : 'more than'} ${v.replace(/\D/g, '')} stars`; case 'field': return `field ${c.field} ${({ empty: 'is empty', filled: 'is filled in', has: `contains ${v}`, more: `is over ${v}`, less: `is under ${v}`, not: `is not ${v}` } as Record<string, string>)[c.op ?? ''] ?? `is ${v}`}`; default: return testLabel(c);
  }
}
const conds = (s: Step) => [s.test, ...(s.tests ?? [])].filter((x): x is Cond => !!x).map(condOut).join(s.any ? ' or ' : ' and ');
function stepOut(s: Step): string {
  const t = s.text ?? '', who = name(s.userId), w = s.what ?? '', set = Object.entries(s.set ?? {}).map(([k, v]) => `${k} = ${v.replace(/^=/, '')}`).join(', ');
  switch (s.kind) {
    case 'sms': return `text: ${t}`; case 'email': return `email: ${t}`; case 'whatsapp': return `whatsapp: ${t}`; case 'notify': return `tell ${who ?? 'the office'}: ${t}`; case 'task': return `task${who ? ` ${who}` : ''}: ${t}`; case 'assign': return s.what === 'next' ? `take turns: ${(s.userIds ?? []).map(name).filter(Boolean).join(', ')}` : `give to ${who ?? t}`;
    case 'wait': return s.test ? `wait until ${conds(s)}${s.minutes ? `, at most ${spell(s.minutes)}` : ''}` : /^Wait until/.test(s.label) ? s.label.replace(/^W/, 'w') : `wait ${spell(s.minutes ?? 1440)}${s.before ? ' before the appointment' : s.after ? ' after the appointment' : ''}`; case 'wait.reply': return `wait ${spell(s.minutes ?? 1440)} for an answer`;
    case 'ivr.say': return `say: ${t}`; case 'ivr.ask': return `press: ${t}`; case 'ivr.ring': return `ring: ${/cell/.test(w) ? w : who ?? (/^The office/.test(w) ? 'the office' : w || 'the office')}`; case 'ivr.mail': return `voicemail: ${t}`; case 'ivr.end': return 'hang up'; case 'tag': return `tag: ${t}`; case 'untag': return `untag: ${t}`; case 'note': return `note: ${t}`; case 'field': return `field: ${w} = ${t}`; case 'deal.move': return s.set?.Status ? s.set.Status : `stage: ${t}`; case 'deal.add': return `new deal: ${t}`; case 'ticket': return `ticket: ${t}`; case 'list': return `list ${s.list}: ${set}`;
    case 'invoice': return `invoice: ${[w, t].filter(Boolean).join('. ')}`; case 'document': return `paper: ${w}`; case 'review': return `review: ${t}`; case 'book': return `booking link: ${t}`; case 'estimate': return `estimate: ${t}`; case 'charge': return `charge: ${t}`; case 'goto': return 'go to start'; case 'loop': return `repeat ${t || 2} times`; case 'stop': return 'stop'; case 'flow.add': return `start rule: ${w}`; case 'flow.out': return `stop rule: ${w}`; case 'webhook': return `webhook: ${w}`; case 'sheet': return `sheet: ${t}`; case 'slack': return `slack: ${t}`; case 'bot': return w === 'off' ? 'ai off' : 'ai answers';
    default: return `${STEP_LABEL[s.kind]}${t || w ? `: ${t || w}` : ''}`;
  }
}
const okay = (s?: Step) => s?.kind === 'wait' && s.test?.of === 'tag' && s.test.value === 'approved' && s.label === 'Wait for the okay';
const row = (l: Step[]): string => l.map((s, i) => (okay(s) && l[i - 1]?.kind === 'notify' ? '' : s.kind === 'notify' && okay(l[i + 1]) ? `ok from ${name(s.userId) ?? 'me'}: ${(s.text ?? '').replace(/(\s*Okay\?)?\s*One press on "approved", and it goes on\.$/, '')}` : s.kind === 'if' ? way(s) : stepOut(s))).filter(Boolean).join(' ; ');
function way(s: Step): string { const no = s.no ?? [], next = no.length === 1 && no[0].kind === 'if' && no[0].elseIf ? no[0] : undefined; return `if ${conds(s)} [ ${row(s.yes ?? [])} ]${next ? ` else ${way(next)}` : no.length ? ` else [ ${row(no)} ]` : ''}`; }
/** Its steps in that one line. */
export const stepsOut = (l: Step[] = []): string => row(l);
export const writtenOut = (w: Workflow): string => `when: ${w.triggers?.map((t) => t.label).join(' or ') || 'nothing yet'}. steps: ${stepsOut(w.steps)}`;
