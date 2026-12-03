import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  INITIAL_CLIENTS,
  INITIAL_SERVICE_PLANS,
  INITIAL_TEAM_MEMBERS,
} from '../data/mockClients';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BusinessCategory,
  ClientBusiness,
  ClientStatus,
  CustomColumn,
  ServicePlan,
  ServiceSegment,
  TeamMember,
  TeamRole,
} from '../types/crm';

const VALID_CATEGORIES: BusinessCategory[] = [
  'Moda & Varejo',
  'Alimentação',
  'Eletrônicos',
  'Saúde & Estética',
  'Casa & Decoração',
  'Serviços Locais',
  'Pet Shop',
  'Automotivo',
];

const VALID_SERVICES: ServiceSegment[] = [
  'Tráfego Pago',
  'E-commerce',
  'Social Media',
  'SEO & Google',
  'Full Service',
  'Branding',
];

const VALID_STATUSES: ClientStatus[] = ['Ativo', 'Renovação', 'Pendente'];

const VALID_ROLES: TeamRole[] = [
  'Administrador',
  'Gestor de Tráfego',
  'Account Manager',
  'Social Media',
  'Designer',
  'Financeiro',
];

const BOOTSTRAP_ADMIN_EMAIL = 'eryonworks@gmail.com';

const clampStr = (val: string | undefined, max: number, fallback = ''): string => {
  const s = (val ?? fallback).trim();
  return s.slice(0, max);
};

const clampNum = (val: number, min: number, max: number): number => {
  const n = Number(val);
  if (Number.isNaN(n)) return min;
  return Math.min(max, Math.max(min, n));
};

const clampInt = (val: number, min: number, max: number): number =>
  Math.round(clampNum(val, min, max));

