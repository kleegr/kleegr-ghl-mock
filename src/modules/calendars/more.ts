/** What a calendar has besides its name and color, and groups. */
import { create } from 'zustand';
import type { Calendar, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { perVisitor } from '@/utils/perVisitor';

export const TYPES = ['Round robin', 'Class booking', 'Collective booking', 'Service booking', 'Event'] as const;
export interface More { minutes: number; type: (typeof TYPES)[number]; active: boolean; group: string; about: string; userIds: ID[]; updatedAt?: string }
export const useMore = perVisitor(create<{ of: Record<ID, Partial<More>>; groups: string[] }>(() => ({ of: {}, groups: [] })));

export function moreOf(c: Calendar, of: Record<ID, Partial<More>>): More {
  return { minutes: /visit|estimate|service|walk|site/i.test(c.name) ? 60 : 30, type: 'Round robin', active: true, group: '', about: '', userIds: [], ...of[c.id] };
}
export const setMore = (id: ID, patch: Partial<More>) => useMore.setState((s) => ({ of: { ...s.of, [id]: { ...s.of[id], ...patch, updatedAt: new Date().toISOString() } } }));
export const long = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`);

export function saveCalendar(id: ID | undefined, name: string, color: string, more: Partial<More>): ID {
  const to = id ?? `cal_new_${Date.now()}`;
  useStore.setState((s) => ({ calendars: id ? s.calendars.map((c) => (c.id === id ? { ...c, name, color } : c)) : [...s.calendars, { id: to, name, color }] }));
  setMore(to, more);
  return to;
}
export const dropCalendar = (id: ID) => useStore.setState((s) => ({ calendars: s.calendars.filter((c) => c.id !== id), appointments: s.appointments.filter((a) => a.calendarId !== id) }));

/** How the calendar behaves for everybody: which day a week starts with, and how the booking page speaks. */
export interface Rules { start: 0 | 1; menu: boolean; rooms: boolean; things: boolean; language: string; clock: '12' | '24' }
export const useRules = perVisitor(create<Rules>(() => ({ start: 0, menu: false, rooms: false, things: false, language: 'English', clock: '12' })));
