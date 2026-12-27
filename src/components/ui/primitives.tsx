/**
 * primitives.tsx — Kleegr GHL Mock shared UI components.
 *
 * Exports: PageHeader, Button, Badge, Card, CardHeader, Avatar, EmptyState, Tabs.
 *
 * Design rules:
 *  - Tailwind utility classes only; tokens from tailwind.config.js (brand, ink,
 *    surface, line, good, warn, bad, sidebar).
 *  - No external component libraries.
 *  - No real backend/API behavior — this is a demo-mode UI layer.
 *  - Every component is data-tour-friendly (accepts data-* pass-through).
 */

import React from 'react';
import { cx } from '@/utils';

/* ─────────────────────────────────────────────
   PageHeader
   ───────────────────────────────────────────── */

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Standard page header used at the top of every module view.
 * Matches GHL's sub-account top-of-page pattern: title + optional subtitle on
 * the left, optional action buttons on the right.
 */
export function PageHeader({ title, subtitle, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cx(
        'flex flex-wrap items-start justify-between gap-4 bg-surface px-6 pb-4 pt-5',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-lg font-semibold leading-7 text-ink">{title}</h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Button
   ───────────────────────────────────────────── */

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const BTN_BASE =
  'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-semibold leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:pointer-events-none';

const BTN_VARIANT: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'border border-brand bg-brand text-brand-fg shadow-xs hover:border-brand-link hover:bg-brand-link disabled:border-brand-off disabled:bg-brand-off',
  secondary:
    'border border-line-strong bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken disabled:text-ink-subtle',
  ghost:
    'text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:text-ink-subtle',
  danger:
    'border border-bad bg-bad text-white shadow-xs hover:bg-bad/90 disabled:opacity-50',
};

const BTN_SIZE: Record<NonNullable<ButtonProps['size']>, string> = {
  xs: 'h-7  rounded    px-2   text-xs',
  sm: 'h-8  rounded    px-2.5 text-[13px]',
  md: 'h-9  rounded-md px-3.5 text-sm',
  lg: 'h-10 rounded-lg px-4   text-sm',
};

/**
 * Primary interactive control. Defaults to `variant="primary"` and
 * `size="md"`. All native button attributes are forwarded.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      className,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cx(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className)}
        {...rest}
      >
        {loading ? (
          <>
            <Spinner size={size} />
            {children}
          </>
        ) : (
          children
        )}
      </button>
    );
  },
);

/** Tiny inline spinner used by Button when loading=true. Not exported standalone. */
function Spinner({ size }: { size: ButtonProps['size'] }) {
  const dim = size === 'xs' || size === 'sm' ? 12 : 14;
  return (
    <svg
      className="animate-spin"
      width={dim}
      height={dim}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden
    >
      <circle cx={12} cy={12} r={9} strokeOpacity={0.25} />
      <path d="M12 3a9 9 0 0 1 9 9" />
    </svg>
  );
}

/* ─────────────────────────────────────────────
   Badge
   ───────────────────────────────────────────── */

export interface BadgeProps {
  tone?: 'good' | 'bad' | 'warn' | 'neutral' | 'brand';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

const BADGE_TONE: Record<NonNullable<BadgeProps['tone']>, string> = {
  good:    'bg-good-soft  text-good',
  bad:     'bg-bad-soft   text-bad',
  warn:    'bg-warn-soft  text-warn',
  brand:   'bg-brand-soft text-brand-link',
  neutral: 'bg-[#f2f4f7]  text-ink-muted',
};

/**
 * Compact status/label chip. Tone maps to semantic color pairs from the
 * Kleegr token set (green=good, red=bad, amber=warn, blue=brand, grey=neutral).
 */
export function Badge({ tone = 'neutral', size = 'sm', children, className }: BadgeProps) {
  return (
    <span
      className={cx(
        'inline-flex items-center whitespace-nowrap rounded-full font-medium capitalize',
        size === 'sm' ? 'h-[22px] px-2 text-xs' : 'h-6 px-2 text-[13px]',
        BADGE_TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ─────────────────────────────────────────────
   Card
   ───────────────────────────────────────────── */

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  /** Forward a data-tour attribute or other HTML div attributes. */
  [key: `data-${string}`]: string | undefined;
}

/**
 * Content surface — a white rounded card with a subtle shadow.
 * Matches the GHL "tile" visual language used across dashboards, pipelines,
 * and module detail views.
 */
export function Card({ children, className, ...rest }: CardProps) {
  return (
    <div
      className={cx(
        'rounded-lg border border-line bg-surface shadow-card',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────
   CardHeader
   ───────────────────────────────────────────── */

export interface CardHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  className?: string;
}

/**
 * Standard header row inside a Card — title + optional subtitle + optional
 * right-side actions. Used by Reporting and other chart cards.
 */
export function CardHeader({ title, subtitle, actions, className }: CardHeaderProps) {
  return (
    <div
      className={cx(
        'flex items-start justify-between gap-3 border-b border-line px-4 py-3.5',
        className,
      )}
    >
      <div>
        <p className="text-base font-semibold leading-6 text-ink">{title}</p>
        {subtitle && (
          <p className="text-xs text-ink-gray">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Avatar
   ───────────────────────────────────────────── */

export interface AvatarProps {
  /** Display name — used to derive initials when src is absent. */
  name?: string;
  /** Optional image URL. Falls back to initials on error. */
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  /** The paler colors of the contacts list. */
  quiet?: boolean;
}

const AVATAR_SIZE: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-6  w-6  text-[10px]',
  sm: 'h-8  w-8  text-xs',
  md: 'h-9  w-9  text-[13px]',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-16 w-16 text-xl',
};

/** The soft colors behind initials, as Kleegr has them. */
const QUIET_PALETTE = ['#e3e2e0', '#ffe2dd', '#fadec9', '#fdecc8', '#dbeddb', '#d3e5ef', '#e8deee', '#f5e0e9'];
const QUIET_WORDS = ['#32302c', '#5d1715', '#49290e', '#402c1b', '#1c3829', '#183347', '#412454', '#4c2337'];
const AVATAR_PALETTE = ['#b2ddff', '#ffd6ae', '#d0f8ab', '#a5f0fc', '#d1e0ff', '#fcceee', '#d9d6fe', '#fee4e2', '#d1fadf'];

function avatarInitials(name?: string): string {
  if (!name) return '?'; if (!/\p{L}/u.test(name)) return '#'; /* only a number so far */
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0]?.toUpperCase() ?? '?';
  return ((parts[0][0] ?? '') + (parts[1][0] ?? '')).toUpperCase();
}

export function avatarColor(name?: string, palette = AVATAR_PALETTE): string {
  if (!name) return palette[4];
  let n = 0;
  for (const c of name) n = (n * 31 + c.charCodeAt(0)) >>> 0;
  return palette[n % palette.length];
}

/**
 * Circular avatar — shows a photo when `src` is provided, otherwise renders
 * colored initials derived from `name`. Never shows broken img icons.
 */
export function Avatar({ name, src, size = 'md', quiet, className }: AvatarProps) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const showInitials = !src || imgFailed;

  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-medium text-ink-muted',
        AVATAR_SIZE[size],
        className,
      )}
      style={showInitials ? { backgroundColor: avatarColor(name, quiet ? QUIET_PALETTE : undefined), color: quiet ? avatarColor(name, QUIET_WORDS) : undefined } : undefined}
      aria-label={name}
    >
      {showInitials ? (
        avatarInitials(name)
      ) : (
        <img
          src={src}
          alt={name ?? ''}
          className="h-full w-full rounded-full object-cover"
          onError={() => setImgFailed(true)}
        />
      )}
    </span>
  );
}

/* ─────────────────────────────────────────────
   EmptyState
   ───────────────────────────────────────────── */

export interface EmptyStateProps {
  /** Optional icon element (e.g. a lucide icon at size 32). */
  icon?: React.ReactNode;
  title: string;
  body?: string;
  /** Optional CTA — usually a <Button>. */
  action?: React.ReactNode;
  className?: string;
}

/**
 * Centered empty-state block for tables, lists, and modules with no data.
 * Renders an optional icon, title, explanatory body, and a call-to-action.
 */
export function EmptyState({ icon, title, body, action, className }: EmptyStateProps) {
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center gap-3 px-4 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand [&>svg]:h-5 [&>svg]:w-5">
          {icon}
        </span>
      )}
      <div>
        <p className="text-base font-semibold text-ink">{title}</p>
        {body && <p className="mt-1 max-w-sm text-sm text-ink-gray">{body}</p>}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Tabs
   ───────────────────────────────────────────── */

export interface TabItem {
  id: string;
  label: string;
  /** Optional badge count displayed next to the label. */
  count?: number;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  /** 'underline' (default) matches GHL's module-level tab style.
   *  'pill' is useful for filter chips inside a module. */
  variant?: 'underline' | 'pill';
  className?: string;
}

/**
 * Horizontal tab bar. Two visual variants:
 * - `underline` — GHL-style nav tabs with an active underline (default).
 * - `pill` — compact filter pills, useful inside cards.
 *
 * The active state is fully controlled — supply `active` + `onChange`.
 */
export function Tabs({ tabs, active, onChange, variant = 'underline', className }: TabsProps) {
  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        aria-label="tabs"
        className={cx('flex items-center gap-1 rounded-lg bg-[#f2f4f7] p-1', className)}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === active}
            aria-disabled={tab.disabled}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={cx(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors',
              tab.id === active
                ? 'bg-surface text-ink shadow-card'
                : 'text-ink-muted hover:text-ink disabled:pointer-events-none disabled:opacity-40',
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cx(
                  'rounded-full px-1.5 text-xs font-medium',
                  tab.id === active ? 'bg-brand-soft text-brand-link' : 'bg-line text-ink-gray',
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  // underline (default)
  return (
    <div
      role="tablist"
      aria-label="tabs"
      className={cx('no-bar flex items-end gap-5 overflow-x-auto border-b border-line', className)}
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={tab.id === active}
          aria-disabled={tab.disabled}
          disabled={tab.disabled}
          onClick={() => !tab.disabled && onChange(tab.id)}
          className={cx(
            'relative -mb-px inline-flex shrink-0 items-center gap-1.5 border-b-2 px-1 py-2 text-sm transition-colors',
            tab.id === active
              ? 'border-brand font-semibold text-brand-link'
              : 'border-transparent font-medium text-ink-muted hover:text-ink disabled:pointer-events-none disabled:opacity-40',
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span
              className={cx(
                'rounded-full px-1.5 text-xs font-medium',
                tab.id === active ? 'bg-brand-soft text-brand-link' : 'bg-[#f2f4f7] text-ink-gray',
              )}
            >
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
