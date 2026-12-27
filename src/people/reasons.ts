/**
 * Why would somebody call this person right now? Out of what stands in the account: his own lists first (a card that
 * ends, a shift, a step, a rent that's open), then bills, papers, prices, the next visit, a message nobody answered.
 * The first one is the one that presses the most. Nothing in here is made up for the call.
 */
import type { Contact, ID, ListField, OwnList } from '@/types';
import { DAY as LONG, startOfDay } from '@/data/hours';
import { withUs } from '@/data/answers';
import { noName } from '@/utils';
import { saysFor } from '@/channels/says';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { talkWith } from './live';
import { isSaid, personOf, strangers } from './who';

export interface Reason { /** "the forklift card" */ about: string; /** What our side says, without the hello. */ say: string }
const S = () => useStore.getState(), low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s), up = (s: string) => s[0].toUpperCase() + s.slice(1);
/** The days until then, the day as his list has it. */
const away = (iso: string) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return Math.round((+new Date(y, m - 1, d) - startOfDay(Date.now())) / LONG); };
const dayIs = (iso: string) => { const n = away(iso), [y, m, d] = iso.slice(0, 10).split('-').map(Number), t = new Date(y, m - 1, d); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : n > 1 && n < 7 ? t.toLocaleDateString('en-US', { weekday: 'long' }) : t.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }); };

function outOfLists(id: ID, tags: string[]): (Reason & { n: number })[] {
  const lists = S().lists, out: (Reason & { n: number })[] = [], val = (l: OwnList, r: OwnList['rows'][number], name: string | RegExp) => { const f = l.fields.find((x) => (typeof name === 'string' ? x.name === name : name.test(x.name))); return f ? String(r.values[f.id] ?? '') : ''; };
  for (const l of lists) {
    const who = l.fields.filter((f) => f.type === 'customer'); if (!who.length) continue;
    for (const r of l.rows) {
      const mine = who.find((f) => r.values[f.id] === id); if (!mine) continue; const v = (n: string | RegExp) => val(l, r, n), kind = l.fields.find((f): f is ListField => f.type === 'choice' && !/stands|said|state|who|agent|condition/i.test(f.name)), stands = v(/^stands at$/i);
      for (const f of l.fields.filter((x) => x.type === 'date')) {
        const iso = String(r.values[f.id] ?? ''); if (!/^\d{4}-/.test(iso)) continue; const n = away(iso), day = dayIs(iso), when = n < 0 ? `ended ${day}` : `ends ${day}`;
        if (/(ends|expires|runs out)$/i.test(f.name) && n > -20 && n < 40 && /customer|tenant|client|who|worker|family/i.test(mine.name)) {
          const thing = low(f.name.replace(/\s*(ends|expires|runs out)$/i, '')) || low(kind ? String(r.values[kind.id] ?? l.one) : l.one), unit = v('Unit');
          if (/lease/.test(thing)) { if (!tags.some((t) => /move/i.test(t))) out.push({ n: 20 + n, about: 'the lease', say: `your lease ${when}. Do you want to stay another year?` }); }
          else if (/warranty/.test(thing)) out.push({ n: 8 + n, about: `the warranty${unit ? ` on the ${low(unit)}` : ''}`, say: `the warranty on your ${low(unit || l.one)} ${when}. Should we look at it before that?` });
          else out.push({ n: Math.max(0, n), about: `the ${thing}`, say: `your ${thing} ${when}. Do you have the new one?` });
        } else if (/^renews$/i.test(f.name) && n >= 0 && n < 45) out.push({ n: 20 + n, about: `the ${low(v('Line') || l.one)}${v('Line') ? ' policy' : ''}`, say: `your ${low(v('Line') || l.one)}${v('Line') ? ' policy' : ''} renews ${day}. Is everything still the same with you?` });
        else if (/^works on$/i.test(f.name) && n >= 0 && n < 8 && /yes|asked/i.test(v('Said'))) {
          const o = lists.find((x) => x.one === 'Order'), row = o?.rows.find((x) => o.fields[0] && String(x.values[o.fields[0].id]) === v('Order')), from = o && row ? val(o, row, 'From') : '', at = o && row ? val(o, row, 'Client') : '';
          out.push(/yes/i.test(v('Said')) ? { n: 5 + n, about: `the shift ${day}`, say: `you're on ${day}${from ? ` at ${from}` : ''}${at ? `, at ${at}` : ''}. Still coming?` } : { n: 4 + n, about: `the shift ${day}`, say: `there's a place ${day}${from ? ` at ${from}` : ''}${at ? `, at ${at}` : ''}. Can you?` });
        } else if (/^(from|day|comes)$/i.test(f.name) && n >= 0 && n < 12 && !/done|passed|paid|here|cancel/i.test(stands)) {
          const what = v('Step') || v('What') || v('Part'), job = v('Job') || v('Apartment'); if (!what) continue; const tenant = /tenant|customer|^for$/i.test(mine.name);
          out.push(l.one === 'Repair' ? { n: 6 + n, about: low(what), say: tenant ? `somebody comes ${day} for this: ${low(what)}. Is somebody home?` : `you go to ${job} ${day}: ${low(what)}. Does that still hold?` } : tenant ? { n: 9 + n, about: low(what), say: `the ${low(what)} for you comes ${day}. Is somebody there?` } : { n: 6 + n, about: `${low(what)}${job ? `, ${job}` : ''}`, say: isSaid(what) ? `we're set for ${day}. Does that still hold?` : `${low(what)}${job ? ` at ${job.split(',')[0]}` : ''} is set for ${day}. Does that still hold?` });
        }
      }
      if (/^month$/i.test(l.one) && !/paid/i.test(stands) && Number(v('Amount')) > Number(v('Came in') || 0) && away(v('Month')) <= 0) out.push({ n: 3, about: 'the rent', say: `the rent for ${new Date(v('Month').slice(0, 10) + 'T12:00').toLocaleDateString('en-US', { month: 'long' })} is still open, $${(Number(v('Amount')) - Number(v('Came in') || 0)).toLocaleString('en-US')}. Can you send it this week?` });
    }
  }
  return out;
}

