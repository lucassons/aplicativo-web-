import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Save, Sparkles, Wand2 } from 'lucide-react';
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
  HEIGHTS,
  LIGHTING,
  MAKEUP_STYLES,
  NICHES,
  PERSONALITY_TRAITS,
  PHOTO_STYLES,
  PRESENTATIONS,
  SKIN_TONES,
  labelOf,
} from '../../../shared/options';
import { buildIdentitySheet, buildImagePrompt } from '../../../shared/prompt';
import { checkTextSafety, MIN_CHARACTER_AGE } from '../../../shared/safety';
import { DEFAULT_APPEARANCE, influencerInputSchema, type Appearance, type InfluencerInput } from '../../../shared/schemas';
import type { InfluencerSummary } from '../../../shared/types';
import { CharacterPreview } from '../components/CharacterPreview';
import { useFeedback } from '../components/feedback';
import { GenerateDialog } from '../components/GenerateDialog';
import { MediaImage } from '../components/media';
import { Alert, Badge, Button, Card, ErrorState, Field, Loading, MultiChips, OptionChips, PageHeader } from '../components/ui';
import { api, ApiError, errorMessage } from '../lib/api';
import { slugifyHandle } from '../lib/format';
import { invalidateData, useInfluencer } from '../lib/queries';

type FormState = Omit<InfluencerInput, 'age'> & { age: number | '' };

const EMPTY: FormState = {
  stageName: '',
  handle: '',
  bio: '',
  age: 25,
  niche: 'lifestyle',
  nicheDetail: '',
  personalityTraits: [],
  personalityNotes: '',
  appearance: { ...DEFAULT_APPEARANCE },
  freeDescription: '',
  identityNotes: '',
};

const STEPS = [
  { id: 'identity', title: 'Identidade', hint: 'Nome, idade e nicho' },
  { id: 'face', title: 'Rosto', hint: 'Pele, formato e olhos' },
  { id: 'hair', title: 'Cabelo', hint: 'Cor, textura e estilo' },
  { id: 'style', title: 'Corpo e estilo', hint: 'Roupas e acessórios' },
  { id: 'persona', title: 'Personalidade', hint: 'Atitude e fotografia' },
  { id: 'review', title: 'Revisão', hint: 'Descrição livre e salvar' },
] as const;

/** Campos validados ao avançar de cada etapa. */
const STEP_FIELDS: Record<number, string[]> = {
  0: ['stageName', 'handle', 'age', 'niche', 'nicheDetail', 'bio'],
  3: ['appearance.clothingNotes'],
  4: ['personalityTraits', 'personalityNotes', 'appearance.visualNotes'],
};

