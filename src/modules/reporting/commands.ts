/** The AI reads the numbers out loud and builds reports. Nothing here is typed in, all of it is counted. */
import type { Command } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { nowIso } from '@/store/base';
import { nameOf, numbers, partsOf } from './numbers';

const str = (v: unknown) => String(v ?? '').trim(), usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
const daysOf = (w: string) => (/year|12 months/i.test(w) ? 365 : /quarter|90|three months/i.test(w) ? 90 : /week|7 days/i.test(w) ? 7 : 30), said = (d: number) => ({ 7: 'the last 7 days', 30: 'the last 30 days', 90: 'the last 90 days', 365: 'the last 12 months' })[d];
const tab = (a: Record<string, unknown>) => { const w = str(a.about).toLowerCase(); return /google/.test(w) ? 'google' : /facebook|meta|instagram/.test(w) ? 'meta' : /source|where|come from|attribution|google or/.test(w) ? 'attribution' : /call|phone/.test(w) ? 'calls' : /team|who|worker|staff|agent/.test(w) ? 'agents' : /appoint|show up|came/.test(w) ? 'appointments' : /find|found|listing|audit|local/.test(w) ? 'local' : 'custom'; };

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
  { name: 'report.make', does: 'builds a report of his own with the parts he wants: money, new customers, deals, where they come from, who did how much, calls, appointments, reviews, late bills', needs: { about: 'what he wants to see, in his words' }, screen: '/reporting?tab=custom',
    async run(a, c) { const w = str(a.about), x = c.store().addTo('reports', { name: nameOf(w), parts: partsOf(w), createdAt: nowIso() }); await focus(c, 'report', x.id, { text: x.name }); return { did: `the report "${x.name}" is there, with ${x.parts.length} parts, all from his own numbers`, point: { id: x.id } }; } },
];
