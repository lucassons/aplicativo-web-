import { useState, type FormEvent } from 'react';
import { KeyRound, LockKeyhole, ShieldCheck, Terminal } from 'lucide-react';
import { PASSWORD_MIN_LENGTH, type AuthStatus } from '@nexus/shared';
import { Button } from '../components/ui/button';
import { Field, Input } from '../components/ui/form';
import { ApiError, errorMessage } from '../lib/api';
import { useLogin, useSetup } from '../lib/queries';

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-backdrop flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="animate-rise-in w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] shadow-[0_16px_40px_-12px_var(--accent)]">
            <span className="font-display text-2xl font-bold text-white">N</span>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-[0.12em]">NEXUS</h1>
          <p className="text-muted mt-1 text-xs font-medium tracking-[0.28em]">AI INFLUENCERS</p>
        </div>
        <div className="card p-6 sm:p-7">{children}</div>
        <p className="text-subtle mt-6 flex items-center justify-center gap-1.5 text-center text-xs">
          <ShieldCheck className="size-3.5" /> Plataforma privada · acesso restrito ao proprietário
        </p>
      </div>
    </div>
  );
}

export function AuthPage({ status }: { status: AuthStatus }) {
  if (!status.ownerConfigured) return status.setupEnabled ? <SetupForm /> : <SetupInstructions />;
  return <LoginForm />;
}

function LoginForm() {
  const login = useLogin();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await login.mutateAsync({ username, password });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <Shell>
      <h2 className="font-display text-lg font-semibold">Entrar no estúdio</h2>
      <p className="text-muted mt-1 text-sm">Use as credenciais do proprietário.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Usuário">
          {(p) => (
            <Input {...p} autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
          )}
        </Field>
        <Field label="Senha">
          {(p) => (
            <Input
              {...p}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          )}
        </Field>
        {error && <p className="text-danger text-sm">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={login.isPending} icon={<LockKeyhole className="size-4" />}>
          Entrar
        </Button>
      </form>
    </Shell>
  );
}

function SetupForm() {
  const setup = useSetup();
  const [token, setToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setErrors({});
    if (password !== confirm) return setErrors({ confirm: 'As senhas não conferem.' });
    try {
      await setup.mutateAsync({ token, username, password });
    } catch (err) {
      if (err instanceof ApiError && err.details.length) setErrors(err.fieldErrors);
      setError(errorMessage(err));
    }
  }

  return (
    <Shell>
      <h2 className="font-display text-lg font-semibold">Configuração inicial</h2>
      <p className="text-muted mt-1 text-sm leading-relaxed">
        Crie o acesso do proprietário. O token de configuração está na variável <code className="text-fg">SETUP_TOKEN</code> do
        servidor.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Token de configuração" error={errors.token}>
          {(p) => <Input {...p} type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} required leading={<KeyRound />} />}
        </Field>
        <Field label="Usuário" error={errors.username} hint="Letras minúsculas, números, ponto, hífen ou @.">
          {(p) => (
            <Input {...p} autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
          )}
        </Field>
        <Field label="Senha" error={errors.password} hint={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres. Prefira uma frase longa.`}>
          {(p) => (
            <Input {...p} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={PASSWORD_MIN_LENGTH} />
          )}
        </Field>
        <Field label="Confirmar senha" error={errors.confirm}>
          {(p) => <Input {...p} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />}
        </Field>
        {error && <p className="text-danger text-sm">{error}</p>}
        <Button type="submit" variant="primary" size="lg" className="w-full" loading={setup.isPending}>
          Criar acesso e entrar
        </Button>
        <p className="text-subtle text-xs leading-relaxed">Depois de configurar, remova o SETUP_TOKEN do .env e reinicie o servidor.</p>
      </form>
    </Shell>
  );
}

function SetupInstructions() {
  return (
    <Shell>
      <div className="bg-accent/12 text-accent mb-4 flex size-10 items-center justify-center rounded-xl">
        <Terminal className="size-5" />
      </div>
      <h2 className="font-display text-lg font-semibold">Proprietário ainda não configurado</h2>
      <p className="text-muted mt-2 text-sm leading-relaxed">Por segurança, o primeiro acesso é criado no servidor. Escolha uma opção:</p>
      <ol className="text-muted mt-4 space-y-3 text-sm leading-relaxed">
        <li>
          <span className="text-fg font-medium">1. Pelo terminal do servidor</span>
          <pre className="border-line bg-bg/70 text-fg mt-1.5 overflow-x-auto rounded-lg border p-2.5 text-xs">npm run owner:setup</pre>
        </li>
        <li>
          <span className="text-fg font-medium">2. Pelo navegador</span>
          <span className="mt-1 block">
            Defina <code className="text-fg">SETUP_TOKEN</code> no arquivo <code className="text-fg">.env</code> (gere com{' '}
            <code className="text-fg">openssl rand -hex 24</code>), reinicie o servidor e recarregue esta página.
          </span>
        </li>
      </ol>
      <Button className="mt-6 w-full" onClick={() => window.location.reload()}>
        Já configurei — recarregar
      </Button>
    </Shell>
  );
}
