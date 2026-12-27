/** HIS FIRST PAGE, another one for every kind of business (ways.ts says which and why). modules/dashboard shows it as long as his small Kleegr stands there; "All of Kleegr" has the usual one, and the page for the boss stays what it is. */
import './home.css';
import { useMemo } from 'react';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Block, Nums } from './blocks';
import { numbersOf, whatOf, type S } from './read';
import { useWay } from './ways';

export function useHome() {
  const x = useIndustry(), w = useWay(), lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), appointments = useStore((s) => s.appointments), invoices = useStore((s) => s.invoices), visits = useStore((s) => s.visits), conversations = useStore((s) => s.conversations), plan = useStore((s) => s.plan);
  return useMemo(() => { const s = useStore.getState() as S; return { w, d: whatOf(s, x, w), nums: numbersOf(s, x) }; }, [x, w, lists, contacts, appointments, invoices, visits, conversations, plan]);
}
export function Home() {
  const { w, d, nums } = useHome(), go = useGo();
  const opens = (id: string) => { if (id.startsWith('/')) return go(id); const s = useStore.getState(), l = s.lists.find((y) => y.rows.some((r) => r.id === id)); if (l) return go(`/lists/${l.id}`); if (s.conversations.some((c) => c.id === id)) { s.setFocus('conversation', id); return go('/conversations'); } go(s.appointments.some((a) => a.id === id) ? '/calendars' : '/special'); };
  return (
    <div data-tour="dashboard.page" className="hm font-page" data-way={d?.way} data-nums={w.nums}>
      <header className="hm-top"><h1>{w.name}</h1><span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span></header>
      <Nums list={nums} go={go} />
      <div className="hm-main" data-way={d?.way}>{d && <Block d={d} opens={opens} />}</div>
    </div>);
}
