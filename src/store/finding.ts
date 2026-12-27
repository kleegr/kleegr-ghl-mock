/** Prospecting goes on by itself: a finder puts new ones into the list in the morning, and whoever got a report opens it, some write back. */
import { roll } from '@/data/rand';
import { overRest } from '@/data/hours';
import { change, find, findersOf, listOf } from '@/modules/marketing/find/prospects';
import type { Get } from './base';

const HOUR = 36e5, BOOT = Date.now() - 24 * HOUR;
const BACK = ['Who is this? How did you get my number?', 'Can you send me what it would cost?', 'Good timing. Call me tomorrow morning.', 'We have somebody for that, but send me the report again.'];
export function* findingDue(get: Get, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get(), inside = (t: number) => t > from && t <= to;
  for (const f of findersOf(s)) { if (!f.on) continue; const d = new Date(Math.max(from, +new Date(f.at))); d.setHours(7, 0, 0, 0); for (let n = 0; n < 200 && +d <= to; n++, d.setDate(d.getDate() + 1)) { const at = +d; if (!inside(at) || at < +new Date(f.at) || [0, 6].includes(d.getDay())) continue; yield { at, run: () => { if (!findersOf(get()).some((x) => x.id === f.id && x.on)) return; const l = find(f.kind, f.town, Math.max(1, Math.round(f.week / 5))); get().tell({ type: 'task', title: `${l.length} new in Prospecting`, body: l.map((x) => x.name).join(', '), link: '/marketing/prospecting' }); } }; } }
  for (const p of listOf(s)) { const at = p.sent ? +new Date(p.sent) : 0; if (at < BOOT) continue; const k = `${p.id}${p.sent}`, t = overRest(at + (0.1 + roll(`${k}o`) ** 2 * 14) * HOUR); if (roll(`${k}w`) < 0.75 && inside(t)) yield { at: t, run: () => change(p.id, { seen: (listOf(get()).find((x) => x.id === p.id)?.seen ?? 0) + 1 }) }; const b = overRest(t + (0.05 + roll(`${k}b`) * 4) * HOUR); if (roll(`${k}w`) < 0.4 && inside(b) && p.contactId) yield { at: b, run: () => { const id = listOf(get()).find((x) => x.id === p.id)?.contactId; if (id && get().contacts.some((c) => c.id === id)) get().hear(id, BACK[Math.floor(roll(`${k}l`) * BACK.length)], { channel: 'sms' }); } }; }
}
