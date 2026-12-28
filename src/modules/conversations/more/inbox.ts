/** Which talks stand in the inbox: whose they are, the filter, and the lists he made himself. The page and the assistant set the same things, and "take that back" knows them. */
import type { Contact, Conversation, ID, Message } from '@/types';
import type { InboxRule } from '@/data/more/people';
import { CHANNEL } from '@/components/talk/channels';
import { typeOf } from '@/modules/contacts/list';
import { useStore, type StoreState } from '@/store/useStore';
import { leftOf } from './answer';

/** `said`: the last thing somebody wrote or called; `last` can be something that happened too. */
export interface Row { talk: Conversation; contact: Contact; last?: Message; said?: Message; out?: Message; fresh: number }
type S = Pick<StoreState, 'users' | 'contacts' | 'conversations' | 'messages' | 'calls' | 'pipelines' | 'opportunities' | 'answerRules' | 'account' | 'inboxViews'>;

/** Whose talks: everybody's, all of mine, only what's given to me, only what I follow, the team among itself, or one of his own lists ("view:..."). */
export type Look = 'team' | 'mine' | 'assigned' | 'followed' | 'chat' | `view:${ID}`;
export const LOOKS: Record<Exclude<Look, `view:${ID}`>, string> = { team: 'Team inbox', mine: 'My inbox', assigned: 'Assigned to me', followed: 'Followed by me', chat: 'Internal chat' };
export const lookName = (s: Pick<StoreState, 'inboxViews'>, look: Look) => (look.startsWith('view:') ? s.inboxViews.find((v) => `view:${v.id}` === look)?.name ?? LOOKS.team : LOOKS[look as 'team']);

const follows = (c: Contact, id?: ID) => !!id && String(c.customFields.followers ?? '').split(',').includes(id);
const deals = (r: Row, s: S) => s.opportunities.filter((o) => o.contactId === r.contact.id);
const uniq = (l: string[]): [string, string][] => [...new Set(l.filter(Boolean))].sort((a, b) => a.localeCompare(b)).map((x) => [x, x]);
export interface InboxField { id: string; name: string; fresh?: boolean; options: (s: S) => [value: string, label: string][]; fits: (r: Row, value: string, s: S) => boolean }
export const FIELDS: InboxField[] = [
  { id: 'assigned', name: 'Assigned', options: (s) => [['none', 'Unassigned'], ...s.users.map((u): [string, string] => [u.id, u.name])], fits: (r, v) => (r.talk.assignedTo || 'none') === v },
  { id: 'follower', name: 'Follower', options: (s) => s.users.map((u) => [u.id, u.name]), fits: (r, v) => follows(r.contact, v) },
  { id: 'mention', name: 'Mention', options: (s) => s.users.map((u) => [u.id, u.name]), fits: (r, v, s) => { const n = s.users.find((u) => u.id === v)?.name.split(' ')[0]; return !!n && !!r.contact.notes?.some((x) => x.body.toLowerCase().includes(`@${n.toLowerCase()}`)); } },
  { id: 'direction', name: 'Last Message Direction', options: () => [['inbound', 'Inbound'], ['outbound', 'Outbound']], fits: (r, v) => r.said?.direction === v },
  { id: 'out', name: 'Last Outbound Message Type', options: () => [['manual', 'Manual'], ['auto', 'Automated']], fits: (r, v) => !!r.out && (r.out.auto ? 'auto' : 'manual') === v },
  { id: 'channel', name: 'Last Message Channel', fresh: true, options: () => Object.entries(CHANNEL).map(([k, c]) => [k, c.label]), fits: (r, v) => (r.said?.channel ?? r.talk.channel) === v },
  { id: 'call', name: 'Last Call Status', fresh: true, options: () => [['answered', 'Answered'], ['missed', 'Missed'], ['voicemail', 'Voicemail']], fits: (r, v, s) => { const c = s.calls.filter((x) => x.contactId === r.contact.id).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0]; return !!c && (c.direction !== 'missed' ? 'answered' : c.voicemailTranscript ? 'voicemail' : 'missed') === v; } },
  { id: 'tag', name: 'Tag', options: (s) => uniq(s.contacts.flatMap((c) => c.tags)), fits: (r, v) => r.contact.tags.includes(v) },
  { id: 'sla', name: 'SLA', options: () => [['late', 'Overdue'], ['due', 'Still in time']], fits: (r, v, s) => { const x = leftOf(s).get(r.talk.id); return !!x && (x.left < 0 ? 'late' : 'due') === v; } },
  { id: 'comments', name: 'Social comments', fresh: true, options: () => [['facebook', 'Facebook'], ['instagram', 'Instagram']], fits: (r, v) => r.said?.channel === v },
  { id: 'leads', name: 'Social leads', fresh: true, options: () => [['facebook', 'Facebook'], ['instagram', 'Instagram']], fits: (r, v) => r.contact.source.toLowerCase().includes(v) },
  { id: 'type', name: 'Contact Type', fresh: true, options: (s) => uniq(s.contacts.map(typeOf)), fits: (r, v) => typeOf(r.contact) === v },
  { id: 'pipeline', name: 'Opportunity Pipeline', fresh: true, options: (s) => s.pipelines.map((p) => [p.id, p.name]), fits: (r, v, s) => deals(r, s).some((o) => o.pipelineId === v) },
  { id: 'stage', name: 'Opportunity Stage', fresh: true, options: (s) => s.pipelines.flatMap((p) => p.stages.map((x): [string, string] => [x.id, s.pipelines.length > 1 ? `${p.name}: ${x.name}` : x.name])), fits: (r, v, s) => deals(r, s).some((o) => o.stageId === v) },
  { id: 'status', name: 'Opportunity Status', fresh: true, options: () => [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['abandoned', 'Abandoned']], fits: (r, v, s) => deals(r, s).some((o) => o.status === v) },
];
export const fieldOf = (id: string) => FIELDS.find((f) => f.id === id);
export const whole = (l: InboxRule[]) => l.filter((r) => r.value && fieldOf(r.field));
/** Every rule says how it goes with the ones before it. */
export const passes = (r: Row, rules: InboxRule[], s: S) => whole(rules).reduce((yes, x, i) => { const on = fieldOf(x.field)!.fits(r, x.value, s) !== !!x.not; return !i ? on : x.or ? yes || on : yes && on; }, true);
/** The rule for the ear: "the tag is regular". */
export const ruleSaid = (x: InboxRule, s: S) => `${fieldOf(x.field)?.name.toLowerCase()} is ${x.not ? 'not ' : ''}${fieldOf(x.field)?.options(s).find(([v]) => v === x.value)?.[1] ?? x.value}`;

