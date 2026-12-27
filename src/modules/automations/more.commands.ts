/** One, some or all of the automations: on and off, away and back, copies, folders, settings, who is in them, what they did, the ready ones. The same store actions as the buttons. */
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { useCanvas } from '@/canvas/state';
import type { Contact, Run, Workflow } from '@/types';
import { fullName } from '@/utils';
import { ANY_HOUR, hoursLine } from './hours';
import { how } from './builder/RunsTabs';
import { nextOnes } from './cast';
import { bringBack, keep, keptOf, putAway, toFolder } from './kept';
import { isHis } from '@/store/mine';
import { thing } from '@/tools/things';
import { choose, None } from '@/tools/which';
import { those } from './many';
import { usePlay } from './play';
import { already, makeStarter, starters, type Starter } from './starters';
import { hoursFrom } from './understand';
import { useListAt } from './listAt';

const str = (v: unknown) => String(v ?? '').trim(), yes = (v: unknown) => /^(y|on|true|sure|1)/i.test(str(v)), many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const low = (t: string) => (t ? t[0].toLowerCase() + t.slice(1) : t);
export const names = (l: { name: string }[], most = 6) => (l.length > most ? `${l.slice(0, most).map((x) => `"${x.name}"`).join(', ')} and ${l.length - most} more` : l.map((x) => `"${x.name}"`).join(', '));
const stands = (c: Ctx) => { const l = c.store().workflows, on = l.filter((w) => w.status === 'published').length; return `now ${on} of ${l.length} are on`; };
/** One after the other, so he sees each one change. After eight the rest goes in one breath. */
export async function eachOf<T>(l: T[], c: Ctx, f: (x: T) => void, gap = 170) { for (const [i, x] of l.entries()) { f(x); if (i < 8 && i < l.length - 1) await new Promise((r) => setTimeout(r, gap)); if (c.signal.aborted) return; } }
/** The ones he means, or a sentence that says what there is. */
export function ask(c: Ctx, words: unknown, l: Workflow[] = c.store().workflows): Workflow[] {
  const f = those(words, l); if (f.length) return f; if (!l.length) throw new Problem("There's no rule yet. What should happen by itself?");
  if (str(words)) try { choose(thing('rule')!, str(words), c); } catch (e) { if (e instanceof None) throw e; }
  throw new Problem(str(words) ? `There's no rule like "${str(words)}". There's ${l.slice(0, 4).map((w) => w.name).join(', ')}. Which one?` : `Which one? There's ${l.slice(0, 4).map((w) => w.name).join(', ')}.`);
}
const list = async (c: Ctx, at: Partial<{ show: 'all' | 'review' | 'deleted'; folder: string }> = {}) => { useListAt.setState({ show: 'all', folder: '', ...at }); if (!useCanvas.getState().on) { usePlay.setState({ open: null }); await c.go('/automations'); } };
const people = (c: Ctx, words: unknown): Contact[] => {
  const s = c.store(), q = str(words); if (!q) return []; const cut = q.split(/\s*[;,]\s*|\s+and\s+/).filter(Boolean); if (cut.length > 1 && cut.every((x) => /^[A-Z]/.test(x))) return cut.map((x) => c.find(x));
  if (/^(all|every|everybody|everyone|whoever|people|customers|tag)\b/i.test(q)) { const l = s.audience(q.replace(/^(all|every|everybody|everyone|whoever|people|customers)\b\s*(the |of the )?(customers?|people)?\s*/i, '') || 'Everybody'); if (l.length) return l; } return [c.find(q)];
};

