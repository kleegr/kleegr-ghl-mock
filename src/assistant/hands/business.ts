import { alike, clean } from '../mind';
import { fit, gate, stopFit } from '../fit';
import { door } from '@/data/industries/made/link';
import { madeOf } from '@/data/industries/made/now';
import { openTrade, signs, tradeAsk, tradeFrom } from '../ready';
import { turn } from '../turn';
import { Problem, type Command, type Ctx } from '../types';
import { atOnce } from '@/utils/atOnce';
import { useStore } from '@/store/useStore';

/* The system becomes his. What the talk knows about him comes in over Biz, so a second trade starts from clean data. */
export const Biz = { name: '', does: '', notes: [] as string[], made: false, open: () => true, onFit: null as null | ((ok: boolean) => void) };
gate.open = () => Biz.open();

/** What he was asked already: never twice. */
const asked = new Set<string>(); let whose = useStore.getState().visitor; useStore.subscribe((x) => { if (x.visitor !== whose) { whose = x.visitor; asked.clear(); } });

export const commands: Command[] = [
  { name: 'business.fit', does: 'makes the whole system his: his services, prices, steps, jobs and customers\' messages, out of what he said. Use it the moment you know what he does, one time. Again only when he names another business', needs: { does: 'his trade first, in his words, then his people and what he told about it: garage doors, me and two guys, Moishy and Duvid. His web address goes here too, the name and the trade are read out of it, the site itself is never opened', 'name?': 'only when he said a name' },
    async run(a, c) {
      const does = clean(String(a.does || ''), 300); if (!does) throw new Problem('So what do you do?'); if (Biz.made && Biz.does && alike(Biz.does, does)) return { did: `the system is his business already: ${Biz.name || Biz.does}` }; const other = Biz.made && !!Biz.does, own = signs(does); if (own && !own.does) { Biz.name = own.name; throw new Problem(`${own.name}. And what do you do there?`); }
      const ask = tradeAsk(does); if (ask && !asked.has(ask.key)) { asked.add(ask.key); throw new Problem(ask.question); }      // it could be one of ours, and it could be something else: he says it, nobody guesses
      if (other) { stopFit(); Biz.notes = []; } Biz.does = does; Biz.name = clean(String(a.name || own?.name || (other ? '' : Biz.name)), 60); Biz.made = true;
      const t = tradeFrom(does), x = madeOf(t.key); if (Biz.name) door.put(Biz.name, t.key); const old = other ? '. Nothing of the one before stays' : '';
      // it stands there whole in the same moment, also when nobody ever wrote it down: then the AI goes on writing it beside the talk
      stopFit(); if (x && !x.done) fit(x, { name: Biz.name, notes: [...Biz.notes], onDone: (ok) => Biz.onFit?.(ok) }); await turn.run(() => atOnce(() => { openTrade(t.key, Biz.name); void c.go('/special'); /* a new business opens on its own first page */ }), () => [c.store().account.name, t.label]);
      if (!x || x.done) setTimeout(() => Biz.onFit?.(true)); return { did: `the whole system is his business now: ${Biz.name || t.label}${old}${own?.link ? `. Only the name was read, ${own.link} itself wasn't opened: say so when he asks` : ''}` };
    } },
];
