/** What the AI can do with the inbox besides writing (assistant/hands): the calls and texts of today, and how fast an answer goes out. */
import type { Command } from '@/assistant/types';
import { deeper } from './more/commands';

export const commands: Command[] = [...deeper];
