import React, { useState } from 'react';
import {
  Check,
  Plus,
  Star,
  Tag,
  SquarePen,
  Trash2,
  MoreHorizontal,
  X,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Store,
} from 'lucide-react';
import {
  ClientBusiness,
  ClientStatus,
  CustomColumn,
  SortDirection,
  SortField,
  VisibleColumns,
} from '../types/crm';

interface ClientsTableProps {
  clients: ClientBusiness[];
  totalCount: number;
  viewMode: 'table' | 'cards';
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAllPage: (pageIds: string[]) => void;
  onClearSelection: () => void;
  onBulkDelete: () => void;
  onBulkStatusChange: (status: ClientStatus) => void;
  onEditClient: (client: ClientBusiness) => void;
  onExportSelected: () => void;
  visibleColumns: VisibleColumns;
  customColumns: CustomColumn[];
  onAddCustomColumn: (label: string) => void;
  onUpdateCustomCell: (clientId: string, colId: string, value: string) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSortColumn: (field: SortField) => void;
  pageSize: number;
  onChangePageSize: (size: number) => void;
  currentPage: number;
  onChangePage: (page: number) => void;
  onNewClient: () => void;
  onResetFilters: () => void;
  hasActiveFilters?: boolean;
}

const formatCurrency = (val: number, decimals = 0) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(val);

const STATUS_BADGE_MAP: Record<ClientStatus, string> = {
  Ativo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300',
  Pendente: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300',
  Renovação: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
};

