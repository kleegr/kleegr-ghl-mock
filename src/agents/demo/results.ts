/** WHERE IT STANDS AFTERWARDS, on the pages every owner has: his calendar, a customer's page, the board, the bills, the signed papers, the stars. Each one of these really does something there first (one.ts says which story ends where). */
import { all } from '@/acts/build/raise';
import { lit, quietly } from '@/acts/tour/her';
import { workday } from '@/data/hours';
import { small } from '../small';
import { usd } from './his';
import { at, calm, lights, S, saying, stands } from './stage';
import { moves, type Real } from './stories/real';
import type { X } from './stories/say';
import type { Hands } from '../index';

type Job = X['now'];
const scene = (id: string, page: string, as: string, say: string, f: (h: Hands) => Promise<string>): Real => ({ id, page: page.split('?')[0], as, what: `it stands on ${page}`, say, why: '', need: '', secs: 6, do: f });
const opens = async (h: Hands, page: string) => { calm(); small.add(page); await h.go(page); await h.wait(700); };
/** Half past ten on his next working day, or the first free half hour behind it. */
function free(from = 630): number { const d = new Date(workday(1)); for (let m = from; m < 1000; m += 30) { d.setHours(0, m, 0, 0); if (!S().appointments.some((a) => a.status !== 'cancelled' && +new Date(a.startTime) < +d + 18e5 && +new Date(a.endTime) > +d)) return +d; } return +d; }
export const shows = {
  day: (say: string, j: Job, what?: string, from?: number): Real => scene('after', '/calendars', 'calendar', say, async (h) => {
    if (!j.c) return ''; const title = what ?? (j.name.length < 30 ? j.name : j.name.split(/,| \(/)[0]); let its = S().appointments.find((a) => a.contactId === j.c!.id && a.title === title)?.id; await opens(h, '/calendars'); if (!its) { const cal = S().calendars[0], t = from ? free(from) : free(); if (!cal) return ''; quietly(() => { its = S().addAppointment({ calendarId: cal.id, contactId: j.c!.id, title, startTime: new Date(t).toISOString(), endTime: new Date(t + 36e5).toISOString(), }).id; }); }
    lit({ visit: its }); await h.wait(300); if (!(await stands(h, () => at(its)))) return ''; await lights(h, its, { fresh: true }); await h.wait(2600); return `${j.first} is in the calendar.`; }),
  person: (say: string, j: Job): Real => scene('after', '/contacts', 'person', say, async (h) => { if (!j.c) return ''; calm(); small.add('/contacts'); S().setFocus('contact', j.c.id); await h.go('/contacts'); if (!(await stands(h, () => all('[data-tour="contacts.detail"]')[0]))) return ''; await h.wait(900); const last = [...S().messages].filter((m) => m.conversationId === S().conversations.find((c) => c.contactId === j.c!.id)?.id).at(-1)?.body; if (last) await lights(h, () => saying(last)); await h.wait(2600); return `${j.first}'s page has all of it.`; }),
  card: (say: string, j: Job): Real => ({ ...moves(say, () => j.opp ?? S().opportunities.find((o) => o.contactId === j.c?.id)?.id, /ready|ship|done|deliver|finish|sched|start/i), as: 'cards' }),
  paid: (say: string): Real => scene('after', '/payments?tab=invoices', 'bills', say, async (h) => { await opens(h, '/payments?tab=invoices'); const v = [...S().invoices].sort((a, b) => +new Date(b.createdAt ?? 0) - +new Date(a.createdAt ?? 0))[0], c = v && S().contacts.find((x) => x.id === v.contactId), f = () => at(v?.id) ?? (saying(`${c?.firstName} ${c?.lastName}`)?.closest('tr') as HTMLElement | null) ?? undefined; if (!v || !(await stands(h, f))) return ''; await lights(h, f, { ms: 2100 }); await h.wait(2300); return `The bill for ${usd(v.total)} stands there.`; }),
  bills: (say: string): Real => shows.paid(say),
  signed: (say: string, j: Job): Real => scene('after', '/documents', 'papers', say, async (h) => { if (!j.c) return ''; await opens(h, '/documents'); const title = j.name.length < 34 ? j.name : 'Agreement'; let id = S().papers.find((p) => p.contactId === j.c!.id && p.title === title)?.id ?? ''; if (!id) quietly(() => { id = S().addPaper({ contactId: j.c!.id, title, body: `This is what we agreed on: ${j.name}.`, value: j.price || undefined }).id; S().sendPaper(id); S().signPaper(id, { name: j.full }); }); all('[data-shell] main button').find((e) => /^\s*Completed/.test(e.textContent ?? ''))?.click(); await h.wait(300); const f = () => at(id) ?? saying(title); if (!(await stands(h, f))) return ''; await lights(h, f, { fresh: true }); await h.wait(2400); return `${j.first} signed.`; }),
  stars: (say: string, j: Job): Real => scene('after', '/reputation?tab=reviews', 'stars', say, async (h) => { if (!j.c) return ''; await opens(h, '/reputation?tab=reviews'); const words = 'They came when they said, and it cost what they said.'; let id = S().reviews.find((x) => x.contactId === j.c!.id)?.id; if (!id) quietly(() => { id = S().addReview({ contactId: j.c!.id, rating: 5, text: words }).id; }); const f = () => at(id) ?? saying(words); if (!(await stands(h, f))) return ''; await lights(h, f, { fresh: true }); await h.wait(2500); return `${j.first} gave five stars.`; }),
};
