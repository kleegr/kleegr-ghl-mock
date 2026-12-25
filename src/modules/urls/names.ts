/** Internet addresses one can buy here. Made up, always the same for the same word: the page and the AI's order both ask here. */
import { roll } from '@/data/rand';

const ENDS: [string, number][] = [['com', 14], ['net', 16], ['org', 13], ['co', 32], ['shop', 9], ['us', 11]];
export const plain = (w: string) => w.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '');
/** Which addresses are free, and what one costs a year. Made up, always the same for the same word. */
export const free = (w: string) => { const [n, end] = [plain(w).replace(/\.\w+$/, '').replace(/[^a-z0-9-]/g, ''), /\.(\w+)$/.exec(plain(w))?.[1]]; if (n.length < 2) return []; return [...ENDS].sort((a, b) => (b[0] === end ? 1 : 0) - (a[0] === end ? 1 : 0)).map(([e, price]) => ({ name: `${n}.${e}`, price, free: roll(`${n}.${e}`) > (n.length > 9 ? 0.12 : 0.45) })); };
