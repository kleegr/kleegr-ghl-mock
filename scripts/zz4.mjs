import { app } from './lib/app.mjs';
const m = await app({ Work: '@/assistant/work' }, { all: true }).catch((e) => { console.log(String(e).slice(0, 300)); process.exit(1); });
const S = () => m.useStore.getState(); const w = new m.Work({ store: S, patch: (p) => m.useStore.setState(p), go: () => {}, path: () => '/', root: () => document.body }, m.commands);
for (const x of process.argv.slice(2)) console.log(x, ' => ', JSON.stringify(w.order(x)));
process.exit(0);
