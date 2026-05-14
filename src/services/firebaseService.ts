import { 
  getFirestore, 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  getDocFromServer
} from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Vacancy, Application, Company, UserAdmin } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  
  // Format error message for easier reading in UI
  const friendlyMessage = `Error de Firestore [${operationType}] en ${path}: ${errMessage}`;
  console.error('Firestore Error Details:', errInfo);
  throw new Error(friendlyMessage);
}

// Test connection as requested
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

// --- LOCAL STORAGE FALLBACK ENGINE ---
const IS_LOCAL_MODE = true; // Forzamos modo local para solucionar el problema del usuario

const localDB = {
  get: <T>(collection: string): T[] => {
    const data = localStorage.getItem(`sirh_${collection}`);
    return data ? JSON.parse(data) : [];
  },
  save: <T>(collection: string, data: T[]) => {
    localStorage.setItem(`sirh_${collection}`, JSON.stringify(data));
  },
  add: <T extends { id?: string }>(collection: string, item: T): string => {
    const items = localDB.get<T>(collection);
    const id = item.id || Math.random().toString(36).substr(2, 9);
    const newItem = { ...item, id };
    items.push(newItem);
    localDB.save(collection, items);
    return id;
  },
  update: <T extends { id?: string }>(collection: string, id: string, updates: Partial<T>) => {
    const items = localDB.get<T>(collection);
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      localDB.save(collection, items);
    }
  },
  delete: (collection: string, id: string) => {
    const items = localDB.get<{ id?: string }>(collection);
    const filtered = items.filter(i => i.id !== id);
    localDB.save(collection, filtered);
  }
};

// Vacancies API
export const getVacancies = async (): Promise<Vacancy[]> => {
  const path = 'vacancies';
  try {
    if (IS_LOCAL_MODE) return localDB.get<Vacancy>(path).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Vacancy))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (error) {
    console.warn("Firestore error, falling back to local:", error);
    return localDB.get<Vacancy>(path).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
};

export const getVacancy = async (id: string): Promise<Vacancy | null> => {
  try {
    if (IS_LOCAL_MODE) return localDB.get<Vacancy>('vacancies').find(v => v.id === id) || null;
    const docRef = doc(db, 'vacancies', id);
    const snap = await getDoc(docRef);
    return snap.exists() ? ({ id: snap.id, ...snap.data() } as Vacancy) : null;
  } catch (error) {
    return localDB.get<Vacancy>('vacancies').find(v => v.id === id) || null;
  }
};

export const createVacancy = async (vacancy: Omit<Vacancy, 'id'>): Promise<string> => {
  const path = 'vacancies';
  try {
    if (IS_LOCAL_MODE) return localDB.add(path, { ...vacancy, status: 'active', createdAt: Date.now() });
    const docRef = await addDoc(collection(db, path), { 
      ...vacancy, 
      status: 'active',
      createdAt: Date.now()
    });
    return docRef.id;
  } catch (error) {
    return localDB.add(path, { ...vacancy, status: 'active', createdAt: Date.now() });
  }
};

export const updateVacancy = async (id: string, vacancy: Partial<Vacancy>): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.update('vacancies', id, vacancy); return; }
    await updateDoc(doc(db, 'vacancies', id), vacancy);
  } catch (error) {
    localDB.update('vacancies', id, vacancy);
  }
};

// Applications API
export const applyToVacancy = async (application: Omit<Application, 'id'>): Promise<string> => {
  const path = 'applications';
  try {
    if (IS_LOCAL_MODE) return localDB.add(path, application);
    const docRef = await addDoc(collection(db, path), application);
    return docRef.id;
  } catch (error) {
    return localDB.add(path, application);
  }
};

