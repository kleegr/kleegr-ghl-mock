/**
 * What the AI remembers (src/power/remember.ts), in every trade: the first talk gets one line from weeks ago, it stands in the talk behind what they wrote last time, the answer uses it,
 * and it stands in the customer's card. FROM=0 TO=40 plays a part, SHOW=1 prints every pair the way a visitor reads it.
 */
import { readdirSync } from 'node:fs';
import { ok, end } from './lib/load.mjs';
const R = Date, off = +new R(2026, 11, 30, 11, 0, 0) - R.now();
globalThis.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } };
const { app } = await import('./lib/app.mjs');
const m = await app({ exampleOf: '@/data/industries/example', INDUSTRIES: '@/data/industries', known: '@/power/remember', TRADES: '@/power/remember', ANYBODY: '@/power/remember', marked: '@/power/remember', wayOf: '@/power/remember' });
const P = globalThis.kleegrPeople, S = () => m.useStore.getState(), show = !!process.env.SHOW, shelf = readdirSync(new URL('../src/data/industries/made/shelf', import.meta.url)).map((f) => `own-${f.replace('.ts', '')}`);
if (P) { P.start?.(); P.people.pace = 0.02; } console.warn = () => {};
const ONLY = process.env.ONLY?.split(';'), all = [...m.INDUSTRIES.map((i) => i.key), ...shelf], list = ONLY ?? all.slice(Number(process.env.FROM ?? 0), Number(process.env.TO ?? all.length));
// the lines themselves
for (const [key, x] of [...Object.entries(m.TRADES), ...m.ANYBODY.map((x, i) => [`anybody ${i}`, x])]) { ok(`${key}: both have their marks`, /\{[^{}]+\}/.test(x.old) && /\{[^{}]+\}/.test(x.now), JSON.stringify(x)); ok(`${key}: short`, m.marked(x.old).text.length < 72 && m.marked(x.now).text.length < 72 && x.old.match(/\{(.+)\}/)?.[1].length < 42, x.old); ok(`${key}: a trade we have`, key.startsWith('anybody') || all.includes(key), key); }
let none = 0; const noTalk = [];
for (const key of list) {
  m.openIndustry(key); m.follow?.(); const x = m.exampleOf(key), t = x.steps.find((s) => s.run[0] === 'message.talk'); if (!t) { noTalk.push(key); continue; }
  if (/\]( \||$)/.test(t.run[1].lines)) { noTalk.push(`${key} (a paper goes along)`); continue; } const c = S().contacts.find((y) => `${y.firstName} ${y.lastName}`.trim() === x.who), lines = t.run[1].lines.split(' | '), r = await m.run('message.talk', t.run[1]); ok(`${key}: it plays`, r.ok !== false, r.say);
  const k = m.known.get(c.id), own = m.TRADES[key]; if (!k) { none++; ok(`${key}: it remembers something`, false, `${m.wayOf(lines.filter((l) => !l.startsWith('>')).pop()) ?? 'no kind'}, since ${c.createdAt}, ${S().conversations.filter((y) => y.contactId === c.id).map((y) => `wrote ${y.lastMessageAt} ${y.aiOff ? 'AI off' : ''}`)}: ${lines.join(' | ').slice(0, 90)}`); continue; }
  const v = S().conversations.find((y) => y.messageIds.includes(k.old)), l = S().messages.filter((y) => y.conversationId === v.id), at = l.findIndex((y) => y.id === k.old), said = l.slice(at + 1).filter((y) => !y.event), a = said.find((y) => y.body.includes(k.words));
  ok(`${key}: its own`, !own || m.marked(own.now).text.includes(k.words), k.words); ok(`${key}: weeks ago, and right before today's`, at >= 0 && Date.now() - +new Date(l[at].createdAt) > 12 * 36e5 && said[0]?.body.replace(/^> /, '') === lines[0].replace(/^> /, '') || said[0]?.body.startsWith(lines[0]), `${l[at]?.createdAt} ${said[0]?.body}`);
  ok(`${key}: the answer has it`, a && a.direction === 'outbound' && !!a.auto, a?.body); ok(`${key}: it stands in the card`, S().contacts.find((y) => y.id === c.id).customFields.good_to_know === k.note, k.note); ok(`${key}: in order`, l.every((y, i) => !i || +new Date(y.createdAt) >= +new Date(l[i - 1].createdAt) - 1000), l.map((y) => y.createdAt.slice(5, 16)).join(' '));
  if (show) console.log(`${key}\n   ${new Date(l[at].createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}  ${l.slice(Math.max(0, at - 1), at).map((y) => `[${y.direction === 'inbound' ? '>' : 'us'} ${y.body.slice(0, 50)}] `).join('')}> ${l[at].body}\n   today  ${lines.filter((y) => y !== lines[lines.length - 1]).join(' / ')}\n          ${a?.body}`);
}
if (show || noTalk.length) console.log('no talk in the example:', noTalk.join(', '));
end('what it remembers');
