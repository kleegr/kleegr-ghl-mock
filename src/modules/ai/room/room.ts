/** The rooms of Ask AI: projects (chats, papers and what it has to know, kept together), the archive, and its own small list of news. All of it kept as small settings, so a new visitor begins clean. */
import { findPassages, keys } from '@/data/passages';
import { startOfDay } from '@/data/hours';
import { newId, nowIso, usd } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { Answer, AskTalk, Go, ID, OfficeAgent, OfficeRun } from '@/types';
import { fullName } from '@/utils';
import { onDay, unpaid, waiting } from '../ask';
import { fileAsk, filesOf, fromPaper, keepFile, keepPref, readPref, ready, type Put } from '../files/files';

type S = StoreState;
const S0 = () => useStore.getState();
export interface Project { id: ID; name: string; /** What it has to know, in his words. */ words: string; files: ID[]; /** Whom it's about. */ who?: ID; at: string }

/* ── projects ── */
/** One that stands there already: the biggest open deal, or the biggest open bill, with its paper. */
function first(s: S): Project[] {
  const o = [...s.opportunities].filter((x) => x.status === 'open' && s.contacts.some((c) => c.id === x.contactId && c.lastName)).sort((a, b) => +s.papers.some((p) => p.contactId === b.contactId) - +s.papers.some((p) => p.contactId === a.contactId) || b.monetaryValue - a.monetaryValue)[0], c = s.contacts.find((x) => x.id === o?.contactId); if (!o || !c) return [];
  const d = s.papers.find((x) => x.contactId === c.id && x.status !== 'archived'); return [{ id: 'room_1', name: `${c.lastName || c.firstName}: ${o.name.replace(/^.*?[,:] /, '')}`, words: `This is about ${fullName(c)}. Call ${c.firstName} in the morning, not at night. Keep the answers short.`, files: [d ? `p_${d.id}` : 'ready_prices'], who: c.id, at: new Date(startOfDay(Date.now()) - 3 * 864e5).toISOString() }];
}
export const projectsOf = (s: S): Project[] => { const v = readPref<Project[] | null>(s, 'ask.projects', null); return v ?? first(s); };
const setAll = (l: Project[]) => keepPref('ask.projects', l);
export const roomOf = (s: S, id?: ID) => (id ? projectsOf(s).find((p) => p.id === id) : undefined);
export function addProject(name: string, words = '', files: ID[] = []): Project { const s = S0(), p: Project = { id: newId('room'), name: name.trim() || 'New project', words: words.trim(), files, who: whoIn(s, `${name} ${words}`), at: nowIso() }; setAll([p, ...projectsOf(s)]); return p; }
/** A customer named in what it has to know. */
export const whoIn = (s: S, w: string): ID | undefined => { const l = ` ${w.toLowerCase().replace(/[^a-z' ]+/g, ' ')} `, all = s.contacts.filter((c) => c.lastName); return (all.find((c) => l.includes(` ${fullName(c).toLowerCase()} `)) ?? all.find((c) => c.lastName.length > 3 && l.includes(` ${c.lastName.toLowerCase()} `)))?.id; };
export function changeProject(id: ID, x: Partial<Project>) { const s = S0(); setAll(projectsOf(s).map((p) => (p.id === id ? { ...p, ...x, ...(x.name !== undefined || x.words !== undefined ? { who: whoIn(s, `${x.name ?? p.name} ${x.words ?? p.words}`) } : {}) } : p))); }
export function dropProject(id: ID) { const s = S0(); setAll(projectsOf(s).filter((p) => p.id !== id)); const m = inRooms(s); keepPref('ask.in', Object.fromEntries(Object.entries(m).filter(([, r]) => r !== id))); }
/** Its papers. What's ready here is put in the drawer the first time somebody looks. */
export const papersOf = (s: S, p: Project): Put[] => p.files.flatMap((id) => { const f = filesOf(s).find((x) => x.id === id) ?? ready(s).find((x) => x.id === id) ?? s.papers.filter((d) => `p_${d.id}` === id).map((d) => fromPaper(s, d))[0]; return f ? [{ at: p.at, ...f }] : []; });
export const giveFile = (id: ID, f: Omit<Put, 'at'>) => { const s = S0(), p = roomOf(s, id); if (!p) return; if (!filesOf(s).some((x) => x.id === f.id)) keepFile(f); if (!p.files.includes(f.id)) changeProject(id, { files: [f.id, ...p.files] }); };
/** Which talk stands in which project. */
const inRooms = (s: S) => readPref<Record<ID, ID>>(s, 'ask.in', {});
export const goesWith = (s: S, talk?: ID) => (talk ? inRooms(s)[talk] : undefined);
export const putIn = (talk: ID, room?: ID) => { const { [talk]: _, ...m } = inRooms(S0()); keepPref('ask.in', room ? { ...m, [talk]: room } : m); };
const SHORT = /\b(short|brief|one sentence|few words)\b/i;
/** Short, when that's what the project asks for: the sentence, without the rest under it. */
export const brief = (p: Project | undefined, a: Answer): Answer => (p && SHORT.test(p.words) && a.topic && a.table ? { ...a, table: a.table.rows.length > 3 ? { ...a.table, rows: a.table.rows.slice(0, 3) } : a.table, lines: undefined } : a);
/** Out of what it was told, and out of its papers. `known`: his Kleegr has an answer too, so the papers only when they really have it. */
export function projectAsk(p: Project, q: string, s: S, known = false): Answer | undefined {
  const mine = p.words.split(/(?<=[.!?])\s+|\n+/).filter(Boolean), hit = findPassages(q, [{ id: p.id, base: '', kind: 'text', title: p.name, text: mine.join('\n\n'), at: p.at }])[0], next = (l: string[]) => l;
  const k = keys(q.replace(/\b(how much|what|when|which|should|him|her|he|she|they|them|does|did|say)\b/gi, ' ')).filter((x) => x.length > 2), own = mine.map((m) => ({ m, n: k.filter((x) => m.toLowerCase().includes(x)).length })).sort((a, b) => b.n - a.n)[0]; if (hit || (own && own.n >= Math.max(1, Math.ceil(k.length * 0.6)) && (!known || k.length > 1 || /^\W*(when|how|what time)/i.test(q)))) return { topic: 'project', say: `You wrote in this project: "${(hit?.text ?? own.m).replace(/[.]$/, '')}."`, next: next(['What do the papers here say?']) };
  const l = papersOf(s, p); if (/\b(papers?|files?|what'?s in here|this project)\b/i.test(q) && !/\bhow (much|many)\b/i.test(q)) { if (!l.length) return { topic: 'project', say: 'There\'s no paper in this project yet.', lines: p.words ? [`You wrote: "${p.words}"`] : undefined, next: [] }; const a = fileAsk(l[0], 'What does it say, in short?', s)!; return l.length === 1 ? a : { ...a, say: `${l.length} papers are in here: ${l.map((f) => f.name).join(', ')}. ${a.say}` }; }
  if (known && !/\b(contract|agreement|paper|letter|file|sheet|sign\w*|price list)\b/i.test(q)) return undefined; for (const f of l) { const a = fileAsk(f, q, s, true); if (a) return a; } return undefined;
}

