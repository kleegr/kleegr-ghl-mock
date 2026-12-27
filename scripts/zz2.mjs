import { app } from './lib/app.mjs';
const m = await app({ Leads: '@/visit/leads', Talk: '@/assistant/talk', learnsSize: "@/assistant/size", tradeOf: "@/assistant/ready" }, { all: true });
const l = { on: true, max: 600, open: async () => '', tell() {}, know() {}, rule() {}, quiet() {}, mic() {}, hush() {}, level: () => 0, close: async () => {} };
const S = () => m.useStore.getState();
for (const w of process.argv.slice(2)) {
  const t = new m.Talk({ store: S, patch: (p) => m.useStore.setState(p), go: () => {}, path: () => '/', root: () => document.body }, m.commands, l, { fresh: () => S().resetDemo(), log: () => {} }), v = new m.Leads(t); t.lead = v; v.begin();
  const b = v.hisTrade(w); console.log(`${w}  =>  ${b?.key ?? "nothing"} (${m.tradeOf(w)?.label}, ${m.tradeOf(w)?.how ?? ""})} ${b?.all ? 'all' : ''} | ${JSON.stringify(m.learnsSize(w))}`);
}
process.exit(0);
