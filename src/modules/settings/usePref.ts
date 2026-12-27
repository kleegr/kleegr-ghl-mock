import { useStore } from '@/store/useStore';
import type { PrefValue } from '@/data/settings';

/** A switch or a small field that stands nowhere else: `const [record, setRecord] = usePref('email.footer', true)`. */
type Plain<T> = T extends string ? string : T extends number ? number : boolean;
export function usePref<T extends PrefValue>(id: string, usual: T): [Plain<T>, (v: Plain<T>) => void] {
  const now = useStore((s) => s.prefs.find((p) => p.id === id)?.value), set = useStore((s) => s.setPref);
  return [(now ?? usual) as Plain<T>, (v) => set(id, v)];
}
