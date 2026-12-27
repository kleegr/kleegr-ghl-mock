import { stepsOut } from '@/people/role';

/** In the middle of a call: are these words for the helper at the screen, and not for whoever is on the line? "Show me the calendar" is, "send somebody today" and "how much is it?" aren't. */
const ORDER = /^\W*(?:(?:ok(?:ay)?|now|and|please|wait|kleegr|hey)[, ]+)*(?:show|open|go to|build|create|delete|remove|turn|switch|undo|take back|find|search|write to|text|email|whatsapp|invoice|add|raise|lower|rename|assign|tag|make (?:me|a|an|the)|move (?!(?:it|me|my)\b)|send (?!(?:me|us|somebody|someone|a (?:guy|man|person)|over|out)\b)|call (?!(?:me|us|back)\b))\b/i;
/** Questions only the helper can answer. */ const ABOUT = /\b(?:kleegr|this (?:screen|system|program|demo)|does (?:it|the ai) (?:also|write|book|speak|work)|can the ai)\b/i;
export const forHelper = (w: string): boolean => !!stepsOut(w) || ORDER.test(w) || ABOUT.test(w);