const sanitizeStartDate = (val: string | undefined): string => {
  const trimmed = (val ?? '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  return new Date().toISOString().slice(0, 10);
};

const sanitizeCustomFields = (
  fields?: Record<string, string>
): Record<string, string> => {
  if (!fields) return {};
  const entries = Object.entries(fields).slice(0, 20);
  const result: Record<string, string> = {};
  for (const [k, v] of entries) {
    if (k.trim()) {
      result[k.trim().slice(0, 64)] = String(v ?? '').slice(0, 120);
    }
  }
  return result;
};

const buildClientWritePayload = (data: Omit<ClientBusiness, 'id'>) => {
  const category = VALID_CATEGORIES.includes(data.category)
    ? data.category
    : 'Moda & Varejo';
  const servicePackage = VALID_SERVICES.includes(data.servicePackage)
    ? data.servicePackage
    : 'Tráfego Pago';
  const status = VALID_STATUSES.includes(data.status) ? data.status : 'Ativo';

  return {
    name: clampStr(data.name, 120, 'Nova Loja') || 'Nova Loja',
    category,
    contactName: clampStr(data.contactName, 120, 'Responsável') || 'Responsável',
    email: clampStr(data.email, 200),
    phone: clampStr(data.phone, 40),
    monthlyFee: clampNum(data.monthlyFee, 0, 10000000),
    servicePackage,
    activeDeliverables: clampInt(data.activeDeliverables, 0, 10000),
    totalLtv: clampNum(data.totalLtv, 0, 100000000),
    pendingTasks: clampInt(data.pendingTasks, 0, 10000),
    status,
    rating: clampNum(data.rating, 1, 5),
    city: clampStr(data.city, 100),
    startDate: sanitizeStartDate(data.startDate),
    notes: clampStr(data.notes, 1000),
    customFields: sanitizeCustomFields(data.customFields),
  };
};

const buildPlanWritePayload = (data: Omit<ServicePlan, 'id'>) => ({
  name: clampStr(data.name, 120, 'Serviço') || 'Serviço',
  monthlyPrice: clampNum(data.monthlyPrice, 0, 10000000),
  linkedStores: clampInt(data.linkedStores, 0, 100000),
  description: clampStr(data.description, 500),
});

export async function ensureUserWorkspaceSeeded(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');
  let profileExists = false;

  try {
    const snap = await getDoc(userRef);
    profileExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
  }

  const displayName =
    clampStr(user.displayName ?? undefined, 120) ||
    clampStr(user.email?.split('@')[0], 120, 'Usuário') ||
    'Usuário';
  const email = clampStr(user.email ?? undefined, 200, `${user.uid}@menova.app`);
  const photoURL = user.photoURL ? clampStr(user.photoURL, 500) : undefined;

  if (!profileExists) {
    const batch = writeBatch(db);
    const isBootstrapAdmin = user.email === BOOTSTRAP_ADMIN_EMAIL;

    const profilePayload: Record<string, unknown> = {
      uid: user.uid,
      displayName,
      role: isBootstrapAdmin ? 'Administrador' : 'Account Manager',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoURL) {
      profilePayload.photoURL = photoURL;
    }

    batch.set(userRef, profilePayload);
    batch.set(privateRef, {
      uid: user.uid,
      email,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    INITIAL_CLIENTS.forEach((c) => {
      const ref = doc(db, 'users', user.uid, 'clients', c.id);
      batch.set(ref, {
        ownerId: user.uid,
        ...buildClientWritePayload(c),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    INITIAL_SERVICE_PLANS.forEach((p) => {
      const ref = doc(db, 'users', user.uid, 'servicePlans', p.id);
      batch.set(ref, {
        ownerId: user.uid,
        ...buildPlanWritePayload(p),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    INITIAL_TEAM_MEMBERS.forEach((m) => {
      const ref = doc(db, 'users', user.uid, 'teamMembers', m.id);
      batch.set(ref, {
        ownerId: user.uid,
        name: clampStr(m.name, 120),
        email: clampStr(m.email, 200),
        role: VALID_ROLES.includes(m.role) ? m.role : 'Account Manager',
        status: m.status === 'Convidado' ? 'Convidado' : 'Ativo',
        avatarBg: clampStr(m.avatarBg, 40, 'bg-indigo-600'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  } else {
    try {
      const updatePayload: Record<string, unknown> = {
        displayName,
        updatedAt: serverTimestamp(),
      };
      if (photoURL) {
        updatePayload.photoURL = photoURL;
      }
      await updateDoc(userRef, updatePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }

    try {
      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        await setDoc(privateRef, {
          uid: user.uid,
          email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/private/info`);
    }
  }
}

export function subscribeClients(
  uid: string,
  onData: (clients: ClientBusiness[]) => void
) {
  const path = `users/${uid}/clients`;
  const q = query(collection(db, 'users', uid, 'clients'), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ClientBusiness[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          category: data.category as BusinessCategory,
          contactName: String(data.contactName ?? ''),
          email: String(data.email ?? ''),
          phone: String(data.phone ?? ''),
          monthlyFee: Number(data.monthlyFee ?? 0),
          servicePackage: data.servicePackage as ServiceSegment,
          activeDeliverables: Number(data.activeDeliverables ?? 0),
          totalLtv: Number(data.totalLtv ?? 0),
          pendingTasks: Number(data.pendingTasks ?? 0),
          status: data.status as ClientStatus,
          rating: Number(data.rating ?? 5),
          city: String(data.city ?? ''),
          startDate: String(data.startDate ?? ''),
          notes: typeof data.notes === 'string' && data.notes.length > 0 ? data.notes : undefined,
          customFields:
            data.customFields && typeof data.customFields === 'object'
              ? (data.customFields as Record<string, string>)
              : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeCustomColumns(
  uid: string,
  onData: (cols: CustomColumn[]) => void
) {
  const path = `users/${uid}/customColumns`;
  const q = query(
    collection(db, 'users', uid, 'customColumns'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: CustomColumn[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          label: String(data.label ?? ''),
          defaultValue: String(data.defaultValue ?? ''),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeServicePlans(
  uid: string,
  onData: (plans: ServicePlan[]) => void
) {
  const path = `users/${uid}/servicePlans`;
  const q = query(
    collection(db, 'users', uid, 'servicePlans'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: ServicePlan[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          monthlyPrice: Number(data.monthlyPrice ?? 0),
          linkedStores: Number(data.linkedStores ?? 0),
          description:
            typeof data.description === 'string' && data.description.length > 0
              ? data.description
              : undefined,
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeTeamMembers(
  uid: string,
  onData: (members: TeamMember[]) => void
) {
  const path = `users/${uid}/teamMembers`;
  const q = query(
    collection(db, 'users', uid, 'teamMembers'),
    where('ownerId', '==', uid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items: TeamMember[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name ?? ''),
          email: String(data.email ?? ''),
          role: data.role as TeamRole,
          status: (data.status === 'Convidado' ? 'Convidado' : 'Ativo') as
            | 'Ativo'
            | 'Convidado',
          avatarBg: String(data.avatarBg ?? 'bg-indigo-600'),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function createClientDoc(
  uid: string,
  data: Omit<ClientBusiness, 'id'>
): Promise<string> {
  const id = `cli-${Date.now()}`;
  const path = `users/${uid}/clients/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'clients', id), {
      ownerId: uid,
      ...buildClientWritePayload(data),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return id;
}

export async function updateClientDoc(
  uid: string,
  clientId: string,
  data: Omit<ClientBusiness, 'id'>
): Promise<void> {
  const path = `users/${uid}/clients/${clientId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'clients', clientId), {
      ...buildClientWritePayload(data),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteClientDoc(uid: string, clientId: string): Promise<void> {
  const path = `users/${uid}/clients/${clientId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'clients', clientId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function bulkDeleteClientDocs(
  uid: string,
  clientIds: string[]
): Promise<void> {
  const path = `users/${uid}/clients`;
  try {
    const batch = writeBatch(db);
    clientIds.forEach((id) => {
      batch.delete(doc(db, 'users', uid, 'clients', id));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function bulkUpdateClientStatusDocs(
  uid: string,
  clientIds: string[],
  status: ClientStatus
): Promise<void> {
  const path = `users/${uid}/clients`;
  try {
    const batch = writeBatch(db);
    clientIds.forEach((id) => {
      batch.update(doc(db, 'users', uid, 'clients', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateClientCustomCellDoc(
  uid: string,
  client: ClientBusiness,
  colId: string,
  value: string
): Promise<void> {
  const path = `users/${uid}/clients/${client.id}`;
  const updatedCustomFields = sanitizeCustomFields({
    ...(client.customFields || {}),
    [colId]: value,
  });
  try {
    await updateDoc(doc(db, 'users', uid, 'clients', client.id), {
      customFields: updatedCustomFields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createCustomColumnDoc(
  uid: string,
  label: string,
  defaultValue: string
): Promise<string> {
  const id = `col-${Date.now()}`;
  const path = `users/${uid}/customColumns/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'customColumns', id), {
      ownerId: uid,
      label: clampStr(label, 60, 'Coluna') || 'Coluna',
      defaultValue: clampStr(defaultValue, 120),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return id;
}

export async function createServicePlanDoc(
  uid: string,
  plan: Omit<ServicePlan, 'id'>
): Promise<string> {
  const id = `pln-${Date.now()}`;
  const path = `users/${uid}/servicePlans/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'servicePlans', id), {
      ownerId: uid,
      ...buildPlanWritePayload(plan),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return id;
}

export async function updateServicePlanDoc(
  uid: string,
  planId: string,
  plan: Omit<ServicePlan, 'id'>
): Promise<void> {
  const path = `users/${uid}/servicePlans/${planId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'servicePlans', planId), {
      ...buildPlanWritePayload(plan),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteServicePlanDoc(
  uid: string,
  planId: string
): Promise<void> {
  const path = `users/${uid}/servicePlans/${planId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'servicePlans', planId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createTeamMemberDoc(
  uid: string,
  member: Omit<TeamMember, 'id'>
): Promise<string> {
  const id = `usr-${Date.now()}`;
  const path = `users/${uid}/teamMembers/${id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'teamMembers', id), {
      ownerId: uid,
      name: clampStr(member.name, 120, 'Membro') || 'Membro',
      email: clampStr(member.email, 200, 'equipe@menova.com.br'),
      role: VALID_ROLES.includes(member.role) ? member.role : 'Account Manager',
      status: member.status === 'Convidado' ? 'Convidado' : 'Ativo',
      avatarBg: clampStr(member.avatarBg, 40, 'bg-indigo-600'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
  return id;
}

export async function updateTeamMemberRoleDoc(
  uid: string,
  memberId: string,
  role: TeamRole
): Promise<void> {
  const path = `users/${uid}/teamMembers/${memberId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'teamMembers', memberId), {
      role: VALID_ROLES.includes(role) ? role : 'Account Manager',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTeamMemberDoc(
  uid: string,
  memberId: string
): Promise<void> {
  const path = `users/${uid}/teamMembers/${memberId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'teamMembers', memberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
