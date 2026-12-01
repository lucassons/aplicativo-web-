import type { AppConfig } from '../config';
import { AppError } from '../lib/errors';
import { hashPassword, randomToken, safeEqual, sha256, verifyPassword } from '../lib/passwords';
import type { SessionsRepository } from '../repositories/sessions';
import type { UsersRepository } from '../repositories/users';

export interface AuthenticatedUser {
  id: string;
  username: string;
  sessionHash: string;
}

const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60 * 1000;

/**
 * Autenticação do proprietário (conta única).
 *
 * - Senha com hash scrypt no banco (nunca em código).
 * - Sessão = token aleatório de 256 bits em cookie HttpOnly; no banco fica só o SHA-256.
 * - Limite de tentativas de login por IP.
 * - Primeiro acesso pela web exige OWNER_SETUP_TOKEN (definido no servidor).
 */
export class AuthService {
  private failures = new Map<string, { count: number; first: number; lockedUntil: number }>();
  private dummyHash: Promise<string> | null = null;

  constructor(
    private readonly users: UsersRepository,
    private readonly sessions: SessionsRepository,
    private readonly config: AppConfig,
  ) {}

  get ttlMs(): number {
    return this.config.sessionTtlDays * 24 * 60 * 60 * 1000;
  }

  setupRequired(): boolean {
    return this.users.countOwners() === 0;
  }

  async setup(input: { setupToken: string; username: string; password: string }, ip: string, userAgent: string) {
    this.assertNotLocked(ip);
    if (!this.setupRequired()) throw new AppError(409, 'SETUP_DONE', 'A conta do proprietário já foi criada.');
    if (!this.config.ownerSetupToken) {
      throw new AppError(
        403,
        'SETUP_DISABLED',
        'Configuração pela web desativada: defina OWNER_SETUP_TOKEN no servidor ou use "npm run owner:reset".',
      );
    }
    if (!safeEqual(input.setupToken, this.config.ownerSetupToken)) {
      this.registerFailure(ip);
      throw new AppError(401, 'INVALID_SETUP_TOKEN', 'Token de configuração inválido.');
    }
    const user = this.users.createOwner(input.username, await hashPassword(input.password));
    this.failures.delete(ip);
    return this.createSession(user.id, userAgent);
  }

  async login(input: { username: string; password: string }, ip: string, userAgent: string) {
    this.assertNotLocked(ip);
    const user = this.users.findByUsername(input.username);
    // Mesmo sem usuário, executa o hash para não revelar (por tempo de resposta) se o usuário existe.
    const ok = user
      ? await verifyPassword(input.password, user.password_hash)
      : await verifyPassword(input.password, await this.getDummyHash()).then(() => false);
    if (!user || !ok) {
      this.registerFailure(ip);
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Usuário ou senha incorretos.');
    }
    this.failures.delete(ip);
    this.sessions.deleteExpired();
    return this.createSession(user.id, userAgent);
  }

  authenticate(token: string | undefined): AuthenticatedUser | null {
    if (!token || token.length < 20 || token.length > 200) return null;
    const hash = sha256(token);
    const session = this.sessions.findValid(hash);
    if (!session) return null;
    // Renova no máximo uma vez por hora para evitar escrita a cada requisição.
    if (Date.now() - Date.parse(session.last_seen_at) > 60 * 60 * 1000) this.sessions.touch(hash, this.ttlMs);
    return { id: session.user_id, username: session.username, sessionHash: hash };
  }

  logout(token: string | undefined): void {
    if (token) this.sessions.delete(sha256(token));
  }

  logoutOthers(user: AuthenticatedUser): number {
    return this.sessions.deleteAllForUser(user.id, user.sessionHash);
  }

  async changePassword(user: AuthenticatedUser, currentPassword: string, newPassword: string): Promise<void> {
    const row = this.users.findById(user.id);
    if (!row || !(await verifyPassword(currentPassword, row.password_hash))) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Senha atual incorreta.');
    }
    this.users.updateCredentials(row.id, row.username, await hashPassword(newPassword));
    this.sessions.deleteAllForUser(row.id, user.sessionHash);
  }

  activeSessions(): number {
    return this.sessions.countActive();
  }

  private createSession(userId: string, userAgent: string): { token: string } {
    const token = randomToken(32);
    this.sessions.create(sha256(token), userId, this.ttlMs, userAgent);
    return { token };
  }

  private getDummyHash(): Promise<string> {
    this.dummyHash ??= hashPassword(randomToken(16));
    return this.dummyHash;
  }

  private assertNotLocked(ip: string): void {
    const entry = this.failures.get(ip);
    if (!entry) return;
    const now = Date.now();
    if (entry.lockedUntil > now) {
      const minutes = Math.ceil((entry.lockedUntil - now) / 60000);
      throw new AppError(429, 'TOO_MANY_ATTEMPTS', `Muitas tentativas. Tente novamente em ${minutes} min.`);
    }
    if (now - entry.first > WINDOW_MS) this.failures.delete(ip);
  }

  private registerFailure(ip: string): void {
    const now = Date.now();
    const entry = this.failures.get(ip);
    if (!entry || now - entry.first > WINDOW_MS) {
      this.failures.set(ip, { count: 1, first: now, lockedUntil: 0 });
      return;
    }
    entry.count += 1;
    if (entry.count >= MAX_FAILURES) entry.lockedUntil = now + WINDOW_MS;
  }
}
