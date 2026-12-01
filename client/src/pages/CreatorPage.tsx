import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Eye,
  Fingerprint,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import {
  ACCESSORIES,
  BODY_TYPES,
  CLOTHING_STYLES,
  COLOR_PALETTES,
  EYE_COLORS,
  FACE_SHAPES,
  FACIAL_FEATURES,
  HAIR_COLORS,
  HAIR_LENGTHS,
  HAIR_STYLES,
  HAIR_TEXTURES,
  MAKEUP_STYLES,
  MAX_AGE,
  MIN_AGE,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SKIN_TONES,
  buildIdentitySheet,
  buildImagePrompt,
  emptyInfluencerInput,
  influencerInputSchema,
  optionLabel,
  suggestHandle,
  type Appearance,
  type Influencer,
  type InfluencerInput,
} from '@nexus/shared';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { GenerateDialog } from '../components/GenerateDialog';
import { Button } from '../components/ui/button';
import { Badge, ErrorState, Notice, PageLoader } from '../components/ui/feedback';
import { Field, Input, Select, Textarea } from '../components/ui/form';
import { Card, DefinitionList, PageHeader } from '../components/ui/layout';
import { ChipGroup, SwatchGroup } from '../components/ui/pickers';
import { ApiError, errorMessage } from '../lib/api';
import { cn } from '../lib/cn';
import { useInfluencer, useSaveInfluencer, useSettings } from '../lib/queries';
import { useToast } from '../providers/toast';

const DRAFT_KEY = 'nexus.creator.draft';

const STEPS = [
  { id: 'profile', label: 'Perfil', fields: ['name', 'handle', 'age', 'niche', 'nicheDetails', 'bio', 'appearance.presentation'] },
  { id: 'face', label: 'Rosto', fields: ['appearance.skinTone', 'appearance.faceShape', 'appearance.eyeColor', 'appearance.facialFeatures'] },
  { id: 'hair', label: 'Cabelo', fields: ['appearance.hairColor', 'appearance.hairLength', 'appearance.hairTexture', 'appearance.hairStyle'] },
  {
    id: 'style',
    label: 'Corpo e estilo',
    fields: ['appearance.bodyType', 'appearance.clothingStyle', 'appearance.clothingNotes', 'appearance.accessories', 'appearance.makeup'],
  },
  {
    id: 'persona',
    label: 'Foto e personalidade',
    fields: [
      'appearance.photoStyle',
      'appearance.colorPalette',
      'appearance.visualNotes',
      'personality',
      'appearance.freeDescription',
      'identityNotes',
    ],
  },
  { id: 'review', label: 'Revisão', fields: [] },
] as const;

function readDraft(): InfluencerInput | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const base = emptyInfluencerInput();
    const parsed = JSON.parse(raw) as Partial<InfluencerInput>;
    return { ...base, ...parsed, appearance: { ...base.appearance, ...parsed.appearance }, personality: { ...base.personality, ...parsed.personality } };
  } catch {
    return null;
  }
}

function toInput(inf: Influencer): InfluencerInput {
  return {
    name: inf.name,
    handle: inf.handle,
    bio: inf.bio,
    age: inf.age,
    niche: inf.niche as InfluencerInput['niche'],
    nicheDetails: inf.nicheDetails,
    personality: inf.personality,
    appearance: inf.appearance,
    identityNotes: inf.identityNotes,
  };
}

export function CreatorPage() {
  const { id } = useParams();
  const existing = useInfluencer(id);
  if (id && existing.isLoading) return <PageLoader />;
  if (id && (existing.isError || !existing.data))
    return <ErrorState message={existing.error ? errorMessage(existing.error) : 'Personagem não encontrado.'} />;
  return <CreatorForm key={id ?? 'new'} existing={existing.data ?? null} />;
}

