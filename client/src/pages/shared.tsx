import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import type { InfluencerSummary } from '../../../shared/types';
import { useFeedback } from '../components/feedback';
import { Badge } from '../components/ui';
import { api, errorMessage } from '../lib/api';
import { invalidateData } from '../lib/queries';

const STATUS_TONE: Record<string, 'neutral' | 'accent' | 'success' | 'warning' | 'info'> = {
  draft: 'neutral',
  planned: 'info',
  in_production: 'warning',
  done: 'success',
  published: 'success',
  archived: 'neutral',
  ended: 'neutral',
  active: 'accent',
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return <Badge tone={STATUS_TONE[status] ?? 'neutral'}>{label}</Badge>;
}

/** Ações de personagem com confirmação e mensagens de sucesso/erro. */
export function useInfluencerActions() {
  const { toast, confirm } = useFeedback();
  const navigate = useNavigate();

  const duplicate = useMutation({
    mutationFn: (inf: InfluencerSummary) => api.post<{ influencer: InfluencerSummary }>(`/api/influencers/${inf.id}/duplicate`),
    onSuccess: async ({ influencer }) => {
      toast('success', 'Personagem duplicado', `Criado como @${influencer.handle}.`);
      await invalidateData();
      navigate(`/influenciadores/${influencer.id}`);
    },
    onError: (err) => toast('error', 'Não foi possível duplicar', errorMessage(err)),
  });

  const setArchived = useMutation({
    mutationFn: ({ inf, archived }: { inf: InfluencerSummary; archived: boolean }) =>
      api.post(`/api/influencers/${inf.id}/${archived ? 'archive' : 'restore'}`),
    onSuccess: async (_d, { archived }) => {
      toast('success', archived ? 'Personagem arquivado' : 'Personagem restaurado');
      await invalidateData();
    },
    onError: (err) => toast('error', 'Falha', errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: ({ inf, deleteMedia }: { inf: InfluencerSummary; deleteMedia: boolean }) =>
      api.del<{ deletedImages: number }>(`/api/influencers/${inf.id}${deleteMedia ? '?deleteMedia=1' : ''}`),
    onSuccess: async (data) => {
      toast('success', 'Personagem excluído', data.deletedImages ? `${data.deletedImages} imagem(ns) removida(s).` : undefined);
      await invalidateData();
    },
    onError: (err) => toast('error', 'Não foi possível excluir', errorMessage(err)),
  });

  const confirmRemove = async (inf: InfluencerSummary, after?: () => void) => {
    const { confirmed, checked } = await confirm({
      title: `Excluir ${inf.stageName}?`,
      message: (
        <>
          A ficha de identidade será apagada permanentemente. Conteúdos e campanhas ligados a este personagem serão mantidos, sem
          associação. {inf.imageCount > 0 && `Este personagem tem ${inf.imageCount} imagem(ns).`}
        </>
      ),
      confirmLabel: 'Excluir personagem',
      checkbox: inf.imageCount > 0 ? `Excluir também as ${inf.imageCount} imagem(ns) associadas` : undefined,
    });
    if (!confirmed) return;
    await remove.mutateAsync({ inf, deleteMedia: checked }).catch(() => undefined);
    after?.();
  };

  return { duplicate, setArchived, remove, confirmRemove };
}
