import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { REST } from '@/data/rests';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { Builder } from './builder/Builder';
import { GlobalSettings } from './GlobalSettings';
import { Overview } from './Overview';
import { usePlay } from './play';
import { WorkflowsList } from './WorkflowsList';

const PARTS = [{ id: 'workflows', label: 'Workflows' }, { id: 'overview', label: 'Overview' }, { id: 'global', label: 'Global Workflow Settings' }];

export function Automations() {
  const navigate = useNavigate(), { workflowId } = useParams<{ workflowId?: string }>(), [params] = useSearchParams();
  const workflow = useStore((s) => (workflowId ? s.workflows.find((w) => w.id === workflowId) : undefined));
  const rests = useStore((s) => String(s.prefs.find((p) => p.id === REST)?.value ?? ''));
  const [tab, setTab] = useTab('Automations', PARTS), [missing, setMissing] = useState(false);
  const open = (id: ID, part?: string) => navigate(`/automations/workflow/${id}${part ? `?part=${part}` : ''}`);

  useFocus(['workflow', 'run'], (id, kind) => { if (!id) return; if (kind === 'workflow') open(id); else { const r = useStore.getState().runs.find((x) => x.id === id); if (r) open(r.workflowId, 'history'); } });
  useEffect(() => { usePlay.setState({ open: workflow?.id ?? null }); return () => usePlay.setState({ open: null }); }, [workflow?.id]);
  // An address of one that's gone: back to the list, and it says so there. Not when another business was picked: that one has its own.
  const business = useStore((s) => s.demoRevision), was = useRef(business);
  useEffect(() => { if (was.current !== business) { was.current = business; setMissing(false); if (workflowId && !workflow) navigate('/automations', { replace: true }); return; } if (workflowId && !workflow) { setMissing(true); navigate('/automations', { replace: true }); } else if (workflow) setMissing(false); }, [workflowId, workflow, navigate, business]);

  return (
    <div className="h-full" data-tour="automations.page">
      {workflow ? <Builder key={workflow.id} workflow={workflow} first={params.get('part')} onBack={() => { setTab('workflows'); navigate('/automations'); }} />
        : tab === 'overview' ? <Overview onOpen={open} onList={() => setTab('workflows')} />
          : tab === 'global' ? <GlobalSettings key={rests} /> : <WorkflowsList onOpen={open} missing={missing} />}
    </div>
  );
}

export default Automations;
