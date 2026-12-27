/** What the AI can do with customers besides the first things (assistant/hands/office.ts): the deeper parts. */
import type { Command } from '@/assistant/types';
import { deeper } from './more/commands';
import './more/trash';
import './more/switches';

export const commands: Command[] = [...deeper];
