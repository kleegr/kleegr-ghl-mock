import type { Account, Product } from '@/types';
import { host, slug } from './words';
/** A product to hand over has a page to buy it unless it was switched off, a service gets one when somebody makes it. */
export const hasLink = (p: Product) => p.link === true || (p.link === undefined && p.kind === 'product' && p.price > 0);
export const linkOf = (a: Account, p: Product) => `${host(a.website)}/buy/${slug(p.name)}`;