/* ── the archive ── */
export const archivedOf = (s: S): ID[] => readPref<ID[]>(s, 'ask.archived', []);
export const archive = (id: ID, on = true) => { const s = S0(), l = archivedOf(s).filter((x) => x !== id); keepPref('ask.archived', on ? [id, ...l] : l); if (on && s.askOpen === id) s.setAskOpen(''); };

/* ── the news ── */
export interface News { id: ID; at: string; title: string; line: string; kind: 'answer' | 'waits' | 'done'; agent?: OfficeAgent; run?: OfficeRun; talk?: ID; go?: Go }
export function newsOf(s: S): News[] {
  const from = Date.now() - 6 * 864e5, runs = s.officeAgents.flatMap((a) => a.runs.filter((r) => +new Date(r.at) > from && +new Date(r.at) <= Date.now() + 6e4).map((r, i): News => ({ id: r.id ?? `${a.id}_${i}_${r.at}`, at: r.at, kind: r.state === 'waiting' ? 'waits' : 'answer', title: r.state === 'waiting' ? `${a.name} waits for your yes` : `${a.name} is ready`, line: r.did, agent: a, run: r })));
  const did = s.askTalks.filter((t) => t.rev === s.demoRevision).flatMap((t) => t.turns.filter((x) => x.deed && x.state === 'done').map((x): News => ({ id: x.id, at: t.at, kind: 'done', title: 'Done', line: x.text || x.deed!.title, talk: t.id, go: x.go })));
  return [...did, ...runs].sort((a, b) => +new Date(b.at) - +new Date(a.at)).slice(0, 20);
}
export const freshNews = (s: S) => { const seen = Number(s.prefs.find((p) => p.id === 'ask.newsSeen')?.value ?? startOfDay(Date.now()) - 1); return newsOf(s).filter((n) => +new Date(n.at) > seen); };
export const newsSeen = () => S0().setPref('ask.newsSeen', Date.now());
/** What came out of a scheduled one, opened as a chat, so he can go on asking. */
export function runTalk(n: News): ID {
  const s = S0(), from = `run_${n.id}`, old = s.askTalks.find((t) => t.rev === s.demoRevision && t.from === from); if (old) { s.setAskOpen(old.id); return old.id; }
  return s.addAskTurns({ title: n.agent!.name, turns: [], from } as Partial<AskTalk>, [{ who: 'you', text: n.agent!.about }, { who: 'ai', text: [n.run!.did, n.run!.text].filter(Boolean).join('\n\n'), go: n.run!.go }]);
}

