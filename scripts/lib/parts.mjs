/** The calendar editor shows one part at a time: whatever isn't on this one is looked for on the others, the way a person would. */
const PARTS = ['basic', 'staff', 'hours', 'rules', 'forms', 'pay', 'notes', 'look', 'online'].map((x) => `calendars.form.part.${x}`);
export function seek(p) {
  for (const k of ['press', 'type', 'choose', 'tick']) { const f = p[k]; if (!f) continue; p[k] = async (...a) => { try { return await f(...a); } catch (e) { if (!p.find('calendars.form.save')) throw e; if (!p.find(PARTS[4])) await f0('Advanced settings'); for (const t of PARTS) { await f0(t); try { return await f(...a); } catch { /* the next one */ } } throw e; } }; }
  return p;
}
let f0; export const seeker = (p) => { f0 = p.press; return seek(p); };
