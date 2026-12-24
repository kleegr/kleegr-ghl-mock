import { Brain } from '../brain';
import { alike, clean } from '../mind';
import { fit, stopFit } from '../fit';
import { openTrade, tradeOf } from '../ready';
import { turn } from '../turn';
import { Problem, type Command } from '../types';

/* The system becomes his. What the talk knows about him comes in over Biz, so a second trade starts from clean data. */
export const Biz = { name: '', does: '', notes: [] as string[], made: false, open: () => true, onFit: null as null | ((ok: boolean) => void) };

/** A name for the top corner as long as he hasn't said his: "Staffing agency". */
const title = (does: string) => { const t = does.replace(/^(a|an|the|my|our|we|i)\s+((do|have|are|run|sell|fix|make)\s+)?/i, '').split(/[,.;]/)[0].split(' ').slice(0, 4).join(' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

export const commands: Command[] = [
  { name: 'business.fit', does: 'makes the whole system his: his services, prices, steps, jobs and customers\' messages, out of what he said. Use it the moment you know what he does, one time. Again only when he names another business', needs: { does: 'his trade first, in his words, then his people and what he told about it: garage doors, me and two guys, Moishy and Duvid', 'name?': 'only when he said a name' },
    async run(a, c) {
      const does = clean(String(a.does || ''), 300); if (!does) throw new Problem('So what do you do?'); if (Biz.made && Biz.does && alike(Biz.does, does)) return { did: `the system is his business already: ${Biz.name || Biz.does}` }; const other = Biz.made && !!Biz.does;
      if (other) { stopFit(); Biz.notes = []; } Biz.does = does; Biz.name = clean(String(a.name || (other ? '' : Biz.name)), 60); Biz.made = true;
      const t = tradeOf(does), old = other ? '. Nothing of the one before stays' : '';
      if (t) { stopFit(); await turn.run(() => openTrade(t.key, Biz.name), () => [c.store().account.name, t.label]); setTimeout(() => Biz.onFit?.(true)); return { did: `the whole system is his business now: ${Biz.name || t.label}${old}` }; }
      if (Biz.name) c.store().setAccount({ name: Biz.name }); void turn.run(() => undefined, () => [Biz.name || title(does), Biz.name ? title(does) : 'Your whole system']); if (Brain.ready()) fit({ biz: Biz.name, does, notes: [...Biz.notes] }, { store: c.store }, { base: Biz.name ? {} : { name: title(does) }, open: () => Biz.open(), onDone: (ok) => Biz.onFit?.(ok) }); return { did: `the system is turning into his business: ${Biz.name || does}${old}` };
    } },
];
