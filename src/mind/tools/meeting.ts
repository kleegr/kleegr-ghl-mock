/** The last page: the code, the place for his number, the tablets beside it. SHOW and END keep this file. */
import { closing } from '@/modules/close';
import type { Tool } from '../types';
export const tool: Tool = {
  name: 'meeting', description: 'The free demo with our team, on his real business: the last page comes, with the code to scan and the place for his number. When he wants it, or it is time to go for it.', parameters: { type: 'object', additionalProperties: false, properties: {} },
  async run(_, c) { await c.clear(); const say = closing.open()?.replace(/,? and the \$\d+ credit\b/, '') /* the credit is read there, and said only when he asks (his word, 3:45 PM) */; return { ok: true, did: 'the page to pick a time for his free demo stands there', say, now: await c.stands(900) }; },
};
