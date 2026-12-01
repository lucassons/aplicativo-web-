/**
 * Limitador simples em memória para tentativas de login.
 * Suficiente para uma instância única; para múltiplas instâncias use um
 * armazenamento compartilhado (ex.: Redis).
 */
export class FailureLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly maxFailures: number,
    private readonly windowMs: number,
  ) {}

  private entry(key: string, now: number) {
    const current = this.hits.get(key);
    if (!current || current.resetAt <= now) return null;
    return current;
  }

  /** Retorna os segundos restantes de bloqueio, ou 0 se liberado. */
  blockedFor(key: string, now = Date.now()): number {
    const e = this.entry(key, now);
    if (!e || e.count < this.maxFailures) return 0;
    return Math.ceil((e.resetAt - now) / 1000);
  }

  fail(key: string, now = Date.now()): void {
    const e = this.entry(key, now);
    if (e) e.count += 1;
    else this.hits.set(key, { count: 1, resetAt: now + this.windowMs });
    if (this.hits.size > 10_000) this.prune(now);
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  private prune(now: number): void {
    for (const [key, value] of this.hits) if (value.resetAt <= now) this.hits.delete(key);
  }
}