export const more: Command[] = [
  { name: 'automation.switch', does: 'switches rules on or off: one, some or all of them', needs: { 'name?': 'which: a name, several with ; between, "all", "the ones that are off", "everything about reviews", "all but the birthday". None means the one that\'s open', on: 'yes or no' }, all: true,
    async run(a, c) {
      const on = yes(a.on), s = c.store(), q = str(a.name), all = those(q, s.workflows.filter((w) => (w.status === 'published') !== on)), l = all.length ? all : ask(c, q), one = l.length === 1;
      // The rule that was built or opened last: he sees its own switch go over, not a list where it may stand on the second page.
      if (one && (usePlay.getState().near === l[0].id || isHis(l[0].id)) && !useCanvas.getState().on) { await c.go(`/automations/workflow/${l[0].id}`); s.setFocus('workflow', l[0].id); } else await list(c);
      const empty = on ? l.filter((w) => !w.triggers?.length || !w.steps?.length) : [], go = l.filter((w) => !empty.includes(w) && (w.status === 'published') !== on), before = l.filter((w) => !empty.includes(w) && !go.includes(w));
      if (one && empty.length) throw new Problem(empty[0].triggers?.length ? `"${empty[0].name}" has no step in it yet. What should happen?` : `"${empty[0].name}" doesn't know yet when it starts. When should it?`);
      const going = c.store().runs.filter((r) => go.some((w) => w.id === r.workflowId) && !r.endedAt).length; await eachOf(go, c, (w) => c.store().switchWorkflow(w.id, on));
      const n = on && one ? nextOnes(c.store().workflows.find((w) => w.id === l[0].id)!, c.store()) : undefined, first = n?.ids.length ? `. ${many(n.ids.length, 'worker gets', 'workers get')} it the evening before ${n.day}` : '';
      const did = one ? `"${l[0].name}" is ${on ? 'on' : 'off'}${before.length ? ' already' : ''}` : `${go.length ? `${go.length === l.length && /^all|every/i.test(q) ? `all ${go.length} are` : `${many(go.length, 'rule is', 'rules are')}`} ${on ? 'on' : 'off'} now: ${names(go)}` : `they're all ${on ? 'on' : 'off'} already`}${before.length && go.length ? `, ${before.length} ${before.length === 1 ? 'was' : 'were'} ${on ? 'on' : 'off'} already` : ''}`;
      return { did: `${did}${!on && going ? `, and it stopped for ${many(going, 'customer', 'customers')} who ${going === 1 ? 'was' : 'were'} in it` : ''}${empty.length ? `. ${names(empty)} can't go on yet, ${empty.length === 1 ? "it isn't" : "they aren't"} finished` : ''}${first}${one ? '' : `; ${stands(c)}`}`, point: { id: l[0].id } };
    } },
  { name: 'automation.delete', does: 'deletes rules: one, some or all. They go to Deleted and can be brought back', needs: { 'which?': 'a name, several with ; between, "all", "the ones that are off", "all but the missed call". None means the one that\'s open' }, all: true,
    async run(a, c) { const l = ask(c, a.which); await list(c); await eachOf(l, c, (w) => putAway(w.id)); const rest = c.store().workflows.length; return { did: `${l.length === 1 ? `"${l[0].name}" is deleted` : `${l.length} rules are deleted: ${names(l)}`}. ${rest ? `${many(rest, 'one is', 'are')} left` : "There's none left"}. They stand under Deleted, one word and they're back` }; } },
  { name: 'automation.restore', does: 'brings deleted rules back: one, some or all', needs: { 'which?': 'a name, or "all". None means the last one' }, all: true,
    async run(a, c) { const g = keptOf(c.store()).gone; if (!g.length) throw new Problem("There's no deleted rule."); const l = str(a.which) ? ask(c, a.which, g) : [g[0]]; await list(c); await eachOf(l, c, (w) => void bringBack(w.id)); return { did: `back again${l.length > 1 ? `, ${l.length} rules` : ''}: ${names(l)}. ${l.length === 1 ? "It's" : "They're"} off until he says switch ${l.length === 1 ? 'it' : 'them'} on`, point: { id: l[0].id }, yes: { name: 'automation.switch', args: { name: l.map((w) => w.name).join('; '), on: 'yes' } } }; } },
  { name: 'automation.copy', does: 'copies one, some or all rules; a copy is off until he switches it on', needs: { 'which?': 'one, some or all. None means the one that\'s open', 'name?': 'what the copy is called' }, all: true,
    async run(a, c) { const l = ask(c, a.which); await list(c); const made: Workflow[] = []; await eachOf(l, c, (w) => { const x = c.store().copyWorkflow(w.id); if (x) { if (a.name && l.length === 1) c.store().updateWorkflow(x.id, { name: str(a.name) }); made.push(c.store().workflows.find((y) => y.id === x.id)!); } }); if (made.length === 1) usePlay.setState({ near: made[0].id }); return { did: `${made.length === 1 ? 'a copy' : `${made.length} copies`}: ${names(made)}, still off`, point: { id: made[0].id } }; } },
  { name: 'automation.set', does: 'settings of one, some or all rules: name, folder, days and hours, stop when he answers, only once', needs: { 'which?': 'one, some or all. None means the one that\'s open', 'name?': 'its new name', 'folder?': 'the folder it goes into, or "none"', 'hours?': '"not on Friday", "only 9 to 5", "at any hour", "only office hours"', 'stop?': 'yes = it stops when the customer answers', 'again?': 'no = everybody only once' }, all: true,
    async run(a, c) {
      const l = ask(c, a.which), one = l.length === 1, did: string[] = [], patch: Partial<Workflow> = {}, them = one ? `"${str(a.name) || l[0].name}"` : /^(all|every)/i.test(str(a.which)) ? `all ${l.length}` : many(l.length, 'rule', 'rules');
      if (str(a.name) && one) { patch.name = str(a.name); did.push(`"${l[0].name}" is called "${patch.name}" now`); }
      if (str(a.hours)) { const h = /\b(any|every) (hour|time)|always|day and night|all day/i.test(str(a.hours)) ? ANY_HOUR : hoursFrom(str(a.hours)); if (!h) throw new Problem('On which days, and from when until when may it go out?'); patch.hours = h; did.push(`${them} ${one ? 'goes' : 'go'} out ${hoursLine(h)}`); }
      if (str(a.stop)) { patch.stopOnReply = yes(a.stop); did.push(`${them} ${patch.stopOnReply ? `${one ? 'stops' : 'stop'} when the customer answers` : `${one ? 'goes' : 'go'} on also when the customer answers`}`); }
      if (str(a.again)) { patch.once = !yes(a.again); did.push(`${patch.once ? 'every customer goes through only once' : 'a customer can go through it again'}${one ? '' : `, in ${them}`}`); }
      if (Object.keys(patch).length) await eachOf(l, c, (w) => c.store().updateWorkflow(w.id, patch));
      if (str(a.folder)) { const off = /^(none|no|out|nothing|home)$/i.test(str(a.folder)), have = keptOf(c.store()).folders, name = off ? '' : have.find((f) => f.toLowerCase() === str(a.folder).toLowerCase()) ?? `${str(a.folder)[0].toUpperCase()}${str(a.folder).slice(1)}`; await list(c); toFolder(l.map((w) => w.id), name); await list(c, { folder: name }); did.push(off ? `${them} ${one ? "isn't" : "aren't"} in a folder any more` : `${them} ${one ? 'is' : 'are'} in the folder "${name}" now`); }
      if (!did.length) throw new Problem('What should be different about it?'); if (one) usePlay.setState({ near: l[0].id }); return { did: did.join('. '), point: { id: l[0].id } };
    } },
  { name: 'automation.folder', does: 'makes, renames or deletes a folder for rules. What was in a deleted one stays, outside', needs: { do: 'add, rename, delete or show', name: 'the folder', 'to?': 'its new name', 'rules?': 'which rules go into it right away' }, all: true,
    async run(a, c) {
      const k = keptOf(c.store()), what = str(a.do).toLowerCase(), q = str(a.name).toLowerCase(), have = k.folders.find((f) => f.toLowerCase() === q) ?? k.folders.find((f) => f.toLowerCase().includes(q)), need = () => { if (!have) throw new Problem(`There's no folder "${str(a.name)}"${k.folders.length ? `. There's ${k.folders.join(', ')}` : ' yet'}.`); return have; };
      if (/add|make|new|create/.test(what)) { const name = have ?? `${str(a.name)[0].toUpperCase()}${str(a.name).slice(1)}`; await list(c); if (!have) keep({ folders: [...k.folders, name] }); const l = str(a.rules) ? ask(c, a.rules) : []; if (l.length) { toFolder(l.map((w) => w.id), name); await list(c, { folder: name }); } return { did: `${have ? `the folder "${name}" was there already` : `a new folder "${name}"`}${l.length ? `, with ${names(l)} in it` : ''}` }; }
      if (/rename|call/.test(what)) { const f = need(), to = str(a.to); if (!to) throw new Problem('What should it be called?'); keep({ folders: k.folders.map((x) => (x === f ? to : x)), of: Object.fromEntries(Object.entries(k.of).map(([id, v]) => [id, v === f ? to : v])) }); await list(c); return { did: `the folder "${f}" is called "${to}" now` }; }
      if (/delete|remove|take/.test(what)) { const f = need(), n = Object.values(k.of).filter((v) => v === f).length; keep({ folders: k.folders.filter((x) => x !== f), of: Object.fromEntries(Object.entries(k.of).filter(([, v]) => v !== f)) }); await list(c); return { did: `the folder "${f}" is gone${n ? `, the ${many(n, 'rule', 'rules')} in it stay` : ''}` }; }
      const f = need(), l = c.store().workflows.filter((w) => k.of[w.id] === f); await list(c, { folder: f }); return { did: `in "${f}": ${l.length ? names(l) : 'nothing yet'}` };
    } },
  { name: 'automation.people', does: 'puts customers into a rule by hand, or takes them out', needs: { 'name?': 'which rule, none means the one that\'s open', do: 'add or remove', who: 'a customer, several with ; between, "everybody with the tag VIP", or "all" to take everybody out' }, all: true,
    async run(a, c) {
      const out = /remove|out|stop|delete/i.test(str(a.do)), l = ask(c, a.name), w = l[0], s = c.store(); if (!w.steps?.length) throw new Problem(`"${w.name}" has no step in it yet. What should happen?`);
      if (out) { const all = /^(all|every|them)/i.test(str(a.who)) && !/tag|with|who/i.test(str(a.who)), who = all ? [] : people(c, a.who).map((x) => x.id), r = s.runs.filter((x) => l.some((y) => y.id === x.workflowId) && !x.endedAt && (all || who.includes(x.contactId))); if (!r.length) throw new Problem(all ? `Nobody is in "${w.name}" right now.` : `${str(a.who)} isn't in "${w.name}" right now.`); usePlay.setState({ near: w.id }); await eachOf(r, c, (x) => c.store().stopRun(x.id, 'Taken out by hand')); const n = new Set(r.map((x) => x.contactId)); return { did: `${n.size === 1 ? fullName(s.contacts.find((x) => x.id === r[0].contactId)!) : `${n.size} customers`} ${n.size === 1 ? 'is' : 'are'} out of ${l.length === 1 ? `"${w.name}"` : `${l.length} rules`}, nothing more goes out from there` }; }
      const who = people(c, a.who).slice(0, 40), inIt = who.filter((x) => s.runs.some((r) => r.workflowId === w.id && r.contactId === x.id && !r.endedAt)), go = who.filter((x) => !inIt.includes(x) && !x.dnd); if (!go.length) throw new Problem(inIt.length ? `${inIt.length === 1 ? fullName(inIt[0]) : 'They all'} ${inIt.length === 1 ? 'is' : 'are'} in it already.` : 'They don\'t want messages, so nobody went in.');
      usePlay.setState({ near: w.id }); const runs: (Run | undefined)[] = []; await eachOf(go, c, (x) => runs.push(c.store().tryWorkflow(w.id, x.id, { real: true }))); const r = c.store().runs.find((x) => x.id === runs[0]?.id);
      return { did: `${go.length === 1 ? fullName(go[0]) : `${go.length} customers`} went into "${w.name}"${r ? `: ${low(how(r).text)}` : ''}${inIt.length ? `. ${inIt.length} ${inIt.length === 1 ? 'was' : 'were'} in it already` : ''}${who.length - go.length - inIt.length ? `. ${who.length - go.length - inIt.length} don't want messages, left out` : ''}` };
    } },
  { name: 'automation.did', does: 'shows what a rule did: who went through, where each one stands, and every step it took with one customer', needs: { 'name?': 'which rule, none means the one that\'s open', 'who?': 'one customer' }, looks: true, all: true,
    async run(a, c) {
      const s = c.store(), p = a.who ? c.find(str(a.who)) : undefined, l = a.name || !p ? ask(c, a.name) : s.workflows.filter((w) => s.runs.some((r) => r.workflowId === w.id && r.contactId === p.id)), w = l[0]; if (!w) throw new Problem(`${fullName(p!)} didn't go through any rule yet.`);
      const r = s.runs.filter((x) => x.ended !== 'Test closed' && (p && !a.name ? l.some((y) => y.id === x.workflowId) : x.workflowId === w.id) && (!p || x.contactId === p.id)).sort((x, y) => +new Date(y.startedAt) - +new Date(x.startedAt)); usePlay.setState({ near: w.id }); if (!useCanvas.getState().on) await c.go(`/automations/workflow/${w.id}?part=history`); if (!r.length) return { did: `nobody went through "${w.name}" yet${w.status === 'draft' ? ", it isn't on" : ''}` };
      if (p) return { did: r.slice(0, 3).map((x) => `${fullName(p)} in "${s.workflows.find((y) => y.id === x.workflowId)?.name}": ${x.log.map((y) => `${y.step}, ${y.did}`).join('; ')}. ${how(x).text}`).join(' | ') };
      const on = r.filter((x) => !x.endedAt), said = r.filter((x) => x.ended === 'Customer answered'), who = (x: Run) => fullName(s.contacts.find((y) => y.id === x.contactId) ?? s.contacts[0]); return { did: `"${w.name}": ${Math.max(r.length, w.enrolled)} went through, ${on.length} ${on.length === 1 ? 'is' : 'are'} in it now, ${said.length} answered. ${r.slice(0, 4).map((x) => `${who(x)}: ${low(how(x).text)}`).join('; ')}` };
    } },
  { name: 'automation.ready', does: 'the ready made rules: says which there are, or takes one, some or all; off until he says switch them on', needs: { 'which?': 'the ones he wants: "missed call", "birthday; no show", "all of them", "the ones about money". None = only says what there is', 'on?': 'yes, only when he said to switch them on' }, all: true,
    async run(a, c) {
      const s = c.store(), all = starters(s), q = str(a.which), there = all.filter((x) => already(x, s.workflows)), fresh = all.filter((x) => !there.includes(x)); if (!q) return { did: `${all.length} ready ones. He has ${there.length} of them already. New for him: ${fresh.map((x) => x.name).join(', ')}` };
      const like = (x: Starter): Workflow => ({ id: x.id, name: x.name, trigger: `${x.trigger.label} ${x.group}`, status: 'draft', enrolled: 0, triggers: [x.trigger], steps: x.steps }), l = those(q, all.map(like)).map((w) => all.find((x) => x.id === w.id)!); if (!l.length) throw new Problem(`There's no ready one for that. Should I build it? Tell me when it starts and what should happen.`);
      const had = l.filter((x) => there.includes(x)), take = l.filter((x) => !there.includes(x)); await list(c); const made: Workflow[] = []; await eachOf(take, c, (x) => { const w = makeStarter(x.id); if (w) { made.push(w); if (yes(a.on)) c.store().switchWorkflow(w.id, true); } }); const near = made[0] ?? already(had[0], c.store().workflows); if (near) usePlay.setState({ near: near.id }); if (made.length === 1 && !useCanvas.getState().on) await c.go(`/automations/workflow/${made[0].id}`);
      return { did: `${made.length ? `${names(made)} ${made.length === 1 ? 'is' : 'are'} there now, ${yes(a.on) ? 'and on' : 'still off'}` : ''}${had.length ? `${made.length ? '. ' : ''}${names(had)} he had already` : ''}`, point: near && { id: near.id }, ...(made.length && !yes(a.on) ? { yes: { name: 'automation.switch', args: { name: made.map((w) => w.name).join('; '), on: 'yes' } } } : {}) };
    } },
];
