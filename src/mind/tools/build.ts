/** `build { move }`: his own things come into the real Kleegr in front of him, one page per call: his customers, his talks, his jobs, a rule against his trouble, his bills, and in the end the Dashboard counts them. Menu, colors and pages stay the real ones, for everybody (Chaim, Dec 27, 8:46 PM). src/agents/story/built.ts */
import * as play from '@/agents/story/play';
import type { Tool } from '../types';
import { newest } from './show';
import { beat } from './story';

export const tool: Tool<{ move?: 'start' | 'next' | 'stop' }> = {
  name: 'build',
  description: 'Fills Kleegr with HIS business in front of him, one page per call, a few seconds each: his customers, his talks, his jobs on the board, a rule against his trouble, his bills, and in the end the Dashboard counts it all. Kleegr itself stays as it is. Tell him why he needs each one while it fills up. Call it again for the next one until it says it is over, then start his story.',
  parameters: { type: 'object', properties: { move: { type: 'string', enum: ['start', 'next', 'stop'] } } },
  async run(a, c) { newest(); const on = play.spot(), move = a.move === 'stop' ? 'stop' : a.move === 'start' || on.row !== 'built' || !on.n ? (on.row === 'built' && on.n && a.move !== 'start' ? 'next' : 'start') : 'next'; return beat(() => play.story(move, c, { row: 'built' }), c, 'story start'); },
};