export default function CreatorPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const existing = useInfluencer(id);
  const navigate = useNavigate();
  const { toast } = useFeedback();

  const [form, setForm] = useState<FormState>(EMPTY);
  const [handleTouched, setHandleTouched] = useState(false);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [showPrompt, setShowPrompt] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!editing) {
      setForm(EMPTY);
      setHandleTouched(false);
      setStep(0);
      setSavedId(null);
      return;
    }
    const inf = existing.data?.influencer;
    if (inf) {
      setForm({
        stageName: inf.stageName,
        handle: inf.handle,
        bio: inf.bio,
        age: inf.age,
        niche: inf.niche,
        nicheDetail: inf.nicheDetail,
        personalityTraits: inf.personalityTraits,
        personalityNotes: inf.personalityNotes,
        appearance: inf.appearance,
        freeDescription: inf.freeDescription,
        identityNotes: inf.identityNotes,
      });
      setHandleTouched(true);
      setSavedId(inf.id);
    }
  }, [editing, existing.data]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: '' }));
  };
  const setA = <K extends keyof Appearance>(key: K, value: Appearance[K]) => {
    setForm((f) => ({ ...f, appearance: { ...f.appearance, [key]: value } }));
    setErrors((e) => ({ ...e, [`appearance.${key}`]: '' }));
  };

  const setName = (name: string) => {
    setForm((f) => ({ ...f, stageName: name, handle: handleTouched ? f.handle : slugifyHandle(name) }));
    setErrors((e) => ({ ...e, stageName: '', handle: '' }));
  };

  const validate = (fieldsToCheck?: string[]): Record<string, string> | null => {
    const result = influencerInputSchema.safeParse({ ...form, age: form.age === '' ? undefined : form.age });
    const next: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path.join('.');
        if (!next[key]) next[key] = issue.message;
      }
    }
    const safety = checkTextSafety(form.stageName, form.bio, form.nicheDetail, form.personalityNotes, form.freeDescription, form.identityNotes, form.appearance.clothingNotes, form.appearance.visualNotes);
    if (!safety.ok) next._safety = safety.reason!;
    const relevant = fieldsToCheck ? Object.fromEntries(Object.entries(next).filter(([k]) => fieldsToCheck.includes(k) || k === '_safety')) : next;
    setErrors(relevant);
    return Object.keys(relevant).length === 0 ? null : relevant;
  };

  /** Etapa onde está o primeiro campo com erro. */
  const stepOf = (errs: Record<string, string>): number => {
    const keys = Object.keys(errs);
    for (let i = 0; i < STEPS.length; i += 1) if (keys.some((k) => STEP_FIELDS[i]?.includes(k))) return i;
    if (keys.some((k) => k === 'freeDescription' || k === 'identityNotes')) return 5;
    return step;
  };

  const save = useMutation({
    mutationFn: async () => {
      const body = influencerInputSchema.parse({ ...form, age: form.age === '' ? undefined : form.age });
      return savedId
        ? api.patch<{ influencer: InfluencerSummary }>(`/api/influencers/${savedId}`, body)
        : api.post<{ influencer: InfluencerSummary }>('/api/influencers', body);
    },
  });

  const submit = async (thenGenerate: boolean) => {
    const invalid = validate();
    if (invalid) {
      toast('error', 'Revise os campos destacados', Object.values(invalid)[0]);
      setStep(stepOf(invalid));
      return;
    }
    try {
      const { influencer } = await save.mutateAsync();
      setSavedId(influencer.id);
      await invalidateData();
      toast('success', savedId ? 'Alterações salvas' : 'Influenciador criado', 'A ficha de identidade foi salva.');
      if (thenGenerate) setGenerateOpen(true);
      else navigate(`/influenciadores/${influencer.id}`);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) {
        setErrors(err.fields);
        setStep(stepOf(err.fields));
      }
      toast('error', 'Não foi possível salvar', errorMessage(err));
    }
  };

  const next = () => {
    if (validate(STEP_FIELDS[step])) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const characterForPrompt = useMemo(() => ({ ...form, age: Number(form.age) || MIN_CHARACTER_AGE }), [form]);
  const sheet = useMemo(() => buildIdentitySheet(characterForPrompt), [characterForPrompt]);
  const prompt = useMemo(() => buildImagePrompt({ character: characterForPrompt, aspectRatio: '3:4' }), [characterForPrompt]);
  const a = form.appearance;
  const mainImageId = existing.data?.influencer.mainImageId;

  if (editing && existing.isLoading) return <Loading />;
  if (editing && existing.error) return <ErrorState error={existing.error} onRetry={() => existing.refetch()} />;

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Wand2 size={13} aria-hidden /> Criador de influenciadores
          </>
        }
        title={editing ? `Editar ${existing.data?.influencer.stageName ?? ''}` : 'Novo influenciador'}
        description="Configure um personagem adulto fictício em etapas. Tudo o que você definir vira a ficha de identidade usada nas gerações."
        actions={
          editing ? (
            <Link to={`/influenciadores/${id}`} className="btn">
              <ArrowLeft aria-hidden /> Voltar ao perfil
            </Link>
          ) : undefined
        }
      />

      <ol className="stepper" aria-label="Etapas do criador">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              className={`step ${i === step ? 'current' : ''} ${i < step ? 'done' : ''}`}
              aria-current={i === step ? 'step' : undefined}
              onClick={() => (i < step || !validate(STEP_FIELDS[step]) ? setStep(i) : undefined)}
            >
              <span className="step-num">{i < step ? <Check size={14} aria-hidden /> : i + 1}</span>
              <span className="step-text">
                <strong>{s.title}</strong>
                <small>{s.hint}</small>
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="creator">
        <aside className={`creator-preview ${previewOpen ? 'open' : ''}`}>
          <Card className="preview-card">
            <button type="button" className="preview-toggle" onClick={() => setPreviewOpen((v) => !v)} aria-expanded={previewOpen}>
              <span>
                <strong>{form.stageName || 'Seu personagem'}</strong>
                <small>{form.handle ? `@${form.handle}` : 'Prévia ao vivo'}</small>
              </span>
              {previewOpen ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />}
            </button>
            <div className="preview-visual">
              {mainImageId ? <MediaImage mediaId={mainImageId} alt="Imagem principal atual" /> : <CharacterPreview appearance={a} name={form.stageName} />}
              <span className="cover-tag">{mainImageId ? 'Imagem principal atual' : 'Prévia esquemática · não é imagem de IA'}</span>
            </div>
            <div className="preview-meta">
              <div className="row" style={{ gap: 6 }}>
                <Badge tone="accent">{labelOf(NICHES, form.niche)}</Badge>
                <Badge>{form.age || '—'} anos</Badge>
                <Badge>{labelOf(PRESENTATIONS, a.presentation)}</Badge>
              </div>
              <dl className="mini-kv">
                <dt>Rosto</dt>
                <dd>{sheet.facialFeatures}</dd>
                <dt>Cabelo</dt>
                <dd>{sheet.hair}</dd>
                <dt>Olhos</dt>
                <dd>{sheet.eyes}</dd>
                <dt>Estilo</dt>
                <dd>{sheet.visualStyle}</dd>
              </dl>
            </div>
          </Card>
        </aside>

        <Card className="creator-form">
          <div className="card-body" style={{ paddingTop: 22 }}>
            <div className="step-heading">
              <span className="eyebrow">
                Etapa {step + 1} de {STEPS.length}
              </span>
              <h2>{STEPS[step]!.title}</h2>
            </div>

            {errors._safety && (
              <div style={{ marginBottom: 16 }}>
                <Alert tone="danger">{errors._safety}</Alert>
              </div>
            )}

            {step === 0 && (
              <div className="form-grid">
                <Field label="Nome artístico" error={errors.stageName} htmlFor="c-name">
                  <input id="c-name" className="input" maxLength={60} value={form.stageName} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Luna Vale" aria-invalid={Boolean(errors.stageName)} />
                </Field>
                <Field label="Identificador único" error={errors.handle} hint="Usado como @ do personagem dentro do estúdio." htmlFor="c-handle">
                  <div className="input-group">
                    <span className="input-prefix">@</span>
                    <input
                      id="c-handle"
                      className="input"
                      maxLength={30}
                      value={form.handle}
                      autoCapitalize="none"
                      aria-invalid={Boolean(errors.handle)}
                      onChange={(e) => {
                        setHandleTouched(true);
                        set('handle', e.target.value.toLowerCase().replace(/[^a-z0-9._]/g, ''));
                      }}
                    />
                  </div>
                </Field>
                <Field label="Idade fictícia" error={errors.age} hint="Sempre adulto: 18 anos ou mais." htmlFor="c-age">
                  <input
                    id="c-age"
                    className="input"
                    type="number"
                    inputMode="numeric"
                    min={MIN_CHARACTER_AGE}
                    max={99}
                    value={form.age}
                    aria-invalid={Boolean(errors.age)}
                    onChange={(e) => set('age', e.target.value === '' ? '' : Number(e.target.value))}
                  />
                </Field>
                <Field label="Nicho de conteúdo" htmlFor="c-niche">
                  <select id="c-niche" className="select" value={form.niche} onChange={(e) => set('niche', e.target.value as FormState['niche'])}>
                    {NICHES.map((n) => (
                      <option key={n.value} value={n.value}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Apresentação visual" className="span-2">
                  <OptionChips label="Apresentação visual" options={PRESENTATIONS} value={a.presentation} onChange={(v) => setA('presentation', v)} />
                </Field>
                <Field label="Foco do nicho" optional error={errors.nicheDetail} hint="Ex.: moda sustentável, games indie, skincare masculino." className="span-2" htmlFor="c-niche-d">
                  <input id="c-niche-d" className="input" maxLength={80} value={form.nicheDetail} onChange={(e) => set('nicheDetail', e.target.value)} />
                </Field>
                <Field label="Biografia" optional error={errors.bio} className="span-2" htmlFor="c-bio">
                  <textarea id="c-bio" className="textarea" maxLength={1000} value={form.bio} onChange={(e) => set('bio', e.target.value)} placeholder="Quem é este personagem, o que compartilha e com quem fala." />
                </Field>
              </div>
            )}

            {step === 1 && (
              <div className="stack" style={{ gap: 22 }}>
                <Field label="Tom de pele">
                  <OptionChips label="Tom de pele" options={SKIN_TONES} value={a.skinTone} onChange={(v) => setA('skinTone', v)} swatches />
                </Field>
                <Field label="Formato geral do rosto">
                  <OptionChips label="Formato do rosto" options={FACE_SHAPES} value={a.faceShape} onChange={(v) => setA('faceShape', v)} />
                </Field>
                <Field label="Cor dos olhos">
                  <OptionChips label="Cor dos olhos" options={EYE_COLORS} value={a.eyeColor} onChange={(v) => setA('eyeColor', v)} swatches />
                </Field>
                <Field label="Características faciais" optional hint="Selecione quantas quiser.">
                  <MultiChips label="Características faciais" options={FACIAL_FEATURES} value={a.facialFeatures} onChange={(v) => setA('facialFeatures', v)} />
                </Field>
              </div>
            )}

            {step === 2 && (
              <div className="stack" style={{ gap: 22 }}>
                <Field label="Cor do cabelo">
                  <OptionChips label="Cor do cabelo" options={HAIR_COLORS} value={a.hairColor} onChange={(v) => setA('hairColor', v)} swatches />
                </Field>
                <Field label="Textura">
                  <OptionChips label="Textura do cabelo" options={HAIR_TEXTURES} value={a.hairTexture} onChange={(v) => setA('hairTexture', v)} />
                </Field>
                <Field label="Comprimento">
                  <OptionChips label="Comprimento do cabelo" options={HAIR_LENGTHS} value={a.hairLength} onChange={(v) => setA('hairLength', v)} />
                </Field>
                <Field label="Estilo / penteado">
                  <OptionChips label="Estilo do cabelo" options={HAIR_STYLES} value={a.hairStyle} onChange={(v) => setA('hairStyle', v)} />
                </Field>
              </div>
            )}

            {step === 3 && (
              <div className="stack" style={{ gap: 22 }}>
                <Field label="Estilo corporal geral">
                  <OptionChips label="Estilo corporal" options={BODY_TYPES} value={a.bodyType} onChange={(v) => setA('bodyType', v)} />
                </Field>
                <Field label="Estatura">
                  <OptionChips label="Estatura" options={HEIGHTS} value={a.height} onChange={(v) => setA('height', v)} />
                </Field>
                <Field label="Estilo de roupas">
                  <OptionChips label="Estilo de roupas" options={CLOTHING_STYLES} value={a.clothingStyle} onChange={(v) => setA('clothingStyle', v)} />
                </Field>
                <Field label="Peças marcantes" optional error={errors['appearance.clothingNotes']} hint="Ex.: jaqueta de couro preta, tons terrosos, tênis branco." htmlFor="c-cloth">
                  <input id="c-cloth" className="input" maxLength={300} value={a.clothingNotes} onChange={(e) => setA('clothingNotes', e.target.value)} />
                </Field>
                <Field label="Acessórios" optional>
                  <MultiChips label="Acessórios" options={ACCESSORIES} value={a.accessories} onChange={(v) => setA('accessories', v)} />
                </Field>
                <Field label="Maquiagem">
                  <OptionChips label="Maquiagem" options={MAKEUP_STYLES} value={a.makeup} onChange={(v) => setA('makeup', v)} />
                </Field>
              </div>
            )}

            {step === 4 && (
              <div className="stack" style={{ gap: 22 }}>
                <Field label="Traços de personalidade" optional hint="Até 6 — influenciam expressão e atitude nas imagens." error={errors.personalityTraits}>
                  <MultiChips label="Personalidade" options={PERSONALITY_TRAITS} value={form.personalityTraits} onChange={(v) => set('personalityTraits', v)} max={6} />
                </Field>
                <Field label="Notas de personalidade" optional error={errors.personalityNotes} htmlFor="c-pers">
                  <textarea id="c-pers" className="textarea" maxLength={600} value={form.personalityNotes} onChange={(e) => set('personalityNotes', e.target.value)} placeholder="Tom de voz, bordões, valores, como interage com a audiência." />
                </Field>
                <Field label="Estilo fotográfico">
                  <OptionChips label="Estilo fotográfico" options={PHOTO_STYLES} value={a.photoStyle} onChange={(v) => setA('photoStyle', v)} />
                </Field>
                <Field label="Iluminação preferida">
                  <OptionChips label="Iluminação" options={LIGHTING} value={a.lighting} onChange={(v) => setA('lighting', v)} />
                </Field>
                <Field label="Paleta de cores">
                  <OptionChips label="Paleta" options={COLOR_PALETTES} value={a.colorPalette} onChange={(v) => setA('colorPalette', v)} swatches />
                </Field>
                <Field label="Outras preferências visuais" optional error={errors['appearance.visualNotes']} htmlFor="c-vis">
                  <input id="c-vis" className="input" maxLength={500} value={a.visualNotes} onChange={(e) => setA('visualNotes', e.target.value)} placeholder="Ex.: cenários urbanos, fundo desfocado, granulação de filme." />
                </Field>
              </div>
            )}

            {step === 5 && (
              <div className="stack" style={{ gap: 20 }}>
                <Field label="Descrição livre da aparência" optional error={errors.freeDescription} hint="Explique com suas palavras detalhes que as opções não cobrem. Será incluída em todas as gerações." htmlFor="c-free">
                  <textarea id="c-free" className="textarea" rows={5} maxLength={2000} value={form.freeDescription} onChange={(e) => set('freeDescription', e.target.value)} placeholder="Ex.: sorriso largo com dentes levemente separados, sardas no nariz, sobrancelhas arqueadas…" />
                </Field>
                <Field label="Notas de identidade (para consistência)" optional error={errors.identityNotes} hint="Detalhes que NUNCA devem mudar entre imagens: cicatriz, tatuagem específica, pinta, formato do sorriso." htmlFor="c-idn">
                  <textarea id="c-idn" className="textarea" maxLength={1500} value={form.identityNotes} onChange={(e) => set('identityNotes', e.target.value)} />
                </Field>

                <div className="review-sheet">
                  <h3>Ficha de identidade</h3>
                  <dl className="kv">
                    <dt>Aparência geral</dt>
                    <dd>{sheet.generalAppearance}</dd>
                    <dt>Rosto</dt>
                    <dd>{sheet.facialFeatures}</dd>
                    <dt>Olhos</dt>
                    <dd>{sheet.eyes}</dd>
                    <dt>Cabelo</dt>
                    <dd>{sheet.hair}</dd>
                    <dt>Estilo visual</dt>
                    <dd>{sheet.visualStyle}</dd>
                    <dt>Fotografia</dt>
                    <dd>{sheet.photography}</dd>
                  </dl>
                </div>

                <div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowPrompt((v) => !v)} aria-expanded={showPrompt}>
                    {showPrompt ? <ChevronUp aria-hidden /> : <ChevronDown aria-hidden />} Ver prompt visual base
                  </button>
                  {showPrompt && <pre className="code-block" style={{ marginTop: 10 }}>{prompt}</pre>}
                </div>

                <Alert tone="info">
                  Ao salvar, a ficha fica registrada para todas as próximas gerações. Você pode gerar a imagem agora ou depois, pelo perfil do personagem.
                </Alert>
              </div>
            )}
          </div>

          <div className="creator-actions">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={back} disabled={step === 0}>
              Voltar
            </Button>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              {(editing || step === STEPS.length - 1) && (
                <Button icon={<Save />} loading={save.isPending} onClick={() => submit(false)}>
                  {editing ? 'Salvar' : 'Salvar personagem'}
                </Button>
              )}
              {step < STEPS.length - 1 ? (
                <Button variant="primary" onClick={next}>
                  Próximo <ArrowRight aria-hidden />
                </Button>
              ) : (
                <Button variant="primary" icon={<Sparkles />} loading={save.isPending} onClick={() => submit(true)}>
                  Salvar e gerar imagem
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>

      {savedId && (
        <GenerateDialog
          open={generateOpen}
          onClose={() => {
            setGenerateOpen(false);
            navigate(`/influenciadores/${savedId}`);
          }}
          influencerId={savedId}
        />
      )}
    </>
  );
}
