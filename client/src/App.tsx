import { useEffect } from 'react';
import { Route, Routes } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { AppShell } from './components/layout/AppShell';
import { ErrorState, PageLoader } from './components/ui/feedback';
import { errorMessage, onUnauthorized } from './lib/api';
import { keys, useAuthStatus, useSettings } from './lib/queries';
import { AffiliatesPage } from './pages/AffiliatesPage';
import { AuthPage } from './pages/AuthPage';
import { ContentPage } from './pages/ContentPage';
import { CreatorPage } from './pages/CreatorPage';
import { DashboardPage } from './pages/DashboardPage';
import { GalleryPage } from './pages/GalleryPage';
import { InfluencerProfilePage } from './pages/InfluencerProfilePage';
import { InfluencersPage } from './pages/InfluencersPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SettingsPage } from './pages/SettingsPage';
import { useTheme } from './providers/theme';

/** Sincroniza as preferências salvas no servidor com o tema local. */
function PreferencesSync() {
  const settings = useSettings();
  const { setPreferences, preferences } = useTheme();
  useEffect(() => {
    const remote = settings.data?.preferences;
    if (remote && JSON.stringify(remote) !== JSON.stringify(preferences)) setPreferences(remote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.data?.preferences]);
  return null;
}

export function App() {
  const qc = useQueryClient();
  const auth = useAuthStatus();

  // Sessão expirada em qualquer chamada → volta para o login.
  useEffect(() => {
    onUnauthorized(() => {
      qc.setQueryData(keys.auth, (prev: unknown) => (prev ? { ...(prev as object), authenticated: false } : prev));
    });
  }, [qc]);

  if (auth.isLoading) return <PageLoader label="Abrindo o estúdio…" />;
  if (auth.isError)
    return (
      <div className="mx-auto max-w-md p-6 pt-24">
        <ErrorState message={errorMessage(auth.error)} onRetry={() => auth.refetch()} />
      </div>
    );
  if (!auth.data?.authenticated) return <AuthPage status={auth.data!} />;

  return (
    <>
      <PreferencesSync />
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="influenciadores" element={<InfluencersPage />} />
          <Route path="influenciadores/:id" element={<InfluencerProfilePage />} />
          <Route path="criador" element={<CreatorPage />} />
          <Route path="criador/:id" element={<CreatorPage />} />
          <Route path="galeria" element={<GalleryPage />} />
          <Route path="conteudo" element={<ContentPage />} />
          <Route path="afiliados" element={<AffiliatesPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
