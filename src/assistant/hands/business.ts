import { generateDemoData } from '@/data/seed';
import { Brain } from '../brain';
import { alike, clean } from '../mind';
import { fit, stopFit } from '../fit';
import { tidy } from '../tidy';
import { Problem, type Command, type Store } from '../types';

/* The system becomes his. What the talk knows about him comes in over Biz, so a second trade starts from clean data. */
export const Biz = { name: '', does: '', notes: [] as string[], made: false, open: () => true, onFit: null as null | ((ok: boolean) => void) };

export const commands: Command[] = [
  { name: 'business.fit', does: 'makes the whole system his: his services, prices, steps, jobs and customers\' messages, out of what he said. Use it the moment you know what he does, one time. Again only when he names another business', needs: { does: 'his trade first, in his words, then his people and what he told about it: garage doors, me and two guys, Moishy and Duvid', 'name?': 'only when he said a name' },
    run(a, c) {
      const does = clean(String(a.does || ''), 300); if (!does) throw new Problem('So what do you do?'); if (Biz.made && Biz.does && alike(Biz.does, does)) return { did: `the system is his business already: ${Biz.name || Biz.does}` }; const other = Biz.made && !!Biz.does;
      if (other) { stopFit(); Biz.notes = []; } Biz.does = does; Biz.name = clean(String(a.name || (other ? '' : Biz.name)), 60); Biz.made = true;
      const s = c.store() as unknown as { account?: Record<string, unknown> }; if (s.account) c.patch({ account: { ...s.account, name: Biz.name || does.split(/[,.]/)[0].slice(0, 32), trade: does } } as unknown as Partial<Store>);
      if (Brain.ready()) fit({ biz: Biz.name, does, notes: [...Biz.notes] }, { patch: c.patch, store: c.store }, { open: () => Biz.open(), first: other ? () => { const f = generateDemoData(); c.patch({ ...f, ...tidy(f as unknown as Store) } as unknown as Partial<Store>); } : undefined, onDone: (ok) => Biz.onFit?.(ok) }); return { did: `the system is turning into his business: ${Biz.name || does}${other ? '. Nothing of the one before stays' : ''}` };
    } },
];
