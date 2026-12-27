/** VERSION 2: no screen on top. One thing at a time on the whole glass (demo-system/TONIGHT.md, Directions). */
import type { Version } from '../types';
import { desk } from './desk';
import { End, Plan } from './list';
import { Page } from './Page';
export const version: Version | null = { id: 2, name: 'Whole glass', Page, desk, own: { build: Plan, tour: null, end: End } };
