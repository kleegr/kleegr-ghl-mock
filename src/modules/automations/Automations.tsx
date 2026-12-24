import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePagePath } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import type { Workflow } from '@/types';
import { WorkflowsList } from './WorkflowsList';
import { AutomationOverview } from './AutomationOverview';
import { WorkflowBuilder } from './WorkflowBuilder';

type ModuleView = 'workflows' | 'overview';
type ListTab = 'all' | 'review' | 'deleted';

const PARTS = [
  { id: 'workflows', label: 'Workflows' },
  { id: 'overview', label: 'Overview' },
];

/* ── main entry ─────────────────────────────────────────────── */

export function Automations() {
  const pushToast = useStore((s) => s.pushToast);
  const workflows = useStore((s) => s.workflows);
  const navigate = useNavigate();

  /* `/automations/workflow/:workflowId` deep-links straight into the builder.
     The open workflow is derived from the URL param (so reloads and shared
     links work and browser back/forward behave), while a blank/untitled
     workflow is ephemeral local state that lives at the plain `/automations`
     URL because it has no persistent id to link to. */
  const { workflowId } = useParams<{ workflowId?: string }>();
  const routed = workflowId ? workflows.find((w) => w.id === workflowId) ?? null : null;

  const [view, setView] = useState<ModuleView>('workflows');
  usePagePath('Automations', PARTS, view, (id) => setView(id as ModuleView));
  const [listTab, setListTab] = useState<ListTab>('all');
  const [blankWf, setBlankWf] = useState<Workflow | null>(null);

  /* URL param wins when present; otherwise fall back to an in-progress blank. */
  const openWf = workflowId ? routed : blankWf;
  const blank = !workflowId && blankWf !== null;

  /* Invalid / stale workflow id → bounce back to the list with a heads-up,
     rather than rendering a dead builder. */
  useEffect(() => {
    if (workflowId && !routed) {
      pushToast({
        title: 'Workflow not found',
        description: `We couldn't find that workflow, so here is the full list.`,
        variant: 'info',
      });
      navigate('/automations', { replace: true });
    }
  }, [workflowId, routed, navigate, pushToast]);

  const openWorkflow = (wf: Workflow) => {
    setBlankWf(null);
    navigate(`/automations/workflow/${wf.id}`);
  };

  const createBlank = () => {
    setBlankWf({
      id: `new-${Date.now()}`,
      name: 'Untitled Workflow',
      status: 'draft',
      enrolled: 0,
      trigger: '',
    });
    navigate('/automations');
  };

  const closeBuilder = () => {
    setBlankWf(null);
    navigate('/automations');
  };

  /* full-screen builder takes over the whole module surface */
  if (openWf) {
    return (
      <div className="h-full" data-tour="automations.page">
        <WorkflowBuilder wf={openWf} blank={blank} onBack={closeBuilder} />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col" data-tour="automations.page">
      <div className="flex-1 overflow-y-auto">
        {view === 'workflows' ? (
          <WorkflowsList
            tab={listTab}
            onTabChange={setListTab}
            onOpenWorkflow={openWorkflow}
            onCreateBlank={createBlank}
          />
        ) : (
          <AutomationOverview
            onNeedsReview={() => {
              setView('workflows');
              setListTab('review');
            }}
          />
        )}
      </div>
    </div>
  );
}

export default Automations;
