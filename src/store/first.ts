/** How the store stood before anybody touched it: what's open, what was asked, who looks. A start over and another business begin with exactly this, so a new value in the store never has to be remembered here. */
const STAYS = new Set(['sidebarCollapsed', 'toasts', 'mode', 'demoRevision', 'visitor']);
let first: Record<string, unknown> = {};
export const keepFirst = (s: object) => { first = Object.fromEntries(Object.entries(s).filter(([k, v]) => typeof v !== 'function' && !STAYS.has(k))); };
export const untouched = () => first;
