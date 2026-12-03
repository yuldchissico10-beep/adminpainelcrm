import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Search, CheckCircle2 } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Toolbar } from './components/Toolbar';
import { KpiStrip } from './components/KpiStrip';
import { ClientsTable } from './components/ClientsTable';
import { ClientModal } from './components/ClientModal';
import { SecondaryViews } from './components/SecondaryViews';
import { LoginScreen } from './components/LoginScreen';
import { auth, signOutUser } from './firebase';
import {
  bulkDeleteClientDocs,
  bulkUpdateClientStatusDocs,
  createClientDoc,
  createCustomColumnDoc,
  createServicePlanDoc,
  createTeamMemberDoc,
  deleteClientDoc,
  deleteServicePlanDoc,
  deleteTeamMemberDoc,
  ensureUserWorkspaceSeeded,
  subscribeClients,
  subscribeCustomColumns,
  subscribeServicePlans,
  subscribeTeamMembers,
  updateClientCustomCellDoc,
  updateClientDoc,
  updateServicePlanDoc,
  updateTeamMemberRoleDoc,
} from './services/firestoreService';
import {
  ClientBusiness,
  ClientStatus,
  CustomColumn,
  NavId,
  ServicePlan,
  ServiceSegment,
  SortDirection,
  SortField,
  TeamMember,
  TeamRole,
  VisibleColumns,
} from './types/crm';

const STORAGE_THEME_KEY = 'menova_crm_theme_v1';
const STORAGE_NAV_KEY = 'menova_crm_active_nav_v1';

const VALID_NAVS: NavId[] = [
  'dashboard',
  'clients',
  'contacts',
  'analytics',
  'plans',
  'settings',
];

const isValidNav = (value: string | null): value is NavId =>
  value !== null && VALID_NAVS.includes(value as NavId);

