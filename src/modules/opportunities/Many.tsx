/** Many cards at once: two steps of the board, how many stand in each and what they're worth, and the cards going over. */
import { useStore } from '@/store/useStore';
import { factsOf, round, stepSince } from '@/store/cardRules';
import type { ID } from '@/types';
import { DealCard } from './components/Board';

const none = () => undefined, MOST = 4;
export function Many({ from, to }: { from: ID; to: ID }) {
  const s = useStore(), p = s.pipelines.find((x) => x.stages.some((y) => y.id === from)) ?? s.pipelines[0], l = [...p.stages].sort((a, b) => a.order - b.order).filter((x) => x.id === from || x.id === to), look = { ...s.cardLook[0], shape: 'plain' as const, fields: ['value'], signs: [], face: false };
  return (
    <div className="cv-two"><div data-tour="opportunities.board" className="flex">
      {l.map((st) => {
        const all = s.opportunities.filter((o) => o.stageId === st.id), show = (st.id === to ? [...all].sort((a, b) => +new Date(stepSince(b)) - +new Date(stepSince(a))) : all).slice(0, MOST), sum = all.reduce((n, o) => n + o.monetaryValue, 0);
        return (
          <section key={st.id} data-tour="opportunities.stageColumn" data-id={st.id} aria-label={st.name}>
            <header><p>{st.name}</p><div key={all.length} className="cv-line whitespace-nowrap text-ink"><b className="text-[26px] font-semibold leading-8">{all.length}</b>{sum > 0 && <span className="ml-2 text-base text-ink-muted">{round(sum)}</span>}</div></header>
            <div className="space-y-2">{show.map((o) => <div key={o.id} className="cv-line"><DealCard pipeline={p} deals={[o]} look={look} facts={factsOf(s)} chosen={[]} onChoose={none} onOpen={none} onContact={none} onMove={none} deal={{ ...o, name: o.name.length > 20 ? o.name.split(',')[0] : o.name }} /></div>)}</div>
          </section>
        );
      })}
    </div></div>
  );
}