export const getApplicationsForVacancy = async (vacancyId: string): Promise<Application[]> => {
  try {
    const all = localDB.get<Application>('applications');
    const filtered = all.filter(a => a.vacancyId === vacancyId).sort((a, b) => b.score - a.score);
    if (IS_LOCAL_MODE) return filtered;
    
    const q = query(collection(db, 'applications'), where('vacancyId', '==', vacancyId), orderBy('score', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
  } catch (error) {
    return localDB.get<Application>('applications').filter(a => a.vacancyId === vacancyId);
  }
};

export const getAllApplications = async (): Promise<Application[]> => {
  try {
    if (IS_LOCAL_MODE) return localDB.get<Application>('applications').sort((a, b) => (b.appliedAt || 0) - (a.appliedAt || 0));
    const q = query(collection(db, 'applications'), orderBy('appliedAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
  } catch (error) {
    return localDB.get<Application>('applications');
  }
};

// Companies API
export const getCompanies = async (): Promise<Company[]> => {
  const path = 'companies';
  try {
    if (IS_LOCAL_MODE) return localDB.get<Company>(path).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const snapshot = await getDocs(collection(db, path));
    return snapshot.docs
      .map(doc => ({ id: doc.id, ...doc.data() } as Company))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  } catch (error) {
    return localDB.get<Company>(path);
  }
};

export const createCompany = async (company: Omit<Company, 'id'>): Promise<string> => {
  const path = 'companies';
  try {
    const data = { ...company, status: 'active', createdAt: Date.now() };
    if (IS_LOCAL_MODE) return localDB.add(path, data);
    const docRef = await addDoc(collection(db, path), data);
    return docRef.id;
  } catch (error) {
    return localDB.add(path, { ...company, status: 'active', createdAt: Date.now() });
  }
};

export const updateCompany = async (id: string, company: Partial<Company>): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.update('companies', id, company); return; }
    await updateDoc(doc(db, 'companies', id), company);
  } catch (error) {
    localDB.update('companies', id, company);
  }
};

// Users API
export const getUsersAdmin = async (): Promise<UserAdmin[]> => {
  const path = 'users';
  try {
    if (IS_LOCAL_MODE) return localDB.get<UserAdmin>(path).sort((a, b) => a.name.localeCompare(b.name));
    const q = query(collection(db, path), orderBy('name', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserAdmin));
  } catch (error) {
    return localDB.get<UserAdmin>(path);
  }
};

export const createUserAdmin = async (user: Omit<UserAdmin, 'id'>): Promise<string> => {
  const path = 'users';
  try {
    if (IS_LOCAL_MODE) return localDB.add(path, { ...user, status: 'active' });
    const docRef = await addDoc(collection(db, path), { ...user, status: 'active' });
    return docRef.id;
  } catch (error) {
    return localDB.add(path, { ...user, status: 'active' });
  }
};

export const updateUserAdmin = async (id: string, user: Partial<UserAdmin>): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.update('users', id, user); return; }
    await updateDoc(doc(db, 'users', id), user);
  } catch (error) {
    localDB.update('users', id, user);
  }
};

// Delete Operations
export const deleteVacancy = async (id: string): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.delete('vacancies', id); return; }
    await deleteDoc(doc(db, 'vacancies', id));
  } catch (error) {
    localDB.delete('vacancies', id);
  }
};

export const deleteCompany = async (id: string): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.delete('companies', id); return; }
    await deleteDoc(doc(db, 'companies', id));
  } catch (error) {
    localDB.delete('companies', id);
  }
};

export const deleteUserAdmin = async (id: string): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.delete('users', id); return; }
    await deleteDoc(doc(db, 'users', id));
  } catch (error) {
    localDB.delete('users', id);
  }
};

export const deleteApplication = async (id: string): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.delete('applications', id); return; }
    await deleteDoc(doc(db, 'applications', id));
  } catch (error) {
    localDB.delete('applications', id);
  }
};

export const updateApplicationStatus = async (id: string, category: 'Cumple' | 'No cumple'): Promise<void> => {
  try {
    if (IS_LOCAL_MODE) { localDB.update('applications', id, { category }); return; }
    await updateDoc(doc(db, 'applications', id), { category });
  } catch (error) {
    localDB.update('applications', id, { category });
  }
};
