/** Nobody means us: not a word comes back. MIND keeps this file. */
import type { Tool } from '../types';
export const tool: Tool = {
  name: 'quiet', silent: 'always', description: 'Say nothing: he talks to somebody else, it was a loudspeaker or noise, or he looks, reads or thinks and wants quiet. Call it alone, without a word.', parameters: { type: 'object', additionalProperties: false, properties: {} },
  run: async (_, c) => ({ ok: true, did: '', now: c.see() }),
};
