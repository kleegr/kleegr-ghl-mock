import type { Account, Payment } from '@/types';
/** Where the money of card payments goes: always to the owner's own account at one of these. */
export const PROCESSORS = ['Stripe', 'PayPal', 'Square', 'Authorize.net', 'NMI', 'Adyen', 'Mercado Pago'];
/** What each one is, for its card on Payment Integrations. */
export const ABOUT: Record<string, { line: string; color: string; sign: string }> = {
  Stripe: { line: 'Cards, bank payments and wallets on invoices, payment links and your store. Repeating payments too.', color: '#635bff', sign: 'S' },
  PayPal: { line: 'Your customers pay with their PayPal account or a card.', color: '#003087', sign: 'P' },
  Square: { line: 'The same Square account as at your counter, now also for invoices and links.', color: '#101828', sign: 'Sq' },
  'Authorize.net': { line: 'Cards over the merchant account you have already at your bank.', color: '#1f4e79', sign: 'A' },
  NMI: { line: 'Cards over your own merchant account, with the rates you agreed on.', color: '#0e7490', sign: 'N' },
  Adyen: { line: 'Cards and local ways to pay, for bigger businesses.', color: '#0a8a42', sign: 'Ad' },
  'Mercado Pago': { line: 'Cards and cash payments for customers in Latin America.', color: '#0284c7', sign: 'M' },
};
/** What stands behind "Search For More": less usual, but they can be tied in. */
export const MORE: { name: string; line: string; color: string; sign: string }[] = [{ name: 'Razorpay', line: 'Cards and bank payments for customers in India.', color: '#0c2451', sign: 'R' }, { name: 'Mollie', line: 'Cards and local ways to pay in Europe.', color: '#101828', sign: 'Mo' }, { name: 'GoCardless', line: 'Straight from the bank account, for bills that come every month.', color: '#14532d', sign: 'G' }, { name: 'Paystack', line: 'Cards and bank payments in Africa.', color: '#0891b2', sign: 'Ps' }, { name: 'Elavon', line: 'Cards over the merchant account at your bank.', color: '#1d4ed8', sign: 'E' }];
MORE.forEach((x) => { ABOUT[x.name] = x; });
export const connectedOf = (a: Account): string[] => a.billing?.connected ?? [a.billing?.processor ?? PROCESSORS[0]];
/** The one new card payments go to. */
export const processorOf = (a: Account) => { const l = connectedOf(a); return a.billing?.processor && l.includes(a.billing.processor) ? a.billing.processor : l[0] ?? ''; };
/** Can customers pay by card at all? */
export const cardsOn = (a: Account) => connectedOf(a).length > 0;
export const HANDS: { id: Extract<Payment['how'], 'cash' | 'check' | 'bank'>; label: string; line: string }[] = [{ id: 'cash', label: 'Cash', line: 'You get it in the hand and mark the invoice paid.' }, { id: 'check', label: 'Check', line: 'You mark the invoice paid when it comes.' }, { id: 'bank', label: 'Bank transfer', line: 'Goes right to your bank. You mark it when it\'s there.' }];
export const byHand = (a: Account) => a.billing?.byHand ?? HANDS.map((h) => h.id);
export const BOOKS = ['QuickBooks', 'Xero', 'Wave'];
/** What goes over to each by itself, the way it stands in the list of programs (data/industries/connects.json). */
export const GOES: Record<string, string> = { QuickBooks: 'every bill goes over by itself, and what gets paid on it here', Xero: 'every bill goes over by itself, and his customers come in from there', Wave: 'every bill goes over by itself, and that it got paid he marks in Wave' };
