/** VERSION 3: your business in one line. Drawing: pen.ts, the living line: line.ts, his places on it: stops.ts, everything one sees: Page.tsx, what the acts draw: Owns.tsx, Drawn.tsx. */
import type { Version } from '../types';
import { Back } from './Back';
import { guide } from './guide';
import { idle } from './idle';
import { Ends, Idle, Plan, Tour } from './Owns';
import { desk, Page } from './Page';
export const version: Version | null = { id: 3, name: 'One line', Page, Back, desk, guide, idle, own: { idle: Idle, tour: Tour, build: Plan, works: null, end: Ends } };
