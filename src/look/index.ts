/** The new look (Page.tsx), the one that belongs to src/mind. */
import type { Version } from '@/versions/types';
import { desk } from './room';
import { Page } from './Page';
export { isNew } from './mind';
export const look: Version = { id: 1, name: 'One', Page, desk };
