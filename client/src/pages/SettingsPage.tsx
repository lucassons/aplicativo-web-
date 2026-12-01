import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import {
  CheckCircle2,
  CircleDashed,
  Database,
  Download,
  ExternalLink,
  KeyRound,
  Monitor,
  Moon,
  Palette,
  PlugZap,
  ShieldCheck,
  Sun,
  XCircle,
} from 'lucide-react';
import { ACCENTS, PASSWORD_MIN_LENGTH, type Preferences, type ProviderStatus } from '@nexus/shared';
import { Button, buttonClass } from '../components/ui/button';
import { Badge, ErrorState, PageLoader } from '../components/ui/feedback';
import { Field, Input, Switch } from '../components/ui/form';
import { Card, DefinitionList, PageHeader } from '../components/ui/layout';
import { useConfirm } from '../components/ui/overlay';
import { Segmented } from '../components/ui/pickers';
import { ApiError, errorMessage } from '../lib/api';
import { cn } from '../lib/cn';
import { formatBytes, formatDateTime, formatRelative } from '../lib/format';
import {
  useChangePassword,
  useRevokeOtherSessions,
  useSavePreferences,
  useSaveProvider,
  useSessions,
  useSettings,
  useSystemInfo,
  useTestProvider,
} from '../lib/queries';
import { useTheme } from '../providers/theme';
import { useToast } from '../providers/toast';

export function SettingsPage() {
  const settings = useSettings();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash || !settings.data) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [location.hash, settings.data]);

  if (settings.isLoading) return <PageLoader />;
  if (settings.isError) return <ErrorState message={errorMessage(settings.error)} onRetry={() => settings.refetch()} />;

  return (
    <div className="animate-fade-in">
      <PageHeader
        eyebrow="Plataforma"
        title="Configurações"
        description="Aparência, provedor de imagens por IA, integrações, segurança e dados do estúdio."
      />
      <div className="space-y-6">
        <AppearanceSection />
        <ProviderSection />
        <IntegrationsSection />
        <SecuritySection />
        <DataSection />
      </div>
    </div>
  );
}

function Section({ id, icon, title, description, children }: { id: string; icon: ReactNode; title: string; description?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <Card className="p-5 sm:p-7">
        <div className="mb-5 flex items-start gap-3">
          <span className="bg-accent/12 text-accent ring-accent/20 flex size-9 shrink-0 items-center justify-center rounded-xl ring-1 [&_svg]:size-4">
            {icon}
          </span>
          <div>
            <h2 className="font-display text-base font-semibold">{title}</h2>
            {description && <p className="text-muted mt-0.5 text-sm leading-relaxed">{description}</p>}
          </div>
        </div>
        {children}
      </Card>
    </section>
  );
}

// ---------------------------------------------------------------------------

function AppearanceSection() {
  const { preferences, setPreferences } = useTheme();
  const save = useSavePreferences();
  const toast = useToast();

  function update(patch: Partial<Preferences>) {
    const next = { ...preferences, ...patch };
    setPreferences(next);
    save.mutate(next, { onError: (err) => toast.error(errorMessage(err)) });
  }

  return (
    <Section id="aparencia" icon={<Palette />} title="Aparência" description="Preferências visuais salvas no servidor e aplicadas em todos os seus dispositivos.">
      <div className="space-y-6">
        <div>
          <p className="mb-2 text-[13px] font-medium">Tema</p>
          <Segmented
            label="Tema"
            value={preferences.theme}
            onChange={(theme) => update({ theme })}
            options={[
              { id: 'dark', label: 'Escuro', icon: <Moon /> },
              { id: 'light', label: 'Claro', icon: <Sun /> },
              { id: 'system', label: 'Sistema', icon: <Monitor /> },
            ]}
          />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-medium">Cor de destaque</p>
          <div className="flex flex-wrap gap-2">
            {ACCENTS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => update({ accent: a.id })}
                aria-pressed={preferences.accent === a.id}
                className={cn(
                  'flex h-10 items-center gap-2 rounded-xl border px-3 text-sm transition-all',
                  preferences.accent === a.id ? 'border-accent/60 bg-accent/10' : 'border-line hover:border-line-strong',
                )}
              >
                <span className="size-4 rounded-full ring-2 ring-white/15" style={{ backgroundColor: a.hex }} />
                {a.label}
              </button>
            ))}
          </div>
        </div>
        <div className="border-line max-w-xl rounded-xl border p-4">
          <Switch
            checked={preferences.reduceMotion}
            onChange={(reduceMotion) => update({ reduceMotion })}
            label="Reduzir animações"
            description="Desativa transições e efeitos de movimento."
          />
        </div>
      </div>
    </Section>
  );
}