const NAV_TITLES: Record<NavId, string> = {
  dashboard: 'Painel Geral',
  clients: 'Clientes & Lojas',
  contacts: 'Contatos de Lojas',
  analytics: 'Relatórios',
  plans: 'Planos de Serviço',
  settings: 'Configurações',
};

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  if (fatalError) {
    throw fatalError;
  }

  const [clients, setClients] = useState<ClientBusiness[]>([]);
  const [customColumns, setCustomColumns] = useState<CustomColumn[]>([]);

  const [activeNav, setActiveNav] = useState<NavId>(() => {
    try {
      const hashNav = window.location.hash.replace('#', '');
      if (isValidNav(hashNav)) return hashNav;
      const savedNav = localStorage.getItem(STORAGE_NAV_KEY);
      if (isValidNav(savedNav)) return savedNav;
    } catch {
      // ignore storage errors
    }
    return 'dashboard';
  });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filters, search, sorting, pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [statusFilter, setStatusFilter] = useState<ClientStatus | 'Todos'>('Todos');
  const [serviceFilter, setServiceFilter] = useState<ServiceSegment | 'Todos'>('Todos');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [showStats, setShowStats] = useState(true);
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [visibleColumns, setVisibleColumns] = useState<VisibleColumns>({
    monthlyFee: true,
    servicePackage: true,
    totalLtv: true,
    pendingTasks: true,
    status: true,
    rating: true,
  });

  // Selection & Modals
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientBusiness | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [servicePlans, setServicePlans] = useState<ServicePlan[]>([]);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setWorkspaceReady(false);
        setClients([]);
        setCustomColumns([]);
        setServicePlans([]);
        setTeamMembers([]);
        setSelectedIds([]);
      }
    });
    return () => unsubscribe();
  }, []);

  // Seed initial workspace on first login + attach Firestore listeners
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    let unsubClients: (() => void) | undefined;
    let unsubCols: (() => void) | undefined;
    let unsubPlans: (() => void) | undefined;
    let unsubTeam: (() => void) | undefined;

    const init = async () => {
      setWorkspaceReady(false);
      try {
        await ensureUserWorkspaceSeeded(user);
        if (cancelled) return;

        unsubClients = subscribeClients(user.uid, setClients);
        unsubCols = subscribeCustomColumns(user.uid, setCustomColumns);
        unsubPlans = subscribeServicePlans(user.uid, setServicePlans);
        unsubTeam = subscribeTeamMembers(user.uid, setTeamMembers);
        setWorkspaceReady(true);
      } catch (err) {
        if (!cancelled) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      }
    };

    void init();

    return () => {
      cancelled = true;
      unsubClients?.();
      unsubCols?.();
      unsubPlans?.();
      unsubTeam?.();
    };
  }, [authReady, user]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NAV_KEY, activeNav);
      if (window.location.hash !== `#${activeNav}`) {
        window.history.replaceState(null, '', `#${activeNav}`);
      }
    } catch {
      // ignore storage/history errors
    }
  }, [activeNav]);

  useEffect(() => {
    const onHashChange = () => {
      const hashNav = window.location.hash.replace('#', '');
      if (isValidNav(hashNav)) {
        setActiveNav(hashNav);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd/Ctrl+K and Escape shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const AVATAR_COLORS = [
    'bg-amber-600',
    'bg-indigo-600',
    'bg-emerald-600',
    'bg-rose-600',
    'bg-sky-600',
    'bg-neutral-800',
  ];

  const runDbAction = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleAddTeamMember = (
    name: string,
    email: string,
    role: TeamRole,
    status: 'Ativo' | 'Convidado' = 'Ativo'
  ) => {
    if (!user) return;
    const avatarBg = AVATAR_COLORS[teamMembers.length % AVATAR_COLORS.length];
    void runDbAction(async () => {
      await createTeamMemberDoc(user.uid, {
        name,
        email,
        role,
        status,
        avatarBg,
      });
      showToast(`${name} adicionado(a) como ${role}.`);
    });
  };

  const handleUpdateMemberRole = (id: string, role: TeamRole) => {
    if (!user) return;
    void runDbAction(async () => {
      await updateTeamMemberRoleDoc(user.uid, id, role);
      showToast(`Função atualizada para ${role}.`);
    });
  };

  const handleRemoveTeamMember = (id: string) => {
    if (!user) return;
    void runDbAction(async () => {
      await deleteTeamMemberDoc(user.uid, id);
      showToast('Usuário removido da equipe.');
    });
  };

  const handleAddServicePlan = (plan: Omit<ServicePlan, 'id'>) => {
    if (!user) return;
    void runDbAction(async () => {
      await createServicePlanDoc(user.uid, plan);
      showToast(`Serviço "${plan.name}" adicionado.`);
    });
  };

  const handleUpdateServicePlan = (id: string, plan: Omit<ServicePlan, 'id'>) => {
    if (!user) return;
    void runDbAction(async () => {
      await updateServicePlanDoc(user.uid, id, plan);
      showToast(`Serviço "${plan.name}" atualizado.`);
    });
  };

  const handleDeleteServicePlan = (id: string) => {
    if (!user) return;
    void runDbAction(async () => {
      await deleteServicePlanDoc(user.uid, id);
      showToast('Serviço removido.');
    });
  };

  // Filtered & sorted clients
  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients
      .filter((c) => {
        if (statusFilter !== 'Todos' && c.status !== statusFilter) return false;
        if (serviceFilter !== 'Todos' && c.servicePackage !== serviceFilter) return false;
        if (q) {
          const hay = `${c.name} ${c.contactName} ${c.servicePackage} ${c.city} ${c.category}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDirection === 'asc' ? 1 : -1;
        if (sortField === 'name') {
          return a.name.localeCompare(b.name, 'pt-BR') * dir;
        }
        return (a[sortField] - b[sortField]) * dir;
      });
  }, [clients, searchQuery, statusFilter, serviceFilter, sortField, sortDirection]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'name' ? 'asc' : 'desc');
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAllPage = (pageIds: string[]) => {
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleSaveClient = (data: Omit<ClientBusiness, 'id'>, existingId?: string) => {
    if (!user) return;
    void runDbAction(async () => {
      if (existingId) {
        await updateClientDoc(user.uid, existingId, data);
        showToast(`"${data.name}" atualizado com sucesso.`);
      } else {
        await createClientDoc(user.uid, data);
        showToast(`"${data.name}" cadastrado na carteira.`);
      }
    });
  };

  const handleDeleteSingle = (id: string) => {
    if (!user) return;
    void runDbAction(async () => {
      await deleteClientDoc(user.uid, id);
      setSelectedIds((prev) => prev.filter((item) => item !== id));
      showToast('Cliente removido da carteira.');
    });
  };

  const handleBulkDelete = () => {
    if (!user || selectedIds.length === 0) return;
    const count = selectedIds.length;
    const idsToDelete = [...selectedIds];
    void runDbAction(async () => {
      await bulkDeleteClientDocs(user.uid, idsToDelete);
      setSelectedIds([]);
      showToast(`${count} cliente(s) removido(s).`);
    });
  };

  const handleBulkStatusChange = (status: ClientStatus) => {
    if (!user || selectedIds.length === 0) return;
    const count = selectedIds.length;
    const idsToUpdate = [...selectedIds];
    void runDbAction(async () => {
      await bulkUpdateClientStatusDocs(user.uid, idsToUpdate, status);
      showToast(`Status de ${count} cliente(s) alterado para ${status}.`);
    });
  };

  const handleAddCustomColumn = (label: string) => {
    if (!user) return;
    void runDbAction(async () => {
      await createCustomColumnDoc(user.uid, label, '—');
      showToast(`Coluna "${label}" adicionada.`);
    });
  };

  const handleUpdateCustomCell = (clientId: string, colId: string, value: string) => {
    if (!user) return;
    const targetClient = clients.find((c) => c.id === clientId);
    if (!targetClient) return;
    void runDbAction(async () => {
      await updateClientCustomCellDoc(user.uid, targetClient, colId, value);
    });
  };

  const exportClientsToCsv = (list: ClientBusiness[], filename: string) => {
    const headers = [
      'Loja/Negocio',
      'Segmento',
      'Responsavel',
      'Email',
      'Telefone',
      'Cidade',
      'Servico',
      'Mensalidade',
      'LTV Total',
      'Pendencias',
      'Status',
      'Satisfacao',
    ];
    const rows = list.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.category}"`,
      `"${c.contactName}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.city}"`,
      `"${c.servicePackage}"`,
      c.monthlyFee,
      c.totalLtv,
      c.pendingTasks,
      `"${c.status}"`,
      c.rating.toFixed(1),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exportação concluída (${list.length} registros).`);
  };

  const commandResults = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return clients.slice(0, 6);
    return clients
      .filter((c) =>
        `${c.name} ${c.contactName} ${c.servicePackage} ${c.city}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 8);
  }, [clients, commandQuery]);

  if (!authReady || (user && !workspaceReady)) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0B0B0D] text-neutral-900 dark:text-neutral-100 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-black flex items-center justify-center overflow-hidden border border-neutral-800/40">
            <img
              src="/assets/aistudio/5c0348220aba6fb4d3e93599f61339fa_c244cd04.jpg"
              alt="Menova"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover scale-[2.25]"
            />
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            {!authReady ? 'Verificando sessão...' : 'Sincronizando banco de dados...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <LoginScreen
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FAFAFA] dark:bg-[#0B0B0D] text-[#111827] dark:text-neutral-100 flex">
      {/* Left Sidebar / Mobile Drawer */}
      <Sidebar
        activeNav={activeNav}
        onSelectNav={(nav) => setActiveNav(nav)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        plansCount={servicePlans.length}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setCurrentPage(1);
          if (activeNav !== 'clients' && q.trim().length > 0) {
            setActiveNav('clients');
          }
        }}
        onOpenCommandSearch={() => setCommandOpen(true)}
        userDisplayName={user.displayName || user.email?.split('@')[0] || 'Usuário'}
        userEmail={user.email || ''}
        userPhotoUrl={user.photoURL}
        onSignOut={() => {
          void signOutUser();
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col bg-white dark:bg-[#0B0B0D]">
        <Header
          title={NAV_TITLES[activeNav]}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommandSearch={() => setCommandOpen(true)}
        />

        {activeNav === 'clients' ? (
          <main className="flex-1 flex flex-col bg-white dark:bg-[#0B0B0D]">
            <Toolbar
              viewMode={viewMode}
              onChangeViewMode={setViewMode}
              statusFilter={statusFilter}
              onChangeStatusFilter={(s) => {
                setStatusFilter(s);
                setCurrentPage(1);
              }}
              serviceFilter={serviceFilter}
              onChangeServiceFilter={(s) => {
                setServiceFilter(s);
                setCurrentPage(1);
              }}
              sortField={sortField}
              sortDirection={sortDirection}
              onChangeSort={handleSortChange}
              showStats={showStats}
              onToggleStats={() => setShowStats((v) => !v)}
              visibleColumns={visibleColumns}
              onToggleColumn={(col) =>
                setVisibleColumns((prev) => ({ ...prev, [col]: !prev[col] }))
              }
              onExportCsv={() => exportClientsToCsv(filteredClients, 'clientes-agencia.csv')}
              onNewClient={() => {
                setEditingClient(null);
                setModalOpen(true);
              }}
              customizeOpen={customizeOpen}
              setCustomizeOpen={setCustomizeOpen}
            />

            {showStats && <KpiStrip clients={filteredClients} />}

            <ClientsTable
              clients={filteredClients}
              totalCount={filteredClients.length}
              viewMode={viewMode}
              selectedIds={selectedIds}
              onToggleSelect={handleToggleSelect}
              onToggleSelectAllPage={handleToggleSelectAllPage}
              onClearSelection={() => setSelectedIds([])}
              onBulkDelete={handleBulkDelete}
              onBulkStatusChange={handleBulkStatusChange}
              onEditClient={(client) => {
                setEditingClient(client);
                setModalOpen(true);
              }}
              onExportSelected={() => {
                const selectedList = clients.filter((c) => selectedIds.includes(c.id));
                exportClientsToCsv(selectedList, 'clientes-selecionados.csv');
              }}
              visibleColumns={visibleColumns}
              customColumns={customColumns}
              onAddCustomColumn={handleAddCustomColumn}
              onUpdateCustomCell={handleUpdateCustomCell}
              sortField={sortField}
              sortDirection={sortDirection}
              onSortColumn={handleSortChange}
              pageSize={pageSize}
              onChangePageSize={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              currentPage={currentPage}
              onChangePage={setCurrentPage}
              onNewClient={() => {
                setEditingClient(null);
                setModalOpen(true);
              }}
              onResetFilters={() => {
                setSearchQuery('');
                setStatusFilter('Todos');
                setServiceFilter('Todos');
              }}
              hasActiveFilters={
                searchQuery.trim().length > 0 ||
                statusFilter !== 'Todos' ||
                serviceFilter !== 'Todos'
              }
            />
          </main>
        ) : (
          <main className="flex-1 bg-[#FAFAFA]/40 dark:bg-[#0B0B0D]">
            <SecondaryViews
              activeNav={activeNav}
              clients={clients}
              teamMembers={teamMembers}
              servicePlans={servicePlans}
              theme={theme}
              onChangeTheme={(nextTheme) => {
                setTheme(nextTheme);
                showToast(
                  nextTheme === 'dark'
                    ? 'Fundo Black (Escuro) ativado.'
                    : 'Fundo White (Claro) ativado.'
                );
              }}
              onAddTeamMember={(name, email, role) =>
                handleAddTeamMember(name, email, role, 'Ativo')
              }
              onUpdateMemberRole={handleUpdateMemberRole}
              onRemoveTeamMember={handleRemoveTeamMember}
              onAddServicePlan={handleAddServicePlan}
              onUpdateServicePlan={handleUpdateServicePlan}
              onDeleteServicePlan={handleDeleteServicePlan}
              onOpenClient={(client) => {
                setEditingClient(client);
                setModalOpen(true);
              }}
              onNewClient={() => {
                setEditingClient(null);
                setModalOpen(true);
              }}
              onGoToClients={() => setActiveNav('clients')}
            />
          </main>
        )}
      </div>

      {/* Add/Edit Client Modal */}
      <ClientModal
        open={modalOpen}
        client={editingClient}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveClient}
        onDelete={handleDeleteSingle}
      />

      {/* Quick Search (Cmd+K) Modal */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-24 bg-black/40 backdrop-blur-[1px] p-3 sm:p-4"
          onClick={() => setCommandOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-xl overflow-hidden"
          >
            <div className="px-3.5 py-2.5 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-neutral-400" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="Buscar loja, responsável ou serviço..."
                className="flex-1 text-xs bg-transparent text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setCommandOpen(false)}
                className="text-[10px] font-medium text-neutral-400 border border-neutral-200 dark:border-neutral-700 rounded px-1.5 py-0.5"
              >
                ESC
              </button>
            </div>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-72 overflow-y-auto">
              {commandResults.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCommandOpen(false);
                    setCommandQuery('');
                    setEditingClient(c);
                    setModalOpen(true);
                  }}
                  className="w-full px-4 py-2.5 text-left hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      {c.name}
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {c.contactName} · {c.servicePackage}
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400 tabular-nums">
                    R$ {c.monthlyFee.toLocaleString('pt-BR')}
                  </span>
                </button>
              ))}
              {commandResults.length === 0 && (
                <div className="py-8 text-center text-xs text-neutral-400">
                  Nenhuma loja encontrada.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 bg-[#161618] dark:bg-white text-white dark:text-neutral-900 px-3.5 py-2.5 sm:py-2 rounded-xl shadow-lg flex items-center gap-2 text-xs font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
