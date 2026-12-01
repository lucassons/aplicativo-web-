import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import {
  Clapperboard,
  Handshake,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import { errorMessage } from '../../lib/api';
import { cn } from '../../lib/cn';
import { useAuthStatus, useLogout, useSettings } from '../../lib/queries';
import { useToast } from '../../providers/toast';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: <LayoutDashboard />, end: true },
  { to: '/influenciadores', label: 'Influenciadores', icon: <Users /> },
  { to: '/criador', label: 'Criador', icon: <Wand2 /> },
  { to: '/galeria', label: 'Galeria', icon: <Images /> },
  { to: '/conteudo', label: 'Conteúdo', icon: <Clapperboard /> },
  { to: '/afiliados', label: 'Afiliados', icon: <Handshake /> },
  { to: '/configuracoes', label: 'Configurações', icon: <Settings /> },
];

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] shadow-[0_8px_24px_-8px_var(--accent)]">
        <span className="font-display text-[15px] font-bold text-white">N</span>
        <span className="absolute inset-0 rounded-xl ring-1 ring-white/25 ring-inset" />
      </div>
      {!compact && (
        <div className="leading-none">
          <p className="font-display text-[15px] font-semibold tracking-[0.14em]">NEXUS</p>
          <p className="text-muted mt-1 text-[10px] font-medium tracking-[0.22em]">AI INFLUENCERS</p>
        </div>
      )}
    </div>
  );
}

function ProviderPill() {
  const settings = useSettings();
  const active = settings.data?.imageProvider.providers.find((p) => p.active);
  if (!settings.data) return null;
  return (
    <NavLink
      to="/configuracoes#provedor"
      className="border-line bg-surface-2/60 hover:border-line-strong flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors"
    >
      <span className={cn('size-2 shrink-0 rounded-full', active ? 'bg-success shadow-[0_0_10px_#22c55e]' : 'bg-warning')} />
      <span className="min-w-0">
        <span className="block font-medium">{active ? active.name : 'IA não configurada'}</span>
        <span className="text-subtle block truncate">{active ? active.model : 'Configure um provedor'}</span>
      </span>
    </NavLink>
  );
}

function useLogoutAction() {
  const logout = useLogout();
  const toast = useToast();
  return () =>
    logout.mutate(undefined, {
      onError: (err) => toast.error(errorMessage(err)),
    });
}

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Navegação principal">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-all [&_svg]:size-[18px]',
              isActive
                ? 'bg-accent/12 text-fg ring-accent/20 ring-1'
                : 'text-muted hover:bg-surface-2 hover:text-fg',
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && <span className="bg-accent absolute top-2 bottom-2 -left-3 w-1 rounded-r-full" />}
              <span className={cn(isActive ? 'text-accent' : 'text-subtle group-hover:text-fg')}>{item.icon}</span>
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function AppShell() {
  const auth = useAuthStatus();
  const logout = useLogoutAction();
  const location = useLocation();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    setDrawer(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  const current = NAV_ITEMS.find((i) => (i.end ? location.pathname === i.to : location.pathname.startsWith(i.to)));

  return (
    <div className="app-backdrop min-h-dvh">
      {/* Barra lateral (desktop) */}
      <aside className="border-line bg-elevated/80 fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r px-4 py-5 backdrop-blur-xl lg:flex">
        <div className="px-1">
          <Logo />
        </div>
        <div className="mt-8 flex-1 overflow-y-auto">
          <p className="text-subtle mb-2 px-3 text-[10px] font-semibold tracking-[0.2em] uppercase">Estúdio</p>
          <SideNav />
        </div>
        <div className="space-y-3">
          <ProviderPill />
          <div className="border-line flex items-center gap-3 border-t px-1 pt-4">
            <div className="bg-surface-3 text-muted flex size-8 items-center justify-center rounded-full text-xs font-semibold uppercase">
              {auth.data?.username?.[0] ?? '?'}
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-medium">{auth.data?.username}</p>
              <p className="text-subtle">Proprietário</p>
            </div>
            <button
              onClick={logout}
              className="text-subtle hover:bg-surface-2 hover:text-fg rounded-lg p-2 transition-colors"
              aria-label="Sair"
              title="Sair"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Barra superior (celular/tablet) */}
      <header className="border-line bg-bg/80 sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 backdrop-blur-xl lg:hidden">
        <NavLink to="/" aria-label="Início">
          <Logo compact />
        </NavLink>
        <p className="font-display text-sm font-semibold">{current?.label ?? 'NEXUS'}</p>
        <button
          onClick={() => setDrawer(true)}
          className="text-muted hover:bg-surface-2 hover:text-fg -mr-2 rounded-lg p-2"
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>
      </header>

      {/* Menu lateral (celular) */}
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-[var(--overlay)] backdrop-blur-sm" onClick={() => setDrawer(false)} />
          <div className="animate-rise-in border-line bg-elevated absolute inset-y-0 right-0 flex w-[min(320px,86vw)] flex-col border-l p-4">
            <div className="mb-6 flex items-center justify-between">
              <Logo />
              <button onClick={() => setDrawer(false)} className="text-muted hover:text-fg rounded-lg p-2" aria-label="Fechar menu">
                <X className="size-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto pl-3">
              <SideNav onNavigate={() => setDrawer(false)} />
            </div>
            <div className="safe-bottom space-y-3 pt-4">
              <ProviderPill />
              <button
                onClick={logout}
                className="border-line text-muted hover:text-fg flex h-10 w-full items-center justify-center gap-2 rounded-xl border text-sm"
              >
                <LogOut className="size-4" /> Sair ({auth.data?.username})
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="px-4 pt-5 pb-28 sm:px-6 lg:ml-64 lg:px-10 lg:pt-10 lg:pb-14">
        <div className="mx-auto w-full max-w-7xl">
          <Outlet />
        </div>
      </main>

      {/* Navegação inferior (celular) */}
      <nav
        className="border-line bg-elevated/90 safe-bottom fixed inset-x-0 bottom-0 z-30 border-t backdrop-blur-xl lg:hidden"
        aria-label="Navegação rápida"
      >
        <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-2">
          {[NAV_ITEMS[0]!, NAV_ITEMS[1]!, NAV_ITEMS[2]!, NAV_ITEMS[3]!, NAV_ITEMS[4]!].map((item) =>
            item.to === '/criador' ? (
              <NavLink key={item.to} to={item.to} className="flex justify-center" aria-label="Criador">
                <span className="flex size-12 -translate-y-3 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)] text-white shadow-[0_10px_28px_-8px_var(--accent)] ring-4 ring-[var(--bg)]">
                  <Sparkles className="size-5" />
                </span>
              </NavLink>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 text-[10px] font-medium transition-colors [&_svg]:size-5',
                    isActive ? 'text-accent' : 'text-subtle',
                  )
                }
              >
                {item.icon}
                {item.label === 'Influenciadores' ? 'Personagens' : item.label}
              </NavLink>
            ),
          )}
        </div>
      </nav>
    </div>
  );
}
