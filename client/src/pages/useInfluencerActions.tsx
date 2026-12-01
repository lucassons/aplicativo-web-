import { useNavigate } from 'react-router';
import { useConfirm } from '../components/ui/overlay';
import { errorMessage } from '../lib/api';
import { plural } from '../lib/format';
import { useDeleteInfluencer, useInfluencerAction } from '../lib/queries';
import { useToast } from '../providers/toast';

interface Target {
  id: string;
  name: string;
  imageCount: number;
}

/** Ações de personagem compartilhadas entre a biblioteca e o perfil (com confirmações). */
export function useInfluencerActions() {
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const action = useInfluencerAction();
  const del = useDeleteInfluencer();

  return {
    pending: action.isPending || del.isPending,

    async duplicate(target: Target) {
      try {
        const copy = await action.mutateAsync({ id: target.id, action: 'duplicate' });
        toast.success(`Cópia criada: ${copy.name}. As imagens não são copiadas.`);
        navigate(`/influenciadores/${copy.id}`);
      } catch (err) {
        toast.error(errorMessage(err));
      }
    },

    async archive(target: Target) {
      const { confirmed } = await confirm({
        title: `Arquivar ${target.name}?`,
        message: 'O personagem sai da biblioteca ativa, mas imagens, conteúdos e histórico são mantidos. Você pode restaurá-lo depois.',
        confirmLabel: 'Arquivar',
      });
      if (!confirmed) return;
      try {
        await action.mutateAsync({ id: target.id, action: 'archive' });
        toast.success(`${target.name} foi arquivado.`);
      } catch (err) {
        toast.error(errorMessage(err));
      }
    },

    async restore(target: Target) {
      try {
        await action.mutateAsync({ id: target.id, action: 'restore' });
        toast.success(`${target.name} voltou para a biblioteca ativa.`);
      } catch (err) {
        toast.error(errorMessage(err));
      }
    },

    async remove(target: Target, afterDelete?: () => void) {
      const { confirmed, checked } = await confirm({
        title: `Excluir ${target.name}?`,
        tone: 'danger',
        confirmLabel: 'Excluir definitivamente',
        message:
          'A ficha de identidade será apagada permanentemente. Conteúdos e campanhas continuam existindo, mas ficam sem personagem associado.',
        checkbox:
          target.imageCount > 0
            ? {
                label: `Excluir também ${plural(target.imageCount, 'imagem', 'imagens')} deste personagem`,
                description: 'Se desmarcado, as imagens ficam na galeria sem personagem associado.',
                defaultChecked: true,
              }
            : undefined,
      });
      if (!confirmed) return;
      try {
        const res = await del.mutateAsync({ id: target.id, deleteImages: checked });
        toast.success(
          res.deletedImages ? `${target.name} e ${plural(res.deletedImages, 'imagem', 'imagens')} excluídos.` : `${target.name} foi excluído.`,
        );
        afterDelete?.();
      } catch (err) {
        toast.error(errorMessage(err));
      }
    },
  };
}
