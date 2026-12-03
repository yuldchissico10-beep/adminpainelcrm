export type ClientStatus = 'Ativo' | 'Renovação' | 'Pendente';

export type ServiceSegment =
  | 'Tráfego Pago'
  | 'E-commerce'
  | 'Social Media'
  | 'SEO & Google'
  | 'Full Service'
  | 'Branding';

export type BusinessCategory =
  | 'Moda & Varejo'
  | 'Alimentação'
  | 'Eletrônicos'
  | 'Saúde & Estética'
  | 'Casa & Decoração'
  | 'Serviços Locais'
  | 'Pet Shop'
  | 'Automotivo';

export interface ClientBusiness {
  id: string;
  name: string;
  category: BusinessCategory;
  contactName: string;
  email: string;
  phone: string;
  monthlyFee: number; // Mensalidade (Price equivalent)
  servicePackage: ServiceSegment; // Serviço principal (Sales equivalent)
  activeDeliverables: number; // Entregas / campanhas ativas
  totalLtv: number; // LTV acumulado (Revenue equivalent)
  pendingTasks: number; // Pendências (Stock equivalent)
  status: ClientStatus;
  rating: number; // Satisfação NPS (1.0 - 5.0)
  city: string;
  startDate: string;
  notes?: string;
  customFields?: Record<string, string>;
}

export interface CustomColumn {
  id: string;
  label: string;
  defaultValue: string;
}

export type NavId =
  | 'dashboard'
  | 'clients'
  | 'contacts'
  | 'analytics'
  | 'plans'
  | 'settings';

export type SortField =
  | 'name'
  | 'monthlyFee'
  | 'totalLtv'
  | 'pendingTasks'
  | 'rating';

export type SortDirection = 'asc' | 'desc';

export interface VisibleColumns {
  monthlyFee: boolean;
  servicePackage: boolean;
  totalLtv: boolean;
  pendingTasks: boolean;
  status: boolean;
  rating: boolean;
}

export type TeamRole =
  | 'Administrador'
  | 'Gestor de Tráfego'
  | 'Account Manager'
  | 'Social Media'
  | 'Designer'
  | 'Financeiro'
  | 'Construtor de Páginas Web'
  | 'Construtor de App'
  | 'Construtor de Menus';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  status: 'Ativo' | 'Convidado';
  avatarBg: string;
}

export interface ServicePlan {
  id: string;
  name: string;
  monthlyPrice: number;
  linkedStores: number;
  description?: string;
}
