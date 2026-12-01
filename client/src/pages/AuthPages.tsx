import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { KeyRound, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { api, ApiError, errorMessage } from '../lib/api';
import { Brand } from '../components/AppShell';
import { Alert, Button, Field } from '../components/ui';

function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="auth">
      <div className="auth-panel">
        <Brand />
        <div className="auth-head">
          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
        {children}
        <p className="auth-foot">
          <Lock size={13} aria-hidden /> Estúdio privado · acesso restrito ao proprietário
        </p>
      </div>
      <div className="auth-art" aria-hidden>
        <div className="auth-orb" />
        <div className="auth-grid" />
        <div className="auth-quote">
          <span className="eyebrow">Estúdio de influenciadores virtuais</span>
          <h2>Identidades consistentes. Conteúdo sob controle.</h2>
          <p>Crie personagens adultos fictícios, salve suas fichas de identidade e produza conteúdo para campanhas — tudo em um ambiente privado.</p>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const qc = useQueryClient();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const login = useMutation({
    mutationFn: () => api.post('/api/auth/login', { username, password }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    login.mutate();
  };
  return (
    <AuthLayout title="Entrar" subtitle="Use as credenciais da conta do proprietário.">
      <form className="stack" style={{ gap: 16 }} onSubmit={submit}>
        <Field label="Usuário" htmlFor="login-user">
          <input id="login-user" className="input" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} required />
        </Field>
        <Field label="Senha" htmlFor="login-pass">
          <input id="login-pass" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {login.error && <Alert tone="danger">{errorMessage(login.error)}</Alert>}
        <Button type="submit" variant="primary" size="lg" block icon={<LogIn />} loading={login.isPending}>
          Entrar
        </Button>
        <p className="subtle" style={{ fontSize: 12.5 }}>
          Esqueceu a senha? No servidor, rode <span className="mono">npm run owner:reset</span>.
        </p>
      </form>
    </AuthLayout>
  );
}

export function SetupPage({ tokenConfigured }: { tokenConfigured: boolean }) {
  const qc = useQueryClient();
  const [setupToken, setSetupToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [localError, setLocalError] = useState('');
  const setup = useMutation({
    mutationFn: () => api.post('/api/auth/setup', { setupToken, username, password }),
    onSuccess: () => qc.invalidateQueries(),
  });
  const fields = setup.error instanceof ApiError ? setup.error.fields : {};

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setLocalError('');
    if (password !== confirm) return setLocalError('As senhas não conferem.');
    if (password.length < 10) return setLocalError('A senha deve ter pelo menos 10 caracteres.');
    setup.mutate();
  };

  if (!tokenConfigured) {
    return (
      <AuthLayout title="Configuração inicial" subtitle="Nenhuma conta de proprietário foi criada ainda.">
        <Alert tone="warning" title="Criação pela web desativada">
          Por segurança, a conta só pode ser criada pela web com um token secreto. Escolha uma opção no servidor:
        </Alert>
        <ol className="setup-steps">
          <li>
            Defina <span className="mono">OWNER_SETUP_TOKEN</span> no arquivo <span className="mono">.env</span> (mín. 16 caracteres) e reinicie
            o servidor; ou
          </li>
          <li>
            Rode <span className="mono">npm run owner:reset</span> no terminal do servidor para criar usuário e senha.
          </li>
        </ol>
        <Button block onClick={() => qc.invalidateQueries()}>
          Já configurei — verificar novamente
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Criar conta do proprietário" subtitle="Primeiro acesso. Esta conta será a única com acesso ao estúdio.">
      <form className="stack" style={{ gap: 16 }} onSubmit={submit}>
        <Field label="Token de configuração" hint="Valor de OWNER_SETUP_TOKEN definido no servidor." error={fields.setupToken} htmlFor="setup-token">
          <input id="setup-token" className="input" type="password" autoComplete="off" value={setupToken} onChange={(e) => setSetupToken(e.target.value)} required />
        </Field>
        <Field label="Usuário" hint="3 a 32 caracteres: letras minúsculas, números, ponto, hífen ou sublinhado." error={fields.username} htmlFor="setup-user">
          <input id="setup-user" className="input" autoComplete="username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required />
        </Field>
        <Field label="Senha" hint="Mínimo de 10 caracteres. Use uma senha exclusiva." error={fields.password} htmlFor="setup-pass">
          <input id="setup-pass" className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <Field label="Confirmar senha" htmlFor="setup-pass2">
          <input id="setup-pass2" className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
        </Field>
        {(localError || setup.error) && <Alert tone="danger">{localError || errorMessage(setup.error)}</Alert>}
        <Button type="submit" variant="primary" size="lg" block icon={<ShieldCheck />} loading={setup.isPending}>
          Criar conta e entrar
        </Button>
        <p className="subtle row" style={{ fontSize: 12.5, gap: 6 }}>
          <KeyRound size={13} aria-hidden /> Depois de criada, a conta não pode ser recriada pela web.
        </p>
      </form>
    </AuthLayout>
  );
}
