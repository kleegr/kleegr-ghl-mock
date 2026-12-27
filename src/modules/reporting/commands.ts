/** The AI reads the numbers out loud and builds reports. Nothing here is typed in, all of it is counted. */
import { write } from '@/modules/automations/write';
import { standsUp, still } from '@/acts/build/asked';
import { rest } from '@/modules/automations/play';
import type { Command } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { nowIso } from '@/store/base';
import { nameOf, numbers, partsOf } from './numbers';
import { ownLabel, ownParts, ownSums } from './own';
import { why } from './why';
import { deeper } from './more/commands';
import { Big, plainKind, rows } from '@/assistant/rows';
import { Problem } from '@/assistant/types';
import { each, which, type Kind } from '@/assistant/which';
import type { SavedReport } from '@/data/office';
import type { StoreState } from '@/store/useStore';

const str = (v: unknown) => String(v ?? '').trim(), usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const daysOf = (w: string) => (/year|12 months/i.test(w) ? 365 : /quarter|90|three months/i.test(w) ? 90 : /week|7 days/i.test(w) ? 7 : 30), said = (d: number) => ({ 7: 'the last 7 days', 30: 'the last 30 days', 90: 'the last 90 days', 365: 'the last 12 months' })[d];
const tab = (a: Record<string, unknown>) => { const w = str(a.about).toLowerCase(); return /google/.test(w) ? 'google' : /facebook|meta|instagram/.test(w) ? 'meta' : /source|where|come from|attribution|google or/.test(w) ? 'attribution' : /call|phone/.test(w) ? 'calls' : /team|who|worker|staff|agent/.test(w) ? 'agents' : /appoint|show up|came/.test(w) ? 'appointments' : /find|found|listing|audit|local/.test(w) ? 'local' : 'custom'; };

const PART: Record<string, string> = { money: 'money that came in', customers: 'new customers', deals: 'open deals', sources: 'where customers come from', people: 'who did how much', calls: 'calls', appointments: 'appointments', reviews: 'reviews', bills: 'late bills' };
const called = (k: string, s: StoreState) => PART[k] ?? ownLabel(k, s) ?? k;
const reports = (s: StoreState): Kind<SavedReport> => plainKind<SavedReport>('report', 'reports', s.reports, (x) => x.name, { came: (x) => +new Date(x.createdAt) });

