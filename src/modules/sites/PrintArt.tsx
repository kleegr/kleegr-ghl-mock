/** What his words look like on a shirt, a mug, a cap or a bag. `spec`: "shirt|#ffffff|The words". */
import { onColor } from '@/modules/payments/lib/words';

export function PrintArt({ spec, height, ink }: { spec: string; height: number; ink: string }) {
  const [blank = 'shirt', color = '#ffffff', words = ''] = spec.split('|'), dark = onColor(color) === '#ffffff' || onColor(color) === '#fff', paint = dark ? '#ffffff' : ink, edge = dark ? 'rgba(255,255,255,.25)' : '#cbd2dc';
  const parts = words.split(/\s+/), rows = parts.reduce<string[]>((l, w) => (l.length && `${l[l.length - 1]} ${w}`.length <= (blank === 'cap' ? 14 : 12) ? [...l.slice(0, -1), `${l[l.length - 1]} ${w}`] : [...l, w]), []).slice(0, 3), long = Math.max(4, ...rows.map((r) => r.length)), at = { shirt: [100, 92, 62], sweat: [100, 96, 62], mug: [88, 104, 74], cap: [100, 84, 62], tote: [100, 122, 80] }[blank] ?? [100, 92, 62], size = Math.min(22, (at[2] * 1.75) / long);
  const body = blank === 'mug' ? <><path d="M142 72h16a20 20 0 0 1 20 20v18a20 20 0 0 1-20 20h-16" fill="none" stroke={color} strokeWidth="12" /><path d="M142 72h16a20 20 0 0 1 20 20v18a20 20 0 0 1-20 20h-16" fill="none" stroke={edge} strokeWidth="1.5" /><rect x="34" y="52" width="110" height="104" rx="12" fill={color} stroke={edge} strokeWidth="1.5" /></>
    : blank === 'cap' ? <><path d="M42 112a58 58 0 0 1 116 0Z" fill={color} stroke={edge} strokeWidth="1.5" /><path d="M36 112h128c18 4 24 12 20 18-40-10-108-10-148 2-6-6-8-14 0-20Z" fill={color} stroke={edge} strokeWidth="1.5" /></>
    : blank === 'tote' ? <><path d="M76 74V48a24 24 0 0 1 48 0v26" fill="none" stroke={edge} strokeWidth="6" /><path d="M50 70h100l8 104H42Z" fill={color} stroke={edge} strokeWidth="1.5" /></>
    : <><path d={blank === 'sweat' ? 'M70 34 30 56 16 142l24 5 10-52v83h100V95l10 52 24-5-14-86-40-22c-6 12-54 12-60 0Z' : 'M70 34 26 58l14 36 14-6v90h92V88l14 6 14-36-44-24c-6 14-54 14-60 0Z'} fill={color} stroke={edge} strokeWidth="1.5" />{blank === 'sweat' && <path d="M50 168h100" stroke={edge} strokeWidth="1.5" />}</>;
  return (
    <span className="grid w-full place-items-center overflow-hidden rounded-xl bg-[#eef1f5]" style={{ height }} role="img" aria-label={`${words} on it`}>
      <svg viewBox="0 0 200 200" style={{ height: height - 8 }} className="max-w-full drop-shadow-md">{body}{rows.map((r, i) => <text key={i} x={at[0]} y={at[1] + i * (size + 3) - ((rows.length - 1) * (size + 3)) / 2 + size / 3} textAnchor="middle" fontSize={size} fontWeight="700" fill={paint} fontFamily="Inter, sans-serif">{r}</text>)}</svg>
    </span>
  );
}
