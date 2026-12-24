import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePagePath, type PathTab } from '@/components/shell/useShell';

/** A page with parts: its name and the parts stand in the path on top, `?tab=jobs` in the address opens one, also at the first draw. */
export function useTab(title: string, tabs: PathTab[], first = tabs[0]?.id ?? '') {
  const [params] = useSearchParams(), asked = params.get('tab');
  const [tab, setTab] = useState(asked && tabs.some((t) => t.id === asked) ? asked : first);
  usePagePath(title, tabs, tab, setTab);
  return [tab, setTab] as const;
}
