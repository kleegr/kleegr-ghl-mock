#!/usr/bin/env node
/** check-ai-pieces.mjs: what the big pieces of the AI and the customers say in each of the businesses. SHOW=1 prints it. */
import { app } from './lib/app.mjs';
import { end, ok } from './lib/load.mjs';
console.error = () => {};
const a = await app({ light: '@/modules/contacts/pieces', openIndustry: '@/store/industry', INDUSTRIES: '@/data/industries', askPrice: '@/modules/ai/pick', yesNo: '@/modules/ai/pick', night: '@/modules/ai/pick', saidIn: '@/modules/ai/pick', readPages: '@/modules/ai/knowledge/build', mergeContacts: '@/modules/contacts/merge', answer: '@/modules/ai/ask', runOffice: '@/modules/ai/office' }), S = () => a.useStore.getState(), show = !!process.env.SHOW;
for (const x of a.INDUSTRIES) {
  a.openIndustry(x.key); const s = S(), g = s.chatAgents[0], q = a.askPrice(s), said = [], put = (...l) => said.push(l.join(' ')), name = (c) => `${c.firstName} ${c.lastName}`;
  const with_ = s.tryAgent(g.id, q, []).text; s.tellAgent(g.id, 'Never say a price'); const without = S().tryAgent(g.id, q, []).text, rough = S().tryAgent(g.id, 'Just roughly, a number?', [q, without]).text; put(q, '\n   ', with_, '\n   ', without, '\n   ', rough);
  ok(`${x.key}: it says the price first`, /\$\d/.test(with_), with_); ok(`${x.key}: with his rule it doesn't`, !/\$/.test(without + rough), `${without} / ${rough}`);
  for (const gap of S().gaps.filter((y) => !y.answer)) { const [yes, no] = a.yesNo(gap.q); put(gap.q, yes, no); S().answerGap(gap.id, yes); const r = S().tryAgent(g.id, gap.q).text; ok(`${x.key}: told once, it knows "${gap.q}"`, r.includes(yes.replace(/\.$/, '')), r); }
  const pairs = a.readPages(S(), S().pages.filter((p) => p.published)); put('website', pairs.length, pairs.slice(0, 9).map((p) => p.q).join(' ')); ok(`${x.key}: the website gives answers`, pairs.length > 2);
  const n = a.night(S()), lines = n ? a.saidIn(S(), n) : []; put('night', n && new Date(n.at).toLocaleString('en-US'), n?.did.join(', '), lines.length); ok(`${x.key}: a talk of last night`, lines.length > 3 && n.did.length > 0);
  const owe = a.answer('who owes me money', S()); put(owe.say, owe.table?.rows.slice(0, 2).map((r) => r.cells.join(', ')).join(' / ')); ok(`${x.key}: who owes`, (owe.table?.rows.length ?? 0) > 0, owe.say);
  const h = S().officeAgents.find((y) => /review/i.test(y.name)); a.runOffice(h.id); const run = S().officeAgents.find((y) => y.id === h.id).runs[0]; put(h.about, '|', run?.did, '|', run?.deed?.words); ok(`${x.key}: the helper writes one`, run?.state === 'waiting', run?.did);
  const p = S().contacts.find((c) => S().conversations.some((v) => v.contactId === c.id)), twin = { ...p, id: 'c_again', phone: '(347) 555-0199', tags: [], notes: [], customFields: {} }; a.useStore.setState({ contacts: [...S().contacts, twin], calls: [{ ...S().calls[0], id: 'x', contactId: 'c_again' }, ...S().calls] }); a.mergeContacts(p.id, 'c_again'); const one = S().contacts.find((c) => c.id === p.id);
  ok(`${x.key}: one card, both numbers, nothing lost`, !S().contacts.some((c) => c.id === 'c_again') && one.phone === p.phone && one.customFields.second_phone === '(347) 555-0199' && S().calls.find((c) => c.id === 'x').contactId === p.id, name(p));
  const li = a.light({ s: S() }); put('note', li ? `${name(li)}: ${li.notes[0].body}` : 'none'); ok(`${x.key}: a note that may stand there`, !!li);
  if (show) console.log(`\n== ${x.key}\n${said.join('\n')}`);
}
end('the pieces of the AI and the customers');
