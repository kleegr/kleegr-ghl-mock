#!/usr/bin/env node
/**
 * NOBODY GETS WHAT EVERYBODY GETS (Chaim, Dec 27, 3:03 PM). Under his finished company stands a question of his own trade that his own Kleegr really answers (acts/plays/own.ts), picked by what he told, and the call only for somebody who
 * spoke about calls. What goes on by itself while he looks (acts/plays/lives.ts) follows the same. SHOW=1 prints them.
 */
import { end, ok } from './lib/load.mjs';
import { page } from './lib/page.mjs';
const p = await page('/', { openIndustry: '@/store/industry', asksOf: '@/acts/plays/own', ofCalls: '@/acts/plays/own', orderOf: '@/acts/plays/lives', counts: '@/visit/counts', useVisitor: '@/agents', visitor: '@/agents' });
const HURTS = { '': [], owed: ['owed'], where: ['where'], crew: ['crew'], quiet: ['quiet'], phone: ['phone'] }, seen = new Map();
for (const k of ['construction', 'home-services', 'property-management', 'mortgage', 'insurance', 'law-firm', 'accounting', 'medical-dental', 'staffing', 'retail', 'e-commerce', 'auto-repair', 'restaurant', 'salon-spa', 'real-estate', 'electricians', 'own-bakery']) {
  p.openIndustry(k); const got = [];
  for (const [h, l] of Object.entries(HURTS)) {
    p.visitor.fresh(); p.useVisitor.setState({ profile: { hurts: l.map((id) => ({ id, sure: 'said', text: '' })) } }); const q = p.asksOf(); got.push(q[0]); if (process.env.SHOW) console.log(k, h || '-', '|', q.join(' / '), '|', p.orderOf().join(' '));
    ok(`${k}, ${h || 'nothing told'}: a question with an answer, one row`, q.length > 0 && q.every((x) => x.length <= 32 && p.counts(x)?.line), q.join(' | ')); ok(`${k}, ${h || 'nothing told'}: the call only for calls`, p.ofCalls() === (h === 'phone') && p.orderOf().includes('call') === (h === 'phone'), p.orderOf().join());
  }
  ok(`${k}: what he told changes it`, new Set(got).size > 1, got.join(' | ')); const again = p.asksOf(new Set([got[0]])); ok(`${k}: pressed once, another one comes`, again[0] !== got[0]); for (const x of got) seen.set(x, (seen.get(x) ?? 0) + 1);
}
const most = [...seen].sort((a, b) => b[1] - a[1])[0]; ok('no question for everybody', most[1] <= 24, most.join(' ')); ok('many different ones', seen.size >= 30, seen.size); end('what is his own');