/** What's new for him today: each one a number, and the question that opens it up. */
export function todayOf(s: S): { id: string; n: string; line: string; ask?: string }[] {
  const now = Date.now(), t0 = startOfDay(now), on = onDay(s, now).length, w = waiting(s, now).length, late = unpaid(s).filter((v) => v.dueAt && +new Date(v.dueAt) < now), paid = s.invoices.filter((v) => v.paidAt && +new Date(v.paidAt) >= t0), missed = s.calls.filter((c) => c.direction === 'missed' && +new Date(c.createdAt) >= t0).length, fresh = s.contacts.filter((c) => +new Date(c.createdAt) >= t0 - 864e5 && !c.tags.includes('team')).length, money = (l: { total: number }[]) => usd(l.reduce((t, v) => t + v.total, 0));
  return [{ id: 'on', n: String(on), line: `${on === 1 ? 'appointment' : 'appointments'} today`, ask: 'What\'s on today?' }, { id: 'waits', n: String(w), line: w === 1 ? 'waits for an answer' : 'wait for an answer', ask: 'Who\'s waiting for an answer?' }, ...(paid.length ? [{ id: 'paid', n: money(paid), line: 'came in today', ask: 'Who paid today?' }] : []), ...(late.length ? [{ id: 'late', n: money(late), line: `is late, from ${new Set(late.map((v) => v.contactId)).size} ${new Set(late.map((v) => v.contactId)).size === 1 ? 'customer' : 'customers'}`, ask: 'Who owes me money?' }] : []), ...(missed ? [{ id: 'missed', n: String(missed), line: missed === 1 ? 'call was missed' : 'calls were missed', ask: 'Which calls did we miss?' }] : []), ...(fresh ? [{ id: 'fresh', n: String(fresh), line: fresh === 1 ? 'new customer since yesterday' : 'new customers since yesterday', ask: 'Who is new?' }] : [])];
}
