import type { ReactNode } from 'react';
import { usePagePath, type PathTab } from './useShell';

export type ModuleHeaderTab = PathTab;

export interface ModuleHeaderProps {
  title: string;
  subtitle?: string;
  tabs?: ModuleHeaderTab[];
  activeTab?: string;
  onTabChange?: (id: string) => void;
  actions?: ReactNode;
  className?: string;
  'data-tour'?: string;
}

/**
 * Today's Kleegr has no band with a title and tabs on top of a page: they stand
 * in the path in the top bar and in the menu's second column. So this shows
 * nothing itself, it only tells the top bar. New pages: call `usePagePath`.
 */
export function ModuleHeader({ title, tabs = [], activeTab, onTabChange, 'data-tour': dataTour }: ModuleHeaderProps) {
  usePagePath(title, tabs, activeTab ?? null, onTabChange);
  return <h1 className="sr-only" data-tour={dataTour}>{title}</h1>;
}
