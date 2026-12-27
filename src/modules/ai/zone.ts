/** Whose clock a phone agent goes by: the business's own, or another one he picks. Its hours are hours there. */
import type { Hours, VoiceAgent } from '@/types';

export const ZONES: [string, string][] = [['America/New_York', 'New York time'], ['America/Chicago', 'Chicago time'], ['America/Denver', 'Denver time'], ['America/Phoenix', 'Phoenix time'], ['America/Los_Angeles', 'Los Angeles time'], ['America/Toronto', 'Toronto time'], ['Europe/London', 'London time'], ['Europe/Brussels', 'Antwerp time'], ['Asia/Jerusalem', 'Jerusalem time']];
export const HOME = ZONES[0][0];
export const zoneName = (z?: string) => ZONES.find(([k]) => k === (z ?? HOME))?.[1] ?? 'New York time';
export const zoneFor = (w: string): string | undefined => { const q = w.toLowerCase(); return ZONES.find(([k, n]) => q.includes(n.toLowerCase().replace(' time', '')) || q === k.toLowerCase())?.[0] ?? (/east|florida|jersey|new york/.test(q) ? ZONES[0][0] : /central|texas|dallas|houston/.test(q) ? ZONES[1][0] : /mountain/.test(q) ? ZONES[2][0] : /pacific|california|west coast/.test(q) ? ZONES[4][0] : /england|manchester/.test(q) ? ZONES[6][0] : /belgium|europe|amsterdam|vienna/.test(q) ? ZONES[7][0] : /israel/.test(q) ? ZONES[8][0] : undefined); };
/** The day and the minute it is there. */
export function thereNow(z = HOME, t = Date.now()): { day: number; minute: number; words: string } {
  const d = new Date(t), p = new Intl.DateTimeFormat('en-US', { timeZone: z, weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: false }).formatToParts(d), of = (k: string) => p.find((x) => x.type === k)?.value ?? '';
  return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(of('weekday')), minute: (Number(of('hour')) % 24) * 60 + Number(of('minute')), words: d.toLocaleTimeString('en-US', { timeZone: z, hour: 'numeric', minute: '2-digit' }) };
}
/** Does it pick up right now, by the clock there? */
export function picksNow(a: Pick<VoiceAgent, 'hours' | 'zone' | 'published' | 'answers'>, home = HOME, t = Date.now()): { on: boolean; line: string } {
  const z = a.zone ?? home, n = thereNow(z, t), h: Hours | undefined = a.hours, o = h?.[n.day], y = h?.[(n.day + 6) % 7], in_ = !h || (!!o && n.minute >= o[0] && n.minute < o[1]) || (!!y && y[1] > 1440 && n.minute < y[1] - 1440), at = `It's ${n.words} ${z !== home ? `in ${zoneName(z).replace(' time', '')}` : 'now'}`;
  return !a.published ? { on: false, line: `${at}. It's off, so nobody is answered by it.` } : { on: in_, line: `${at}. ${in_ ? (a.answers === 'always' ? 'It picks up every call at this hour.' : 'At this hour it picks up when nobody of yours does.') : 'At this hour it doesn\'t pick up.'}` };
}
