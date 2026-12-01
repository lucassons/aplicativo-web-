/** Junta classes condicionalmente (substituto mínimo de "clsx"). */
export function cn(...values: (string | false | null | undefined | 0)[]): string {
  return values.filter(Boolean).join(' ');
}
