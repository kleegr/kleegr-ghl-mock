/** Rooms and equipment: what an appointment needs besides a person. One appointment at a time in each. */
import { create } from 'zustand';
import type { StoreState } from '@/store/useStore';
import type { Appointment, ID } from '@/types';
import { perVisitor } from '@/utils/perVisitor';

export interface Room { id: ID; name: string; kind: 'room' | 'thing'; seats?: number; /** Only for these calendars; none = for all. */ calendars?: ID[]; off?: boolean }
export const useRooms = perVisitor(create<{ list: Room[] }>(() => ({ list: [{ id: 'room_1', name: 'Meeting room', kind: 'room', seats: 6 }, { id: 'room_2', name: 'Front office', kind: 'room', seats: 3 }, { id: 'room_3', name: 'Projector', kind: 'thing' }] })), 'rooms');
export const setRooms = (f: (l: Room[]) => Room[]) => useRooms.setState((s) => ({ list: f(s.list) }));
export const roomsOf = (a: Appointment): Room[] => { const l = useRooms.getState().list; return (a.roomIds ?? []).map((id) => l.find((r) => r.id === id)).filter((r): r is Room => !!r); };
/** Who has it at that hour, besides this one. */
export const takenBy = (s: StoreState, room: ID, from: string, to: string, but?: ID): Appointment | undefined => s.appointments.find((a) => a.id !== but && a.status !== 'cancelled' && a.roomIds?.includes(room) && a.startTime < to && a.endTime > from);
