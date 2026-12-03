import React from 'react';
import { Info } from 'lucide-react';
import { ClientBusiness } from '../types/crm';

interface KpiStripProps {
  clients: ClientBusiness[];
}

const formatBRL = (value: number) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value);

export const KpiStrip: React.FC<KpiStripProps> = ({ clients }) => {
  const totalClients = clients.length;
  const activeCount = clients.filter((c) => c.status === 'Ativo').length;
  const attentionCount = totalClients - activeCount;
  const totalMrr = clients.reduce((acc, c) => acc + c.monthlyFee, 0);
  const activeMrr = clients
    .filter((c) => c.status === 'Ativo')
    .reduce((acc, c) => acc + c.monthlyFee, 0);
  const totalDeliverables = clients.reduce((acc, c) => acc + c.activeDeliverables, 0);
  const avgDeliverables =
    totalClients > 0 ? (totalDeliverables / totalClients).toFixed(1).replace('.', ',') : '0';
  const avgTicket = totalClients > 0 ? Math.round(totalMrr / totalClients) : 0;
  const maxFee = totalClients > 0 ? Math.max(...clients.map((c) => c.monthlyFee)) : 0;

  const metrics = [
    {
      label: 'Total de Lojas',
      tooltip: 'Quantidade total de lojas e negócios cadastrados na carteira',
      value: String(totalClients),
      detail:
        totalClients === 0
          ? 'Nenhuma loja cadastrada'
          : `${activeCount} ativa(s) · ${attentionCount} em atenção`,
    },
    {
      label: 'Receita Mensal (MRR)',
      tooltip: 'Soma das mensalidades recorrentes dos contratos cadastrados',
      value: formatBRL(totalMrr),
      detail:
        totalClients === 0
          ? 'Sem contratos mensais'
          : `${formatBRL(activeMrr)} em contas ativas`,
    },
    {
      label: 'Serviços Ativos',
      tooltip: 'Total de frentes de entrega e campanhas em execução',
      value: new Intl.NumberFormat('pt-BR').format(totalDeliverables),
      detail:
        totalClients === 0
          ? 'Nenhuma entrega ativa'
          : `Média de ${avgDeliverables} por loja`,
    },
    {
      label: 'Ticket Médio Mensal',
      tooltip: 'Valor médio mensal pago por cliente da agência',
      value: formatBRL(avgTicket),
      detail:
        totalClients === 0
          ? 'Sem base de cálculo'
          : `Maior contrato: ${formatBRL(maxFee)}`,
    },
  ];

  return (
    <div className="mx-4 sm:mx-6 mb-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/80 dark:divide-neutral-800">
      {metrics.map((m) => (
        <div key={m.label} className="px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span>{m.label}</span>
            <span title={m.tooltip} className="text-neutral-400 dark:text-neutral-500 cursor-help">
              <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>
          </div>

          <div className="text-[21px] sm:text-[24px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1 sm:my-1.5">
            {m.value}
          </div>

          <div className="text-[11.5px] text-neutral-400 dark:text-neutral-500 tabular-nums">
            {m.detail}
          </div>
        </div>
      ))}
    </div>
  );
};
