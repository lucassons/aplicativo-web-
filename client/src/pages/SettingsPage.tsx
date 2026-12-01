import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Database, Download, KeyRound, LogOut, Palette, PlugZap, Settings, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import {
  ACCENTS,
  ASPECT_RATIOS,
  IMAGE_PROVIDERS,
  IMAGE_PROVIDER_LABELS,
  type Accent,
  type ImageProviderId,
  type Theme,
} from '../../../shared/options';
import type { AppSettings, ProviderStatus } from '../../../shared/types';
import { useFeedback } from '../components/feedback';
import { Alert, Badge, Button, Card, ErrorState, Field, Loading, OptionChips, PageHeader, Segmented } from '../components/ui';
import { api, ApiError, errorMessage } from '../lib/api';
import { formatBytes } from '../lib/format';
import { useIntegrations, useSettings } from '../lib/queries';
import { applyAppearance } from '../lib/theme';

const ACCENT_LABELS: Record<Accent, { label: string; color: string }> = {
  blue: { label: 'Azul elétrico', color: '#2f7bff' },
  cyan: { label: 'Ciano', color: '#06b6d4' },
  violet: { label: 'Violeta', color: '#7c5cff' },
};

export default function SettingsPage() {
  const qc = useQueryClient();
  const { toast } = useFeedback();
  const settings = useSettings();
  const integrations = useIntegrations();

  const update = useMutation({
    mutationFn: (patch: Partial<AppSettings>) => api.patch<{ settings: AppSettings }>('/api/settings', patch),
    onSuccess: async ({ settings: s }) => {
      qc.setQueryData(['settings'], s);
      applyAppearance(s.theme, s.accent);
      await qc.invalidateQueries({ queryKey: ['integrations'] });
      await qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast('success', 'Configuração salva');
    },
    onError: (err) => toast('error', 'Não foi possível salvar', errorMessage(err)),
  });

  if (settings.isLoading || integrations.isLoading) return <Loading />;
  if (settings.error || !settings.data) return <ErrorState error={settings.error} onRetry={() => settings.refetch()} />;
  const s = settings.data;
  const st = integrations.data;

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Settings size={13} aria-hidden /> Plataforma
          </>
        }
        title="Configurações"
        description="Preferências visuais, provedor de IA, segurança e dados. Chaves secretas nunca são exibidas por completo."
      />

      <div className="settings-grid">
        <Card className="settings-wide">
          <div className="card-header">
            <h2 className="row" style={{ gap: 8 }}>
              <Sparkles size={17} aria-hidden /> Geração de imagens
            </h2>
            {st?.generationReady ? (
              <Badge tone="success" icon={<CheckCircle2 />}>
                Ativa
              </Badge>
            ) : (
              <Badge tone="warning">Não configurada</Badge>
            )}
          </div>
          <div className="card-body stack" style={{ gap: 18 }}>
            <Field label="Provedor ativo" hint="As chaves ficam somente no servidor (variáveis de ambiente). Aqui você escolhe qual usar." htmlFor="set-provider">
              <select
                id="set-provider"
                className="select"
                value={s.imageProvider}
                onChange={(e) => update.mutate({ imageProvider: e.target.value as ImageProviderId })}
              >
                {IMAGE_PROVIDERS.map((p) => (
                  <option key={p} value={p}>
                    {IMAGE_PROVIDER_LABELS[p]}
                    {p !== 'none' && !st?.providers.find((x) => x.id === p)?.configured ? ' — chave não definida' : ''}
                  </option>
                ))}
              </select>
            </Field>

            {s.imageProvider !== 'none' && !st?.generationReady && (
              <Alert tone="warning" title="Chave ausente no servidor">
                O provedor selecionado não tem chave configurada. Defina a variável indicada abaixo e reinicie o servidor.
              </Alert>
            )}

            <div className="provider-grid">
              {st?.providers.map((p) => (
                <ProviderCard key={p.id} provider={p} settings={s} onSaveModel={(model) => update.mutate(p.id === 'gemini' ? { geminiModel: model } : { openaiModel: model })} />
              ))}
            </div>

            <details className="details">
              <summary>Como conectar um provedor</summary>
              <ol className="setup-steps">
                <li>
                  <strong>Google Gemini (recomendado):</strong> crie uma chave em <span className="mono">aistudio.google.com/apikey</span>.
                </li>
                <li>
                  No servidor, edite o arquivo <span className="mono">.env</span> (copie de <span className="mono">.env.example</span>) e defina{' '}
                  <span className="mono">GEMINI_API_KEY=…</span> (ou <span className="mono">OPENAI_API_KEY=…</span>).
                </li>
                <li>
                  Opcional: <span className="mono">GEMINI_IMAGE_MODEL</span> — padrão <span className="mono">gemini-2.5-flash-image</span> (aceita imagens de
                  referência). Modelos <span className="mono">imagen-*</span> geram apenas a partir do texto.
                </li>
                <li>Reinicie o servidor, selecione o provedor acima e use “Testar conexão”.</li>
              </ol>
              <p className="subtle" style={{ fontSize: 13 }}>
                Detalhes completos em <span className="mono">docs/AI_PROVIDERS.md</span>. Custos de geração são cobrados pelo provedor na sua conta.
              </p>
            </details>
          </div>
        </Card>

        <Card>
          <div className="card-header">
            <h2 className="row" style={{ gap: 8 }}>
              <Palette size={17} aria-hidden /> Aparência
            </h2>
          </div>
          <div className="card-body stack" style={{ gap: 18 }}>
            <Field label="Tema">
              <Segmented<Theme>
                label="Tema"
                value={s.theme}
                onChange={(theme) => update.mutate({ theme })}
                options={[
                  { value: 'dark', label: 'Escuro' },
                  { value: 'light', label: 'Claro' },
                  { value: 'system', label: 'Sistema' },
                ]}
              />
            </Field>
            <Field label="Cor de destaque">
              <OptionChips
                label="Cor de destaque"
                swatches
                value={s.accent}
                onChange={(accent) => update.mutate({ accent })}
                options={ACCENTS.map((a) => ({ value: a, label: ACCENT_LABELS[a].label, prompt: '', color: ACCENT_LABELS[a].color }))}
              />
            </Field>
            <Field label="Formato padrão das imagens">
              <OptionChips label="Formato padrão" options={ASPECT_RATIOS} value={s.defaultAspectRatio} onChange={(defaultAspectRatio) => update.mutate({ defaultAspectRatio })} />
            </Field>
          </div>
        </Card>

        <SecurityCard owner={st?.auth.owner ?? ''} sessions={st?.auth.activeSessions ?? 0} />

        <Card className="settings-wide">
          <div className="card-header">
            <h2 className="row" style={{ gap: 8 }}>
              <Database size={17} aria-hidden /> Dados da plataforma
            </h2>
          </div>
          <div className="card-body stack" style={{ gap: 16 }}>
            <dl className="kv">
              <dt>Banco de dados</dt>
              <dd>SQLite · {formatBytes(st?.database.sizeBytes ?? 0)}</dd>
              <dt>Armazenamento de imagens</dt>
              <dd>
                Local privado · {st?.storage.files ?? 0} arquivos · {formatBytes(st?.storage.usedBytes ?? 0)}
              </dd>
              <dt>Redes de afiliados</dt>
              <dd>{st?.affiliates.connectedNetworks ? `${st.affiliates.connectedNetworks} conectada(s)` : 'Nenhuma conectada (cadastro manual)'}</dd>
            </dl>
            <a className="btn" href="/api/data/export" download>
              <Download aria-hidden /> Exportar metadados (JSON)
            </a>
            <p className="subtle" style={{ fontSize: 12.5 }}>
              Para backup completo, copie a pasta <span className="mono">DATA_DIR</span> do servidor (banco + imagens).
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}

