/** How he looks at the schedule: which board, how fine its rows are, gray outside the hours, whose clock. Kept, and the AI changes the same (more.commands.ts). */
import { usePref } from '@/modules/settings/usePref';

export type View = 'timeline' | 'standard' | 'week' | 'month';
export const VIEWS: { value: View; label: string }[] = [{ value: 'standard', label: 'Day: Standard' }, { value: 'timeline', label: 'Day: Timeline' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }];
export const isView = (x: unknown): x is View => VIEWS.some((v) => v.value === x);
export const ROWS = [15, 30, 60] as const;
/** What a board needs to know about it. */
export interface Grid { minutes: number; gray: boolean }
export const PLAIN_GRID: Grid = { minutes: 30, gray: true };
/** How high an hour stands, and how long it lies, with rows that fine. */
export const hourHigh = (g: Grid) => (g.minutes === 15 ? 116 : g.minutes === 30 ? 61 : 48);
export const hourLong = (g: Grid) => (g.minutes === 15 ? 152 : g.minutes === 30 ? 80 : 64);
export const PREF = { view: 'field.view', rows: 'field.rows', gray: 'field.gray', drives: 'field.drives', map: 'field.map', zone: 'field.zone' } as const;

export function useLook() {
  const [view, setView] = usePref(PREF.view, 'timeline' as string), [minutes, setMinutes] = usePref(PREF.rows, 30), [gray, setGray] = usePref(PREF.gray, true), [drives, setDrives] = usePref(PREF.drives, true), [map, setMap] = usePref(PREF.map, true), [zone, setZone] = usePref(PREF.zone, '');
  return { view: (isView(view) ? view : 'timeline') as View, setView: (v: View) => setView(v), grid: { minutes, gray } as Grid, setMinutes, setGray, drives, setDrives, map, setMap, zone, setZone };
}
/** Whose clock the hours are read on. '' = the office's. */
export const ZONES: { id: string; name: string; says: RegExp }[] = [
  { id: '', name: 'Where the office is', says: /office|our|my|normal|usual|back|here|new york|eastern|east/ }, { id: 'America/Chicago', name: 'Chicago (Central)', says: /chicago|central|texas|dallas|houston/ }, { id: 'America/Denver', name: 'Denver (Mountain)', says: /denver|mountain|colorado|arizona/ }, { id: 'America/Los_Angeles', name: 'Los Angeles (Pacific)', says: /los angeles|\bla\b|pacific|california|west|vegas/ },
  { id: 'Europe/London', name: 'London', says: /london|england|uk\b/ }, { id: 'Europe/Brussels', name: 'Antwerp', says: /antwerp|belgium|vienna|europe|paris|zurich/ }, { id: 'Asia/Jerusalem', name: 'Jerusalem', says: /jerusalem|israel|eretz/ },
];
