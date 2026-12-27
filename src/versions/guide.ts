/** Who shows things right now: the living light, or what a version puts in its place. The director and the page call only this. */
import { light, type Light } from '@/light';
let now: Light = light;
export const guide = { get now(): Light { return now; }, use(g?: Light): void { now = g ?? light; } };
