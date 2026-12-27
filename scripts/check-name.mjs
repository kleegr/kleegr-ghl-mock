#!/usr/bin/env node
/** "My business is Goldstein Builders, I'm Yoel": from then on nothing in the system says our made-up business or its owner any more, in every trade, said at once or later. */
import { app } from './lib/app.mjs';
const a = await app({ openIndustry: '@/store/industry', INDUSTRIES: '@/data/industries' }), S = () => a.useStore.getState(), quiet = console.error; console.error = () => {}; let bad = 0, n = 0;
const ok = (what, yes, more = '') => { n++; if (!yes) { bad++; console.log(`WRONG ${what}: ${String(more).slice(0, 400)}`); } };
for (const x of a.INDUSTRIES) for (const later of [false, true]) {
  a.openIndustry(x.key); const ours = S().account, short = ours.name.split(' ').slice(0, 2).join(' '), slug = ours.website.replace(/^www\.|-[a-z]+\.com$/g, ''), old = new RegExp(`${short}|${slug}|\\b${ours.owner.split(' ')[0]}\\b`, 'i');
  if (later) S().setAccount({ name: 'Goldstein Builders', owner: 'Yoel Weinberger' }); else a.openIndustry(x.key, { name: 'Goldstein Builders', owner: 'Yoel Weinberger' });
  const out = [], walk = (v, p) => { if (typeof v === 'string') { if (old.test(v)) out.push(`${p} "${v.slice(0, 80)}"`); } else if (Array.isArray(v)) v.forEach((y, i) => walk(y, `${p}[${i}]`)); else if (v && typeof v === 'object') Object.entries(v).forEach(([k, y]) => walk(y, `${p}.${k}`)); };
  Object.entries(S()).forEach(([k, v]) => { if (typeof v !== 'function' && k !== 'plan') walk(v, k); }); ok(`${x.key}${later ? ', name said later' : ''}: our name is still there`, !out.length, out.slice(0, 4).join(' | '));
  ok(`${x.key}: his name on the voicemail or the greeting`, JSON.stringify([S().phoneRules, S().voiceAgents, S().chatAgents]).includes('Goldstein Builders')); ok(`${x.key}: his site`, /^www\.goldsteinbuilders-[a-z]+\.com$/.test(S().account.website), S().account.website); for (const p of ['/', '/conversations', '/settings/business', '/settings/email']) ok(`${x.key} ${p}`, !new RegExp(`${short}|${slug}`, 'i').test(a.words(p)), a.words(p).match(new RegExp(`.{40}(${short}|${slug}).{40}`, 'i'))?.[0]);
}
console.error = quiet; console.log(`${n} looked at, ${bad} wrong`); process.exit(bad ? 1 : 0);
