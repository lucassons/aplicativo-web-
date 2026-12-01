import { describe, expect, it } from 'vitest';
import {
  buildIdentitySheet,
  buildImagePrompt,
  emptyInfluencerInput,
  influencerInputSchema,
  suggestHandle,
  type InfluencerInput,
} from '../src';

function sample(overrides: Partial<InfluencerInput> = {}): InfluencerInput {
  const base = emptyInfluencerInput();
  return {
    ...base,
    name: 'Luna Vega',
    handle: 'luna.vega',
    age: 27,
    niche: 'travel',
    personality: { traits: ['confident', 'curious'], description: '' },
    appearance: { ...base.appearance, facialFeatures: ['freckles'], accessories: ['sunglasses'] },
    identityNotes: 'small scar above the left eyebrow',
    ...overrides,
  };
}

describe('ficha de identidade', () => {
  it('descreve rosto, cabelo, olhos e estilo a partir das opções salvas', () => {
    const sheet = buildIdentitySheet(sample(), ['ref-1']);
    expect(sheet.appearance).toContain('27-year-old adult woman');
    expect(sheet.face).toContain('light freckles');
    expect(sheet.hair).toBe('long wavy dark brown hair worn loose.');
    expect(sheet.eyes).toBe('warm brown eyes.');
    expect(sheet.style).toContain('stylish sunglasses');
    expect(sheet.identity).toContain('scar');
    expect(sheet.referenceImageIds).toEqual(['ref-1']);
  });

  it('omite textura e estilo quando o cabelo é raspado', () => {
    const input = sample();
    input.appearance.hairLength = 'buzz';
    expect(buildIdentitySheet(input).hair).toBe('buzz-cut dark brown hair.');
  });
});

describe('prompt visual', () => {
  it('inclui identidade, cena, regras de segurança e idade adulta', () => {
    const prompt = buildImagePrompt(sample(), { scene: 'tomando café em Lisboa', shot: 'half-body', aspectRatio: '9:16' });
    expect(prompt).toContain('"Luna Vega"');
    expect(prompt).toContain('tomando café em Lisboa.');
    expect(prompt).toContain('waist-up shot');
    expect(prompt).toContain('9:16 vertical');
    expect(prompt).toContain('clearly an adult (27 years old)');
    expect(prompt).toContain('must not resemble any real person');
    expect(prompt).not.toContain('REFERENCE IMAGES');
  });

  it('adiciona instruções de referência quando há imagens autorizadas', () => {
    const prompt = buildImagePrompt(sample(), { referenceCount: 2 });
    expect(prompt).toContain('2 attached images show this same character');
  });
});

describe('validação de personagem', () => {
  it('rejeita idade abaixo de 18 anos', () => {
    const result = influencerInputSchema.safeParse({ ...sample(), age: 17 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['age']);
  });

  it('normaliza o identificador (remove @ e usa minúsculas)', () => {
    const result = influencerInputSchema.parse({ ...sample(), handle: '@Luna.Vega' });
    expect(result.handle).toBe('luna.vega');
  });

  it('rejeita identificadores inválidos', () => {
    expect(influencerInputSchema.safeParse({ ...sample(), handle: 'a' }).success).toBe(false);
    expect(influencerInputSchema.safeParse({ ...sample(), handle: 'nome com espaço' }).success).toBe(false);
  });

  it('sugere identificadores a partir do nome', () => {
    expect(suggestHandle('Luna Vega')).toBe('luna.vega');
    expect(suggestHandle('Zoë  Ândrade!')).toBe('zoe.andrade');
    expect(suggestHandle('Al')).toBe('al.ai');
  });
});
