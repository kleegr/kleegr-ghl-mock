/** Everything under the desktop: src/low. Four ideas for it, one of them stands there (low/idea.ts). Should one of them break, only the space under the desktop goes, and it comes back by itself: the Kleegr above never goes with it. */
import { idea } from '@/low/idea';
import { Low as One } from '@/low/one/Low';
import { Low as Two } from '@/low/two/Low';
import { Low as Three } from '@/low/three/Low';
import { Low as Four } from '@/low/four/Low';
import { Safe } from '@/utils/Safe';

const Idea = { 1: One, 2: Two, 3: Three, 4: Four }[idea];
export const Low = () => <Safe name="below" small><Idea /></Safe>;
