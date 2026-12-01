import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AppShell } from './components/AppShell';
import { ErrorState, Loading } from './components/ui';
import { setUnauthorizedHandler } from './lib/api';
import { useAuthStatus, useSettings } from './lib/queries';
import { applyAppearance } from './lib/theme';
import { LoginPage, SetupPage } from './pages/AuthPages';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const InfluencersPage = lazy(() => import('./pages/InfluencersPage'));
const InfluencerProfilePage = lazy(() => import('./pages/InfluencerProfilePage'));
const CreatorPage = lazy(() => import('./pages/CreatorPage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));
const AffiliatesPage = lazy(() => import('./pages/AffiliatesPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function PrivateApp() {
  const settings = useSettings();
  useEffect(() => {
    if (!settings.data) return;
    const { theme, accent } = settings.data;
    applyAppearance(theme, accent);
    if (theme !== 'system') return;
    // Tema "Sistema": acompanha a troca de claro/escuro do aparelho em tempo real.
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => applyAppearance(theme, accent);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [settings.data]);

  return (
    <AppShell>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/influenciadores" element={<InfluencersPage />} />
          <Route path="/influenciadores/:id" element={<InfluencerProfilePage />} />
          <Route path="/criador" element={<CreatorPage />} />
          <Route path="/criador/:id" element={<CreatorPage />} />
          <Route path="/galeria" element={<GalleryPage />} />
          <Route path="/conteudo" element={<ContentPage />} />
          <Route path="/afiliados" element={<AffiliatesPage />} />
          <Route path="/configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

/** Portão de autenticação: nada privado é renderizado (nem requisitado) sem sessão válida. */
export default function App() {
  const qc = useQueryClient();
  const auth = useAuthStatus();

  useEffect(() => {
    setUnauthorizedHandler(() => {
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
      void qc.invalidateQueries({ queryKey: ['auth'] });
    });
  }, [qc]);

  if (auth.isLoading) {
    return (
      <div className="boot">
        <Loading label="Abrindo o estúdio…" />
      </div>
    );
  }
  if (auth.error || !auth.data) {
    return (
      <div className="boot">
        <ErrorState error={auth.error} onRetry={() => auth.refetch()} />
      </div>
    );
  }
  if (auth.data.setupRequired) return <SetupPage tokenConfigured={auth.data.setupTokenConfigured} />;
  if (!auth.data.authenticated) return <LoginPage />;
  return <PrivateApp />;
}
