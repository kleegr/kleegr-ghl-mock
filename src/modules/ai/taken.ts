/** Which ready agent he took, and which of his agents came out of it: so a shop can say "Installed", open it, and take it off again. */
import { useStore, type StoreState } from '@/store/useStore';
import type { ID } from '@/types';
import { keepPref, readPref } from './files/files';

type S = StoreState;
const all = (s: Pick<S, 'prefs'>) => readPref<Record<string, string>>(s, 'ai.taken', {});
const there = (s: S, path?: string) => { const [, , part, id] = (path ?? '').split('/'); return !!id && (part === 'voice' ? s.voiceAgents : part === 'conversation' ? s.chatAgents : part === 'managed' ? s.officeAgents : s.pages as { id: ID }[]).some((x) => x.id === id); };
/** Where it stands, as long as it does. */
export const takenAt = (s: S, id: string): string | undefined => { const p = all(s)[id], path = p?.startsWith('/ai-studio/') ? `//studio/${p.split('/')[2]}` : p; return there(s, path) ? p : undefined; };
export const tookIt = (id: string, path: string) => keepPref('ai.taken', { ...all(useStore.getState()), [id]: path });
export function takeOff(id: string) { const s = useStore.getState(), p = takenAt(s, id); if (!p) return; const l = p.split('/'), x = l[l.length - 1]; if (p.startsWith('/ai-studio')) s.removePage(x); else if (l[2] === 'voice') s.removeVoiceAgent(x); else if (l[2] === 'conversation') s.removeChatAgent(x); else s.removeOfficeAgent(x); const { [id]: _, ...rest } = all(useStore.getState()); keepPref('ai.taken', rest); }
