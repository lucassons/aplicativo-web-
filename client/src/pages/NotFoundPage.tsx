import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui';

export default function NotFoundPage() {
  return (
    <EmptyState icon={<Compass />} title="Página não encontrada" actions={<Link to="/" className="btn btn-primary">Ir para o Dashboard</Link>}>
      O endereço acessado não existe neste estúdio.
    </EmptyState>
  );
}
