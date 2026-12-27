#!/usr/bin/env node
/** A whole sentence in Yiddish does what the English one does (src/visit/yiddish.ts): the list in yiddish.list.mjs, said into the quiet manner of the four ideas. KIT=<trade>, SHOW=1, YLIST=<file>. */
process.env.ONLY = 'nothing at all'; globalThis.asLibrary = true; const { start, says, m, S, wait } = await import('./check-senses.mjs');
const { SAID } = await import(process.env.YLIST ?? './yiddish.list.mjs'); const KIT = process.env.KIT || 'electricians'; let right = 0, wrong = 0, left = 0;
const HEB = { Weiss: 'ווייס', Klein: 'קליין', Green: 'גרין', Friedman: 'פרידמאן', Goldberg: 'גאלדבערג', Reich: 'רייך', Stern: 'שטערן', Roth: 'ראט', Katz: 'קאץ', Schwartz: 'שווארץ' };
for (const [t, want] of SAID) {
  m.walk.end(); for (let i = 0; i < 100 && m.walk.at.busy; i++) await wait(10); const x = await start(KIT), open = S().contacts.filter((c) => c.lastName && S().opportunities.some((o) => o.contactId === c.id && o.status === 'open')), heb = /[\u0590-\u05FF]/.test(t), c = open.find((y) => !heb || HEB[y.lastName]) ?? open[0], w = t.replace('KLEIN', heb ? HEB[c.lastName] ?? c.lastName : c.lastName), r = await says(x, w), en = x.log.find(([k]) => k === 'in Yiddish')?.[1] ?? '', about = x.log.find(([k]) => k === 'asks about somebody')?.[1] ?? '';
  const ok = want === '=' ? !en : want.startsWith('who:') ? about.endsWith(` ${want.slice(4)}`) && about.includes(c.lastName) : want.startsWith('page:') ? r.pages.some((p) => p.includes(want.slice(5))) : r.place === want || (want === 'sick' && r.place === 'day') || (want === 'people' && r.pages.some((p) => /contacts/.test(p))), l = !ok && want !== '=' && !r.took;
  if (ok) right++; else if (l) left++; else wrong++; if (!ok || process.env.SHOW) console.log(`${ok ? '  ' : l ? '- ' : 'X '} ${w.padEnd(54)} ${en.padEnd(48)} ${about || r.place || r.pages[0] || ''} (${want})`);
}
console.log(`a whole Yiddish sentence: ${right} right, ${left} left to the thinking part, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