const read = (v: unknown): InboxRule[] => { try { const l = JSON.parse(String(v || '[]')); return Array.isArray(l) ? l : []; } catch { return []; } };
const pref = (s: Pick<StoreState, 'prefs'>, id: string) => s.prefs.find((p) => p.id === id)?.value;
export const lookNow = (s: Pick<StoreState, 'prefs' | 'inboxViews'>): Look => { const l = (pref(s, 'inbox.look') as Look | undefined) ?? 'team'; return l.startsWith('view:') && !s.inboxViews.some((v) => `view:${v.id}` === l) ? 'team' : l; };
/** The tab the inbox opens with this once, for an order (mind/tools/places.ts): "unread". */ export const opens: { tab?: string } = {};
export const setLook = (l: Look) => useStore.getState().setPref('inbox.look', l);
let kept: { raw: unknown; rules: InboxRule[] } = { raw: undefined, rules: [] };
export const rulesNow = (s: Pick<StoreState, 'prefs'>): InboxRule[] => { const raw = pref(s, 'inbox.filter'); if (raw !== kept.raw) kept = { raw, rules: read(raw) }; return kept.rules; };
export const setRules = (l: InboxRule[]) => useStore.getState().setPref('inbox.filter', whole(l).length ? JSON.stringify(whole(l)) : '');

/** What stands there: whose, and what has to fit. */
export function inLook(r: Row, look: Look, s: S): boolean {
  const me = s.users.find((u) => u.isCurrentUser)?.id;
  if (look.startsWith('view:')) return passes(r, s.inboxViews.find((v) => `view:${v.id}` === look)?.rules ?? [], s);
  const his = r.talk.assignedTo === me, eye = follows(r.contact, me); return look === 'mine' ? his || eye : look === 'assigned' ? his : look === 'followed' ? eye : true;
}

/* ── the team among itself ── */
export function sayToTeam(chat: ID | ID[], text: string): ID | undefined {
  const s = useStore.getState(), me = s.users.find((u) => u.isCurrentUser)?.id ?? 'u_me', words = text.trim(); if (!words) return undefined;
  const same = (a: ID[], b: ID[]) => a.length === b.length && a.every((x) => b.includes(x)), said = { id: `say_${Date.now()}`, by: me, at: new Date().toISOString(), text: words };
  const c = Array.isArray(chat) ? s.teamChats.find((x) => same(x.with, chat)) : s.teamChats.find((x) => x.id === chat);
  const id = c ? c.id : Array.isArray(chat) ? s.addTo('teamChats', { with: chat, said: [] }).id : undefined; if (!id) return undefined;
  s.changeIn('teamChats', id, { said: [...(c?.said ?? []), said], unread: false });
  // whoever is written to answers, the way somebody does who's in the middle of his work
  const back = c?.with[0] ?? (chat as ID[])[0], kind = /\?\s*$/.test(words) ? 'Let me see, I\'ll tell you in a minute.' : /thank/i.test(words) ? 'Sure.' : 'Ok, I\'m on it.';
  window.setTimeout(() => { const now = useStore.getState().teamChats.find((x) => x.id === id); if (now?.said[now.said.length - 1]?.id === said.id) useStore.getState().changeIn('teamChats', id, { said: [...now.said, { id: `say_${Date.now()}`, by: back, at: new Date().toISOString(), text: kind }] }); }, 2600);
  return id;
}
export const chatName = (c: { name?: string; with: ID[] }, users: { id: ID; name: string }[]) => c.name || c.with.map((id) => users.find((u) => u.id === id)?.name).filter(Boolean).join(', ') || 'Nobody';
