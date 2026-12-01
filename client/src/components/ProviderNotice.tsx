import { KeyRound } from 'lucide-react';
import { ButtonLink } from './ui/button';
import { Notice } from './ui/feedback';

/** Aviso padrão quando a geração de imagens não está configurada no servidor. */
export function ProviderNotice({ compact = false }: { compact?: boolean }) {
  return (
    <Notice
      tone="warning"
      icon={<KeyRound />}
      title="Geração de imagens não configurada"
      action={
        <ButtonLink to="/configuracoes#provedor" size="sm" variant="outline">
          Ver como configurar
        </ButtonLink>
      }
    >
      {compact
        ? 'Defina uma chave de API no servidor para gerar imagens.'
        : 'Nenhuma imagem é simulada. Adicione GEMINI_API_KEY ou OPENAI_API_KEY ao arquivo .env do servidor e reinicie-o. Até lá, você pode criar personagens, enviar referências e ver o prompt que será usado.'}
    </Notice>
  );
}
