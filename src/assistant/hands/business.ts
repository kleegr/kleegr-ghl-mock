import { Brain } from '../brain';
import { alike, clean } from '../mind';
import { fit, stopFit } from '../fit';
import { openTrade, tradeAsk, tradeOf } from '../ready';
import { turn } from '../turn';
import { Problem, type Command, type Ctx } from '../types';
import { atOnce } from '@/utils/atOnce';
import { useStore } from '@/store/useStore';

/* The system becomes his. What the talk knows about him comes in over Biz, so a second trade starts from clean data. */
export const Biz = { name: '', does: '', notes: [] as string[], made: false, open: () => true, onFit: null as null | ((ok: boolean) => void) };

/** A name for the top corner as long as he hasn't said his: "Staffing agency". */
const title = (does: string) => { const t = does.replace(/^(a|an|the|my|our|we|i)\s+((do|have|are|run|sell|fix|make)\s+)?/i, '').split(/[,.;]/)[0].split(' ').slice(0, 4).join(' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

/** While it's being made he sees it grow: first his board, then the list only his trade has. When he or the voice went somewhere else meanwhile, it stays there. (A list of the business before is gone by then, that lands on the dashboard: nobody chose that.) */
const grow = (c: Ctx) => { let at = location.pathname; return (n: 1 | 2) => { if (location.pathname !== at && !(at !== '/' && location.pathname === '/')) return; const l = c.store().lists[0]; at = n === 1 || !l ? '/opportunities' : `/lists/${l.id}`; void c.go(at); }; };

/** What he was asked already: never twice. */
const asked = new Set<string>(); let whose = useStore.getState().visitor; useStore.subscribe((x) => { if (x.visitor !== whose) { whose = x.visitor; asked.clear(); } });

export const commands: Command[] = [
  { name: 'business.fit', does: 'makes the whole system his: his services, prices, steps, jobs and customers\' messages, out of what he said. Use it the moment you know what he does, one time. Again only when he names another business', needs: { does: 'his trade first, in his words, then his people and what he told about it: garage doors, me and two guys, Moishy and Duvid', 'name?': 'only when he said a name' },
    async run(a, c) {
      const does = clean(String(a.does || ''), 300); if (!does) throw new Problem('So what do you do?'); if (Biz.made && Biz.does && alike(Biz.does, does)) return { did: `the system is his business already: ${Biz.name || Biz.does}` }; const other = Biz.made && !!Biz.does;
      const ask = tradeAsk(does); if (ask && !asked.has(ask.key)) { asked.add(ask.key); throw new Problem(ask.question); }      // it could be one of ours, and it could be something else: he says it, nobody guesses
      if (other) { stopFit(); Biz.notes = []; } Biz.does = does; Biz.name = clean(String(a.name || (other ? '' : Biz.name)), 60); Biz.made = true;
      const t = tradeOf(does), old = other ? '. Nothing of the one before stays' : '';
      if (t) { stopFit(); await turn.run(() => atOnce(() => { openTrade(t.key, Biz.name); void c.go('/special'); /* a new business opens on its own first page */ }), () => [c.store().account.name, t.label]); setTimeout(() => Biz.onFit?.(true)); return { did: `the whole system is his business now: ${Biz.name || t.label}${old}` }; }
      if (Biz.name) c.store().setAccount({ name: Biz.name }); void turn.run(() => undefined, () => [Biz.name || title(does), Biz.name ? title(does) : 'Your whole system']); if (Brain.ready()) fit({ biz: Biz.name, does, notes: [...Biz.notes] }, { store: c.store }, { base: Biz.name ? {} : { name: title(does) }, open: () => Biz.open(), step: grow(c), onDone: (ok) => Biz.onFit?.(ok) }); return { did: `the system is turning into his business: ${Biz.name || does}${old}` };
    } },
];
