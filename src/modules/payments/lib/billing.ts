import type { Account } from '@/types';
/** Where the money of card payments goes: always to the owner's own account at one of these. */
export const PROCESSORS = ['Stripe', 'PayPal', 'Square', 'Authorize.net', 'NMI', 'Adyen', 'Mercado Pago'];
export const processorOf = (a: Account) => a.billing?.processor ?? PROCESSORS[0];
export const BOOKS = ['QuickBooks', 'Xero', 'Wave'];
