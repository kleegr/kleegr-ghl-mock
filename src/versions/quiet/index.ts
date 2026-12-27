/** THE ONE PAGE (demo-system/ONE.md): the real Kleegr, big, his to press. Under it one plain line and one bar: the small light to talk to, and a field to write into. Nothing else, and nothing that begins by itself. */
import type { Version } from '../types';
import { desk } from './room';
import { Page } from './Page';
export const version: Version = { id: 1, name: 'Quiet', Page, desk };
