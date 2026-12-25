/**
 * Which Tasks and Tickets a visitor sees.
 *   false  Kleegr's own two pages, "Tasks / Projects" and "Tickets", in the menu under the line. As until now.
 *   true   the new ones: CRM > Tasks and CRM > Help desk.
 * One word turns it, nothing else. Both sides work on the same tasks and tickets, and the assistant's commands work on both.
 * To look at the new ones without turning it: set window.kleegrNew = true before the app starts.
 */
const NEW_TASKS_AND_HELP_DESK = false;

export const isFresh = (): boolean => NEW_TASKS_AND_HELP_DESK || !!(globalThis as { kleegrNew?: boolean }).kleegrNew;
