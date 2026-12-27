/** Groups of calendars, how long one is in words, and how the calendar behaves for everybody. What a calendar itself is stands in the store (store/calendars.ts). */
import { create } from 'zustand';
import type { Appointment } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

export const useMore = perVisitor(create<{ groups: string[] }>(() => ({ groups: [] })), 'calendarGroups');
export const long = (m: number) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`);

/** How the calendar behaves for everybody: which day a week starts with, and how the booking page speaks. */
export interface Rules { start: 0 | 1; menu: boolean; rooms: boolean; things: boolean; language: string; clock: '12' | '24'; /** His own words, each one of the fixed kinds. */ statuses: OwnStatus[] }
export interface OwnStatus { id: string; name: string; of: Appointment['status'] }
export const useRules = perVisitor(create<Rules>(() => ({ start: 0, menu: false, rooms: false, things: false, language: 'English', clock: '12', statuses: [] })), 'calendarRules');
