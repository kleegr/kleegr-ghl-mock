/** What the AI can do with the inbox besides writing (assistant/hands): whose talks stand there, the calls and texts of today, the team's own chat, and how fast an answer goes out. */
import type { Command } from '@/assistant/types';
import { deeper } from './more/commands';
import { inboxCommands } from './more/inboxCommands';
import { penCommands } from './more/pen.commands';

export const commands: Command[] = [...penCommands, ...deeper, ...inboxCommands];