function ProviderCard({ provider: p, settings, onSaveModel }: { provider: ProviderStatus; settings: AppSettings; onSaveModel: (model: string) => void }) {
  const [model, setModel] = useState(p.model);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  useEffect(() => setModel(p.model), [p.model]);

  const test = useMutation({
    mutationFn: () => api.post<{ ok: boolean; message: string }>(`/api/integrations/${p.id}/test`),
    onSuccess: setResult,
    onError: (err) => setResult({ ok: false, message: errorMessage(err) }),
  });

  return (
    <div className={`provider-card ${p.active ? 'active' : ''}`}>
      <div className="row-between">
        <strong>{p.name}</strong>
        {p.active && <Badge tone="accent">Selecionado</Badge>}
      </div>
      <dl className="kv compact">
        <dt>Chave</dt>
        <dd>
          {p.configured ? (
            <span className="row" style={{ gap: 6 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--success)' }} aria-hidden /> Definida <span className="mono subtle">{p.keyHint}</span>
            </span>
          ) : (
            <span className="row" style={{ gap: 6 }}>
              <XCircle size={14} style={{ color: 'var(--text-3)' }} aria-hidden /> Não definida (<span className="mono">{p.envVar}</span>)
            </span>
          )}
        </dd>
        <dt>Referências</dt>
        <dd>{p.supportsReferences ? 'Aceita imagens de referência' : 'Somente texto'}</dd>
      </dl>
      <Field label="Modelo" htmlFor={`model-${p.id}`}>
        <div className="row" style={{ flexWrap: 'nowrap' }}>
          <input id={`model-${p.id}`} className="input mono" value={model} onChange={(e) => setModel(e.target.value.trim())} />
          <Button size="sm" disabled={!model || model === (p.id === 'gemini' ? settings.geminiModel : settings.openaiModel)} onClick={() => onSaveModel(model)}>
            Salvar
          </Button>
        </div>
      </Field>
      <Button size="sm" icon={<PlugZap />} disabled={!p.configured} loading={test.isPending} onClick={() => test.mutate()}>
        Testar conexão
      </Button>
      {result && <Alert tone={result.ok ? 'success' : 'danger'}>{result.message}</Alert>}
    </div>
  );
}

function SecurityCard({ owner, sessions }: { owner: string; sessions: number }) {
  const qc = useQueryClient();
  const { toast, confirm } = useFeedback();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [error, setError] = useState('');

  const change = useMutation({
    mutationFn: () => api.post('/api/auth/change-password', { currentPassword: current, newPassword: next }),
    onSuccess: async () => {
      setCurrent('');
      setNext('');
      setAgain('');
      toast('success', 'Senha alterada', 'Outras sessões foram encerradas.');
      await qc.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : errorMessage(err)),
  });
  const logoutOthers = useMutation({
    mutationFn: () => api.post<{ removed: number }>('/api/auth/logout-others'),
    onSuccess: async (d) => {
      toast('success', 'Sessões encerradas', `${d.removed} sessão(ões) desconectada(s).`);
      await qc.invalidateQueries({ queryKey: ['integrations'] });
    },
    onError: (err) => toast('error', 'Falha', errorMessage(err)),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (next.length < 10) return setError('A nova senha deve ter pelo menos 10 caracteres.');
    if (next !== again) return setError('As senhas não conferem.');
    change.mutate();
  };

  return (
    <Card>
      <div className="card-header">
        <h2 className="row" style={{ gap: 8 }}>
          <ShieldCheck size={17} aria-hidden /> Segurança e acesso
        </h2>
      </div>
      <div className="card-body stack" style={{ gap: 16 }}>
        <dl className="kv">
          <dt>Proprietário</dt>
          <dd>{owner}</dd>
          <dt>Sessões ativas</dt>
          <dd>{sessions}</dd>
        </dl>
        <form className="stack" style={{ gap: 12 }} onSubmit={submit}>
          <input type="text" autoComplete="username" value={owner} readOnly hidden />
          <Field label="Senha atual" htmlFor="pw-cur">
            <input id="pw-cur" className="input" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
          </Field>
          <div className="form-grid">
            <Field label="Nova senha" htmlFor="pw-new">
              <input id="pw-new" className="input" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} required />
            </Field>
            <Field label="Confirmar" htmlFor="pw-again">
              <input id="pw-again" className="input" type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} required />
            </Field>
          </div>
          {error && <Alert tone="danger">{error}</Alert>}
          <div className="row">
            <Button type="submit" icon={<KeyRound />} loading={change.isPending}>
              Alterar senha
            </Button>
            <Button
              variant="ghost"
              icon={<LogOut />}
              loading={logoutOthers.isPending}
              disabled={sessions <= 1}
              onClick={async () => {
                const { confirmed } = await confirm({
                  title: 'Encerrar outras sessões?',
                  message: 'Todos os outros dispositivos conectados precisarão entrar novamente.',
                  confirmLabel: 'Encerrar sessões',
                  tone: 'primary',
                });
                if (confirmed) logoutOthers.mutate();
              }}
            >
              Encerrar outras sessões
            </Button>
          </div>
        </form>
      </div>
    </Card>
  );
}
