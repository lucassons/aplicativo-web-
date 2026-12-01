import { Compass } from 'lucide-react';
import { ButtonLink } from '../components/ui/button';
import { EmptyState } from '../components/ui/feedback';

export function NotFoundPage() {
  return (
    <EmptyState
      className="mt-10"
      icon={<Compass />}
      title="Página não encontrada"
      description="O endereço acessado não existe neste estúdio."
      action={
        <ButtonLink to="/" variant="primary">
          Voltar ao dashboard
        </ButtonLink>
      }
    />
  );
}