// ---------------------------------------------------------------------------

function ProviderSection() {
  const settings = useSettings();
  const data = settings.data!;
  const providers = data.imageProvider.providers;
  const anyConfigured = providers.some((p) => p.configured);

  return (
    <Section
      id="provedor"
      icon={<KeyRound />}
      title="Provedor de geração de imagens"
      description="As chamadas acontecem somente no servidor. As chaves ficam no arquivo .env e nunca são enviadas ao navegador."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {providers.map((p) => (
          <ProviderCard key={p.id} provider={p} />
        ))}
      </div>

      <details className="border-line mt-5 rounded-xl border" open={!anyConfigured}>
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">Como configurar a geração de imagens</summary>
        <div className="border-line text-muted space-y-3 border-t p-4 text-sm leading-relaxed">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Crie uma chave de API: <strong className="text-fg">Google Gemini</strong> em{' '}
              <a className="text-accent hover:underline" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">
                aistudio.google.com/apikey
              </a>{' '}
              ou <strong className="text-fg">OpenAI</strong> em{' '}
              <a className="text-accent hover:underline" href="https://platform.openai.com/api-keys" target="_blank" rel="noopener noreferrer">
                platform.openai.com/api-keys
              </a>
              .
            </li>
            <li>
              No servidor, copie <code className="text-fg">.env.example</code> para <code className="text-fg">.env</code> (na raiz do projeto) e preencha:
              <pre className="border-line bg-bg/70 text-fg mt-2 overflow-x-auto rounded-lg border p-3 text-xs">
{`GEMINI_API_KEY=sua-chave-aqui
# opcional: GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
# ou
OPENAI_API_KEY=sua-chave-aqui
# opcional: OPENAI_IMAGE_MODEL=gpt-image-1`}
              </pre>
            </li>
            <li>Reinicie o servidor. O provedor aparece aqui como “Configurado”; use “Testar conexão”.</li>
            <li>Com as duas chaves, escolha qual fica ativo. O modelo pode ser trocado aqui sem reiniciar.</li>
          </ol>
          <p className="text-subtle text-xs">
            A geração tem custo cobrado pelo provedor na sua conta. Nenhuma imagem é simulada: sem chave, o botão de gerar fica
            desativado.
          </p>
        </div>
      </details>
    </Section>
  );
}

