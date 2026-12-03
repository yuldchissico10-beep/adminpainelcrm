import React, { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import {
  BusinessCategory,
  ClientBusiness,
  ClientStatus,
  ServiceSegment,
} from '../types/crm';

interface ClientModalProps {
  open: boolean;
  client: ClientBusiness | null;
  onClose: () => void;
  onSave: (data: Omit<ClientBusiness, 'id'>, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

const CATEGORIES: BusinessCategory[] = [
  'Moda & Varejo',
  'Alimentação',
  'Eletrônicos',
  'Saúde & Estética',
  'Casa & Decoração',
  'Serviços Locais',
  'Pet Shop',
  'Automotivo',
];

const SERVICES: ServiceSegment[] = [
  'Full Service',
  'Tráfego Pago',
  'E-commerce',
  'Social Media',
  'SEO & Google',
  'Branding',
];

const STATUSES: ClientStatus[] = ['Ativo', 'Renovação', 'Pendente'];

export const ClientModal: React.FC<ClientModalProps> = ({
  open,
  client,
  onClose,
  onSave,
  onDelete,
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('Moda & Varejo');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [servicePackage, setServicePackage] = useState<ServiceSegment>('Full Service');
  const [monthlyFee, setMonthlyFee] = useState('');
  const [totalLtv, setTotalLtv] = useState('');
  const [activeDeliverables, setActiveDeliverables] = useState('');
  const [pendingTasks, setPendingTasks] = useState('');
  const [status, setStatus] = useState<ClientStatus>('Ativo');
  const [rating, setRating] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (client) {
      setName(client.name);
      setCategory(client.category);
      setContactName(client.contactName);
      setEmail(client.email);
      setPhone(client.phone);
      setCity(client.city);
      setServicePackage(client.servicePackage);
      setMonthlyFee(String(client.monthlyFee));
      setTotalLtv(String(client.totalLtv));
      setActiveDeliverables(String(client.activeDeliverables));
      setPendingTasks(String(client.pendingTasks));
      setStatus(client.status);
      setRating(String(client.rating));
      setNotes(client.notes || '');
    } else {
      setName('');
      setCategory('Moda & Varejo');
      setContactName('');
      setEmail('');
      setPhone('');
      setCity('');
      setServicePackage('Full Service');
      setMonthlyFee('');
      setTotalLtv('');
      setActiveDeliverables('');
      setPendingTasks('');
      setStatus('Ativo');
      setRating('');
      setNotes('');
    }
  }, [client, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactName.trim()) return;

    const parsedRating = rating.trim() ? Number(rating) : 5;

    onSave(
      {
        name: name.trim(),
        category,
        contactName: contactName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        servicePackage,
        monthlyFee: Math.max(0, Number(monthlyFee) || 0),
        totalLtv: Math.max(0, Number(totalLtv) || 0),
        activeDeliverables: Math.max(0, parseInt(activeDeliverables, 10) || 0),
        pendingTasks: Math.max(0, parseInt(pendingTasks, 10) || 0),
        status,
        rating: Math.min(5, Math.max(1, Number.isNaN(parsedRating) ? 5 : parsedRating)),
        startDate: client?.startDate || new Date().toISOString().slice(0, 10),
        notes: notes.trim(),
        customFields: client?.customFields,
      },
      client?.id
    );
    onClose();
  };

  const inputClass =
    'w-full h-10 sm:h-9 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#111113] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400 dark:focus:border-neutral-500';
  const selectClass =
    'w-full h-10 sm:h-9 px-2.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-900 dark:text-neutral-100 bg-white dark:bg-[#111113] focus:outline-none focus:border-neutral-400 dark:focus:border-neutral-500';
  const labelClass = 'block text-xs font-medium text-neutral-700 dark:text-neutral-300 mb-1';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[1px] p-0 sm:p-4">
      <div className="w-full max-w-xl max-h-[92dvh] sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#17171A] shadow-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-neutral-900 dark:text-neutral-100">
              {client ? 'Editar Loja / Negócio' : 'Cadastrar Nova Loja ou Negócio'}
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Gerencie dados contratuais, mensalidade e serviços prestados pela agência.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="w-9 h-9 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelClass}>Nome da Loja ou Negócio *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Moda Urbana Store"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Segmento</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as BusinessCategory)}
                className={selectClass}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Serviço Principal</label>
              <select
                value={servicePackage}
                onChange={(e) => setServicePackage(e.target.value as ServiceSegment)}
                className={selectClass}
              >
                {SERVICES.map((srv) => (
                  <option key={srv} value={srv}>
                    {srv}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Responsável *</label>
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Nome do proprietário/gerente"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Cidade / UF</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Ex: São Paulo, SP"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@empresa.com.br"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>WhatsApp / Telefone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(00) 00000-0000"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Mensalidade (R$)</label>
              <input
                type="number"
                min={0}
                step={50}
                value={monthlyFee}
                onChange={(e) => setMonthlyFee(e.target.value)}
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>LTV Acumulado (R$)</label>
              <input
                type="number"
                min={0}
                step={100}
                value={totalLtv}
                onChange={(e) => setTotalLtv(e.target.value)}
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>Pendências</label>
              <input
                type="number"
                min={0}
                value={pendingTasks}
                onChange={(e) => setPendingTasks(e.target.value)}
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>Status da Conta</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ClientStatus)}
                className={selectClass}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Entregas Ativas</label>
              <input
                type="number"
                min={0}
                value={activeDeliverables}
                onChange={(e) => setActiveDeliverables(e.target.value)}
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div>
              <label className={labelClass}>Satisfação (1.0 - 5.0)</label>
              <input
                type="number"
                min={1}
                max={5}
                step={0.1}
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="5.0"
                className={`${inputClass} tabular-nums`}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>Observações Operacionais</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contexto da loja, metas de ROAS, prazos ou alinhamentos..."
                className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#111113] text-xs text-neutral-900 dark:text-neutral-100 focus:outline-none focus:border-neutral-400 dark:focus:border-neutral-500 resize-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap-reverse sm:flex-nowrap items-center justify-between gap-2.5">
            {client && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(client.id);
                  onClose();
                }}
                className="h-9 sm:h-8 px-3 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors w-full sm:w-auto"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover Cliente</span>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="h-9 sm:h-8 px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 flex-1 sm:flex-initial"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="h-9 sm:h-8 px-4 rounded-lg bg-[#161618] dark:bg-white text-white dark:text-neutral-900 text-xs font-medium hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-colors flex-1 sm:flex-initial"
              >
                {client ? 'Salvar Alterações' : 'Cadastrar Cliente'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
