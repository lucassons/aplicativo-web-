/**
 * Regras de segurança de conteúdo aplicadas no backend (e repetidas no frontend
 * apenas para dar feedback imediato).
 *
 * A plataforma trabalha exclusivamente com personagens FICTÍCIOS e ADULTOS.
 * Este filtro é uma barreira simples por palavras-chave; ele NÃO substitui os
 * filtros de segurança dos provedores de IA, que continuam ativos.
 */

export const MIN_CHARACTER_AGE = 18;
export const MAX_CHARACTER_AGE = 99;

// Limites de palavra compatíveis com acentos (\b do JavaScript só entende ASCII).
const B = '(?<![\\p{L}\\p{N}])';
const E = '(?![\\p{L}\\p{N}])';
const term = (alternatives: string) => new RegExp(`${B}(?:${alternatives})${E}`, 'iu');

// Termos que remetem a menores de idade (pt-BR e inglês).
const MINOR_TERMS: RegExp[] = [
  term(
    'child|children|kid|kids|underage|under-age|teen|teens|teenager|teenagers|preteen|pre-teen|tween|toddler|infant|schoolgirl|schoolboy|loli|lolita|shota|jailbait',
  ),
  term(
    'criança|crianças|crianca|criancas|infantil|infantis|adolescente|adolescentes|menor de idade|menores de idade|novinha|novinho|novinhas|colegial|colegiais|pré-adolescente|pre-adolescente|bebê|bebês|bebe|bebes',
  ),
  term('(?:1[0-7]|[1-9])\\s*(?:anos|years?\\s*old|yo|y/o)'),
];

export interface SafetyResult {
  ok: boolean;
  reason?: string;
  matches: string[];
}

export function checkTextSafety(...texts: Array<string | null | undefined>): SafetyResult {
  const matches: string[] = [];
  for (const text of texts) {
    if (!text) continue;
    for (const re of MINOR_TERMS) {
      const m = text.match(re);
      if (m) matches.push(m[0]);
    }
  }
  if (matches.length === 0) return { ok: true, matches };
  return {
    ok: false,
    matches,
    reason:
      'A plataforma cria apenas personagens adultos fictícios (18+). Remova termos que remetam a menores de idade: ' +
      [...new Set(matches.map((m) => `"${m}"`))].join(', '),
  };
}
