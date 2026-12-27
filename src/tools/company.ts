/**
 * HIS NAME, THE MOMENT HE SAYS IT (Dec 27: "My company is called Rosen Builders", and "Your Company" stayed on every page). One place: whatever he says or writes in the visit is looked through here, and the name goes into the notes
 * (agents/index.ts). From there it goes into the store (account.setAccount), and from the store everywhere: every list of the store, and every small store beside it, also the call that's open (utils/perVisitor.ts, `everywhere`).
 * Whoever wants to know it reads `account.name`, nobody keeps his own.
 */
import { useVisitor, visitor } from '@/agents';
import { useShow } from '@/agents/demo/show';
import { nameSaid } from '@/data/named';
import { useStore } from '@/store/useStore';
import { everywhere } from '@/utils/perVisitor';
import { forgets } from './loose';

useStore.subscribe((s, o) => { if (s.visitor !== o.visitor) forgets(); }); everywhere(useVisitor); everywhere(useShow); /* his own demonstration, also in the middle of it */

/** What's his by name now; '' as long as he didn't say one. */
export const hisCompany = (): string => visitor.get().notes.name;
/** He said this. True: there was a name in it, and it stands everywhere now. */
export function hearsName(words: string, asked = visitor.get().asks): boolean { const was = visitor.get().notes.name, x = nameSaid(words, asked, was); if (!x || x === was) return false; visitor.note({ name: x }); /* also when his business isn't known yet: his name stands top left in the same second */ if (useStore.getState().account.name !== x) useStore.getState().setAccount({ name: x }); return true; }
let last = '';
useVisitor.subscribe((s, o) => { if (s.notes.said === o.notes.said) return; const l = s.notes.said, x = l[l.length - 1]; if (!x || x.who !== 'he' || x.text === last) return; last = x.text; const asked = [...l].reverse().find((y) => y.who === 'you')?.text ?? ''; hearsName(x.text, s.asks || asked); });
/** "Change my company's name to ..." by a command: the notes know it too, or the next sentence would put the old one back. */
useStore.subscribe((s, o) => { if (s.account.name !== o.account.name && s.visitor === o.visitor && visitor.get().notes.name && visitor.get().notes.name !== s.account.name) visitor.note({ name: s.account.name }); });
