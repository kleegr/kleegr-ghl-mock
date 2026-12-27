/** ACT 3, BUILT FOR THEM. Only a stand-in, so that the page runs: BUILDER (the thread REAL) puts the plan and the building in its place. */
import type { Act } from '@/director/types';
export const act: Act = { id: 'build', title: 'Built for them', stops: () => [
  { id: 'plan', name: 'The plan', view: 'light', say: 'Now let me build yours.', least: 1200 },
  { id: 'rule', name: 'The reminder', page: '/automations', light: 'gear', say: 'The night before, everybody gets a reminder.', do: async (c) => { if (!c.keep.rule) { const r = await c.run('automation.make', { when: 'the night before an appointment', steps: 'text the customer the day and the hour' }); c.keep.rule = r.ok; } } },
] };
