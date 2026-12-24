import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useStore } from '@/store/useStore';
import { isCrew, rulesOf } from '@/store/fieldMath';

/** Everything the field pages read, fresh from the store. Actions: `useStore.getState()`. */
export function useField() {
  const d = useStore(useShallow((s) => ({
    account: s.account, users: s.users, contacts: s.contacts, products: s.products, appointments: s.appointments, invoices: s.invoices, estimates: s.estimates,
    requests: s.requests, jobs: s.jobs, visits: s.visits, timeEntries: s.timeEntries, areas: s.areas, fieldRules: s.fieldRules, demoRevision: s.demoRevision,
  })));
  return useMemo(() => {
    const by = <T extends { id: string }>(l: T[]) => { const m = new Map(l.map((x) => [x.id, x])); return (id?: string) => (id ? m.get(id) : undefined); };
    const job = by(d.jobs), contact = by(d.contacts);
    return { ...d, rules: rulesOf(d), crew: d.users.filter(isCrew), services: d.products.filter((p) => p.kind === 'service'), goods: d.products.filter((p) => p.kind !== 'service'), user: by(d.users), contact, job, visit: by(d.visits), product: by(d.products), customer: (jobId?: string) => contact(job(jobId)?.contactId) };
  }, [d]);
}
export type FieldData = ReturnType<typeof useField>;
export const act = () => useStore.getState();

/** The demo's time, looked at again every so often and whenever its clock is moved. */
export function useNow(every = 20_000): number {
  const moved = useStore((s) => s.clock), [now, setNow] = useState(() => Date.now());
  useEffect(() => { setNow(Date.now()); const t = window.setInterval(() => setNow(Date.now()), every); return () => window.clearInterval(t); }, [every, moved]);
  return now;
}
