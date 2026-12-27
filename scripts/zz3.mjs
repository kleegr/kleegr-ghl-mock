import { app } from './lib/app.mjs';
const m = await app({ tradeOf: '@/visit/trades', all: '@/data/industries' }).catch(async () => ({}));
console.log(Object.keys(m));
process.exit(0);