export const commands: Command[] = [
  { name: 'report.read', does: 'reads the real numbers: money that came in, where customers come from, who sold the most, calls, appointments, ads', needs: { about: 'money, where customers come from, calls, team, appointments, google ads, facebook ads, how well people find him', 'time?': 'week, month, quarter, year' }, screen: (a) => `/reporting?tab=${tab(a)}`, looks: true,
    async run(a, c) {
      const t = tab(a), d = daysOf(str(a.time)), s = c.store(), n = numbers(s, d), when = said(d);
      if (t === 'google' || t === 'meta') { const l = s.ads.filter((x) => x.place === (t === 'google' ? 'google' : 'facebook')), sum = (k: 'spent' | 'clicks' | 'leads') => l.reduce((q, x) => q + x[k], 0); return { did: `${usd(sum('spent'))} spent, ${sum('clicks')} clicks, ${sum('leads')} people called or wrote${sum('leads') ? `, ${usd(sum('spent') / sum('leads'))} each` : ''}`, point: 'reporting.table' }; }
      if (t === 'attribution') { const m = [...n.sources].sort((x, y) => y.people - x.people)[0], b = n.sources[0]; return { did: `most people come through ${m.id}, ${m.people} of ${s.contacts.length}. The most money came through ${b.id}, ${usd(b.money)}`, point: 'reporting.attribution' }; }
      if (t === 'calls') { const miss = n.calls.filter((x) => x.direction === 'missed').length; return { did: `${n.calls.length} calls in ${when}, ${miss} missed, ${n.calls.filter((x) => x.ai).length} picked up by the AI`, point: 'reporting.kpis' }; }
      if (t === 'agents') { const l = [...n.team].sort((x, y) => y.won - x.won); return { did: `${l[0].u.name} closed the most, ${usd(l[0].won)}. ${[...n.team].sort((x, y) => y.messages - x.messages)[0].u.name} wrote the most messages` }; }
      if (t === 'appointments') { const came = n.apps.filter((x) => x.status === 'showed').length, not = n.apps.filter((x) => x.status === 'no_show').length; return { did: `${came + not} appointments were in ${when}, ${not} didn't come`, point: 'reporting.kpis' }; }
      if (t === 'local') return { did: 'this is how well people find him, and what\'s still missing' };
      const r = s.reports.find((x) => x.parts.includes('money')) ?? s.reports[0]; if (r) await focus(c, 'report', r.id, { text: r.name });
      return { did: `${usd(n.income)} came in over ${when}, from ${n.paid.length} bills. ${n.fresh.length} new customers. ${usd(s.invoices.filter((v) => v.status === 'overdue').reduce((q, v) => q + v.total, 0))} is late` };
    } },
  { name: 'report.make', does: 'builds a report of his own with the parts he wants: money, new customers, deals, where they come from, who did how much, calls, appointments, reviews, late bills', needs: { about: 'what he wants to see, in his words', 'when?': 'only when it should come to him by itself: every Friday at 8' }, screen: '/reporting?tab=custom',
    async run(a, c) { const w = str(a.about), when = str(a.when).replace(/^(?:on|at) /i, ''), x = c.store().addTo('reports', { name: nameOf(w), parts: partsOf(w, ownParts(w, c.store())), createdAt: nowIso() }); if (!(await standsUp(c, 'report', x.id, x.parts))) await focus(c, 'report', x.id, { text: x.name }); const did = `the report "${x.name}" is there: ${x.parts.map((k) => called(k, c.store())).join(', ')}${x.parts.filter((k) => k.startsWith('list:')).map((k) => ` (all together: ${ownSums(k, c.store())})`).join('')}, all from his own numbers`;
      if (when && /\b(?:every|each|daily|weekly|monthly|morning|night|first of)\b/i.test(when) && !c.signal.aborted) { /* he reads his numbers first, then sees that they come by themselves */ if (!still()) await rest(2400); if (c.signal.aborted) return { did, point: { id: x.id } }; const r = await write.run({ name: x.name, when, start: 'clock', steps: [{ do: 'tell', who: 'me', words: `Your page is ready: ${x.name}` }], on: 'yes' }, c); return { did: `${did}. It comes by itself, ${r.did.replace(/^(?:rule|changed:) /, '')}`, point: r.point }; }
      return { did, point: { id: x.id } }; } },
  { name: 'report.why', does: 'says how much came in over a time, how it stands beside the time before it, and why it\'s more or less: "what did I make last month, and why less?"', needs: { 'when?': 'last month, this month, this week, this year. None means last month' }, screen: '/reporting?tab=custom', looks: true,
    async run(a, c) { const s = c.store(), w = str(a.when).toLowerCase() || 'last month', w0 = why(s, w); const r = s.reports.find((x) => x.parts.includes('money')) ?? s.reports[0]; if (r) await focus(c, 'report', r.id, { text: r.name }); return { did: w0.say, yes: w0.owed.length ? { name: 'invoice.remind', args: {} } : undefined }; } },
  { name: 'report.part', does: 'puts parts into reports or takes them out: money, new customers, deals, where they come from, who did how much, calls, appointments, reviews, late bills', needs: { 'which?': 'the report, or all', do: 'add, remove or only', parts: 'which parts, in his words' }, screen: '/reporting?tab=custom',
    async run(a, c) { const l = str(a.which) ? which(reports(c.store()), a.which) : c.store().reports.slice(0, 1), own = ownParts(str(a.parts), c.store()), p = partsOf(str(a.parts), own), w = str(a.do).toLowerCase(); if (!l.length) throw new Problem('There\'s no report yet. Should I make one?', { name: 'report.make', args: { about: str(a.parts) } }); if (l.length === 1) await focus(c, 'report', l[0].id, { text: l[0].name }); await each(l, (x) => { const next = /only|just/.test(w) ? p : /rem|out|del|take/.test(w) ? x.parts.filter((y) => !p.includes(y)) : [...new Set([...x.parts, ...p])]; if (!next.length) throw new Problem('One part has to stay.'); c.store().changeIn('reports', x.id, { parts: next }); }); return { did: `${l.length === 1 ? `"${l[0].name}" shows` : `${l.length} reports, the first shows`} ${c.store().reports.find((x) => x.id === l[0].id)!.parts.map((x) => called(x, c.store())).join(', ')}`, point: { id: l[0].id } }; } },
  ...rows<SavedReport>({ area: 'report', alone: true, kind: reports, screen: '/reporting?tab=custom', open: 'report', like: 'by its name', line: (x) => `"${x.name}": ${x.parts.map((y) => PART[y] ?? 'his own list').join(', ')}`, put: (c, id, p) => c.store().changeIn('reports', id, p), drop: (c, id) => c.store().dropFrom('reports', id), set: { name: ['', (v) => ({ name: Big(v) })] }, copy: (c, x, name) => c.store().addTo('reports', { ...x, name: name || `${x.name} (copy)`, createdAt: nowIso() }) }),
  ...deeper,
];