export const ClientsTable: React.FC<ClientsTableProps> = ({
  clients,
  totalCount,
  viewMode,
  selectedIds,
  onToggleSelect,
  onToggleSelectAllPage,
  onClearSelection,
  onBulkDelete,
  onBulkStatusChange,
  onEditClient,
  onExportSelected,
  visibleColumns,
  customColumns,
  onAddCustomColumn,
  onUpdateCustomCell,
  sortField,
  onSortColumn,
  pageSize,
  onChangePageSize,
  currentPage,
  onChangePage,
  onNewClient,
  onResetFilters,
  hasActiveFilters = false,
}) => {
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [addingCol, setAddingCol] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [goToPageInput, setGoToPageInput] = useState('');

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageClients = clients.slice(startIdx, startIdx + pageSize);
  const pageIds = pageClients.map((c) => c.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));

  const handleAddColumnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newColName.trim();
    if (trimmed) {
      onAddCustomColumn(trimmed);
      setNewColName('');
      setAddingCol(false);
    }
  };

  const handleGoToPage = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(goToPageInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
      onChangePage(parsed);
      setGoToPageInput('');
    }
  };

  const renderCheckbox = (checked: boolean, onClick: () => void, label: string) => (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`w-4 h-4 rounded-[4px] border flex items-center justify-center transition-colors ${
        checked
          ? 'bg-[#F2542D] border-[#F2542D] text-white'
          : 'bg-white dark:bg-[#17171A] border-neutral-300 dark:border-neutral-700 hover:border-neutral-400 dark:hover:border-neutral-500'
      }`}
    >
      {checked && <Check className="w-3 h-3" strokeWidth={3} />}
    </button>
  );

  // Empty State
  if (clients.length === 0) {
    return (
      <div className="mx-4 sm:mx-6 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] py-14 sm:py-16 px-4 sm:px-6 text-center">
        <div className="w-11 h-11 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 flex items-center justify-center mx-auto mb-3">
          <Store className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          {hasActiveFilters
            ? 'Nenhuma loja ou negócio encontrado'
            : 'Nenhum cliente cadastrado ainda'}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
          {hasActiveFilters
            ? 'Ajuste os filtros de busca ou cadastre um novo cliente na carteira da agência.'
            : 'Cadastre a primeira loja ou negócio da sua agência para acompanhar mensalidades, entregas e LTV.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              Limpar filtros
            </button>
          )}
          <button
            type="button"
            onClick={onNewClient}
            className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200"
          >
            + Novo Cliente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 justify-between">
      {/* Main View Container */}
      {viewMode === 'cards' ? (
        <div className="mx-4 sm:mx-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 relative">
          {pageClients.map((client) => {
            const isSelected = selectedIds.includes(client.id);
            return (
              <div
                key={client.id}
                onClick={() => onEditClient(client)}
                className={`rounded-xl border p-4 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#FFF5F2] dark:bg-[#F2542D]/15 border-[#F2542D]/40'
                    : 'bg-white dark:bg-[#141417] border-neutral-200/90 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {renderCheckbox(
                      isSelected,
                      () => onToggleSelect(client.id),
                      `Selecionar ${client.name}`
                    )}
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100 truncate">
                        {client.name}
                      </div>
                      <div className="text-[11.5px] text-neutral-500 dark:text-neutral-400 truncate">
                        {client.city ? `${client.contactName} · ${client.city}` : client.contactName}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-medium shrink-0 ${
                      STATUS_BADGE_MAP[client.status]
                    }`}
                  >
                    {client.status}
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 dark:border-neutral-800 grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Mensalidade</div>
                    <div className="font-semibold text-neutral-900 dark:text-neutral-100 tabular-nums mt-0.5">
                      {formatCurrency(client.monthlyFee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Serviço</div>
                    <div className="font-medium text-neutral-700 dark:text-neutral-300 truncate mt-0.5">
                      {client.servicePackage}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-neutral-400 dark:text-neutral-500">Satisfação</div>
                    <div className="inline-flex items-center gap-1 font-medium text-neutral-800 dark:text-neutral-200 tabular-nums mt-0.5">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {client.rating.toFixed(1)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mx-4 sm:mx-6 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] relative overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFAFA] dark:bg-[#111113] border-b border-neutral-200/80 dark:border-neutral-800 text-[12px] font-medium text-neutral-500 dark:text-neutral-400 h-10">
                  <th className="w-11 px-4 text-center">
                    <div className="flex items-center justify-center">
                      {renderCheckbox(
                        allPageSelected,
                        () => onToggleSelectAllPage(pageIds),
                        'Selecionar todos da página'
                      )}
                    </div>
                  </th>
                  <th
                    onClick={() => onSortColumn('name')}
                    className="px-3 font-medium cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                  >
                    Loja / Negócio {sortField === 'name' && '•'}
                  </th>
                  {visibleColumns.monthlyFee && (
                    <th
                      onClick={() => onSortColumn('monthlyFee')}
                      className="px-3 font-medium cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                    >
                      Mensalidade {sortField === 'monthlyFee' && '•'}
                    </th>
                  )}
                  {visibleColumns.servicePackage && (
                    <th className="px-3 font-medium whitespace-nowrap">Serviço</th>
                  )}
                  {visibleColumns.totalLtv && (
                    <th
                      onClick={() => onSortColumn('totalLtv')}
                      className="px-3 font-medium cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                    >
                      LTV Total {sortField === 'totalLtv' && '•'}
                    </th>
                  )}
                  {visibleColumns.pendingTasks && (
                    <th
                      onClick={() => onSortColumn('pendingTasks')}
                      className="px-3 font-medium cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                    >
                      Pendências {sortField === 'pendingTasks' && '•'}
                    </th>
                  )}
                  {visibleColumns.status && (
                    <th className="px-3 font-medium whitespace-nowrap">Status</th>
                  )}
                  {visibleColumns.rating && (
                    <th
                      onClick={() => onSortColumn('rating')}
                      className="px-3 font-medium cursor-pointer hover:text-neutral-800 dark:hover:text-neutral-200 whitespace-nowrap"
                    >
                      Satisfação {sortField === 'rating' && '•'}
                    </th>
                  )}
                  {customColumns.map((col) => (
                    <th key={col.id} className="px-3 font-medium whitespace-nowrap">
                      {col.label}
                    </th>
                  ))}
                  <th className="w-10 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => setAddingCol(true)}
                      title="Adicionar coluna personalizada"
                      className="w-6 h-6 rounded inline-flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-200/50 dark:hover:bg-neutral-800 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800/80 text-[13px]">
                {pageClients.map((client) => {
                  const isSelected = selectedIds.includes(client.id);
                  return (
                    <tr
                      key={client.id}
                      onClick={() => onEditClient(client)}
                      className={`h-[44px] cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#FFF5F2] hover:bg-[#FFEDE7] dark:bg-[#F2542D]/15 dark:hover:bg-[#F2542D]/20'
                          : 'bg-white dark:bg-[#141417] hover:bg-neutral-50/90 dark:hover:bg-neutral-800/50'
                      }`}
                    >
                      <td className="px-4 text-center">
                        <div className="flex items-center justify-center">
                          {renderCheckbox(
                            isSelected,
                            () => onToggleSelect(client.id),
                            `Selecionar ${client.name}`
                          )}
                        </div>
                      </td>

                      <td className="px-3 font-medium text-neutral-800 dark:text-neutral-100 whitespace-nowrap">
                        {client.name}
                      </td>

                      {visibleColumns.monthlyFee && (
                        <td className="px-3 text-neutral-700 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                          {formatCurrency(client.monthlyFee)}
                        </td>
                      )}

                      {visibleColumns.servicePackage && (
                        <td className="px-3 text-neutral-600 dark:text-neutral-400 whitespace-nowrap">
                          {client.servicePackage}
                        </td>
                      )}

                      {visibleColumns.totalLtv && (
                        <td className="px-3 text-neutral-700 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                          {formatCurrency(client.totalLtv, 2)}
                        </td>
                      )}

                      {visibleColumns.pendingTasks && (
                        <td className="px-3 text-neutral-700 dark:text-neutral-300 tabular-nums whitespace-nowrap">
                          {client.pendingTasks}
                        </td>
                      )}

                      {visibleColumns.status && (
                        <td className="px-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-medium ${
                              STATUS_BADGE_MAP[client.status]
                            }`}
                          >
                            {client.status}
                          </span>
                        </td>
                      )}

                      {visibleColumns.rating && (
                        <td className="px-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-neutral-700 dark:text-neutral-300 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{client.rating.toFixed(1)}</span>
                          </span>
                        </td>
                      )}

                      {customColumns.map((col) => (
                        <td
                          key={col.id}
                          onClick={(e) => e.stopPropagation()}
                          className="px-3 whitespace-nowrap"
                        >
                          <input
                            type="text"
                            value={client.customFields?.[col.id] ?? col.defaultValue}
                            onChange={(e) =>
                              onUpdateCustomCell(client.id, col.id, e.target.value)
                            }
                            placeholder="—"
                            className="w-28 bg-transparent text-xs text-neutral-700 dark:text-neutral-200 focus:outline-none focus:bg-white dark:focus:bg-[#1C1C20] focus:ring-1 focus:ring-neutral-300 dark:focus:ring-neutral-700 rounded px-1.5 py-0.5"
                          />
                        </td>
                      ))}

                      <td className="px-3" />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Bottom Footer (+ Add Column) */}
          <div className="px-4 py-2.5 border-t border-neutral-200/70 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-between">
            {addingCol ? (
              <form onSubmit={handleAddColumnSubmit} className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  autoFocus
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Nome da coluna (ex: Plataforma)"
                  className="h-8 sm:h-7 flex-1 min-w-[160px] sm:flex-initial px-2.5 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#111113] text-xs text-neutral-800 dark:text-neutral-100 focus:outline-none focus:border-neutral-500"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    className="h-8 sm:h-7 px-2.5 rounded-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[11px] font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200"
                  >
                    Adicionar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingCol(false);
                      setNewColName('');
                    }}
                    className="h-8 sm:h-7 px-2 text-xs text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingCol(true)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Coluna</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="sticky bottom-3 left-0 right-0 flex justify-center pointer-events-none px-4 sm:px-6 pt-3 z-20">
          <div className="pointer-events-auto max-w-full bg-white dark:bg-[#1B1B1F] border border-neutral-200/90 dark:border-neutral-700 rounded-xl shadow-[0_8px_28px_rgba(0,0,0,0.09)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.45)] px-2.5 sm:px-3 py-2 sm:py-1.5 flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-300 px-1.5 sm:px-2 tabular-nums whitespace-nowrap">
              {selectedIds.length} Selecionado{selectedIds.length > 1 ? 's' : ''}
            </span>

            <div className="hidden sm:block h-4 w-px bg-neutral-200 dark:bg-neutral-700 mx-0.5" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setStatusMenuOpen((v) => !v)}
                className="h-8 sm:h-7 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 whitespace-nowrap"
              >
                <Tag className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                <span>Alterar Status</span>
              </button>

              {statusMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setStatusMenuOpen(false)}
                  />
                  <div className="absolute bottom-9 left-0 w-36 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#1B1B1F] shadow-lg z-30 p-1">
                    {(['Ativo', 'Renovação', 'Pendente'] as ClientStatus[]).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          onBulkStatusChange(st);
                          setStatusMenuOpen(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex items-center justify-between"
                      >
                        <span>{st}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            st === 'Ativo'
                              ? 'bg-indigo-500'
                              : st === 'Renovação'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                const first = clients.find((c) => c.id === selectedIds[0]);
                if (first) onEditClient(first);
              }}
              className="h-8 sm:h-7 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 whitespace-nowrap"
            >
              <SquarePen className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
              <span>Editar</span>
            </button>

            <button
              type="button"
              onClick={onBulkDelete}
              className="h-8 sm:h-7 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200 dark:hover:border-rose-500/30 transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Excluir</span>
            </button>

            <button
              type="button"
              onClick={onExportSelected}
              title="Exportar selecionados (CSV)"
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200"
            >
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={onClearSelection}
              title="Limpar seleção"
              className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Pagination Bar */}
      <div className="px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-xs text-neutral-500 dark:text-neutral-400">
        {/* Per page */}
        <div className="flex items-center gap-2">
          <span>Por página</span>
          <select
            value={pageSize}
            onChange={(e) => onChangePageSize(Number(e.target.value))}
            aria-label="Itens por página"
            className="h-8 sm:h-7 px-2 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141417] text-neutral-800 dark:text-neutral-200 font-medium focus:outline-none focus:border-neutral-400 cursor-pointer"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>

        {/* Page numbers */}
        <div className="flex flex-wrap items-center justify-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onChangePage(1)}
            aria-label="Primeira página"
            className="w-7 h-7 rounded-md border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => onChangePage(safePage - 1)}
            aria-label="Página anterior"
            className="w-7 h-7 rounded-md border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onChangePage(page)}
              className={`w-7 h-7 rounded-md text-xs font-medium tabular-nums transition-colors ${
                page === safePage
                  ? 'bg-[#F2542D] text-white'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              {page}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onChangePage(safePage + 1)}
            aria-label="Próxima página"
            className="w-7 h-7 rounded-md border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => onChangePage(totalPages)}
            aria-label="Última página"
            className="w-7 h-7 rounded-md border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-[#141417] flex items-center justify-center text-neutral-500 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Go to page */}
        <form onSubmit={handleGoToPage} className="flex items-center gap-2">
          <span>Ir para página</span>
          <input
            type="number"
            min={1}
            max={totalPages}
            value={goToPageInput}
            onChange={(e) => setGoToPageInput(e.target.value)}
            placeholder={String(safePage)}
            className="w-11 h-7 rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141417] px-2 text-center text-neutral-800 dark:text-neutral-200 tabular-nums focus:outline-none focus:border-neutral-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-0.5 font-semibold text-neutral-800 dark:text-neutral-200 hover:text-[#F2542D] transition-colors"
          >
            <span>Ir</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
