import React from 'react';
import { Info, ArrowUp } from 'lucide-react';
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
  const totalMrr = clients.reduce((acc, c) => acc + c.monthlyFee, 0);
  const totalDeliverables = clients.reduce((acc, c) => acc + c.activeDeliverables, 0);
  const avgTicket = totalClients > 0 ? Math.round(totalMrr / totalClients) : 0;

  const metrics = [
    {
      label: 'Total de Lojas',
      tooltip: 'Quantidade total de lojas e negócios ativos na carteira',
      value: String(totalClients),
      delta: '+3 lojas',
    },
    {
      label: 'Receita Mensal (MRR)',
      tooltip: 'Soma das mensalidades recorrentes dos contratos ativos',
      value: formatBRL(totalMrr),
      delta: '12%',
    },
    {
      label: 'Serviços Ativos',
      tooltip: 'Total de frentes de entrega e campanhas em execução',
      value: new Intl.NumberFormat('pt-BR').format(totalDeliverables),
      delta: '8%',
    },
    {
      label: 'Ticket Médio Mensal',
      tooltip: 'Valor médio mensal pago por cliente da agência',
      value: formatBRL(avgTicket),
      delta: '5%',
    },
  ];

  return (
    <div className="mx-6 mb-4 rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-[#141417] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200/80 dark:divide-neutral-800">
      {metrics.map((m) => (
        <div key={m.label} className="px-5 py-4 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span>{m.label}</span>
            <span title={m.tooltip} className="text-neutral-400 dark:text-neutral-500 cursor-help">
              <Info className="w-3.5 h-3.5" strokeWidth={1.75} />
            </span>
          </div>

          <div className="text-[24px] font-semibold tracking-tight text-neutral-900 dark:text-neutral-100 tabular-nums my-1.5">
            {m.value}
          </div>

          <div className="flex items-center gap-2 text-[11.5px] text-neutral-400 dark:text-neutral-500">
            <span>vs mês anterior</span>
            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-medium tabular-nums">
              <ArrowUp className="w-2.5 h-2.5" strokeWidth={2.5} />
              {m.delta}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
