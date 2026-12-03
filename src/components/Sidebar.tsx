import React from 'react';
import {
  LayoutGrid,
  Store,
  Users,
  BarChart3,
  Layers,
  ChevronsLeft,
  ChevronsRight,
  Settings,
  Search,
  LogOut,
  X,
} from 'lucide-react';
import { NavId } from '../types/crm';

interface SidebarProps {
  activeNav: NavId;
  onSelectNav: (nav: NavId) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  plansCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCommandSearch: () => void;
  userDisplayName: string;
  userEmail: string;
  userPhotoUrl?: string | null;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  collapsed,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  plansCount,
  searchQuery,
  onSearchChange,
  onOpenCommandSearch,
  userDisplayName,
  userEmail,
  userPhotoUrl,
  onSignOut,
}) => {
  const isCompact = collapsed && !mobileOpen;
  const mainMenu: { id: NavId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Painel', icon: <LayoutGrid className="w-4 h-4" strokeWidth={1.75} /> },
    { id: 'clients', label: 'Clientes & Lojas', icon: <Store className="w-4 h-4" strokeWidth={1.75} /> },
    { id: 'contacts', label: 'Contatos', icon: <Users className="w-4 h-4" strokeWidth={1.75} /> },
    { id: 'analytics', label: 'Relatórios', icon: <BarChart3 className="w-4 h-4" strokeWidth={1.75} /> },
    {
      id: 'plans',
      label: 'Planos de Serviço',
      icon: <Layers className="w-4 h-4" strokeWidth={1.75} />,
      badge: plansCount,
    },
  ];

  const renderNavButton = (
    id: NavId,
    label: string,
    icon: React.ReactNode,
    badge?: number
  ) => {
    const isActive = activeNav === id;
    return (
      <button
        key={id}
        type="button"
        onClick={() => {
          onSelectNav(id);
          onCloseMobile?.();
        }}
        title={isCompact ? label : undefined}
        className={`relative w-full flex items-center ${
          isCompact ? 'justify-center px-2' : 'justify-between px-2.5'
        } h-10 md:h-9 rounded-lg text-[13px] transition-all duration-150 ${
          isActive
            ? 'bg-white dark:bg-[#1C1C20] text-neutral-900 dark:text-neutral-100 font-semibold border border-neutral-200/80 dark:border-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
            : 'text-neutral-600 dark:text-neutral-400 font-medium hover:bg-neutral-100/80 dark:hover:bg-neutral-800/60 hover:text-neutral-900 dark:hover:text-neutral-100 border border-transparent'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span
            className={
              isActive
                ? 'text-neutral-900 dark:text-neutral-100 shrink-0'
                : 'text-neutral-400 dark:text-neutral-500 shrink-0'
            }
          >
            {icon}
          </span>
          {!isCompact && <span className="truncate">{label}</span>}
        </span>
        {!isCompact && badge !== undefined && (
          <span className="ml-2 px-1.5 py-0.5 text-[11px] font-medium rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 tabular-nums">
            {badge}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <>
      <div className="p-3 space-y-4 overflow-y-auto">
        {/* Workspace Switcher Card */}
        <div
          className={`rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#17171A] p-2 flex items-center ${
            isCompact ? 'justify-center' : 'justify-between'
          } shadow-[0_1px_2px_rgba(0,0,0,0.02)]`}
        >
          {!isCompact && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center shrink-0 overflow-hidden border border-neutral-800/40">
                <img
                  src="/assets/aistudio/5c0348220aba6fb4d3e93599f61339fa_c244cd04.jpg"
                  alt="Menova"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover scale-[2.25]"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100 leading-tight truncate">
                  Menova
                </div>
                <div className="text-[11px] text-neutral-400 dark:text-neutral-500 leading-tight truncate">
                  Agência de Marketing
                </div>
              </div>
            </div>
          )}
          {mobileOpen && onCloseMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Fechar menu"
              className="md:hidden w-8 h-8 rounded-md flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              title={collapsed ? 'Expandir menu' : 'Recolher menu'}
              className="hidden md:flex w-6 h-6 rounded-md items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors shrink-0"
            >
              {collapsed ? (
                <ChevronsRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronsLeft className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>

        {/* Search Input */}
        {!isCompact ? (
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 absolute left-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Pesquisar"
              aria-label="Pesquisar clientes e lojas"
              className="w-full h-10 md:h-9 pl-8 pr-12 rounded-lg bg-white dark:bg-[#17171A] border border-neutral-200/80 dark:border-neutral-800 text-xs text-neutral-800 dark:text-neutral-200 placeholder:text-neutral-400 dark:placeholder:text-neutral-500 focus:outline-none focus:border-neutral-300 dark:focus:border-neutral-700 focus:ring-2 focus:ring-neutral-900/5 dark:focus:ring-white/5 transition-all"
            />
            <button
              type="button"
              onClick={() => {
                onCloseMobile?.();
                onOpenCommandSearch();
              }}
              title="Busca rápida (⌘K)"
              className="absolute right-2 flex items-center gap-0.5 text-[10px] font-medium text-neutral-400 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/80 dark:border-neutral-700 rounded px-1.5 py-0.5 hover:text-neutral-600 dark:hover:text-neutral-300"
            >
              <span>⌘</span>
              <span>K</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenCommandSearch}
            title="Busca rápida (⌘K)"
            className="w-full h-9 rounded-lg bg-white dark:bg-[#17171A] border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        {/* MENU PRINCIPAL */}
        <div className="space-y-0.5">
          {!isCompact && (
            <div className="px-2.5 pb-1 text-[10.5px] font-semibold tracking-wider text-neutral-400 dark:text-neutral-500">
              MENU PRINCIPAL
            </div>
          )}
          {mainMenu.map((item) => renderNavButton(item.id, item.label, item.icon, item.badge))}
        </div>
      </div>

      {/* Bottom Settings & Account */}
      <div className="p-3 pt-2 border-t border-neutral-200/60 dark:border-neutral-800/80 bg-[#FAFAFA] dark:bg-[#111113] space-y-2">
        <div className="space-y-0.5">
          {renderNavButton('settings', 'Configurações', <Settings className="w-4 h-4" strokeWidth={1.75} />)}
        </div>

        <div
          className={`pt-2 border-t border-neutral-200/60 dark:border-neutral-800/80 flex items-center ${
            isCompact ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          {!isCompact && (
            <div className="flex items-center gap-2 min-w-0">
              {userPhotoUrl ? (
                <img
                  src={userPhotoUrl}
                  alt={userDisplayName}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover shrink-0 border border-neutral-200 dark:border-neutral-700"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#F2542D] text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                  {userDisplayName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-neutral-900 dark:text-neutral-100 truncate leading-tight">
                  {userDisplayName}
                </div>
                <div className="text-[10.5px] text-neutral-400 dark:text-neutral-500 truncate leading-tight">
                  {userEmail}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onSignOut}
            title="Sair da conta"
            aria-label="Sair da conta"
            className="w-8 h-8 md:w-7 md:h-7 rounded-md flex items-center justify-center text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex ${
          collapsed ? 'w-[72px]' : 'w-[240px]'
        } shrink-0 bg-[#FAFAFA] dark:bg-[#111113] border-r border-neutral-200/80 dark:border-neutral-800/90 flex-col justify-between transition-[width] duration-200 select-none`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[272px] max-w-[82vw] h-full bg-[#FAFAFA] dark:bg-[#111113] border-r border-neutral-200/80 dark:border-neutral-800/90 flex flex-col justify-between shadow-2xl select-none">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