function CreatorForm({ existing }: { existing: Influencer | null }) {
  const navigate = useNavigate();
  const toast = useToast();
  const save = useSaveInfluencer();
  const settings = useSettings();
  const isEdit = !!existing;

  const [initialDraft] = useState(() => (existing ? null : readDraft()));
  const [form, setForm] = useState<InfluencerInput>(() => (existing ? toInput(existing) : (initialDraft ?? emptyInfluencerInput())));
  const [handleTouched, setHandleTouched] = useState(isEdit || !!initialDraft?.handle);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generateFor, setGenerateFor] = useState<string | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  // Rascunho automático (apenas para personagens novos).
  useEffect(() => {
    if (isEdit) return;
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
      } catch {
        /* sem armazenamento local */
      }
    }, 400);
    return () => window.clearTimeout(t);
  }, [form, isEdit]);

  const set = <K extends keyof InfluencerInput>(key: K, value: InfluencerInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      const { [key as string]: _removed, ...rest } = e;
      return rest;
    });
  };
  const setA = <K extends keyof Appearance>(key: K, value: Appearance[K]) =>
    setForm((f) => ({ ...f, appearance: { ...f.appearance, [key]: value } }));

  const sheet = useMemo(() => buildIdentitySheet(form), [form]);
  const prompt = useMemo(() => buildImagePrompt(form, { referenceCount: existing?.identity.referenceImageIds.length ?? 0 }), [form, existing]);

  function validate(stepIndex?: number): boolean {
    const result = influencerInputSchema.safeParse(form);
    if (result.success) {
      setErrors({});
      return true;
    }
    const all: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.map(String).join('.');
      all[path] ??= issue.message;
    }
    if (stepIndex !== undefined) {
      const fields = STEPS[stepIndex]!.fields as readonly string[];
      const scoped = Object.fromEntries(Object.entries(all).filter(([p]) => fields.some((f) => p === f || p.startsWith(`${f}.`))));
      setErrors(scoped);
      return Object.keys(scoped).length === 0;
    }
    setErrors(all);
    const firstStep = STEPS.findIndex((s) => (s.fields as readonly string[]).some((f) => Object.keys(all).some((p) => p === f || p.startsWith(`${f}.`))));
    if (firstStep >= 0) goTo(firstStep);
    return false;
  }

  function goTo(index: number) {
    setStep(index);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function next() {
    if (validate(step)) goTo(Math.min(step + 1, STEPS.length - 1));
  }

  async function submit(thenGenerate: boolean) {
    if (!validate()) {
      toast.error('Revise os campos destacados.');
      return;
    }
    try {
      const saved = await save.mutateAsync({ id: existing?.id, input: influencerInputSchema.parse(form) });
      if (!isEdit) localStorage.removeItem(DRAFT_KEY);
      toast.success(isEdit ? 'Personagem atualizado.' : `${saved.name} foi criado. A ficha de identidade está salva.`);
      if (thenGenerate) setGenerateFor(saved.id);
      else navigate(`/influenciadores/${saved.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.details.length) {
        setErrors(err.fieldErrors);
        const firstStep = STEPS.findIndex((s) => (s.fields as readonly string[]).some((f) => err.details.some((d) => d.path === f || d.path.startsWith(`${f}.`))));
        if (firstStep >= 0) goTo(firstStep);
      }
      toast.error(errorMessage(err));
    }
  }

  function resetDraft() {
    localStorage.removeItem(DRAFT_KEY);
    setForm(emptyInfluencerInput());
    setHandleTouched(false);
    setErrors({});
    goTo(0);
  }

  const providerConfigured = !!settings.data?.imageProvider.active;
  const current = STEPS[step]!;
  const a = form.appearance;

  return (
    <div className="animate-fade-in scroll-mt-20 lg:scroll-mt-8" ref={topRef}>
      <PageHeader
        eyebrow={isEdit ? 'Editar personagem' : 'Criador'}
        title={isEdit ? `Editar ${existing!.name}` : 'Novo influenciador virtual'}
        description="Monte a identidade do personagem fictício adulto em etapas. Tudo fica salvo na ficha de identidade e é reutilizado nas próximas gerações."
        actions={
          !isEdit && initialDraft ? (
            <Button size="sm" variant="ghost" icon={<RotateCcw className="size-4" />} onClick={resetDraft}>
              Descartar rascunho
            </Button>
          ) : isEdit ? (
            <Link to={`/influenciadores/${existing!.id}`} className="text-muted hover:text-fg text-sm">
              Cancelar edição
            </Link>
          ) : undefined
        }
      />

      {/* Indicador de etapas */}
      <div className="mb-6">
        <div className="text-muted mb-2 flex items-center justify-between text-xs sm:hidden">
          <span>
            Etapa {step + 1} de {STEPS.length} · <span className="text-fg font-medium">{current.label}</span>
          </span>
        </div>
        <div className="bg-surface-3 mb-3 h-1 overflow-hidden rounded-full sm:hidden">
          <div className="bg-accent h-full rounded-full transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
        </div>
        <ol className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
          {STEPS.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => (i <= step || validate(step) ? goTo(i) : undefined)}
                  className={cn(
                    'flex h-9 items-center gap-2 rounded-full border pr-3.5 pl-1.5 text-xs font-medium transition-all',
                    active ? 'border-accent/60 bg-accent/12 text-fg' : done ? 'border-line text-fg hover:border-line-strong' : 'border-line text-muted hover:text-fg',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-6 items-center justify-center rounded-full text-[11px]',
                      active ? 'bg-accent text-white' : done ? 'bg-success/20 text-success' : 'bg-surface-3 text-muted',
                    )}
                  >
                    {done ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  {s.label}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Prévia (no celular aparece antes do formulário) */}
        <aside className="lg:order-2">
          <div className="lg:sticky lg:top-8">
            <Card className="overflow-hidden">
              <div className="flex gap-4 p-3 lg:block lg:p-0">
                <CharacterAvatar
                  appearance={a}
                  className="bg-surface-2 aspect-[4/5] w-28 shrink-0 rounded-xl sm:w-36 lg:w-full lg:rounded-none"
                />
                <div className="min-w-0 py-1 lg:p-5">
                  <p className="font-display truncate text-lg font-semibold">{form.name || 'Sem nome'}</p>
                  <p className="text-muted truncate text-xs">@{form.handle || 'identificador'}</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <Badge tone="accent">{optionLabel(NICHES, form.niche)}</Badge>
                    <Badge>{form.age} anos</Badge>
                    <Badge>{optionLabel(PRESENTATIONS, a.presentation)}</Badge>
                  </div>
                  <p className="text-subtle mt-3 text-[11px] leading-relaxed">
                    Prévia ilustrativa montada com suas escolhas. Não é a imagem final: a foto realista é criada pelo provedor de IA.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </aside>

        <div className="min-w-0 lg:order-1">
          <Card className="p-5 sm:p-7">
            <h2 className="font-display mb-5 text-lg font-semibold">{current.label}</h2>

            {current.id === 'profile' && (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nome artístico" required error={errors.name}>
                  {(p) => (
                    <Input
                      {...p}
                      value={form.name}
                      maxLength={60}
                      placeholder="Ex.: Luna Vega"
                      data-autofocus
                      onChange={(e) => {
                        set('name', e.target.value);
                        if (!handleTouched) set('handle', suggestHandle(e.target.value));
                      }}
                    />
                  )}
                </Field>
                <Field label="Identificador único" required error={errors.handle} hint="Usado como @ do personagem. Letras minúsculas, números, ponto e _.">
                  {(p) => (
                    <Input
                      {...p}
                      value={form.handle}
                      maxLength={31}
                      autoCapitalize="none"
                      placeholder="luna.vega"
                      leading={<span className="text-sm">@</span>}
                      onChange={(e) => {
                        setHandleTouched(true);
                        set('handle', e.target.value.toLowerCase().replace(/^@/, ''));
                      }}
                    />
                  )}
                </Field>
                <Field label="Idade fictícia" required error={errors.age} hint={`Sempre adulto: ${MIN_AGE} anos ou mais.`}>
                  {(p) => (
                    <Input
                      {...p}
                      type="number"
                      inputMode="numeric"
                      min={MIN_AGE}
                      max={MAX_AGE}
                      value={Number.isNaN(form.age) ? '' : form.age}
                      onChange={(e) => set('age', e.target.value === '' ? Number.NaN : Number(e.target.value))}
                    />
                  )}
                </Field>
                <Field label="Nicho de conteúdo" required error={errors.niche}>
                  {(p) => (
                    <Select {...p} value={form.niche} onChange={(e) => set('niche', e.target.value as InfluencerInput['niche'])}>
                      {NICHES.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
                <div className="sm:col-span-2">
                  <Group label="Gênero / apresentação visual">
                    <ChipGroup options={PRESENTATIONS} value={a.presentation} onChange={(v) => setA('presentation', v)} label="Apresentação" />
                  </Group>
                </div>
                <Field label="Detalhes do nicho" className="sm:col-span-2" hint="Opcional. Ex.: viagens econômicas pela América do Sul." error={errors.nicheDetails}>
                  {(p) => <Input {...p} value={form.nicheDetails} maxLength={200} onChange={(e) => set('nicheDetails', e.target.value)} />}
                </Field>
                <Field label="Biografia" className="sm:col-span-2" error={errors.bio} counter={{ value: form.bio.length, max: 1000 }}>
                  {(p) => (
                    <Textarea
                      {...p}
                      rows={4}
                      maxLength={1000}
                      value={form.bio}
                      placeholder="Quem é este personagem? História, valores, tom de voz…"
                      onChange={(e) => set('bio', e.target.value)}
                    />
                  )}
                </Field>
              </div>
            )}

            {current.id === 'face' && (
              <div className="space-y-6">
                <Group label="Tom de pele">
                  <SwatchGroup options={SKIN_TONES} value={a.skinTone} onChange={(v) => setA('skinTone', v)} label="Tom de pele" />
                </Group>
                <Group label="Formato do rosto">
                  <ChipGroup options={FACE_SHAPES} value={a.faceShape} onChange={(v) => setA('faceShape', v)} label="Formato do rosto" />
                </Group>
                <Group label="Cor dos olhos">
                  <SwatchGroup options={EYE_COLORS} value={a.eyeColor} onChange={(v) => setA('eyeColor', v)} label="Cor dos olhos" />
                </Group>
                <Group label="Características faciais" hint="Escolha quantas quiser.">
                  <ChipGroup
                    multiple
                    options={FACIAL_FEATURES}
                    value={a.facialFeatures}
                    onChange={(v) => setA('facialFeatures', v)}
                    label="Características faciais"
                    size="sm"
                  />
                </Group>
              </div>
            )}

            {current.id === 'hair' && (
              <div className="space-y-6">
                <Group label="Cor do cabelo">
                  <SwatchGroup options={HAIR_COLORS} value={a.hairColor} onChange={(v) => setA('hairColor', v)} label="Cor do cabelo" />
                </Group>
                <Group label="Comprimento">
                  <ChipGroup options={HAIR_LENGTHS} value={a.hairLength} onChange={(v) => setA('hairLength', v)} label="Comprimento" />
                </Group>
                <Group label="Textura">
                  <ChipGroup options={HAIR_TEXTURES} value={a.hairTexture} onChange={(v) => setA('hairTexture', v)} label="Textura" />
                </Group>
                <Group label="Penteado / corte">
                  <ChipGroup options={HAIR_STYLES} value={a.hairStyle} onChange={(v) => setA('hairStyle', v)} label="Penteado" size="sm" />
                </Group>
              </div>
            )}

            {current.id === 'style' && (
              <div className="space-y-6">
                <Group label="Estilo corporal geral">
                  <ChipGroup options={BODY_TYPES} value={a.bodyType} onChange={(v) => setA('bodyType', v)} label="Estilo corporal" />
                </Group>
                <Group label="Estilo de roupas">
                  <ChipGroup options={CLOTHING_STYLES} value={a.clothingStyle} onChange={(v) => setA('clothingStyle', v)} label="Roupas" size="sm" />
                </Group>
                <Field label="Detalhes das roupas" hint="Opcional. Ex.: peças de linho, tons terrosos, tênis branco." error={errors['appearance.clothingNotes']}>
                  {(p) => <Input {...p} value={a.clothingNotes} maxLength={500} onChange={(e) => setA('clothingNotes', e.target.value)} />}
                </Field>
                <Group label="Acessórios">
                  <ChipGroup multiple options={ACCESSORIES} value={a.accessories} onChange={(v) => setA('accessories', v)} label="Acessórios" size="sm" />
                </Group>
                <Group label="Maquiagem / cuidados">
                  <ChipGroup options={MAKEUP_STYLES} value={a.makeup} onChange={(v) => setA('makeup', v)} label="Maquiagem" size="sm" />
                </Group>
              </div>
            )}

            {current.id === 'persona' && (
              <div className="space-y-6">
                <Group label="Estilo fotográfico">
                  <ChipGroup options={PHOTO_STYLES} value={a.photoStyle} onChange={(v) => setA('photoStyle', v)} label="Estilo fotográfico" size="sm" />
                </Group>
                <Group label="Paleta de cores preferida">
                  <ChipGroup options={COLOR_PALETTES} value={a.colorPalette} onChange={(v) => setA('colorPalette', v)} label="Paleta" size="sm" />
                </Group>
                <Field label="Preferências visuais" hint="Opcional. Ex.: ambientes minimalistas, luz natural, cafés e praias." error={errors['appearance.visualNotes']}>
                  {(p) => <Input {...p} value={a.visualNotes} maxLength={500} onChange={(e) => setA('visualNotes', e.target.value)} />}
                </Field>
                <Group label="Personalidade" hint="Até 6 traços. Aparecem na expressão e na linguagem corporal." error={errors['personality.traits']}>
                  <ChipGroup
                    multiple
                    max={6}
                    options={PERSONALITY_TRAITS}
                    value={form.personality.traits}
                    onChange={(v) => set('personality', { ...form.personality, traits: v })}
                    label="Traços de personalidade"
                    size="sm"
                  />
                </Group>
                <Field label="Atitude / tom de voz" hint="Opcional." error={errors['personality.description']}>
                  {(p) => (
                    <Input
                      {...p}
                      value={form.personality.description}
                      maxLength={1000}
                      placeholder="Ex.: fala de forma leve e próxima, adora dicas práticas"
                      onChange={(e) => set('personality', { ...form.personality, description: e.target.value })}
                    />
                  )}
                </Field>
                <Field
                  label="Descrição livre da aparência"
                  hint="Explique com suas palavras como o personagem deve parecer. Entra no prompt como foi escrito."
                  error={errors['appearance.freeDescription']}
                  counter={{ value: a.freeDescription.length, max: 2000 }}
                >
                  {(p) => (
                    <Textarea
                      {...p}
                      rows={4}
                      maxLength={2000}
                      value={a.freeDescription}
                      placeholder="Ex.: sorriso largo, olhar confiante, pequenas sardas no nariz, sempre com brincos dourados finos"
                      onChange={(e) => setA('freeDescription', e.target.value)}
                    />
                  )}
                </Field>
                <Field
                  label="Notas de identidade (traços fixos)"
                  hint="Detalhes que nunca devem mudar entre imagens. Ex.: pequena cicatriz na sobrancelha esquerda."
                  error={errors.identityNotes}
                  counter={{ value: form.identityNotes.length, max: 1500 }}
                >
                  {(p) => (
                    <Textarea {...p} rows={3} maxLength={1500} value={form.identityNotes} onChange={(e) => set('identityNotes', e.target.value)} />
                  )}
                </Field>
              </div>
            )}

            {current.id === 'review' && (
              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Fingerprint className="text-accent size-4" />
                    <h3 className="font-display text-sm font-semibold">Ficha de identidade</h3>
                  </div>
                  <DefinitionList
                    items={[
                      { label: 'Aparência geral', value: sheet.appearance },
                      { label: 'Rosto', value: sheet.face },
                      { label: 'Olhos', value: sheet.eyes },
                      { label: 'Cabelo', value: sheet.hair },
                      { label: 'Estilo', value: sheet.style },
                      { label: 'Fotografia', value: sheet.photography },
                      { label: 'Identidade', value: sheet.identity || <span className="text-subtle">—</span> },
                    ]}
                  />
                </div>
                <div className="border-line rounded-xl border">
                  <button
                    type="button"
                    onClick={() => setShowPrompt((v) => !v)}
                    className="text-muted hover:text-fg flex w-full items-center justify-between px-4 py-3 text-sm font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <Eye className="size-4" /> Prévia do prompt de retrato
                    </span>
                    <span className="text-xs">{showPrompt ? 'Ocultar' : 'Mostrar'}</span>
                  </button>
                  {showPrompt && (
                    <div className="border-line border-t">
                      <button
                        type="button"
                        className="text-muted hover:text-fg flex items-center gap-1 px-4 pt-3 text-xs"
                        onClick={() => navigator.clipboard?.writeText(prompt).then(() => toast.info('Prompt copiado.'))}
                      >
                        <Copy className="size-3.5" /> Copiar
                      </button>
                      <pre className="text-muted max-h-72 overflow-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap">{prompt}</pre>
                    </div>
                  )}
                </div>
                <Notice tone="accent" icon={<Sparkles />} title="Consistência entre imagens">
                  A ficha acima é reutilizada em todas as gerações. Para aumentar a semelhança, marque as melhores imagens como
                  referência no perfil. Mesmo assim, os modelos atuais não garantem um rosto idêntico em todas as imagens.
                </Notice>
                {!providerConfigured && settings.isSuccess && (
                  <Notice tone="warning" title="Geração ainda não configurada">
                    Você pode salvar o personagem agora e gerar a imagem quando o provedor estiver configurado em Configurações.
                  </Notice>
                )}
              </div>
            )}
          </Card>

          {/* Navegação entre etapas */}
          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <Button
              variant="ghost"
              icon={<ArrowLeft className="size-4" />}
              onClick={() => (step === 0 ? navigate(-1) : goTo(step - 1))}
            >
              {step === 0 ? 'Voltar' : 'Etapa anterior'}
            </Button>
            <div className="flex flex-col gap-2 sm:flex-row">
              {current.id !== 'review' ? (
                <>
                  {isEdit && (
                    <Button icon={<Save className="size-4" />} onClick={() => submit(false)} loading={save.isPending}>
                      Salvar alterações
                    </Button>
                  )}
                  <Button variant="primary" onClick={next}>
                    Próxima etapa <ArrowRight className="size-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Button icon={<Save className="size-4" />} onClick={() => submit(false)} loading={save.isPending && !generateFor}>
                    {isEdit ? 'Salvar alterações' : 'Salvar personagem'}
                  </Button>
                  <Button
                    variant="primary"
                    icon={<Sparkles className="size-4" />}
                    onClick={() => submit(true)}
                    disabled={!providerConfigured || save.isPending}
                    title={providerConfigured ? undefined : 'Configure um provedor de imagens primeiro'}
                  >
                    Salvar e gerar imagem
                  </Button>
                </>
              )}
            </div>
          </div>
          {!isEdit && (
            <p className="text-subtle mt-3 text-center text-[11px] sm:text-right">Rascunho salvo automaticamente neste navegador.</p>
          )}
        </div>
      </div>

      <GenerateDialog
        open={!!generateFor}
        influencerId={generateFor ?? undefined}
        title="Gerar imagem principal"
        onClose={() => {
          const target = generateFor;
          setGenerateFor(null);
          if (target) navigate(`/influenciadores/${target}`);
        }}
      />
    </div>
  );
}

function Group({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-fg/90 mb-2.5 text-[13px] font-medium">{label}</legend>
      {children}
      {(error || hint) && <p className={cn('mt-2 text-xs', error ? 'text-danger' : 'text-subtle')}>{error ?? hint}</p>}
    </fieldset>
  );
}

