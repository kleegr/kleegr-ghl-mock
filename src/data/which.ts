/**
 * Which Tasks and Tickets a visitor sees.
 *   true   the new ones: CRM > Tasks and CRM > Help desk. His pick, Dec 24, 7:23 PM.
 *   false  the two older pages, "Tasks / Projects" and "Tickets", in the menu under the line. As before.
 * One word turns it, nothing else. Both sides work on the same tasks and tickets, and the assistant's commands work on both.
 * With false, window.kleegrNew = true before the app starts shows the new ones without turning it.
 */
const NEW_TASKS_AND_HELP_DESK = true;

export const isFresh = (): boolean => NEW_TASKS_AND_HELP_DESK || !!(globalThis as { kleegrNew?: boolean }).kleegrNew;
