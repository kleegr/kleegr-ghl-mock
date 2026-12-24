/** Always the same "random" number for the same key, so a record keeps its place when the business around it changes. */
export function roll(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
export const int = (key: string, min: number, max: number) => min + Math.floor(roll(key) * (max - min + 1));
export const pick = <T,>(key: string, list: readonly T[]): T => list[Math.floor(roll(key) * list.length)];
export const chance = (key: string, p: number) => roll(key) < p;
