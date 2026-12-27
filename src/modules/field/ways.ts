/** What a request can become. The page, the pieces and the AI take the same ways. */
import type { Estimate, FocusKind, FieldRequest, ID, Job } from '@/types';
import { act } from './useField';

/** A price in writing out of what he asked for. The estimate knows the request, and the request knows the estimate. */
export function estimateOf(r: FieldRequest): Estimate {
  const s = act(), of = (id: ID) => s.products.find((p) => p.id === id), l = [...r.serviceIds, ...(r.goodIds ?? [])].map((id) => ({ productId: id, name: of(id)?.name ?? r.title, unitPrice: of(id)?.price ?? 0 }));
  return s.addEstimate({ contactId: r.contactId, name: r.title, requestId: r.id, items: (l.length ? l : [{ productId: '', name: r.title, unitPrice: 0 }]).map((x, i) => (i ? x : { ...x, ...(r.about?.trim() ? { about: r.about.trim() } : {}), ...(r.photos?.length ? { photos: r.photos } : {}) })) }); // his words and his pictures come along
}
/** Where a visit belongs: its job, or the request somebody comes to look at. */
export const homeOf = (j: Job): [string, [FocusKind, ID]] => (j.siteOf ? ['/field-services/requests', ['request', j.siteOf]] : ['/field-services/jobs', ['job', j.id]]);
