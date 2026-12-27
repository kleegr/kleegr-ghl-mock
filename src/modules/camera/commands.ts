/** What the one who talks may do with the camera (src/see). It never offers one; he can say at any time that he doesn't want any. */
import type { Command } from '@/assistant/types';
import { see } from '@/see';

export const commands: Command[] = [
  { name: 'picture.away', looks: true, does: 'no pictures of him: "no pictures", "don\'t film me", "turn that camera off", he or anybody with him, in any words. It stops in that second, and what was taken of him is gone', run: () => { see.snaps.no(); return { did: 'No pictures of him any more, and what there was is gone. Tell him in three words that it\'s off.' }; } },
];
