import { useStore } from './useStore';
import type { ID } from '@/types';

/** Nobody pays $342,000 by card: from ten thousand on it comes out of the bank. */
export const payWay = (id: ID): 'bank' | 'card' => ((useStore.getState().invoices.find((v) => v.id === id)?.total ?? 0) >= 10000 ? 'bank' : 'card');
