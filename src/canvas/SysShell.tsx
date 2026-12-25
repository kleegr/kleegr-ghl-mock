/** The page of the real Kleegr while it is the picture (system.ts). Its menu and its bar are the real ones (components/shell), nothing in here changes how a page looks. */
import type { ReactNode } from 'react';
import { BuiltList } from './Foot';
import { canvas, useCanvas } from './state';

export const SysPage = ({ children }: { children: ReactNode }) => <>{children}<BuiltList /></>;
/** His finger is on it: "it's real, touch it" has done its work. */
export const pressed = (e: React.PointerEvent) => { if (!e.isTrusted) return; const b = (e.target as Element).closest('button,a,[role=button],[data-id],input,textarea'), what = (b?.getAttribute('aria-label') || (b as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 80), at = useCanvas.getState().stands.find((x) => x.where === 'big')?.name ?? 'whole'; canvas.finger(at, what); };
