import type { Store } from './types';
/* Nothing stands on a Saturday or a Friday afternoon in this demo: such an appointment moves to the Sunday after. Once the seed keeps to that by itself, this changes nothing. */
export function tidy(s: Store): Partial<Store> {
  return { appointments: s.appointments.map((a) => {
    const b = new Date(a.startTime), e = new Date(a.endTime), d = b.getDay(), by = d === 6 ? 1 : d === 5 && e.getHours() * 60 + e.getMinutes() > 13 * 60 ? 2 : 0; if (!by) return a;
    b.setDate(b.getDate() + by); e.setDate(e.getDate() + by); return { ...a, startTime: b.toISOString(), endTime: e.toISOString() };
  }) };
}