function ProviderCard({ provider: p }: { provider: ProviderStatus }) {
  const toast = useToast();
  const save = useSaveProvider();
  const test = useTestProvider();
  const [model, setModel] = useState(p.model);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  useEffect(() => setModel(p.model), [p.model]);

  async function activate(saveModel = false) {
    try {
      await save.mutateAsync({ provider: p.id, model: saveModel ? (model.trim() === p.defaultModel ? '' : model.trim()) : undefined });
      toast.success(saveModel ? 'Modelo atualizado.' : `${p.name} agora é o provedor ativo.`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function runTest() {
    setResult(null);
    try {
      setResult(await test.mutateAsync(p.id));
    } catch (err) {
      setResult({ ok: false, message: errorMessage(err) });
    }
  }

  return (
    <div className={cn('rounded-2xl border p-4 sm:p-5', p.active ? 'border-accent/50 bg-accent/[0.05]' : 'border-line bg-surface-2/40')}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">{p.name}</p>
          <p className="text-muted mt-0.5 text-xs">
            {p.supportsReferences ? `Aceita até ${p.maxReferences} imagens de referência` : 'Sem suporte a referências'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {p.configured ? <Badge tone="success">Configurado</Badge> : <Badge tone="warning">Sem chave</Badge>}
          {p.active && <Badge tone="accent">Ativo</Badge>}
        </div>
      </div>

      <DefinitionList
        items={[
          { label: 'Variável da chave', value: <code className="text-xs">{p.envVar}</code> },
          { label: 'Chave', value: p.keyHint ? <code className="text-xs">{p.keyHint}</code> : <span className="text-subtle">não definida</span> },
        ]}
      />

      <div className="mt-3 flex items-end gap-2">
        <Field label="Modelo" className="flex-1" hint={`Padrão: ${p.defaultModel} · variável ${p.modelEnvVar}`}>
          {(f) => <Input {...f} value={model} onChange={(e) => setModel(e.target.value)} disabled={!p.configured} spellCheck={false} />}
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {!p.active && (
          <Button size="sm" variant="primary" onClick={() => activate(false)} disabled={!p.configured} loading={save.isPending}>
            Usar este provedor
          </Button>
        )}
        <Button size="sm" onClick={() => activate(true)} disabled={!p.configured || model.trim() === p.model} loading={save.isPending}>
          Salvar modelo
        </Button>
        <Button size="sm" variant="outline" icon={<PlugZap className="size-3.5" />} onClick={runTest} loading={test.isPending}>
          Testar conexão
        </Button>
        <a href={p.docsUrl} target="_blank" rel="noopener noreferrer" className={buttonClass('ghost', 'sm')}>
          Documentação <ExternalLink className="size-3.5" />
        </a>
      </div>
      {result && (
        <p className={cn('mt-3 flex items-start gap-1.5 text-xs', result.ok ? 'text-success' : 'text-danger')}>
          {result.ok ? <CheckCircle2 className="mt-px size-3.5 shrink-0" /> : <XCircle className="mt-px size-3.5 shrink-0" />}
          {result.message}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

function IntegrationsSection() {
  const system = useSystemInfo();
  return (
    <Section id="integracoes" icon={<PlugZap />} title="Status das integrações" description="Estado real de cada serviço, verificado no servidor.">
      {!system.data ? (
        <p className="text-muted text-sm">{system.isError ? errorMessage(system.error) : 'Verificando…'}</p>
      ) : (
        <ul className="divide-line divide-y">
          {system.data.integrations.map((i) => (
            <li key={i.id} className="flex items-start gap-3 py-3">
              {i.status === 'connected' ? (
                <CheckCircle2 className="text-success mt-0.5 size-4 shrink-0" />
              ) : i.status === 'not_configured' ? (
                <XCircle className="text-warning mt-0.5 size-4 shrink-0" />
              ) : (
                <CircleDashed className="text-subtle mt-0.5 size-4 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{i.name}</p>
                <p className="text-muted text-xs">{i.detail}</p>
              </div>
              <Badge tone={i.status === 'connected' ? 'success' : i.status === 'not_configured' ? 'warning' : 'neutral'}>
                {i.status === 'connected' ? 'Ativo' : i.status === 'not_configured' ? 'Não configurado' : 'Planejado'}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

// ---------------------------------------------------------------------------

function SecuritySection() {
  const toast = useToast();
  const confirm = useConfirm();
  const sessions = useSessions();
  const revoke = useRevokeOtherSessions();
  const change = useChangePassword();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErrors({});
    if (next !== again) return setErrors({ again: 'As senhas não conferem.' });
    try {
      const res = await change.mutateAsync({ currentPassword: current, newPassword: next });
      toast.success(`Senha alterada.${res.revokedSessions ? ` ${res.revokedSessions} outra(s) sessão(ões) encerrada(s).` : ''}`);
      setCurrent('');
      setNext('');
      setAgain('');
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fieldErrors);
      toast.error(errorMessage(err));
    }
  }

  async function revokeOthers() {
    const { confirmed } = await confirm({
      title: 'Encerrar outras sessões?',
      message: 'Todos os outros dispositivos conectados precisarão fazer login novamente.',
      confirmLabel: 'Encerrar sessões',
    });
    if (!confirmed) return;
    try {
      const res = await revoke.mutateAsync();
      toast.success(`${res.revokedSessions} sessão(ões) encerrada(s).`);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Section id="seguranca" icon={<ShieldCheck />} title="Segurança e acesso" description="Acesso exclusivo do proprietário. Sessões por cookie seguro (httpOnly).">
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={submit} className="space-y-4">
          <h3 className="text-sm font-semibold">Alterar senha</h3>
          <Field label="Senha atual" error={errors.currentPassword}>
            {(p) => <Input {...p} type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />}
          </Field>
          <Field label="Nova senha" error={errors.newPassword} hint={`Mínimo de ${PASSWORD_MIN_LENGTH} caracteres.`}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required minLength={PASSWORD_MIN_LENGTH} />}
          </Field>
          <Field label="Confirmar nova senha" error={errors.again}>
            {(p) => <Input {...p} type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />}
          </Field>
          <Button type="submit" variant="primary" loading={change.isPending}>
            Alterar senha
          </Button>
        </form>
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">Sessões ativas</h3>
            <Button size="sm" variant="outline" onClick={revokeOthers} loading={revoke.isPending} disabled={(sessions.data?.length ?? 0) < 2}>
              Encerrar as outras
            </Button>
          </div>
          <ul className="border-line divide-line divide-y rounded-xl border">
            {sessions.data?.map((s) => (
              <li key={s.id} className="p-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="truncate font-medium">{describeAgent(s.userAgent)}</span>
                  {s.current && <Badge tone="accent">Esta sessão</Badge>}
                </div>
                <p className="text-muted mt-0.5">
                  Último acesso {formatRelative(s.lastSeenAt)} · expira em {formatDateTime(s.expiresAt)}
                </p>
              </li>
            )) ?? <li className="text-muted p-3 text-xs">Carregando…</li>}
          </ul>
        </div>
      </div>
    </Section>
  );
}

function describeAgent(ua: string | null): string {
  if (!ua) return 'Dispositivo desconhecido';
  const browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : '';
  return [browser, os].filter(Boolean).join(' · ');
}

// ---------------------------------------------------------------------------

function DataSection() {
  const system = useSystemInfo();
  const s = system.data;
  return (
    <Section id="dados" icon={<Database />} title="Dados da plataforma" description="Banco de dados e armazenamento privado no servidor.">
      {!s ? (
        <p className="text-muted text-sm">Carregando…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <DefinitionList
            items={[
              { label: 'Banco de dados', value: `${s.database.driver} · ${formatBytes(s.database.sizeBytes)} · schema v${s.database.schemaVersion}` },
              { label: 'Armazenamento', value: `${s.storage.driver} · ${s.storage.files} arquivo(s) · ${formatBytes(s.storage.bytes)}` },
              {
                label: 'Registros',
                value: `${s.counts.influencers} personagens · ${s.counts.images} imagens · ${s.counts.contents} conteúdos · ${s.counts.campaigns} campanhas · ${s.counts.generations} gerações`,
              },
              { label: 'Sessões ativas', value: String(s.sessions) },
              { label: 'Versão', value: `NEXUS ${s.version} · Node ${s.nodeVersion} · ${s.environment}` },
            ]}
          />
          <div className="space-y-3">
            <a href="/api/settings/export" download className={buttonClass('secondary', 'md', 'w-full sm:w-auto')}>
              <Download className="size-4" /> Exportar backup (JSON)
            </a>
            <p className="text-muted text-xs leading-relaxed">
              O backup inclui personagens, conteúdos, campanhas, histórico de gerações e metadados das imagens. Senhas, sessões e
              chaves de API nunca são exportadas. Os arquivos de imagem ficam em <code>DATA_DIR/images</code>: para um backup
              completo, copie também a pasta <code>data/</code> do servidor.
            </p>
          </div>
        </div>
      )}
    </Section>
  );
}
