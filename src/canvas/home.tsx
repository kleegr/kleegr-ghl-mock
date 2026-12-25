import { createContext, useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/** Where windows and menus of this page open. In a cut out piece that's the piece's own page, so they come up in it and just as big. */
export const Home = createContext<HTMLElement | null>(null);
/** Instead of createPortal(..., document.body): return out(<div ...>). */
export const out = (children: ReactNode) => <Out>{children}</Out>;
export function Out({ children }: { children: ReactNode }) { const home = useContext(Home); return createPortal(children, home ?? document.body); }
