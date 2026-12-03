import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Sun,
  Moon,
  Check,
  UserPlus,
  Trash2,
  Plus,
  Pencil,
} from 'lucide-react';
import {
  ClientBusiness,
  NavId,
  ServicePlan,
  ServiceSegment,
  TeamMember,
  TeamRole,
} from '../types/crm';
import { KpiStrip } from './KpiStrip';

interface SecondaryViewsProps {
  activeNav: NavId;
  clients: ClientBusiness[];
  teamMembers: TeamMember[];
  servicePlans: ServicePlan[];
  theme: 'light' | 'dark';
  onChangeTheme: (theme: 'light' | 'dark') => void;
  onAddTeamMember: (name: string, email: string, role: TeamRole) => void;
  onUpdateMemberRole: (id: string, role: TeamRole) => void;
  onRemoveTeamMember: (id: string) => void;
  onAddServicePlan: (plan: Omit<ServicePlan, 'id'>) => void;
  onUpdateServicePlan: (id: string, plan: Omit<ServicePlan, 'id'>) => void;
  onDeleteServicePlan: (id: string) => void;
  onOpenClient: (client: ClientBusiness) => void;
  onNewClient: () => void;
  onGoToClients: () => void;
}

const TEAM_ROLES: TeamRole[] = [
  'Administrador',
  'Gestor de Tráfego',
  'Account Manager',
  'Social Media',
  'Designer',
  'Financeiro',
  'Construtor de Páginas Web',
  'Construtor de App',
  'Construtor de Menus',
];

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatBRL = (val: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(val);

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  activeNav,
  clients,
  teamMembers,
  servicePlans,
  theme,
  onChangeTheme,
  onAddTeamMember,
  onUpdateMemberRole,
  onRemoveTeamMember,
  onAddServicePlan,
  onUpdateServicePlan,
  onDeleteServicePlan,
  onOpenClient,
  onNewClient,
  onGoToClients,
}) => {
  const [addingUser, setAddingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<TeamRole>('Account Manager');

  const [addingPlan, setAddingPlan] = useState(false);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('');
  const [newPlanStores, setNewPlanStores] = useState('0');
  const [newPlanDesc, setNewPlanDesc] = useState('');

  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPlanName, setEditPlanName] = useState('');
  const [editPlanPrice, setEditPlanPrice] = useState('');
  const [editPlanStores, setEditPlanStores] = useState('0');
  const [editPlanDesc, setEditPlanDesc] = useState('');

  const [dashboardRankBy, setDashboardRankBy] = useState<'mrr' | 'ltv' | 'deliverables'>('mrr');

  if (activeNav === 'settings') {
    const handleCreateUser = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newUserName.trim() || !newUserEmail.trim()) return;
      onAddTeamMember(newUserName.trim(), newUserEmail.trim(), newUserRole);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserRole('Account Manager');
      setAddingUser(false);
    };

    return (
      <div className="p-4 sm:p-6 max-w-4xl space-y-4 sm:space-y-5">
        {/* Aparência e Tema */}
        <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] p-4 sm:p-6">
          <div className="pb-4 border-b border-neutral-200/70 dark:border-neutral-800">
            <h2 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100">
              Aparência e Tema
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Escolha o fundo de preferência para o espaço de trabalho da Menova.
            </p>
          </div>

          <div className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* White / Light Theme Option */}
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`text-left rounded-xl border p-4 transition-all ${
                theme === 'light'
                  ? 'border-[#F2542D] ring-2 ring-[#F2542D]/15 bg-[#FFF5F2]/40 dark:bg-[#F2542D]/10'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              <div className="h-24 rounded-lg border border-neutral-200 bg-[#FAFAFA] p-2.5 flex gap-2 overflow-hidden mb-3">
                <div className="w-10 rounded bg-white border border-neutral-200/80 p-1.5 space-y-1.5">
                  <div className="h-2 w-5 rounded bg-neutral-900" />
                  <div className="h-1.5 w-6 rounded bg-[#F2542D]" />
                  <div className="h-1.5 w-4 rounded bg-neutral-200" />
                </div>
                <div className="flex-1 rounded bg-white border border-neutral-200/80 p-2 space-y-2">
                  <div className="h-2 w-16 rounded bg-neutral-800" />
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-5 rounded bg-neutral-100" />
                    <div className="h-5 rounded bg-neutral-100" />
                    <div className="h-5 rounded bg-neutral-100" />
                  </div>
                  <div className="h-2.5 w-full rounded bg-neutral-100" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                  <div>
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      Fundo White (Claro)
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Superfície clara de alto contraste
                    </div>
                  </div>
                </div>
                {theme === 'light' && (
                  <span className="w-5 h-5 rounded-full bg-[#F2542D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
            </button>

            {/* Black / Dark Theme Option */}
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`text-left rounded-xl border p-4 transition-all ${
                theme === 'dark'
                  ? 'border-[#F2542D] ring-2 ring-[#F2542D]/20 bg-[#F2542D]/10'
                  : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] hover:border-neutral-300 dark:hover:border-neutral-700'
              }`}
            >
              <div className="h-24 rounded-lg border border-neutral-800 bg-[#0B0B0D] p-2.5 flex gap-2 overflow-hidden mb-3">
                <div className="w-10 rounded bg-[#141417] border border-neutral-800 p-1.5 space-y-1.5">
                  <div className="h-2 w-5 rounded bg-white" />
                  <div className="h-1.5 w-6 rounded bg-[#F2542D]" />
                  <div className="h-1.5 w-4 rounded bg-neutral-800" />
                </div>
                <div className="flex-1 rounded bg-[#141417] border border-neutral-800 p-2 space-y-2">
                  <div className="h-2 w-16 rounded bg-neutral-200" />
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-5 rounded bg-neutral-800" />
                    <div className="h-5 rounded bg-neutral-800" />
                    <div className="h-5 rounded bg-neutral-800" />
                  </div>
                  <div className="h-2.5 w-full rounded bg-neutral-800" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Moon className="w-4 h-4 text-neutral-700 dark:text-neutral-300" />
                  <div>
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                      Fundo Black (Escuro)
                    </div>
                    <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Modo noturno confortável para uso contínuo
                    </div>
                  </div>
                </div>
                {theme === 'dark' && (
                  <span className="w-5 h-5 rounded-full bg-[#F2542D] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Usuários e Funções (Visível para todos os usuários) */}
        <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-neutral-200/70 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100">
                Usuários e Funções
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Visível para toda a equipe · {teamMembers.length} usuário(s) cadastrado(s)
              </p>
            </div>

            <button
              type="button"
              onClick={() => setAddingUser((v) => !v)}
              className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium flex items-center gap-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Adicionar Usuário</span>
            </button>
          </div>

          {addingUser && (
            <form
              onSubmit={handleCreateUser}
              className="px-4 sm:px-6 py-4 bg-[#FAFAFA] dark:bg-[#111113] border-b border-neutral-200/70 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-end"
            >
              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Nome completo *
                </label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Ex: Marina Silva"
                  className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  E-mail *
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="marina@menova.com.br"
                  className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                  Função
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as TeamRole)}
                  className="w-full h-8 px-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
                >
                  {TEAM_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="h-8 px-3.5 rounded-lg bg-[#F2542D] text-white text-xs font-medium hover:bg-[#e04822] transition-colors flex-1"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setAddingUser(false)}
                  className="h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] dark:bg-[#111113] border-b border-neutral-200/80 dark:border-neutral-800 text-[12px] font-medium text-neutral-500 dark:text-neutral-400 h-10">
                  <th className="px-6 font-medium">Usuário</th>
                  <th className="px-4 font-medium">E-mail</th>
                  <th className="px-4 font-medium">Função</th>
                  <th className="px-4 font-medium">Status</th>
                  <th className="px-6 font-medium text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800/80 text-[13px]">
                {teamMembers.map((member) => (
                  <tr
                    key={member.id}
                    className="h-12 hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    <td className="px-6 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-full ${member.avatarBg} text-white text-[10px] font-semibold flex items-center justify-center shrink-0`}
                        >
                          {getInitials(member.name)}
                        </div>
                        <span className="font-medium text-neutral-900 dark:text-neutral-100">
                          {member.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 text-xs text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                      {member.email}
                    </td>
                    <td className="px-4 whitespace-nowrap">
                      <select
                        value={member.role}
                        aria-label={`Função de ${member.name}`}
                        onChange={(e) =>
                          onUpdateMemberRole(member.id, e.target.value as TeamRole)
                        }
                        className="h-7 px-2 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#111113] text-xs font-medium text-neutral-700 dark:text-neutral-200 focus:outline-none focus:border-neutral-400 cursor-pointer"
                      >
                        {TEAM_ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium ${
                          member.status === 'Ativo'
                            ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                        }`}
                      >
                        {member.status}
                      </span>
                    </td>
                    <td className="px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={teamMembers.length <= 1}
                        onClick={() => onRemoveTeamMember(member.id)}
                        title="Remover usuário"
                        className="w-7 h-7 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeNav === 'dashboard') {
    const totalMrr = clients.reduce((sum, c) => sum + c.monthlyFee, 0);
    const totalLtv = clients.reduce((sum, c) => sum + c.totalLtv, 0);
    const avgLtv = clients.length > 0 ? Math.round(totalLtv / clients.length) : 0;
    const projectedArr = totalMrr * 12;
    const activeContracts = clients.filter((c) => c.status === 'Ativo').length;
    const pendingBalance = clients
      .filter((c) => c.status === 'Pendente')
      .reduce((sum, c) => sum + c.monthlyFee, 0);
    const accumulatedBalance = clients
      .filter((c) => c.status !== 'Pendente')
      .reduce((sum, c) => sum + c.totalLtv, 0);
    const totalPendingTasks = clients.reduce((sum, c) => sum + c.pendingTasks, 0);
    const renewalCount = clients.filter((c) => c.status === 'Renovação').length;
    const pendingStatusCount = clients.filter((c) => c.status === 'Pendente').length;

    const rankedClients = [...clients]
      .sort((a, b) => {
        if (dashboardRankBy === 'ltv') return b.totalLtv - a.totalLtv;
        if (dashboardRankBy === 'deliverables')
          return b.activeDeliverables - a.activeDeliverables;
        return b.monthlyFee - a.monthlyFee;
      })
      .slice(0, 6);

    const servicesList: ServiceSegment[] = [
      'Full Service',
      'Tráfego Pago',
      'E-commerce',
      'Social Media',
      'SEO & Google',
      'Branding',
    ];

    const serviceBreakdown = servicesList
      .map((srv) => {
        const group = clients.filter((c) => c.servicePackage === srv);
        const mrr = group.reduce((sum, c) => sum + c.monthlyFee, 0);
        const ltv = group.reduce((sum, c) => sum + c.totalLtv, 0);
        return {
          service: srv,
          count: group.length,
          mrr,
          ltv,
          share: totalMrr > 0 ? Math.round((mrr / totalMrr) * 100) : 0,
        };
      })
      .filter((item) => item.count > 0)
      .sort((a, b) => b.mrr - a.mrr);

    return (
      <div className="py-4 sm:py-5 space-y-4">
        {/* Top Context & Quick Action */}
        <div className="mx-4 sm:mx-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            Resumo executivo da carteira · {activeContracts} contratos ativos · {teamMembers.length} especialistas na equipe · {servicePlans.length} planos ativos
          </p>
          <button
            type="button"
            onClick={onNewClient}
            className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium flex items-center gap-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Adicionar Cliente</span>
          </button>
        </div>

        {/* Primary KPI Strip */}
        <KpiStrip clients={clients} />

        {/* Secondary Financial & Operational Strip */}
        <div className="mx-4 sm:mx-6 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/80 dark:divide-neutral-800">
          <div className="px-4 py-3.5 sm:px-5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              LTV Acumulado Total
            </div>
            <div className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1">
              {formatBRL(totalLtv)}
            </div>
            <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
              Média de {formatBRL(avgLtv)} por loja
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Receita Anual Projetada (ARR)
            </div>
            <div className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1">
              {formatBRL(projectedArr)}
            </div>
            <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
              Baseado em {clients.length} contratos mensais
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Saldo Acumulado
            </div>
            <div className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1">
              {formatBRL(accumulatedBalance)}
            </div>
            <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
              {clients.length - pendingStatusCount} contas em dia · {formatBRL(pendingBalance)} em aberto
            </div>
          </div>

          <div className="px-5 py-3.5">
            <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              Pendências & Renovações
            </div>
            <div className="text-[20px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1">
              {totalPendingTasks} tarefa(s)
            </div>
            <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
              {renewalCount} em renovação · {pendingStatusCount} pendente(s)
            </div>
          </div>
        </div>

        {/* Analytical Row: Top Contracts + Revenue by Service */}
        <div className="mx-4 sm:mx-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] overflow-hidden flex flex-col">
            <div className="px-4 sm:px-5 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                  Ranking de Contas
                </h2>
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-neutral-100 dark:bg-neutral-800/80">
                  {[
                    { id: 'mrr' as const, label: 'Maior MRR' },
                    { id: 'ltv' as const, label: 'Maior LTV' },
                    { id: 'deliverables' as const, label: 'Mais Entregas' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setDashboardRankBy(tab.id)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                        dashboardRankBy === tab.id
                          ? 'bg-white dark:bg-[#141417] text-neutral-900 dark:text-neutral-100 shadow-xs'
                          : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={onGoToClients}
                className="text-xs font-medium text-[#F2542D] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <span>Ver todas as lojas</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 flex-1">
              {rankedClients.length === 0 ? (
                <div className="px-5 py-12 text-center space-y-2.5">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Nenhuma conta cadastrada ainda para compor o ranking.
                  </p>
                  <button
                    type="button"
                    onClick={onNewClient}
                    className="h-8 px-3 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                  >
                    + Adicionar Cliente
                  </button>
                </div>
              ) : (
                rankedClients.map((c, idx) => (
                  <div
                    key={c.id}
                    onClick={() => onOpenClient(c)}
                    className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs font-mono text-neutral-400 dark:text-neutral-500 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-neutral-900 dark:text-neutral-100 truncate">
                          {c.name}
                        </div>
                        <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400 truncate">
                          {[c.servicePackage, c.city, `${c.activeDeliverables} entregas`]
                            .filter(Boolean)
                            .join(' · ')}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
                        {dashboardRankBy === 'deliverables'
                          ? `${c.activeDeliverables} entregas`
                          : `${formatBRL(c.monthlyFee)}/mês`}
                      </div>
                      <div className="text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums">
                        LTV {formatBRL(c.totalLtv)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                Receita por Frente de Serviço
              </h2>
              <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
                {formatBRL(totalMrr)}/mês
              </span>
            </div>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 flex-1">
              {serviceBreakdown.length === 0 ? (
                <div className="px-5 py-12 text-center text-xs text-neutral-500 dark:text-neutral-400">
                  Nenhuma receita por serviço registrada ainda.
                </div>
              ) : (
                serviceBreakdown.map((item) => (
                  <div key={item.service} className="px-4 sm:px-5 py-3 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">
                        {item.service}
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {item.count} loja(s) · {formatBRL(item.mrr)}/mês ({item.share}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F2542D]"
                        style={{ width: `${item.share}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeNav === 'contacts') {
    return (
      <div className="p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
            {clients.length} contato(s) cadastrado(s)
          </p>
          <button
            type="button"
            onClick={onNewClient}
            className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium flex items-center gap-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Adicionar Cliente</span>
          </button>
        </div>

        {clients.length === 0 ? (
          <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] py-16 px-6 text-center space-y-2.5">
            <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Nenhum contato cadastrado ainda
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-sm mx-auto">
              Os responsáveis, e-mails e telefones das lojas cadastradas aparecerão aqui automaticamente.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onClick={onNewClient}
                className="h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
              >
                + Adicionar Cliente
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {clients.map((client) => (
              <div
                key={client.id}
                onClick={() => onOpenClient(client)}
                className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] p-4 hover:border-neutral-300 dark:hover:border-neutral-700 cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
                      {client.contactName}
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{client.name}</p>
                  </div>
                  <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    {client.category}
                  </span>
                </div>

                <div className="mt-3.5 pt-3 border-t border-neutral-100 dark:border-neutral-800 space-y-1.5 text-xs text-neutral-600 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0" />
                    <span className="truncate">
                      {client.email || 'E-mail não informado'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0" />
                    <span className="tabular-nums">
                      {client.phone || 'Telefone não informado'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500 shrink-0" />
                    <span>{client.city || 'Cidade não informada'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (activeNav === 'analytics') {
    const services: ServiceSegment[] = [
      'Full Service',
      'Tráfego Pago',
      'E-commerce',
      'Social Media',
      'SEO & Google',
      'Branding',
    ];

    const totalMrr = clients.reduce((sum, c) => sum + c.monthlyFee, 0);
    const byService = services
      .map((srv) => {
        const group = clients.filter((c) => c.servicePackage === srv);
        const mrr = group.reduce((sum, c) => sum + c.monthlyFee, 0);
        const ltv = group.reduce((sum, c) => sum + c.totalLtv, 0);
        return {
          service: srv,
          count: group.length,
          mrr,
          ltv,
          share: totalMrr > 0 ? Math.round((mrr / totalMrr) * 100) : 0,
        };
      })
      .sort((a, b) => b.mrr - a.mrr);

    return (
      <div className="py-4 sm:py-5 space-y-4">
        <KpiStrip clients={clients} />

        <div className="mx-4 sm:mx-6 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Receita por Frente de Serviço
            </h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
              {clients.length} contas analisadas
            </span>
          </div>
          {clients.length === 0 ? (
            <div className="px-5 py-14 text-center space-y-2.5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Cadastre clientes para acompanhar a distribuição de receita por frente de serviço.
              </p>
              <button
                type="button"
                onClick={onNewClient}
                className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
              >
                + Adicionar Cliente
              </button>
            </div>
          ) : (
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {byService.map((row) => (
                <div
                  key={row.service}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-1.5">
                      <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                        {row.service}
                      </span>
                      <span className="text-neutral-500 dark:text-neutral-400 tabular-nums">
                        {row.count} lojas · {row.share}% do MRR
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F2542D]"
                        style={{ width: `${row.share}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex sm:block items-center justify-between sm:text-right shrink-0 sm:w-32">
                    <div className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums">
                      {formatBRL(row.mrr)}/mês
                    </div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500 tabular-nums">
                      LTV {formatBRL(row.ltv)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Plans view
  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    onAddServicePlan({
      name: newPlanName.trim(),
      monthlyPrice: Math.max(0, Number(newPlanPrice) || 0),
      linkedStores: Math.max(0, parseInt(newPlanStores, 10) || 0),
      description: newPlanDesc.trim() || undefined,
    });
    setNewPlanName('');
    setNewPlanPrice('');
    setNewPlanStores('0');
    setNewPlanDesc('');
    setAddingPlan(false);
  };

  const startEditingPlan = (item: ServicePlan) => {
    setAddingPlan(false);
    setEditingPlanId(item.id);
    setEditPlanName(item.name);
    setEditPlanPrice(String(item.monthlyPrice));
    setEditPlanStores(String(item.linkedStores));
    setEditPlanDesc(item.description || '');
  };

  const handleSaveEditPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlanId || !editPlanName.trim()) return;
    onUpdateServicePlan(editingPlanId, {
      name: editPlanName.trim(),
      monthlyPrice: Math.max(0, Number(editPlanPrice) || 0),
      linkedStores: Math.max(0, parseInt(editPlanStores, 10) || 0),
      description: editPlanDesc.trim() || undefined,
    });
    setEditingPlanId(null);
  };

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-neutral-200/80 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Planos e Serviços da Agência
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
              {servicePlans.length} serviço(s) disponível(is)
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingPlanId(null);
              setAddingPlan((v) => !v);
            }}
            className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium flex items-center gap-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
            <span>Adicionar Serviço</span>
          </button>
        </div>

        {addingPlan && (
          <form
            onSubmit={handleCreatePlan}
            className="px-4 sm:px-5 py-4 bg-[#FAFAFA] dark:bg-[#111113] border-b border-neutral-200/70 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Nome do Serviço *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={newPlanName}
                onChange={(e) => setNewPlanName(e.target.value)}
                placeholder="Ex: Gestão de Tráfego Local"
                className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Valor Mensal (R$) *
              </label>
              <input
                type="number"
                required
                min={0}
                step={50}
                value={newPlanPrice}
                onChange={(e) => setNewPlanPrice(e.target.value)}
                placeholder="2200"
                className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 tabular-nums focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Lojas Vinculadas
              </label>
              <input
                type="number"
                min={0}
                value={newPlanStores}
                onChange={(e) => setNewPlanStores(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 tabular-nums focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                Descrição
              </label>
              <input
                type="text"
                value={newPlanDesc}
                onChange={(e) => setNewPlanDesc(e.target.value)}
                placeholder="Escopo breve..."
                className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
              />
            </div>

            <div className="sm:col-span-2 flex items-center gap-2">
              <button
                type="submit"
                className="h-8 px-3 rounded-lg bg-[#F2542D] text-white text-xs font-medium hover:bg-[#e04822] transition-colors flex-1"
              >
                Salvar
              </button>
              <button
                type="button"
                onClick={() => setAddingPlan(false)}
                className="h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {servicePlans.length === 0 ? (
            <div className="px-5 py-14 text-center space-y-2.5">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Nenhum plano ou serviço cadastrado ainda.
              </p>
              {!addingPlan && (
                <button
                  type="button"
                  onClick={() => setAddingPlan(true)}
                  className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors"
                >
                  + Adicionar Serviço
                </button>
              )}
            </div>
          ) : (
            servicePlans.map((item) =>
              editingPlanId === item.id ? (
                <form
                  key={item.id}
                  onSubmit={handleSaveEditPlan}
                  className="px-4 sm:px-5 py-4 bg-[#FAFAFA] dark:bg-[#111113] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Nome do Serviço *
                    </label>
                    <input
                      type="text"
                      required
                      autoFocus
                      value={editPlanName}
                      onChange={(e) => setEditPlanName(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Valor Mensal (R$) *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      step={50}
                      value={editPlanPrice}
                      onChange={(e) => setEditPlanPrice(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 tabular-nums focus:outline-none focus:border-neutral-400"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Lojas Vinculadas
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={editPlanStores}
                      onChange={(e) => setEditPlanStores(e.target.value)}
                      className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 tabular-nums focus:outline-none focus:border-neutral-400"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                      Descrição
                    </label>
                    <input
                      type="text"
                      value={editPlanDesc}
                      onChange={(e) => setEditPlanDesc(e.target.value)}
                      placeholder="Escopo breve..."
                      className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#17171A] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400"
                    />
                  </div>

                  <div className="sm:col-span-2 flex items-center gap-2">
                    <button
                      type="submit"
                      className="h-8 px-3 rounded-lg bg-[#F2542D] text-white text-xs font-medium hover:bg-[#e04822] transition-colors flex-1"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPlanId(null)}
                      className="h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <div
                  key={item.id}
                  onClick={() => startEditingPlan(item)}
                  className="px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 hover:bg-neutral-50/70 dark:hover:bg-neutral-800/30 cursor-pointer transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-neutral-900 dark:text-neutral-100">
                      {item.name}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 tabular-nums">
                      {item.linkedStores} lojas vinculadas · {formatBRL(item.monthlyPrice)}/mês
                      {item.description ? ` · ${item.description}` : ''}
                    </div>
                  </div>
                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300 text-[11px] font-medium tabular-nums mr-1">
                      {item.linkedStores} lojas
                    </span>
                    <button
                      type="button"
                      onClick={() => startEditingPlan(item)}
                      title="Editar serviço"
                      aria-label={`Editar ${item.name}`}
                      className="w-7 h-7 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingPlanId === item.id) setEditingPlanId(null);
                        onDeleteServicePlan(item.id);
                      }}
                      title="Remover serviço"
                      aria-label={`Remover ${item.name}`}
                      className="w-7 h-7 rounded-md inline-flex items-center justify-center text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
};