/** The reasons to call, the one that presses the most first. about: what he pressed for, it comes right after what stands in red. */
export function reasonsFor(c: Contact, about = ''): Reason[] {
  const s = S(), ours = withUs(c.tags), l = outOfLists(c.id, c.tags), usd = (n: number) => `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  const bill = s.invoices.find((v) => v.contactId === c.id && (v.status === 'overdue' || v.status === 'sent')); if (bill && !l.some((x) => x.about === 'the rent')) l.push({ n: bill.status === 'overdue' ? 2 : 14, about: `the bill for ${bill.name}`, say: `the bill for ${usd(bill.total)} is still open. Can you take care of it?` });
  const paper = s.papers.find((p) => p.contactId === c.id && p.status === 'waiting'); if (paper) l.push({ n: 7, about: paper.title, say: 'the paper to sign is still waiting for you. Did you get to look at it?' });
  const price = s.estimates.find((e) => e.contactId === c.id && e.status === 'sent'); if (price) l.push({ n: 8, about: 'the price we sent', say: `did you get a chance to look at the price? It's ${usd(price.total)}.` });
  const next = ours ? undefined : s.appointments.filter((a) => a.contactId === c.id && a.status === 'confirmed' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0]; if (next) l.push({ n: 9, about: `the visit ${spoken(next.startTime)}`, say: `you're with us ${spoken(next.startTime)}. Can you confirm that?` });
  const last = talkWith(c.id).filter((m) => !m.event).slice(-1)[0]; if (last?.direction === 'inbound' && last.channel === 'call') l.push({ n: 6, about: 'the missed call', say: 'you called us. What can we do for you?' }); else if (last?.direction === 'inbound' && /\?/.test(last.body)) l.push({ n: 6.5, about: 'the message', say: 'I got your message, so I\'m calling. What can we do for you?' });
  l.sort((a, b) => a.n - b.n); const seen = new Set<string>(), out = l.filter((x) => !seen.has(x.about) && seen.add(x.about)).map(({ about: a, say }) => ({ about: a, say }));
  const says = about.trim() ? saysFor(about) : undefined; if (says) { out.unshift({ about: `"${says}"`, say: says }); return out; } /* he said what to ask, or what to tell: that comes first, as a sentence */
  if (about.trim() && !out.some((x) => about.toLowerCase().split(/\W+/).filter((y) => y.length > 4).some((y) => x.say.toLowerCase().includes(y)))) out.splice(out[0] && l[0].n < 5 ? 1 : 0, 0, { about: low(about.trim()), say: /[.?!]$/.test(about.trim()) || about.split(' ').length > 5 ? `${low(about.trim())}${/[.?!]$/.test(about.trim()) ? '' : '.'}` : `it's about ${low(about.trim())}.` });
  return out;
}
/** What he could say first, whole sentences. */
export function hellos(c: Contact, about = ''): (Reason & { whole: string })[] {
  const s = S(), first = c.firstName || c.lastName, new_ = strangers.has(c.id) && !s.calls.some((k) => k.contactId === c.id), l = new_ ? [] : reasonsFor(c, about), ours = withUs(c.tags), me = s.account.owner.split(' ')[0], us = s.account.name.replace(/\.$/, '');
  // he dialed a number nobody knew: first who's calling, then what they need
  if (new_) { const wants = low(personOf(c).wants); return [{ about: wants, say: 'what can we do for you?', whole: `Hi${noName(c) ? '' : ` ${first}`}, ${me} from ${us}. What can we do for you?` }, { about: wants, say: 'do you need something from us?', whole: `Hello, it's ${us}. Do you need something from us?` }, { about: 'a wrong number', say: 'sorry, wrong number.', whole: 'Sorry, I have the wrong number.' }]; }
  const open = c.tags.some((t) => /^new|ask|think|look|price|estimate|lead|quote/i.test(t)) && !c.tags.some((t) => /done|signed|moved|regular|asked last/i.test(t));
  if (l.length < 3 && (ours || open)) l.push(ours ? { about: 'more work', say: `do you have a free day ${new Date(Date.now()).getDay() >= 3 ? 'next' : 'this'} week?` } : { about: personOf(c).wants, say: `${isSaid(personOf(c).wants) ? '' : `you asked about ${low(personOf(c).wants).replace(/^(a question|news) about /, '')}. `}${/construct|heating|plumb|clean|floor|roof|paint|electric|landscap|repair|install|build|garage|glass|pest|moving|pool|fence/i.test(s.account.trade ?? '') ? (isSaid(personOf(c).wants) ? 'when' : 'When') + ' can we come and look?' : (isSaid(personOf(c).wants) ? 'when' : 'When') + ' is a good time to go over it?'}` });
  if (l.length < 3) l.push({ about: 'how it is going', say: ours ? 'I just wanted to hear how it\'s going.' : 'is everything good so far?' });
  if (l.length < 2 && !ours) l.push({ about: 'whether we can do something', say: 'can we do something for you?' });
  return l.slice(0, 3).map((x, i) => ({ ...x, whole: `Hi ${first}, ${i ? '' : `${me} from ${s.account.name.replace(/\.$/, '')}. `}${i ? x.say : up(x.say)}` }));
}
