/** What a filled-in form costs. */
import type { FormDef, ID } from '@/types';

type Values = Record<ID, string>;
/** What was picked with a price on it, "Drain cleaning ($120)", and a fixed amount. */
export const billOf = (form: Pick<FormDef, 'fields'>, v: Values) => form.fields.flatMap((f) => (f.look === 'sell' ? (v[f.id] ?? '').split(', ').map((o) => o.match(/^(.*) \(\$([\d.,]+)\)$/)).filter((m): m is RegExpMatchArray => !!m).map((m) => ({ name: m[1], unitPrice: Number(m[2].replace(/,/g, '')) })) : f.look === 'pay' && v[f.id] ? [{ name: f.name, unitPrice: Number(v[f.id].replace(/[^\d.]/g, '')) || 0 }] : [])).filter((x) => x.unitPrice > 0);
