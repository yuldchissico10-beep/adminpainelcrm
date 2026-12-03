import React, { useState } from 'react';
import {
  Table2,
  LayoutGrid,
  ChevronDown,
  Filter,
  ArrowUpDown,
  SlidersHorizontal,
  Download,
  Plus,
  Check,
} from 'lucide-react';
import {
  ClientStatus,
  ServiceSegment,
  SortDirection,
  SortField,
  VisibleColumns,
} from '../types/crm';

interface ToolbarProps {
  viewMode: 'table' | 'cards';
  onChangeViewMode: (mode: 'table' | 'cards') => void;
  statusFilter: ClientStatus | 'Todos';
  onChangeStatusFilter: (status: ClientStatus | 'Todos') => void;
  serviceFilter: ServiceSegment | 'Todos';
  onChangeServiceFilter: (service: ServiceSegment | 'Todos') => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onChangeSort: (field: SortField) => void;
  showStats: boolean;
  onToggleStats: () => void;
  visibleColumns: VisibleColumns;
  onToggleColumn: (col: keyof VisibleColumns) => void;
  onExportCsv: () => void;
  onNewClient: () => void;
  customizeOpen: boolean;
  setCustomizeOpen: (v: boolean) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  viewMode,
  onChangeViewMode,
  statusFilter,
  onChangeStatusFilter,
  serviceFilter,
  onChangeServiceFilter,
  sortField,
  sortDirection,
  onChangeSort,
  showStats,
  onToggleStats,
  visibleColumns,
  onToggleColumn,
  onExportCsv,
  onNewClient,
  customizeOpen,
  setCustomizeOpen,
}) => {
  const [viewOpen, setViewOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const activeFiltersCount =
    (statusFilter !== 'Todos' ? 1 : 0) + (serviceFilter !== 'Todos' ? 1 : 0);

  const sortOptions: { field: SortField; label: string }[] = [
    { field: 'name', label: 'Nome da Loja / Negócio' },
    { field: 'monthlyFee', label: 'Mensalidade (MRR)' },
    { field: 'totalLtv', label: 'Faturamento (LTV)' },
    { field: 'pendingTasks', label: 'Pendências' },
    { field: 'rating', label: 'Satisfação' },
  ];

  const columnLabels: { key: keyof VisibleColumns; label: string }[] = [
    { key: 'monthlyFee', label: 'Mensalidade' },
    { key: 'servicePackage', label: 'Serviço' },
    { key: 'totalLtv', label: 'LTV Total' },
    { key: 'pendingTasks', label: 'Pendências' },
    { key: 'status', label: 'Status' },
    { key: 'rating', label: 'Satisfação' },
  ];

  return (
    <div className="px-4 sm:px-6 py-3 sm:py-3.5 bg-white dark:bg-[#0B0B0D] flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
      {/* Left Controls */}
      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
        {/* View Mode Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setViewOpen((v) => !v);
              setFilterOpen(false);
              setSortOpen(false);
              setCustomizeOpen(false);
            }}
            className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          >
            {viewMode === 'table' ? (
              <Table2 className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" strokeWidth={1.8} />
            ) : (
              <LayoutGrid className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" strokeWidth={1.8} />
            )}
            <span>{viewMode === 'table' ? 'Tabela' : 'Cartões'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-500" />
          </button>

          {viewOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setViewOpen(false)} />
              <div className="absolute left-0 mt-1.5 w-44 max-w-[calc(100vw-2rem)] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-lg z-30 p-1">
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('table');
                    setViewOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                    viewMode === 'table'
                      ? 'bg-neutral-100 dark:bg-neutral-800 font-semibold text-neutral-900 dark:text-neutral-100'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Table2 className="w-3.5 h-3.5" />
                    Visão em Tabela
                  </span>
                  {viewMode === 'table' && <Check className="w-3.5 h-3.5 text-[#F2542D]" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeViewMode('cards');
                    setViewOpen(false);
                  }}
                  className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                    viewMode === 'cards'
                      ? 'bg-neutral-100 dark:bg-neutral-800 font-semibold text-neutral-900 dark:text-neutral-100'
                      : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-3.5 h-3.5" />
                    Visão em Cartões
                  </span>
                  {viewMode === 'cards' && <Check className="w-3.5 h-3.5 text-[#F2542D]" />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Filter Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFilterOpen((v) => !v);
              setViewOpen(false);
              setSortOpen(false);
              setCustomizeOpen(false);
            }}
            className={`h-9 sm:h-8 px-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeFiltersCount > 0
                ? 'border-[#F2542D]/40 bg-[#FFF5F2] dark:bg-[#F2542D]/15 text-[#F2542D]'
                : 'border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800'
            }`}
          >
            <Filter className="w-3.5 h-3.5" strokeWidth={1.8} />
            <span>Filtrar</span>
            {activeFiltersCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-[#F2542D] text-white rounded text-[10px] tabular-nums">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {filterOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setFilterOpen(false)} />
              <div className="absolute left-0 mt-1.5 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-lg z-30 p-3 space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Status da Conta
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Todos', 'Ativo', 'Renovação', 'Pendente'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => onChangeStatusFilter(s)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                          statusFilter === s
                            ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-200/70 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 mb-1.5">
                    Serviço Contratado
                  </label>
                  <select
                    value={serviceFilter}
                    onChange={(e) =>
                      onChangeServiceFilter(e.target.value as ServiceSegment | 'Todos')
                    }
                    className="w-full h-8 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-700 dark:text-neutral-200 bg-white dark:bg-[#111113] focus:outline-none focus:border-neutral-400"
                  >
                    <option value="Todos">Todos os serviços</option>
                    <option value="Full Service">Full Service</option>
                    <option value="Tráfego Pago">Tráfego Pago</option>
                    <option value="E-commerce">E-commerce</option>
                    <option value="Social Media">Social Media</option>
                    <option value="SEO & Google">SEO & Google</option>
                    <option value="Branding">Branding</option>
                  </select>
                </div>

                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onChangeStatusFilter('Todos');
                      onChangeServiceFilter('Todos');
                    }}
                    className="w-full py-1.5 text-[11px] font-medium text-[#F2542D] hover:bg-orange-50 dark:hover:bg-[#F2542D]/15 rounded-md transition-colors"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sort Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setSortOpen((v) => !v);
              setViewOpen(false);
              setFilterOpen(false);
              setCustomizeOpen(false);
            }}
            className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" strokeWidth={1.8} />
            <span>Ordenar</span>
          </button>

          {sortOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setSortOpen(false)} />
              <div className="absolute right-0 sm:right-auto sm:left-0 mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-lg z-30 p-1">
                {sortOptions.map((opt) => {
                  const active = sortField === opt.field;
                  return (
                    <button
                      key={opt.field}
                      type="button"
                      onClick={() => {
                        onChangeSort(opt.field);
                        setSortOpen(false);
                      }}
                      className={`w-full px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                        active
                          ? 'bg-neutral-100 dark:bg-neutral-800 font-semibold text-neutral-900 dark:text-neutral-100'
                          : 'text-neutral-600 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/60'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && (
                        <span className="text-[10px] font-mono text-[#F2542D]">
                          {sortDirection === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Show Statistics Toggle */}
        <div className="flex items-center gap-2 sm:pl-2">
          <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300 whitespace-nowrap">
            Estatísticas
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={showStats}
            aria-label="Mostrar estatísticas"
            onClick={onToggleStats}
            className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
              showStats ? 'bg-[#F2542D]' : 'bg-neutral-200 dark:bg-neutral-700'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ${
                showStats ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
        <div className="flex items-center gap-2">
          {/* Customize Columns */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setCustomizeOpen(!customizeOpen);
                setViewOpen(false);
                setFilterOpen(false);
                setSortOpen(false);
              }}
              className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" strokeWidth={1.8} />
              <span>Personalizar</span>
            </button>

            {customizeOpen && (
              <>
                <div className="fixed inset-0 z-20" onClick={() => setCustomizeOpen(false)} />
                <div className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-lg z-30 p-2.5">
                  <div className="text-[11px] font-semibold text-neutral-500 dark:text-neutral-400 px-1.5 pb-1.5">
                    Colunas visíveis
                  </div>
                  <div className="space-y-1">
                    {columnLabels.map((col) => (
                      <label
                        key={col.key}
                        className="flex items-center justify-between px-1.5 py-1 rounded-md hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer text-xs text-neutral-700 dark:text-neutral-200"
                      >
                        <span>{col.label}</span>
                        <input
                          type="checkbox"
                          checked={visibleColumns[col.key]}
                          onChange={() => onToggleColumn(col.key)}
                          className="accent-[#F2542D] rounded cursor-pointer"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] text-xs font-medium text-neutral-700 dark:text-neutral-200 flex items-center gap-1.5 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" strokeWidth={1.8} />
            <span>Exportar</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onNewClient}
          className="h-9 sm:h-8 px-3.5 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0 flex-1 sm:flex-initial"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.2} />
          <span>Novo Cliente</span>
        </button>
      </div>
    </div>
  );
};
