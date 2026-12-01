import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import type { Option } from '@nexus/shared';
import { cn } from '../../lib/cn';

/** Grupo de "chips" para seleção única ou múltipla. */
export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  multiple,
  max,
  label,
  size = 'md',
}: {
  options: readonly Option<T>[] | readonly Option[];
  value: T | T[];
  onChange: (v: never) => void;
  multiple?: boolean;
  max?: number;
  label?: string;
  size?: 'sm' | 'md';
}) {
  const selected = new Set(Array.isArray(value) ? value : [value]);
  const toggle = (id: T) => {
    if (multiple) {
      const list = Array.isArray(value) ? value : [];
      if (selected.has(id)) (onChange as (v: T[]) => void)(list.filter((v) => v !== id));
      else if (!max || list.length < max) (onChange as (v: T[]) => void)([...list, id]);
    } else (onChange as (v: T) => void)(id);
  };
  return (
    <div role={multiple ? 'group' : 'radiogroup'} aria-label={label} className="flex flex-wrap gap-2">
      {(options as readonly Option<T>[]).map((o) => {
        const active = selected.has(o.id);
        const disabled = !!(multiple && max && !active && selected.size >= max);
        return (
          <button
            key={o.id}
            type="button"
            role={multiple ? 'checkbox' : 'radio'}
            aria-checked={active}
            disabled={disabled}
            onClick={() => toggle(o.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border font-medium transition-all',
              size === 'sm' ? 'h-8 px-3 text-xs' : 'h-9 px-3.5 text-[13px]',
              active
                ? 'border-accent/60 bg-accent/12 text-fg shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_12%,transparent)]'
                : 'border-line bg-surface-2/60 text-muted hover:border-line-strong hover:text-fg',
              disabled && 'cursor-not-allowed opacity-40',
            )}
          >
            {o.hex && (
              <span className="size-3 rounded-full ring-1 ring-white/20" style={{ backgroundColor: o.hex }} aria-hidden />
            )}
            {active && multiple && <Check className="text-accent size-3.5" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Amostras de cor grandes (tom de pele, cabelo, olhos). */
export function SwatchGroup<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly Option<T>[] | readonly Option[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-2.5">
      {(options as readonly Option<T>[]).map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={cn(
              'group flex flex-col items-center gap-1.5 rounded-xl border p-2 transition-all',
              active ? 'border-accent/70 bg-accent/10' : 'border-line hover:border-line-strong hover:bg-surface-2',
            )}
          >
            <span
              className={cn(
                'relative size-9 rounded-full ring-2 transition-transform group-hover:scale-105',
                active ? 'ring-accent' : 'ring-white/10',
              )}
              style={{ backgroundColor: o.hex }}
            >
              {active && <Check className="absolute inset-0 m-auto size-4 text-white drop-shadow" />}
            </span>
            <span className={cn('text-center text-[11px] leading-tight', active ? 'text-fg' : 'text-muted')}>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Controle segmentado (poucas opções, seleção única). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { id: T; label: ReactNode; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('border-line bg-surface-2/60 inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border p-1', className)}
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={o.id === value}
          onClick={() => onChange(o.id)}
          className={cn(
            'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-all [&_svg]:size-3.5',
            o.id === value ? 'bg-surface text-fg shadow-sm ring-1 ring-line-strong' : 'text-muted hover:text-fg',
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
