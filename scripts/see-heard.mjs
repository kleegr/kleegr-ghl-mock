import { app } from './lib/app.mjs';
const m = await app({ tradeOf: '@/assistant/ready', onlyKind: '@/assistant/ready', tradeFrom: '@/assistant/ready', ownOf: '@/data/industries/made/link', tradeWords: '@/data/industries/made/link' });
for (const w of process.argv.slice(2)) console.log(w, '>', m.onlyKind(w) || '-', '|', m.tradeOf(w)?.key ?? '-', '|', m.tradeFrom(w)?.key, m.tradeFrom(w)?.label, '|', JSON.stringify(m.ownOf(w)), '|', m.tradeWords(w));
process.exit(0);
