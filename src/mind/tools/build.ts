/** `build { move }`: his own Kleegr comes together in front of him, one piece per call. First what he doesn't need goes away, then what he needs comes in, each out of his own words, and in the end his own first page. src/agents/story/built.ts */
import * as play from '@/agents/story/play';
import type { Tool } from '../types';
import { newest } from './show';
import { beat } from './story';

export const build: Tool<{ move?: 'start' | 'next' | 'stop' }> = {
  name: 'build',
  description: 'Builds HIS Kleegr in front of him, one piece per call, a few seconds each: first what he does not need goes away, then his board, his list, a rule against his trouble, in the end his own first page. Tell him why he needs each one while it fills up. Call it again for the next piece until it says it is over, then start his story.',
  parameters: { type: 'object', properties: { move: { type: 'string', enum: ['start', 'next', 'stop'] } } },
  async run(a, c) { newest(); const on = play.spot(), move = a.move === 'stop' ? 'stop' : a.move === 'start' || on.row !== 'built' || !on.n ? (on.row === 'built' && on.n && a.move !== 'start' ? 'next' : 'start') : 'next'; return beat(play.story(move, c, { row: 'built' }), c, 'story start'); },
};
export default build;
