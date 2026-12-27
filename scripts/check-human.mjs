#!/usr/bin/env node
/** No computer talk on the glass (src/tools/human.ts): what's meant for the machine is cut out, and a plain sentence stays word for word. */
import { load, ok, end } from './lib/load.mjs';
const { human } = await load(`export { human } from './src/tools/human.ts';`);
const CUT = [
  ["It's open now: /calendars Headings: Buttons and tabs: Today Previous period December 27, 2026 Next period Day view", 'There it is.'],
  ["It's open now: /calendars\nHeadings: Calendar\nButtons and tabs: Today | Week\nRows:\nKlein", 'There it is.'],
  ['The bill is out. Headings: Invoices Buttons and tabs: New', 'The bill is out.'],
  ['Klein is in. [Only if that isn\'t in it already, and it\'s a limit or an answer he needs: no]', 'Klein is in.'],
  ['I opened wf_own_3 for you.', 'I opened for you.'], ['Done. invoice.send {"who":"Klein"}', 'Done.'], ['There it is: undefined', 'There it is.'],
];
for (const [a, b] of CUT) ok(`"${a.slice(0, 60)}"`, human(a) === b, `"${human(a)}"`);
const STAYS = ['Here\'s your calendar.', 'It starts at $97 a month.', 'Go to kleegr.com/show on your phone.', 'Two bills, $1,200 and/or $300.', 'Malky Stern: "Yes, see you then."', 'We\'re open 24/7, call 845-555-0142.', 'He said yes. Should I send it?', '3 of 5 are late', 'Moved [Kitchen] to Done'];
for (const x of STAYS) ok(`stays: "${x}"`, human(x) === x, `"${human(x)}"`);
end('no computer talk');
