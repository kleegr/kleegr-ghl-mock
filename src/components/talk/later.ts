import { create } from 'zustand';
import type { Channel, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';

/** Messages that go out later. They go by the demo's clock, so moving it on sends them. */
export interface Later { id: string; contactId: ID; body: string; channel: Channel; subject?: string; at: number; files?: string[] }
let clock: number | undefined;

export const useLater = perVisitor(create<{ list: Later[]; add: (x: Omit<Later, 'id'>) => void; drop: (id: string) => void }>((set, get) => ({
  list: [],
  add: (x) => {
    set((s) => ({ list: [...s.list, { ...x, id: `later_${Date.now()}_${s.list.length}` }] }));
    clock ??= window.setInterval(() => {
      if (useStore.getState().onlyHeld) return;
      get().list.filter((l) => l.at <= Date.now()).forEach((l) => { useStore.getState().write(l.contactId, l.body, { channel: l.channel, subject: l.subject, attachments: l.files }); get().drop(l.id); });
      if (!get().list.length) { window.clearInterval(clock); clock = undefined; }
    }, 1000);
  },
  drop: (id) => set((s) => ({ list: s.list.filter((l) => l.id !== id) })),
})), 'later');
