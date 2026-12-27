/** What people ask to see of the rules and nothing did yet: half get this text and half that one, one row ends and the next begins, a whole list put in a few a day, and whose clock it goes by. */
import { num } from '@/assistant/num';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { logBulk } from '@/components/BulkLog';
import { workday } from '@/data/hours';
import { allSteps, STEP_LABEL } from '@/data/rules';
import { thingOf } from '@/data/thing';
import { newId, spoken, usd } from '@/store/base';
import type { Contact, Step, Workflow } from '@/types';
import { build } from './BuildWithAi';
import { ask } from './more.commands';
import { usePlay } from './play';
import { makeStarter } from './starters';
import { hearParts } from './understand';

const str = (v: unknown) => String(v ?? '').trim(), many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`, texts = (w: Workflow) => allSteps(w.steps).filter((x) => /^(?:sms|email|whatsapp)$/.test(x.kind)).length;
const show = async (c: Ctx, id: string, part = '') => { usePlay.setState({ near: id }); await c.go(`/automations/workflow/${id}${part ? `?part=${part}` : ''}`); c.store().setFocus('workflow', id); };
/** Who may be written to and wasn't in touch for so many days, the longest first. */
const quiet = (c: Ctx, days: number): Contact[] => c.store().contacts.filter((p) => !p.dnd && p.phone && Date.now() - +new Date(p.lastActivityAt ?? p.createdAt) > days * 864e5).sort((a, b) => +new Date(a.lastActivityAt ?? a.createdAt) - +new Date(b.lastActivityAt ?? b.createdAt));

export const asked: Command[] = [
  { name: 'automation.split', does: 'half of the customers get this text and half get that one, to see which one brings more people. Builds it, and puts a few in so that he sees both roads', needs: { 'first?': 'one text, whole', 'second?': 'the other one, whole', 'percent?': 'how many of 100 get the first one, 50 when he says nothing', 'when?': 'what starts it', 'people?': 'how many go in right away to show it, 6 when he says nothing, 0 for none' },
    async run(a, c) {
      const s = c.store(), t = thingOf(s), left = Math.max(1, Math.min(99, Math.round(num(a.percent) ?? 50))), one = str(a.first) || 'Hi {first}, it\'s {business}. We didn\'t hear from you in a while. Can we do something for you?', two = str(a.second) || (t && t.price > 0 ? `Hi {first}, it's {business}. ${t.name} is ${usd(t.price)} right now. ${t.minutes ? 'Should I put you in for it?' : 'Should I keep one for you?'}` : 'Hi {first}, it\'s {business}. We have a few open times this week. Do you want one?');
      const sms = (text: string, name: string): Step => ({ id: newId('st'), kind: 'sms', label: STEP_LABEL.sms, name, text }), step: Step = { id: newId('st'), kind: 'if', label: `Split, ${left}% and ${100 - left}%`, test: { of: 'half', value: String(left), share: left / 100 }, way: 'First text', other: 'Second text', yes: [sms(one, 'The first text')], no: [sms(two, 'The second text')] };
      const plan = hearParts(str(a.when) || 'tag "quiet" is added', 'wait 1 day'), names = s.workflows.map((w) => w.name), name = names.includes('Two texts, half and half') ? `Two texts, half and half, ${names.length + 1}` : 'Two texts, half and half', id = await build({ name, trigger: plan.trigger, steps: [step], remarks: [] }, str(a.when), (x) => show(c, x), { name, pace: 380, signal: c.signal });
      const n = str(a.people) ? Math.max(0, Math.min(20, num(a.people) ?? 0)) : 6, go = quiet(c, 30).slice(0, n); go.forEach((p) => c.store().tryWorkflow(id, p.id, { real: true })); const r = c.store().runs.filter((x) => x.workflowId === id), first = r.filter((x) => x.log.some((l) => l.id === step.id && l.did === 'Yes')).length;
      return { did: `"${name}" stands there, two roads: ${left} of 100 get "${one}" and the others get "${two}"${r.length ? `. ${many(r.length, 'customer', 'customers')} went in: ${first} got the first text, ${r.length - first} the second. With so few it says nothing yet, after some weeks you keep the one that brings more answers` : ''}`, point: { id } };
    } },
  { name: 'automation.next', does: 'when one row of texts is done the next one starts by itself, and whoever buys falls out of the first one', needs: { 'first?': 'the rule that ends', 'then?': 'the rule that starts after it' },
    async run(a, c) {
      const l = c.store().workflows.filter((w) => w.steps?.length), first = str(a.first) ? ask(c, a.first)[0] : [...l].sort((x, y) => texts(y) - texts(x))[0] ?? makeStarter('price'); if (!first) throw new Problem('There\'s no rule yet. What should happen by itself first?');
      const then = str(a.then) ? ask(c, a.then)[0] : l.find((w) => w.id !== first.id && /review|thank|quiet|while|plan|again/i.test(w.name)) ?? makeStarter('quiet') ?? l.find((w) => w.id !== first.id); if (!then || then.id === first.id) throw new Problem('Which one should start after it?');
      if (allSteps(first.steps).some((x) => x.kind === 'flow.add' && x.what === then.name)) throw new Problem(`"${then.name}" starts after "${first.name}" already.`);
      const add: Step = { id: newId('st'), kind: 'flow.add', label: 'Start another automation', what: then.name }, now = c.store().workflows.find((w) => w.id === first.id)!; c.store().updateWorkflow(first.id, { steps: [...(now.steps ?? []).filter((x, i, all) => !(x.kind === 'stop' && i === all.length - 1)), add] });
      const paid = `Bought, out of "${first.name}"`, has = c.store().workflows.some((w) => w.name === paid); if (!has) c.store().addWorkflow({ name: paid, triggers: [{ id: newId('trg'), kind: 'invoice.paid', label: 'An invoice is paid' }], steps: [{ id: newId('st'), kind: 'flow.out', label: 'Take out of another automation', what: first.name }] }); await show(c, first.id); c.store().setFocus('workflow', first.id);
      return { did: `when "${first.name}" is done, "${then.name}" starts for the same customer by itself. And whoever pays falls out of the first one, that's a small rule of its own, still off`, point: { id: add.id } };
    } },
  { name: 'automation.many', does: 'puts a whole list of customers into a rule: all at once, or so many a day so that the office keeps up with the answers. "Text all my old customers, twenty a day"', needs: { 'name?': 'which rule, the one for people who were quiet when he says nothing', 'days?': 'who was quiet for so many days, 30 when he says nothing', 'a_day?': 'how many a day, 20 when he says nothing, all = everybody now', 'how_many?': 'at most so many in all' },
    async run(a, c) {
      const days = Math.max(1, num(a.days) ?? 30), most = Math.max(1, num(a.how_many) ?? 200); const l = quiet(c, days).slice(0, most); if (!l.length) throw new Problem(`Nobody was quiet for ${days} days.`);
      const w = str(a.name) ? ask(c, a.name)[0] : c.store().workflows.find((x) => x.steps?.length && /quiet|while|long time|back again/i.test(x.name)) ?? makeStarter('quiet'); if (!w?.steps?.length) throw new Problem('Which rule should they go into?'); if (w.status !== 'published') c.store().switchWorkflow(w.id, true);
      const per = /all|every/i.test(str(a.a_day)) ? l.length : Math.max(1, num(a.a_day) ?? Math.min(20, Math.max(5, Math.ceil(l.length / 2)))), go = l.slice(0, per), later = l.length - go.length; await show(c, w.id, 'history'); go.forEach((p) => c.store().tryWorkflow(w.id, p.id, { real: true }));
      const next = new Date(workday(1)); next.setHours(10, 0, 0, 0); for (let i = per, day = 1; i < l.length; i += per, day++) { const at = new Date(workday(day)); at.setHours(10, 0, 0, 0); l.slice(i, i + per).forEach((p) => window.setTimeout(() => c.store().tryWorkflow(w.id, p.id, { real: true }), Math.min(+at - Date.now(), 2 ** 31 - 1))); }
      logBulk('contacts', 'Add to automation', l.length, w.name); return { did: `${many(l.length, 'customer', 'customers')} who ${l.length === 1 ? 'was' : 'were'} quiet for ${days} days go into "${w.name}": ${go.length} now${later ? `, ${Math.min(per, later)} ${spoken(+next).replace(/ at .*/, '').replace(/^(?!to(?:day|morrow))/, 'on ')}${later > per ? ` and so on, ${per} a day` : ''}` : ''}, so that you can keep up with the answers`, point: { id: w.id } };
    } },
  { name: 'automation.clock', does: 'whose clock a rule goes by: ours, or each customer\'s own, so that a reminder at nine comes at nine in California too', needs: { 'which?': 'the rule, the reminder when he says nothing', 'by?': 'customer (the usual) or us' },
    async run(a, c) {
      const s = c.store(), us = /\b(us|ours?|office|mine|my|account)\b/i.test(str(a.by)), w = str(a.which) ? ask(c, a.which)[0] : s.workflows.find((x) => x.triggers?.some((t) => t.kind === 'appointment.before')) ?? s.workflows.find((x) => texts(x) && x.status === 'published') ?? makeStarter('before') ?? s.workflows[0]; if (!w) throw new Problem('There\'s no rule yet. What should happen by itself?');
      c.store().updateWorkflow(w.id, { zone: us ? undefined : 'contact' }); await show(c, w.id, 'settings'); const zone = s.account.timezone.replace(/^.*\//, '').replace(/_/g, ' ');
      return { did: us ? `"${w.name}" goes by your clock, ${zone} time` : `"${w.name}" goes by each customer's own clock now, by his area code. What goes out at nine comes at nine to him, also in California. Your own clock is ${zone}, and it stands in the Business Profile`, point: { id: w.id } };
    } },
];
