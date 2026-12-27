/**
 * Every piece of the system that can go in and out, by its address: "dashboard/funnel",
 * "menu/marketing", "contact.tabs/notes". Pages put their pieces in here while they're
 * drawn (useParts, <Part>); what nobody put in is found on the screen itself (seen.ts).
 */
export type PartKind = 'menu entry' | 'page' | 'tab' | 'card' | 'section' | 'column' | 'field' | 'button' | 'line' | 'step' | 'list';

export interface PartInfo {
  /** "<place>/<key>" */
  id: string;
  /** Its usual name. */
  name: string;
  kind: PartKind;
  /** In plain words: "in the menu", "on the dashboard". */
  where: string;
  /** The address it stands on, when it's always the same one. */
  screen?: string;
  /** Can't go: the system would lose its way back. */
  fixed?: boolean;
}

const known = new Map<string, PartInfo>();
export const tellPart = (p: PartInfo) => { const was = known.get(p.id); if (!was || was.name !== p.name || was.where !== p.where) known.set(p.id, p); };
export const partById = (id: string): PartInfo | undefined => known.get(id);
export const allParts = (): PartInfo[] => [...known.values()];
export const placeOf = (id: string) => id.slice(0, id.indexOf('/'));
export const keyOf = (id: string) => id.slice(id.indexOf('/') + 1);
export const partId = (place: string, key: string) => `${place}/${key}`;
