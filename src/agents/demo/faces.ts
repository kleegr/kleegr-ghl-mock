/**
 * HIS KLEEGR OPENS. What his first page looks like is written in agents/home (ways.ts): a map for the plumber, the shelf for the wig salon, bars for the builder, and his color and his kind of menu with it. This file brings him there:
 * his own three lists stand in his menu, and the line under it names what's really on that page. And the last page of all, tomorrow morning: what he told stands there ticked off, over the rest of his things.
 */
import { quietly } from '@/acts/tour/her';
import type { DashboardConfig, DashWidget, WidgetSpan } from '@/modules/dashboard/dashboardData';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { TURN } from '../home/moment';
import { numbersOf, whatOf, type What } from '../home/read';
import { wayOf, type HomeWay } from '../home/ways';
import type { Hands, Notes } from '../index';
import { small } from '../small';
import { able, looks, sawLooks, type Mine } from './looks';
import { numbers } from './overview';
import { calm, S } from './stage';
import { all, rise } from '@/acts/build/raise';
import { partOf, put, type As } from './stories/real';

/** What opens first for him, and what it's called. */
export const homeOf = (n: Notes): { w: HomeWay; d?: What; nums: { name: string; value: string }[] } => { const s = S(), w = wayOf(s.plan.kit ?? '', n.does, n.trade), x = nowIndustry(); return { w, d: whatOf(s, x, w), nums: numbersOf(s, x).slice(0, 3) }; };
/** Who or what stands on top of it, by its name. */
export const topOf = (d?: What): string => { if (!d) return ''; const w = d.way === 'road' ? d.men[0]?.stops[0]?.name : d.way === 'bars' ? d.tracks[0]?.name : d.way === 'doors' ? d.blocks[0]?.name : d.way === 'due' ? d.cards[0]?.title : d.way === 'seats' ? d.seats[0]?.title : d.way === 'tickets' ? d.groups.find((g) => g.cards.length)?.cards[0]?.title : d.way === 'homes' ? d.homes[0]?.title : d.way === 'talks' ? d.talks[0]?.name : ''; return String(w ?? '').split(/, /)[0]; };
/** The usual page is his first one again, when a page of the demonstration stood in its place. */
export const usualPage = (): void => { const s = S(), d = s.dashboards.find((x) => x.isDefault); if (d && s.dashboardOn !== d.id && s.dashboardOn.startsWith('dash_his')) s.openDashboard(d.id); };

const MORNING = 'dash_his_morning', TOMORROW = 'Tomorrow, 7:30 AM';
/** His own three pages, each standing another way: cards, bars, things to tick. */
const WAYS: As[] = ['board', 'chart', 'check', 'table'], under = (l: Mine[]): { m: Mine; as: As }[] => { const free = [...WAYS]; return l.map((m) => { const as = free.find((a) => able(m, a)) ?? 'table'; free.splice(free.indexOf(as), 1); return { m, as }; }); };
export async function morning(n: Notes, lines: [string, string][], h: Hands): Promise<string> {
  if (!h.again) quietly(() => useStore.setState((s) => ({ lists: s.lists.filter((x) => x.many !== TOMORROW) }))); /* the man before him had other lines */
  const l = put({ name: TOMORROW, one: 'line', icon: 'check', as: 'check', cols: [['What', 'text'], ['Settled', 'yesno']], rows: lines.map(([a, b]) => [`${a}: ${b.replace(/^[A-Z](?=[a-z ])/, (x) => x.toLowerCase())}`, true]) }); if (!l) return ''; calm();
  if (!h.again || !S().dashboards.some((d) => d.id === MORNING)) quietly(() => { /* made new for whoever stands here: never with the pages of the man before him */
    const part = (x: NonNullable<ReturnType<typeof put>>, as: As, bars?: Parameters<typeof partOf>[2]) => { const p = S().addMade({ ...(as === 'table' ? { kind: 'list' as const, from: x.id } : partOf(x, as, bars)), name: x.many, span: 24, place: `block:${MORNING}` }); return { id: p.id, kind: 'made', span: 24 as WidgetSpan, name: x.many } as DashWidget; };
    const widgets = [part(l, 'check'), ...under(looks(n)).flatMap(({ m, as }) => { const x = put(m.its); return x ? [part(x, as, m.its.bars)] : []; })], page: DashboardConfig = { id: MORNING, name: 'Tomorrow', description: 'What he told is settled.', widgets };
    useStore.setState((s) => ({ dashboards: [...s.dashboards.filter((d) => d.id !== MORNING), page] }));
  });
  S().openDashboard(MORNING); await h.go('/'); await h.wait(500); const ticks = () => all('[data-shell] main section[data-widget="made"] li').slice(0, lines.length); if (!h.again) ticks().forEach((e, i) => rise(e, 200 + i * 260)); await h.wait(1500); return 'Tomorrow morning stands there, and nothing needs him.';
}
/** His first page opens: with his own pages in his menu, and not with anybody else's. From Kleegr to his own it's one clear moment (home/Turn.tsx). */
export async function opensHis(n: Notes, h: Hands): Promise<string> {
  calm(); usualPage(); if (!h.again) { const mine = looks(n); quietly(() => mine.forEach((m) => put(m.its))); small.only(['/', ...mine.flatMap((m) => { const l = put(m.its); return l ? [`/lists/${l.id}`] : []; })]); sawLooks(); }
  await h.go('/'); if (!h.again) await h.wait(TURN); await numbers(h); await h.wait(1600); return 'His own company stands there.';
}
