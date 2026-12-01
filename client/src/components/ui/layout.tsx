import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-accent mb-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase">{eyebrow}</p>
        )}
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="text-muted mt-1.5 max-w-2xl text-sm leading-relaxed">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('card', className)}>{children}</div>;
}

export function SectionTitle({ title, action, className }: { title: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-3 flex items-center justify-between gap-3', className)}>
      <h2 className="font-display text-[15px] font-semibold tracking-tight">{title}</h2>
      {action}
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="card group relative overflow-hidden p-4 sm:p-5">
      <div className="bg-accent/10 absolute -top-10 -right-10 size-28 rounded-full blur-2xl transition-opacity group-hover:opacity-80" />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-muted text-xs font-medium sm:text-[13px]">{label}</p>
        <span className="bg-accent/12 text-accent ring-accent/20 flex size-8 items-center justify-center rounded-lg ring-1 [&_svg]:size-4">
          {icon}
        </span>
      </div>
      <p className="font-display relative mt-2 text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{value}</p>
      {hint && <p className="text-subtle relative mt-1 text-xs">{hint}</p>}
    </div>
  );
}

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: { id: T; label: ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn('border-line -mx-4 flex gap-1 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          role="tab"
          type="button"
          aria-selected={t.id === value}
          onClick={() => onChange(t.id)}
          className={cn(
            'relative inline-flex h-10 shrink-0 items-center gap-2 px-3 text-sm font-medium transition-colors',
            t.id === value ? 'text-fg' : 'text-muted hover:text-fg',
          )}
        >
          {t.label}
          {t.count !== undefined && (
            <span className="bg-surface-3 text-muted rounded-full px-1.5 py-px text-[10px] tabular-nums">{t.count}</span>
          )}
          {t.id === value && <span className="bg-accent absolute inset-x-2 -bottom-px h-0.5 rounded-full" />}
        </button>
      ))}
    </div>
  );
}

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="divide-line divide-y text-sm">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:gap-4">
          <dt className="text-muted shrink-0 sm:w-40">{item.label}</dt>
          <dd className="min-w-0 break-words">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
