import { useEffect, useState } from 'react';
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
import { Maps } from './Maps';
import { WorkflowsList } from './WorkflowsList';

const PARTS = [{ id: 'workflows', label: 'Workflows' }, { id: 'overview', label: 'Overview' }, { id: 'global', label: 'Global Workflow Settings' }, { id: 'maps', label: 'Workflow Maps' }];

/** The one that stood open last, and in which business. A new business draws the whole page anew, so it can't be kept inside. */
let stood: { id: ID; of: number } | undefined;

export function Automations() {
  const navigate = useNavigate(), { workflowId } = useParams<{ workflowId?: string }>(), [params] = useSearchParams();
  const workflow = useStore((s) => (workflowId ? s.workflows.find((w) => w.id === workflowId) : undefined));
  const rests = useStore((s) => String(s.prefs.find((p) => p.id === REST)?.value ?? ''));
  const [tab, setTab] = useTab('Automations', PARTS), [missing, setMissing] = useState(false);
  const open = (id: ID, part?: string) => navigate(`/automations/workflow/${id}${part ? `?part=${part}` : ''}`);

  useFocus(['workflow', 'run'], (id, kind) => { if (!id) return; if (kind === 'workflow') open(id); else { const r = useStore.getState().runs.find((x) => x.id === id); if (r) open(r.workflowId, 'history'); } });
  useEffect(() => { usePlay.setState({ open: workflow?.id ?? null }); return () => usePlay.setState({ open: null }); }, [workflow?.id]);
  // An address of one that's gone: back to the list, and it says so there. Not when another business was picked: that one has its own.
  const business = useStore((s) => s.demoRevision);
  useEffect(() => { setMissing(false); }, [business]);
  useEffect(() => { if (workflow) { stood = { id: workflow.id, of: business }; setMissing(false); } else if (workflowId) { setMissing(!(stood?.id === workflowId && stood.of !== business)); navigate('/automations', { replace: true }); } }, [workflowId, workflow, navigate, business]);

  return (
    <div className="h-full" data-tour="automations.page">
      {workflow ? <Builder key={workflow.id} workflow={workflow} first={params.get('part')} onBack={() => { setTab('workflows'); navigate('/automations'); }} onMaps={() => { setTab('maps'); navigate('/automations?tab=maps'); }} />
        : tab === 'overview' ? <Overview onOpen={open} onList={() => setTab('workflows')} />
          : tab === 'global' ? <GlobalSettings key={rests} /> : tab === 'maps' ? <Maps onOpen={open} onBack={() => setTab('workflows')} /> : <WorkflowsList onOpen={open} onMaps={() => setTab('maps')} missing={missing} />}
    </div>
  );
}

export default Automations;
