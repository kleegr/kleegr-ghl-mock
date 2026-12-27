/** The whole glass, 1080 wide in its own units on every device. Fingers go through where nothing is: give what can be pressed `pointer-events: auto`. */
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
export function Stage({ children, className, back, style }: { children: ReactNode; className?: string; /** Under Kleegr. */ back?: boolean; style?: CSSProperties }) {
  const [k, set] = useState(1); useEffect(() => { const f = () => set(parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1); f(); const t = setTimeout(f, 300); addEventListener('resize', f); return () => { clearTimeout(t); removeEventListener('resize', f); }; }, []);
  return createPortal(<div className={className} style={{ position: 'fixed', top: 0, left: 'var(--fr-x,0px)', width: 1080, height: innerHeight / k, zoom: 'var(--fr-k)', zIndex: back ? 0 : 2147482540, pointerEvents: 'none', fontFamily: 'Inter,"Segoe UI",system-ui,sans-serif', userSelect: 'none', ...style }}>{children}</div>, document.documentElement);
}
