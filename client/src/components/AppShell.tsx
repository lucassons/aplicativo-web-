import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  GalleryVerticalEnd,
  Handshake,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Users,
  Wand2,
  Clapperboard,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStatus, useIntegrations } from '../lib/queries';
import { initials } from '../lib/format';
import { Button } from './ui';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/influenciadores', label: 'Influenciadores', icon: Users },
  { to: '/criador', label: 'Criador', icon: Wand2 },
  { to: '/galeria', label: 'Galeria', icon: GalleryVerticalEnd },
  { to: '/conteudo', label: 'Conteúdo', icon: Clapperboard },
  { to: '/afiliados', label: 'Afiliados', icon: Handshake },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark" aria-hidden>
        <Sparkles size={18} />
      </div>
      <div>
        <div className="brand-name">NEXUS</div>
        <span className="brand-sub">AI Influencers</span>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const auth = useAuthStatus();
  const integrations = useIntegrations();
  const qc = useQueryClient();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const logout = async () => {
    await api.post('/api/auth/logout').catch(() => undefined);
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' });
    await qc.refetchQueries({ queryKey: ['auth'] });
  };

  const ready = integrations.data?.generationReady;
  const username = auth.data?.user?.username ?? '';

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Navegação principal">
        <Brand />
        <nav className="nav">
          <div className="nav-label">Estúdio</div>
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <NavLink to="/configuracoes" className="status-pill" title="Status da geração de imagens">
            <span className={`dot ${ready ? 'ok' : integrations.data ? 'warn' : ''}`} aria-hidden />
            <span>{integrations.data ? (ready ? 'Geração de imagens ativa' : 'Geração não configurada') : 'Verificando integrações…'}</span>
          </NavLink>
          <div className="user-row">
            <div className="avatar-initials" aria-hidden>
              {initials(username || 'N')}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="truncate" style={{ fontSize: 13.5, fontWeight: 600 }}>
                {username}
              </div>
              <div className="subtle" style={{ fontSize: 12 }}>
                Proprietário
              </div>
            </div>
            <Button variant="ghost" size="sm" iconOnly aria-label="Sair" title="Sair" icon={<LogOut />} onClick={logout} />
          </div>
        </div>
      </aside>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} aria-hidden />

      <div className="main">
        <header className="topbar">
          <Button variant="ghost" iconOnly aria-label="Abrir menu" aria-expanded={open} icon={<Menu />} onClick={() => setOpen(true)} />
          <Brand />
          <div className="topbar-spacer" />
          <NavLink to="/criador" className="btn btn-primary btn-sm" aria-label="Criar influenciador">
            <Wand2 aria-hidden /> Criar
          </NavLink>
        </header>
        <main className="page" key={location.pathname}>
          {children}
        </main>
      </div>
    </div>
  );
}
