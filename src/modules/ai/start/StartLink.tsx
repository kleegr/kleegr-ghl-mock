import { Rocket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/primitives';

/** From the two lists of agents to the page to begin with. */
export function StartLink() { const go = useNavigate(); return <Button variant="secondary" className="!h-10 rounded-lg" data-tour="ai.start" onClick={() => go('/ai/templates?part=start')}><Rocket size={15} />Getting started</Button>; }
