/** Field services, what stands there at the start besides the jobs: the pictures customers sent with their requests, and the one who gets a look first. Lane PIECES, FIELD. */
import type { DemoData, FieldRequest, Job, Visit } from '@/types';
import { addDays, at, dayKey, MIN, startOfDay } from '../hours';

/** What's to be seen on a picture that came with a request, in this order. */
export const SHOTS = ['From the front', 'Close up', 'From the other side', 'From further away', 'From above', 'The label on it', 'The corner', 'Where it starts', 'The way in', 'The size of it'];
/** So many go on one request. */
export const MOST_PHOTOS = 10;
export const nextShot = (l: string[] = []) => SHOTS.find((x) => !l.includes(x)) ?? `Picture ${l.length + 1}`;
/** A site visit hangs on something that looks like a job, so everything that asks "whose visit is this" finds the customer. It stands in no list of jobs. */
export const siteJob = (r: FieldRequest, id: string): Job => ({ id, number: r.number, title: `Site visit, ${r.title}`, contactId: r.contactId, lines: [], createdAt: r.createdAt, createdBy: 'u_me', notes: [], invoiceIds: [], requestId: r.id, siteOf: r.id });
export const SITE_LIST = ['Took pictures', 'Measured it', 'Talked about the price'];

/** The requests get their pictures, and the one that says "Scheduled" gets its visit. */
export function withSite(d: DemoData): DemoData {
  const n = [2, 0, 3, 1, 2, 0]; let requests = d.requests.map((r, i) => ({ ...r, photos: SHOTS.slice(0, n[i % n.length]) })); const crew = d.users.filter((u) => u.field && u.status !== 'disabled'), r = requests.find((x) => x.status === 'scheduled' && !x.siteVisitId); if (!r || !crew.length) return { ...d, requests };
  // a quiet hour in the next days, when nobody has to rush there or away
  const today = startOfDay(Date.now()); let hit: { start: number; id: string } | undefined;
  for (let i = 2; i < 9 && !hit; i++) { const day = addDays(today, i), h = d.account.hours[new Date(day).getDay()]; if (!h || new Date(day).getDay() > 4) continue; for (const u of crew) for (let m = Math.max(h[0], 600); !hit && m + 45 <= Math.min(h[1], 1020); m += 60) { const s = at(day, m), e = s + 45 * MIN, busy = [...d.visits.filter((v) => v.userIds.includes(u.id) && dayKey(v.start) === dayKey(day)).map((v) => [+new Date(v.start), +new Date(v.end)]), ...d.appointments.filter((a) => (a.userId === u.id || a.withIds?.includes(u.id)) && dayKey(a.startTime) === dayKey(day)).map((a) => [+new Date(a.startTime), +new Date(a.endTime)])]; if (!busy.some(([a, b]) => a < e + 40 * MIN && b > s - 40 * MIN)) hit = { start: s, id: u.id }; } }
  if (!hit) return { ...d, requests };
  const job = siteJob(r, 'job_site_1'), v: Visit = { id: 'vis_site_1', jobId: job.id, title: job.title, start: new Date(hit.start).toISOString(), end: new Date(hit.start + 45 * MIN).toISOString(), userIds: [hit.id], status: 'pending', notes: [], checklist: SITE_LIST.map((title, i) => ({ id: `ck_site_${i}`, title, done: false, list: 'site' })) };
  requests = requests.map((x) => (x.id === r.id ? { ...x, siteVisitId: v.id } : x)); return { ...d, requests, jobs: [...d.jobs, job], visits: [...d.visits, v] };
}
