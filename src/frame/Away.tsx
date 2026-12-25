/** Without internet the voice is away, and everything else goes on. The ball goes pale and one line says so, else he presses it and nothing happens. It comes back by itself. */
import { useEffect, useState } from 'react';
import { Place } from './Place';

interface Voice { get(): { away: boolean } }
export function Away() {
  const [away, setAway] = useState(false);
  useEffect(() => { const t = setInterval(() => setAway(!!(window as unknown as { klTalk?: Voice }).klTalk?.get().away), 700); return () => clearInterval(t); }, []);
  useEffect(() => { document.documentElement.classList.toggle('kl-away', away); return () => document.documentElement.classList.remove('kl-away'); }, [away]);
  return away ? <Place part="away" className="st-away" style={{ top: 1812, height: 60 }}><p role="status">My voice is back in a moment. Just touch.</p></Place> : null;
}
