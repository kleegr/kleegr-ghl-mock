import './kinds';
import type { Command } from './types';
import { commands as screen } from './hands/screen';
import { commands as office } from './hands/office';
import { commands as more } from './hands/more';
import { commands as business } from './hands/business';
import { commands as people } from './hands/people';
import { commands as close } from './hands/close';
import { commands as tools } from '@/tools/commands';
import { commands as shows } from '@/shows/commands';
import { commands as know } from '@/know/commands';
import { commands as body } from '@/director/commands';

/* Every module brings its own commands in src/modules/<module>/commands.ts. One with the same name there wins over mine. */
export function collect(modules: Record<string, unknown> = {}): Command[] {
  const all = new Map<string, Command>(); for (const c of [...business, ...screen, ...office, ...more, ...people, ...close, ...tools, ...shows, ...know, ...body]) all.set(c.name, c);
  for (const m of Object.values(modules)) for (const c of (m as { commands?: Command[] })?.commands || []) all.set(c.name, c);
  return [...all.values()];
}
