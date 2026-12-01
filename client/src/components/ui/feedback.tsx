import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      role="status"
      aria-label="Carregando"
      className={cn('inline-block size-5 rounded-full border-2 border-current border-r-transparent', className)}
      style={{ animation: 'spin 0.7s linear infinite' }}
    />
  );
}

export function PageLoader({ label = 'Carregando…' }: { label?: string }) {
  return (
    <div className="text-muted flex min-h-[40vh] flex-col items-center justify-center gap-3 text-sm">
      <Spinner className="text-accent size-6" />
      {label}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'border-line flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <div className="bg-accent/10 text-accent ring-accent/20 mb-4 flex size-14 items-center justify-center rounded-2xl ring-1 [&_svg]:size-6">
        {icon}
      </div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      {description && <p className="text-muted mt-1.5 max-w-sm text-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="border-danger/25 bg-danger/5 rounded-2xl border p-6 text-center text-sm">
      <p className="text-danger font-medium">Não foi possível carregar.</p>
      <p className="text-muted mt-1">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="text-accent mt-3 font-medium hover:underline">
          Tentar novamente
        </button>
      )}
    </div>
  );
}

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'violet';
const tones: Record<BadgeTone, string> = {
  neutral: 'bg-surface-3 text-muted ring-line',
  accent: 'bg-accent/12 text-accent ring-accent/25',
  success: 'bg-success/12 text-success ring-success/25',
  warning: 'bg-warning/12 text-warning ring-warning/25',
  danger: 'bg-danger/12 text-danger ring-danger/25',
  violet: 'bg-violet-500/12 text-violet-400 ring-violet-500/25',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ring-inset whitespace-nowrap',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const statusTone: Record<string, BadgeTone> = {
  draft: 'neutral',
  in_production: 'warning',
  done: 'success',
  archived: 'neutral',
  planned: 'accent',
  published: 'success',
  ended: 'neutral',
  active: 'success',
  running: 'warning',
  succeeded: 'success',
  failed: 'danger',
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <Badge tone={statusTone[status] ?? 'neutral'}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}

export function Notice({
  tone = 'accent',
  icon,
  title,
  children,
  action,
  className,
}: {
  tone?: 'accent' | 'warning' | 'danger';
  icon?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl border p-4 text-sm sm:flex-row sm:items-center',
        tone === 'accent' && 'border-accent/25 bg-accent/[0.07]',
        tone === 'warning' && 'border-warning/25 bg-warning/[0.07]',
        tone === 'danger' && 'border-danger/25 bg-danger/[0.07]',
        className,
      )}
    >
      {icon && (
        <div
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4',
            tone === 'accent' && 'bg-accent/15 text-accent',
            tone === 'warning' && 'bg-warning/15 text-warning',
            tone === 'danger' && 'bg-danger/15 text-danger',
          )}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-muted mt-0.5 leading-relaxed">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
