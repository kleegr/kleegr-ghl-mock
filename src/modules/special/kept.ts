/** The card that's open on his page stays the open one when he looks at a customer in between and comes back. Another business, or the same one started over, begins at its own first card. */
import { useStore } from '@/store/useStore';
let was: { of: string; id?: string } = { of: '' };
const of = () => { const s = useStore.getState(); return `${s.demoRevision}|${s.visitor}`; };
export const keptOpen = () => (was.of === of() ? was.id : undefined);
export const keepOpen = (id?: string) => { was = { of: of(), id }; };
