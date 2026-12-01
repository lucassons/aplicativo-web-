import { describe, expect, it } from 'vitest';
import { buildIdentitySheet, buildImagePrompt } from '../shared/prompt';
import { checkTextSafety } from '../shared/safety';
import { influencerInputSchema } from '../shared/schemas';
import { detectImage } from '../server/lib/imageInfo';
import { hashPassword, verifyPassword } from '../server/lib/passwords';
import { PNG_1X1, sampleInfluencer } from './helpers';

const character = influencerInputSchema.parse(sampleInfluencer());

describe('construtor de prompt', () => {
  it('é determinístico e incorpora a ficha de identidade', () => {
    const a = buildImagePrompt({ character, scene: 'na praia', aspectRatio: '1:1' });
    const b = buildImagePrompt({ character, scene: 'na praia', aspectRatio: '1:1' });
    expect(a).toBe(b);
    expect(a).toContain('olive skin');
    expect(a).toContain('long wavy dark brown hair');
    expect(a).toContain('square 1:1 framing');
    expect(a).not.toContain('Reference images');
  });

  it('menciona referências apenas quando existem', () => {
    expect(buildImagePrompt({ character, aspectRatio: '3:4', referenceCount: 2 })).toContain('2 attached image(s)');
  });

  it('gera ficha legível em português', () => {
    const sheet = buildIdentitySheet(character, 1);
    expect(sheet.generalAppearance).toContain('26 anos');
    expect(sheet.hair).toContain('Castanho escuro');
    expect(sheet.referenceImages).toBe(1);
  });
});

describe('filtro de segurança', () => {
  it.each(['uma adolescente sorrindo', 'teen model', 'personagem de 16 anos', 'roupa infantil', 'bebê'])('bloqueia "%s"', (txt) => {
    expect(checkTextSafety(txt).ok).toBe(false);
  });
  it.each(['mulher adulta de 25 anos', 'minor details in the background', 'kidney beans', 'as meninas do escritório', 'mulher de 30 anos'])(
    'permite "%s"',
    (txt) => {
      expect(checkTextSafety(txt).ok).toBe(true);
    },
  );
});

describe('utilitários', () => {
  it('detecta PNG e dimensões', () => {
    expect(detectImage(PNG_1X1)).toMatchObject({ mime: 'image/png', width: 1, height: 1 });
    expect(detectImage(new TextEncoder().encode('GIF89a..........'))).toBeNull();
  });

  it('hash de senha verifica corretamente', async () => {
    const hash = await hashPassword('minha-senha-123');
    expect(hash.startsWith('scrypt$')).toBe(true);
    expect(await verifyPassword('minha-senha-123', hash)).toBe(true);
    expect(await verifyPassword('outra-senha', hash)).toBe(false);
  });
});
