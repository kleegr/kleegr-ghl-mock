/** What's open in the WhatsApp app. It stays when somebody goes to another page and comes back, and starts clean with the next visitor. */
import { create } from 'zustand';
import type { ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

export type Tab = 'chats' | 'updates' | 'calls';
export type Filter = 'all' | 'unread' | 'favorites' | 'groups' | 'archived';
/** A small window over the app. */
export type Pop =
  | { kind: 'forward'; ids: ID[] } | { kind: 'tag'; ids: ID[] } | { kind: 'delete'; ids: ID[] } | { kind: 'faces'; id: ID } | { kind: 'who'; id: ID } | { kind: 'sent'; id: ID }
  | { kind: 'newchat' } | { kind: 'newgroup' } | { kind: 'newcall' } | { kind: 'starred'; chat?: ID } | { kind: 'clear'; chat: ID } | { kind: 'quick' };
/** The chat with his own assistant has no customer behind it. */
export const AI = 'ai';
/** His own phone, drawn beside the page (OwnPhone.tsx). Off since Dec 24: on the tall screen everything happens inside Kleegr. true brings it back, with its button and its command. */
export const OWN_PHONE: boolean = false;

interface WaUi {
  tab: Tab; open: ID | null; filter: Filter; finding: boolean; find: string;
  info: boolean; /** Looking for words in the open chat. */ look: string | null;
  replyTo: Record<ID, ID | undefined>; drafts: Record<ID, string>; editing: ID | null; picked: ID[]; pop: Pop | null;
  /** The message to jump to and to light up for a moment. n goes up, so the same one works twice. */
  flash: { id: ID; n: number } | null;
  /** Who of a group is writing right now. */
  typing: Record<ID, string | undefined>;
  /** Names of our own people over our bubbles. */
  names: boolean;
  /** What Ask AI just did, for the line on top of the page that shows it. */
  after: { id: ID; path: string; who?: ID; at: number } | null;
  set: (p: Partial<WaUi>) => void;
  go: (id: ID | null) => void;
  jump: (id: ID) => void;
}
export const useWa = perVisitor(create<WaUi>((set) => ({
  tab: 'chats', open: null, filter: 'all', finding: false, find: '', info: false, look: null, replyTo: {}, drafts: {}, editing: null, picked: [], pop: null, flash: null, typing: {}, names: true, after: null,
  set: (p) => set(p),
  go: (open) => set((s) => ({ open, tab: 'chats', picked: [], editing: null, look: null, pop: null, ...(open && open !== s.open ? { info: false } : {}) })),
  jump: (id) => set((s) => ({ flash: { id, n: (s.flash?.n ?? 0) + 1 } })),
})));
