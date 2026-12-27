/** What he pays for today, in one quiet list: what it does, the name only when he said it, and what it costs. Afterwards one sees what goes, what stays, and what our team looks at with him. */
import { Check, Link2, Users } from 'lucide-react';
import { usd, usePays } from '../pays';

const LEFT = { goes: [Check, 'In Kleegr already'], stays: [Link2, 'Stays'], look: [Users, 'Our team checks it with you'] } as const;
export function Pays({ room }: { room: { w: number; h: number; phone?: boolean } }) {
  const { rows, done } = usePays(), sum = rows.reduce((t, r) => t + r.price, 0), all = rows.every((r) => r.own || !r.price || r.is === 'stays'), w = Math.min(room.w - 80, 940), high = 230 + rows.length * 118, z = Math.min(room.w > room.h * 1.25 ? 1.7 : 1.25, Math.max(0.5, Math.min((room.w - 48) / w, (room.h - 40) / high)));
  return <div className="tm-pays" data-done={done || undefined} data-tour="team.pays"><div style={{ width: w, zoom: z }}>
    <header><h2>What you pay today</h2>{sum > 0 && <p>{all ? '' : 'about '}<b>{usd(sum)}</b> a month</p>}</header>
    <ul>{rows.map((r, i) => { const [I, w_] = LEFT[r.is]; return <li key={r.id} data-is={r.is} style={{ '--i': i } as React.CSSProperties}><span><b>{r.kind}</b>{r.his && <small>{r.his}</small>}</span>{done ? <em><I aria-hidden />{w_}</em> : <strong data-own={r.own || undefined}>{r.price ? `${r.own ? '' : 'about '}${usd(r.price)}` : r.is === 'stays' ? '' : 'What do you pay?'}</strong>}</li>; })}</ul>
    {!done && !all && sum > 0 && <footer>That’s what people usually pay. Tell me yours.</footer>}
  </div></div>;
}
