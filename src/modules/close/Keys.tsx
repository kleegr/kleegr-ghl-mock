/** The keyboard for signing up: the shared one (booth/Keys.tsx), with what a name, a phone and an email need. */
import { Pad } from '@/booth/Keys';

export function Keys({ kind, value, now, onChange }: { kind: 'name' | 'phone' | 'email'; value: string; /** What stands there this very moment: two quick fingers lose no letter. */ now: () => string; onChange: (v: string) => void }) {
  return <Pad tour="close.keys" kind={kind} words={value} big={kind === 'name' && (!value || value.endsWith(' '))} onKey={(k) => onChange(now() + k)} onDel={() => onChange(now().slice(0, -1))} />;
}
