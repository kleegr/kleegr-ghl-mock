// What the AI writes into the message box for everybody who waits, trade by trade: node scripts/see-pens.mjs restaurant law-firm. To be read, it counts nothing.
import { page } from './lib/page.mjs';
const p = await page('/launchpad'), S = p.useStore.getState;
for (const t of process.argv.slice(2)) { await p.do(() => p.openIndustry(t)); await p.wait(60); console.log('##', t, S().account.name);
  const l = S().conversations.filter((c) => !c.group && c.contactId).filter((c) => S().messages.filter((m) => m.conversationId === c.id && !m.event).pop()?.direction === 'inbound').slice(0, 9);
  for (const c of l) { const who = S().contacts.find((x) => x.id === c.contactId), r = await p.run('message.help', { who: `${who.firstName} ${who.lastName}`.trim() }); console.log('-', (S().messages.filter((m) => m.conversationId === c.id && !m.event).slice(-1)[0].body).slice(0, 110).replace(/\n/g, ' '), '\n   =>', (r.did || r.say).replace('it stands in the box, not sent: ', '').replace(/\. That's to .*/, '').slice(0, 260)); } }
process.exit(0);
