/** The part of the store that belongs to Settings. What it holds and what it starts with: src/data/settings.ts. */
import type { ID } from '@/types';
import { plainSettings, rightsOf, type CustomValue, type Mailbox, type OwnSettings, type PrefValue, type Rights, type Subscription } from '@/data/settings';
import { newId, replace, type Get, type Set } from './base';

export * from '@/data/settings';

export interface SettingsSlice extends OwnSettings {
  setPref: (id: string, value: PrefValue) => void;
  setRights: (userId: ID, patch: Partial<Omit<Rights, 'id'>>) => void;
  setViewAs: (userId: ID | '') => void;
  addCustomValue: (x: Omit<CustomValue, 'id'>) => CustomValue;
  updateCustomValue: (id: ID, patch: Partial<CustomValue>) => void;
  removeCustomValue: (id: ID) => void;
  addSubscription: (name: string, about: string) => void;
  updateSubscription: (id: ID, patch: Partial<Subscription>) => void;
  removeSubscription: (id: ID) => void;
  setConnection: (id: string, on: boolean) => void;
  addMailbox: (x: Pick<Mailbox, 'kind' | 'address'> & { who?: Mailbox['who'] }) => Mailbox;
  updateMailbox: (id: ID, patch: Partial<Mailbox>) => void;
  removeMailbox: (id: ID) => void;
}

export const settingsSlice = (set: Set, _get?: Get): SettingsSlice => ({
  ...plainSettings(),
  setPref: (id, value) => set((s) => ({ prefs: s.prefs.some((p) => p.id === id) ? s.prefs.map((p) => (p.id === id ? { id, value } : p)) : [...s.prefs, { id, value }] })),
  setRights: (id, patch) => set((s) => { const u = s.users.find((x) => x.id === id); if (!u) return {}; const now: Rights = { ...rightsOf(s, u), ...patch }; return { rights: [...s.rights.filter((r) => r.id !== id), now], users: replace(s.users, id, { sees: now.only ? 'own' : 'all' }) }; }),
  setViewAs: (viewAs) => set({ viewAs }),
  addCustomValue: (x) => { const v: CustomValue = { ...x, id: newId('cv') }; set((s) => ({ customValues: [v, ...s.customValues] })); return v; },
  updateCustomValue: (id, patch) => set((s) => ({ customValues: replace(s.customValues, id, patch) })),
  removeCustomValue: (id) => set((s) => ({ customValues: s.customValues.filter((v) => v.id !== id) })),
  addSubscription: (name, about) => set((s) => ({ subscriptions: [...s.subscriptions, { id: newId('sub'), name, about, on: true }] })),
  updateSubscription: (id, patch) => set((s) => ({ subscriptions: replace(s.subscriptions, id, patch) })),
  removeSubscription: (id) => set((s) => ({ subscriptions: s.subscriptions.filter((x) => x.id !== id) })),
  setConnection: (id, on) => set((s) => ({ connections: s.connections.some((l) => l.id === id) ? replace(s.connections, id, { on }) : [...s.connections, { id, on }] })),
  addMailbox: (x) => { const m: Mailbox = { who: 'all', ...x, id: newId('mb'), since: new Date().toISOString() }; set((s) => ({ mailboxes: [m, ...s.mailboxes] })); return m; },
  updateMailbox: (id, patch) => set((s) => ({ mailboxes: replace(s.mailboxes, id, patch) })),
  removeMailbox: (id) => set((s) => ({ mailboxes: s.mailboxes.filter((m) => m.id !== id) })),
});
