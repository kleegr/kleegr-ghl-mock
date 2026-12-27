/** Plans of hours and other calendars that are connected: what a change on them does to the calendars here. */
import type { CalendarLink, HoursPlan, LinkWith } from '@/data/more/book';
import { addDays, at, OPEN, startOfDay } from '@/data/hours';
import type { Hours } from '@/types';
import type { ID } from '@/types';
import { nowIso } from './base';
import { useStore } from './useStore';

const S = () => useStore.getState();
/** The calendars that go by it get its hours; what falls out goes by the hours of the business again. One calendar goes by one plan. */
export function planFor(id: ID, calendarIds: ID[]): void {
  const p = S().plans.find((x) => x.id === id); if (!p) return; const out = p.calendarIds.filter((c) => !calendarIds.includes(c));
  S().plans.filter((x) => x.id !== id && x.calendarIds.some((c) => calendarIds.includes(c))).forEach((x) => S().changeIn('plans', x.id, { calendarIds: x.calendarIds.filter((c) => !calendarIds.includes(c)) }));
  S().changeIn('plans', id, { calendarIds }); calendarIds.forEach((c) => S().updateCalendar(c, { hours: p.hours })); out.forEach((c) => S().updateCalendar(c, { hours: undefined }));
}
export function planHours(id: ID, hours: Hours): void { const p = S().plans.find((x) => x.id === id); if (!p) return; S().changeIn('plans', id, { hours }); p.calendarIds.forEach((c) => S().updateCalendar(c, { hours })); }
export const addPlan = (name: string, hours: Hours = OPEN): HoursPlan => S().addTo('plans', { name, hours, calendarIds: [], at: nowIso() });
export function dropPlan(id: ID): void { planFor(id, []); S().dropFrom('plans', id); }

export const LINKS: Record<LinkWith, { name: string; video?: boolean; line: string }> = {
  google: { name: 'Google Calendar', line: 'What stands there closes the hour here, and the other way around.' }, outlook: { name: 'Outlook Calendar', line: 'Office 365 and Outlook.com.' }, icloud: { name: 'iCloud Calendar', line: 'The calendar on an iPhone.' },
  zoom: { name: 'Zoom', video: true, line: 'Every talk by video gets a link of its own.' }, meet: { name: 'Google Meet', video: true, line: 'The link stands in the invitation.' }, teams: { name: 'Microsoft Teams', video: true, line: 'For the ones who work with Office.' },
};
/** What a connected calendar brings: hours that are his own business. They stand here closed, without a word what it is. */
const PRIVATE: [number, number, number][] = [[1, 780, 60], [2, 540, 45], [4, 960, 60]];
const mark = (id: ID) => `busy_${id}_`;
export const broughtBy = (id: ID) => S().appointments.filter((a) => a.id.startsWith(mark(id)));
function bring(l: CalendarLink): number {
  const s = S(); if (LINKS[l.with].video || !l.busy || broughtBy(l.id).length) return 0; const name = LINKS[l.with].name; let n = 0; const made = PRIVATE.flatMap(([d, m, long]) => {
    let day = addDays(startOfDay(Date.now()), d); while (new Date(day).getDay() === 6 || (new Date(day).getDay() === 5 && m + long > 720)) day = addDays(day, 1); const from = at(day, m), to = from + long * 6e4; if (s.appointments.some((a) => a.userId === l.userId && a.status !== 'cancelled' && +new Date(a.startTime) < to && +new Date(a.endTime) > from)) return []; n += 1;
    return [{ id: `${mark(l.id)}${d}`, calendarId: s.calendars[0]?.id ?? '', contactId: '', title: `Busy, ${name}`, startTime: new Date(from).toISOString(), endTime: new Date(to).toISOString(), status: 'confirmed' as const, userId: l.userId, blocked: true, createdAt: nowIso() }];
  }); useStore.setState((x) => ({ appointments: [...x.appointments, ...made] })); return n;
}
const forget = (id: ID) => useStore.setState((x) => ({ appointments: x.appointments.filter((a) => !a.id.startsWith(mark(id))) }));
const wrote = (id: ID, words: string) => { const l = S().calendarLinks.find((x) => x.id === id); if (l) S().changeIn('calendarLinks', id, { log: [{ at: nowIso(), words }, ...l.log].slice(0, 20) }); };
/** Connects one. How many hours it closed at once comes back with it. */
export function linkUp(w: LinkWith, userId: ID, address: string): { link: CalendarLink; closed: number } {
  const link = S().addTo('calendarLinks', { with: w, userId, address, on: true, busy: !LINKS[w].video, write: !LINKS[w].video, at: nowIso(), log: [{ at: nowIso(), words: 'Connected' }] }), closed = bring(link); if (closed) wrote(link.id, `${closed} hours closed: something of his own`); return { link: S().calendarLinks.find((x) => x.id === link.id)!, closed };
}
export function setLink(id: ID, patch: Partial<Pick<CalendarLink, 'on' | 'busy' | 'write' | 'userId' | 'address'>>): void {
  S().changeIn('calendarLinks', id, patch); const l = S().calendarLinks.find((x) => x.id === id); if (!l) return; if (!l.on || !l.busy) forget(id); else bring(l); wrote(id, patch.on === false ? 'Switched off' : patch.on ? 'Switched on' : patch.busy === false ? 'Hours there don\'t close hours here any more' : patch.busy ? 'Hours there close hours here' : patch.write === false ? 'Nothing goes over from here' : 'Changed');
}
export function dropLink(id: ID): void { forget(id); S().dropFrom('calendarLinks', id); }
