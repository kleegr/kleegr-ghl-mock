/** Meeting Room: everybody of the team has a room with a link that never changes. Who's in it, what was recorded, and the words that were said. */
import { create } from 'zustand';
import { roll } from '@/data/rand';
import { newId, nowIso } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { ID, User } from '@/types';
import { fullName } from '@/utils';
import { perVisitor } from '@/utils/perVisitor';

export interface Taped { id: ID; name: string; contactId?: ID; at: string; minutes: number; lines: [who: string, words: string][]; film: boolean }
interface Live { id: ID; userId: ID; contactId?: ID; since: number; /** Whoever has to be let in first. */ waits: boolean; mute: boolean; dark: boolean; tape: boolean; shares: boolean }
export const useMeet = perVisitor(create<{ live: Live | null; taped: Taped[]; gone: ID[]; used: Record<ID, string> }>(() => ({ live: null, taped: [], gone: [], used: {} })), 'meet');
export const pref = <T,>(s: StoreState, id: string, usual: T): T => (s.prefs.find((p) => p.id === id)?.value as T | undefined) ?? usual;
/** Who sits before the screen: the owner. */
export const mine = (s: StoreState): User => s.users.find((u) => u.name === s.account.owner) ?? s.users[0];
/** His address, short: without what nobody says. */
export const home = (s: StoreState) => s.account.website.replace(/^www\./, '');
const slug = (x: string) => x.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'room';
export const roomName = (s: StoreState, u: User) => (u.id === mine(s).id ? pref(s, 'meet.name', `${u.name.split(' ')[0]}'s room`) : `${u.name.split(' ')[0]}'s room`);
export const roomLink = (s: StoreState, u: User) => `${home(s)}/meet/${u.id === mine(s).id ? pref(s, 'meet.link', slug(roomName(s, u))) : slug(roomName(s, u))}`;
export const lastUsed = (s: StoreState, u: User): string | undefined => useMeet.getState().used[u.id] ?? s.appointments.filter((a) => a.userId === u.id && a.status === 'showed').map((a) => a.endTime).sort().pop();

const said = (me: string, who: string, about: string): [string, string][] => [[me, `Hi ${who.split(' ')[0]}, good to see you. So, ${about.replace(/^./, (x) => x.toLowerCase())}.`], [who, 'Yes. The main thing for me is that I know what it costs before we start.'], [me, 'You get it in writing today, with the day we can begin.'], [who, 'Great, send it to me and I answer right away.']];
/** What was recorded: his newest meetings that took place, and whatever he records here himself. */
export function tapes(s: StoreState, own: { taped: Taped[]; gone: ID[] }): Taped[] {
  const me = mine(s), old = s.appointments.filter((a) => a.status === 'showed' && +new Date(a.startTime) < Date.now()).sort((a, b) => (a.startTime < b.startTime ? 1 : -1)).slice(0, 4).flatMap((a): Taped[] => { const c = s.contacts.find((x) => x.id === a.contactId); return c ? [{ id: `tape_${a.id}`, name: `${fullName(c)}, ${a.title}`, contactId: c.id, at: a.startTime, minutes: 12 + Math.round(roll(`tape${a.id}`) * 26), film: true, lines: said(s.users.find((u) => u.id === a.userId)?.name ?? me.name, fullName(c), a.title.replace(new RegExp(`,? ?${c.lastName}`, 'i'), '') || 'let\'s go through it') }] : []; });
  return [...own.taped, ...old].filter((t) => !own.gone.includes(t.id));
}
export function start(userId?: ID, contactId?: ID): Live {
  const s = useStore.getState(), u = s.users.find((x) => x.id === userId) ?? mine(s), live: Live = { id: newId('meet'), userId: u.id, contactId, since: Date.now(), waits: !!contactId && pref(s, 'meet.r.wait', true), mute: false, dark: false, tape: pref(s, 'meet.r.tape', false), shares: false };
  useMeet.setState((m) => ({ live, used: { ...m.used, [u.id]: nowIso() } })); return live;
}
export const inIt = (patch: Partial<Live>) => useMeet.setState((m) => (m.live ? { live: { ...m.live, ...patch } } : {}));
/** Over. With the recording on, or the words written along, it stands in the list at once. */
export function leave(): Taped | undefined {
  const s = useStore.getState(), { live } = useMeet.getState(); if (!live) return; const u = s.users.find((x) => x.id === live.userId) ?? mine(s), c = s.contacts.find((x) => x.id === live.contactId), words = pref(s, 'meet.r.words', true), t: Taped | undefined = live.tape || (words && c && !live.waits) ? { id: newId('tape'), name: c ? fullName(c) : roomName(s, u), contactId: c?.id, at: new Date(live.since).toISOString(), minutes: Math.max(1, Math.round((Date.now() - live.since) / 6e4)), film: live.tape, lines: words ? said(u.name, c ? fullName(c) : 'Guest', 'here is what we talked about on the phone') : [] } : undefined;
  useMeet.setState((m) => ({ live: null, taped: t ? [t, ...m.taped] : m.taped })); return t;
}
