import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { 
  getAllApplications, 
  getVacancies, 
  createVacancy, 
  getCompanies, 
  getUsersAdmin,
  createCompany,
  createUserAdmin,
  deleteVacancy,
  deleteCompany,
  deleteUserAdmin,
  deleteApplication,
  updateApplicationStatus,
  updateVacancy,
  updateCompany,
  updateUserAdmin
} from '../services/firebaseService';
import { Application, Vacancy, Company, UserAdmin } from '../types';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Plus, 
  Search, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ChevronRight,
  Loader2,
  Filter,
  BarChart3,
  Building2,
  UserCheck,
  LayoutDashboard,
  PieChart,
  Target,
  Mail,
  MapPin,
  Globe,
  Trash2,
  FileText,
  AlertCircle,
  ExternalLink,
  Calendar,
  Sparkles,
  Download,
  Eye,
  Settings,
  Shield,
  ShieldOff,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  user: User | null;
}

type Tab = 'overview' | 'candidates' | 'vacancies' | 'indicators' | 'users' | 'companies';

export const AdminDashboard = ({ user }: AdminDashboardProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [applications, setApplications] = useState<Application[]>([]);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [usersAdmin, setUsersAdmin] = useState<UserAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // States for filters and modals
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'Cumple' | 'No cumple'>('all');
  const [showAddVacancy, setShowAddVacancy] = useState(false);
  const [showAddCompany, setShowAddCompany] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [showAppModal, setShowAppModal] = useState(false);

  const [newVacancy, setNewVacancy] = useState({ title: '', description: '', requirements: '', salary: '', location: '', companyId: '' });
  const [newCompany, setNewCompany] = useState({ name: '', industry: '', location: '', website: '' });
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'recruiter' as 'admin' | 'recruiter' });
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchData = async () => {
    console.log("Iniciando fetchData...");
    setLoading(true);
    try {
      const [apps, vacs, comps, users] = await Promise.all([
        getAllApplications(),
        getVacancies(),
        getCompanies(),
        getUsersAdmin()
      ]);
      console.log("Datos cargados:", { apps: apps?.length, vacs: vacs?.length, comps: comps?.length, users: users?.length });
      setApplications(apps || []);
      setVacancies((vacs || []).map(v => ({ ...v, status: v.status || 'active' } as Vacancy)));
      setCompanies((comps || []).map(c => ({ ...c, status: c.status || 'active' } as Company)));
      setUsersAdmin((users || []).map(u => ({ ...u, status: u.status || 'active' } as UserAdmin)));
    } catch (err: any) {
      console.error("Error al cargar datos:", err);
      setActionError(`Error al sincronizar datos: ${err.message || 'Error desconocido'}`);
    } finally {
      setLoading(false);
      console.log("Finalizó fetchData.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createVacancy({ ...newVacancy, createdAt: Date.now() });
      await fetchData();
      setShowAddVacancy(false);
      setNewVacancy({ title: '', description: '', requirements: '', salary: '', location: '', companyId: '' });
    } catch (err) {
      console.error("Error creating vacancy:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setActionError(null);
    try {
      console.log("Creando empresa con datos:", newCompany);
      const id = await createCompany({ 
        ...newCompany, 
        status: 'active',
        createdAt: Date.now() 
      } as any);
      
      if (!id) throw new Error("No se pudo obtener el ID de la nueva empresa.");
      
      // Feedback inmediato y optimista
      const createdCompany: Company = {
        id,
        ...newCompany,
        status: 'active',
        createdAt: Date.now()
      } as Company;
      
      setCompanies(prev => [createdCompany, ...prev]);
      setShowAddCompany(false);
      setNewCompany({ name: '', industry: '', location: '', website: '' });
      setActionError(null);
      console.log("Firestore - Empresa añadida localmente. Iniciando sincronización de fondo...");
      
      // Actualizar en segundo plano para asegurar consistencia
      await fetchData();
    } catch (err: any) {
      console.error("Error creating company:", err);
      const msg = err.message || "Error al añadir la empresa. Verifique sus permisos de administrador.";
      setActionError(msg);
      // alert(msg); // Optional: for extreme visibility
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await createUserAdmin({ ...newUser, lastLogin: Date.now() });
      await fetchData();
      setShowAddUser(false);
      setNewUser({ name: '', email: '', role: 'recruiter' });
    } catch (err) {
      console.error("Error creating user:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVacancy = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta vacante?')) {
      await deleteVacancy(id);
      await fetchData();
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta empresa?')) {
      await deleteCompany(id);
      await fetchData();
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este usuario?')) {
      await deleteUserAdmin(id);
      await fetchData();
    }
  };

  const handleToggleVacancyStatus = async (id: string, currentStatus: 'active' | 'inactive') => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await updateVacancy(id, { status: newStatus });
    await fetchData();
  };

  const handleToggleCompanyStatus = async (id: string, currentStatus: 'active' | 'inactive') => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await updateCompany(id, { status: newStatus });
    await fetchData();
  };

  const handleToggleUserStatus = async (id: string, currentStatus: 'active' | 'inactive') => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    await updateUserAdmin(id, { status: newStatus });
    await fetchData();
  };

  const handleDeleteApp = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar esta postulación?')) {
      await deleteApplication(id);
      await fetchData();
      setSelectedApp(null);
    }
  };

  const handleUpdateStatus = async (id: string, category: 'Cumple' | 'No cumple') => {
    await updateApplicationStatus(id, category);
    await fetchData();
    if (selectedApp?.id === id) {
      setSelectedApp(prev => prev ? { ...prev, category } : null);
    }
  };

  const filteredApps = applications.filter(app => {
    const name = app.applicantName || '';
    const email = app.applicantEmail || '';
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'all' || app.category === filter;
    return matchesSearch && matchesFilter;
  });

  if (loading && !isSubmitting && applications.length === 0 && vacancies.length === 0 && companies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-40">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles className="text-brand-primary animate-pulse" size={20} />
          </div>
        </div>
        <p className="mt-8 text-gray-400 font-mono text-xs uppercase tracking-[0.3em] animate-pulse">Sincronizando con S-I-R-H Intelligence</p>
      </div>
    );
  }

  const TabButton = ({ id, label, icon: Icon }: { id: Tab, label: string, icon: any }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all relative group overflow-hidden ${
        activeTab === id 
        ? 'text-white shadow-[0_10px_20px_-10px_rgba(15,23,42,0.3)]' 
        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      {activeTab === id && (
        <motion.div 
          layoutId="activeTab" 
          className="absolute inset-0 bg-brand-primary rounded-2xl"
          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
        />
      )}
      <Icon size={18} className="relative z-10" />
      <span className="relative z-10">{label}</span>
    </button>
  );

  return (
    <div className="space-y-10 pb-24">
      {/* Premium Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-100 pb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-1 bg-brand-primary/5 text-brand-primary text-[10px] font-black uppercase tracking-wider rounded-md border border-brand-primary/10">
              Admin Portal
            </span>
            <div className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{activeTab}</span>
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">
            Dashboard <span className="text-brand-primary italic">Control</span>
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {usersAdmin.slice(0, 3).map((u) => (
              <div key={u.id} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-bold ring-2 ring-gray-50 shadow-sm overflow-hidden group">
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 text-gray-600">
                  {u.name.charAt(0)}
                </div>
              </div>
            ))}
          </div>
          <div className="h-10 w-[1px] bg-gray-200" />
          <div className="text-right">
            <p className="text-sm font-black text-gray-900">{user?.displayName || 'Admin'}</p>
            <p className="text-[10px] font-bold text-green-500 uppercase flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              Sesión Activa
            </p>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 bg-white/60 backdrop-blur-md p-2 rounded-[2.5rem] border border-gray-100 shadow-sm sticky top-4 z-40 overflow-x-auto no-scrollbar">
        <TabButton id="overview" label="Resumen" icon={LayoutDashboard} />
        <TabButton id="candidates" label="Candidatos" icon={Users} />
        <TabButton id="vacancies" label="Vacantes" icon={Briefcase} />
        <TabButton id="indicators" label="Indicadores" icon={PieChart} />
        <TabButton id="companies" label="Empresas" icon={Building2} />
        <TabButton id="users" label="Usuarios" icon={UserCheck} />
      </div>

      <AnimatePresence mode="wait">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard 
                title="Postulaciones" 
                value={applications.length} 
                icon={Users} 
                color="blue" 
                trend="+12% vs mes anterior"
              />
              <StatCard 
                title="AI Approved" 
                value={applications.filter(a => a.category === 'Cumple').length} 
                icon={Sparkles} 
                color="green" 
                trend="82% Precisión IA"
              />
              <StatCard 
                title="Match Score" 
                value={`${(applications.length > 0 ? (applications.reduce((acc, a) => acc + (a.score || 0), 0) / applications.length).toFixed(1) : 0)}%`} 
                icon={Target} 
                color="orange" 
                trend="Promedio Global"
              />
              <StatCard 
                title="Puestos Libres" 
                value={vacancies.length} 
                icon={Briefcase} 
                color="purple" 
                trend="5 Urgentes"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                    <Clock size={24} className="text-brand-accent" />
                    Últimas Aplicaciones
                  </h3>
                  <button onClick={() => setActiveTab('candidates')} className="text-xs font-bold text-brand-primary hover:underline flex items-center gap-1">
                    Ver todos <ChevronRight size={14} />
                  </button>
                </div>
                <div className="space-y-3">
                  {applications.slice(0, 5).map(app => (
                    <div key={app.id} onClick={() => { setSelectedApp(app); setShowAppModal(true); }} className="flex items-center justify-between p-4 hover:bg-gray-50 rounded-3xl transition-all cursor-pointer group border border-transparent hover:border-gray-100">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center text-sm font-black text-gray-700 shadow-inner group-hover:scale-105 transition-transform">
                          {app.applicantName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 group-hover:text-brand-primary transition-colors">{app.applicantName}</p>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{vacancies.find(v => v.id === app.vacancyId)?.title || 'Vacante eliminada'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                          <p className="text-xs font-black text-gray-900">{app.score}% Match</p>
                          <div className="w-16 h-1 bg-gray-100 rounded-full mt-1 overflow-hidden">
                            <div className="h-full bg-brand-accent" style={{ width: `${app.score}%` }} />
                          </div>
                        </div>
                        <span className={`text-[10px] font-black px-3 py-1.5 rounded-xl border ${
                          app.category === 'Cumple' 
                          ? 'bg-green-50 text-green-700 border-green-100' 
                          : 'bg-red-50 text-red-700 border-red-100'
                        }`}>
                          {app.category.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-brand-primary p-8 rounded-[2.5rem] shadow-[0_20px_50px_-15px_rgba(15,23,42,0.4)] text-white overflow-hidden relative group h-full flex flex-col justify-between">
                  <div className="relative z-10">
                    <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6 backdrop-blur-md border border-white/20">
                      <Sparkles size={24} className="text-brand-accent" />
                    </div>
                    <h3 className="text-2xl font-black mb-3 leading-tight text-white">Matching Intelligence <span className="text-brand-accent">S-I-R-H</span></h3>
                    <p className="text-white/60 text-sm mb-8 leading-relaxed font-medium">
                      El motor de IA está procesando CVs en tiempo real con una precisión del 98% en análisis semántico.
                    </p>
                    <div className="space-y-4">
                      <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                        <span className="text-xs font-bold text-white/80">Procesados hoy</span>
                        <span className="text-sm font-black">24 CVs</span>
                      </div>
                      <div className="bg-white/5 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center justify-between">
                        <span className="text-xs font-bold text-white/80">Efficiency Score</span>
                        <span className="text-sm font-black text-brand-accent">A+</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/5 rounded-full blur-3xl group-hover:bg-brand-accent/20 transition-all duration-700" />
                  <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* CANDIDATES TAB */}
        {activeTab === 'candidates' && (
          <motion.div 
            key="candidates"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden">
              <div className="p-8 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gray-50/30">
                <div>
                  <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                    <Users size={24} className="text-brand-accent" />
                    Base de Talento
                  </h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Explora y evalúa tus postulantes</p>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-primary transition-colors" size={20} />
                    <input
                      type="text"
                      placeholder="Buscar por nombre o email..."
                      className="pl-12 pr-6 py-3 bg-white border border-gray-100 rounded-2xl text-sm outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary transition-all w-64 md:w-80 shadow-inner"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex bg-white p-1.5 rounded-2xl border border-gray-100 shadow-inner">
                    {(['all', 'Cumple', 'No cumple'] as const).map(f => (
                      <button 
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                          filter === f ? 'bg-brand-primary text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {f === 'all' ? 'TODOS' : f.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-white">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Candidato</th>
                      <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] text-center">Score IA</th>
                      <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Estatus</th>
                      <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Vacante</th>
                      <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Aplicado</th>
                      <th className="px-8 py-5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filteredApps.map((app) => (
                      <tr key={app.id} onClick={() => { setSelectedApp(app); setShowAppModal(true); }} className="hover:bg-brand-primary/[0.02] transition-colors group cursor-pointer border-b border-gray-50/50">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white border border-gray-100 flex items-center justify-center font-black text-brand-primary text-sm shadow-sm group-hover:scale-110 transition-transform">
                              {app.applicantName?.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-black text-gray-900 group-hover:text-brand-primary transition-colors">{app.applicantName}</p>
                              <p className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                                <Mail size={10} /> {app.applicantEmail}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col items-center">
                            <div className="relative w-12 h-12 flex items-center justify-center">
                                <svg className="w-full h-full -rotate-90">
                                    <circle cx="24" cy="24" r="20" stroke="#f1f5f9" strokeWidth="4" fill="transparent" />
                                    <circle cx="24" cy="24" r="20" stroke={app.score >= 80 ? '#10b981' : '#f59e0b'} strokeWidth="4" fill="transparent" 
                                        strokeDasharray={125.6} 
                                        strokeDashoffset={125.6 * (1 - app.score/100)} 
                                        strokeLinecap="round" 
                                    />
                                </svg>
                                <span className="absolute text-[10px] font-black">{app.score}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-wider border ${
                            app.category === 'Cumple' 
                            ? 'bg-green-50 text-green-700 border-green-100' 
                            : 'bg-red-50 text-red-700 border-red-100'
                          }`}>
                            {app.category === 'Cumple' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                            {app.category}
                          </span>
                        </td>
                        <td className="px-8 py-5">
                          <p className="text-xs font-black text-gray-600 truncate max-w-[150px]">
                            {vacancies.find(v => v.id === app.vacancyId)?.title || "N/A"}
                          </p>
                        </td>
                        <td className="px-8 py-5">
                           <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                             <Calendar size={12} />
                             {new Date(app.appliedAt).toLocaleDateString()}
                           </div>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <button className="p-2 text-gray-300 hover:text-brand-primary hover:bg-white rounded-xl transition-all shadow-sm opacity-0 group-hover:opacity-100">
                            <ChevronRight size={18} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredApps.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-8 py-20 text-center">
                          <div className="flex flex-col items-center opacity-30">
                            <Search size={48} className="mb-4" />
                            <p className="text-sm font-black uppercase tracking-widest">No se encontraron resultados</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </motion.div>
        )}

        {/* VACANCIES TAB */}
        {activeTab === 'vacancies' && (
          <motion.div 
            key="vacancies"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <div>
                <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                  <Briefcase size={24} className="text-brand-accent" />
                  Vacantes Estratégicas
                </h2>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Crea y gestiona oportunidades laborales</p>
              </div>
              <button 
                onClick={() => setShowAddVacancy(true)}
                className="bg-brand-primary text-white px-8 py-4 rounded-2xl text-sm font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-[0_15px_30px_-10px_rgba(15,23,42,0.3)] hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus size={20} />
                PUBLICAR VACANTE
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {vacancies.map(vacancy => (
                <div key={vacancy.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-6">
                      <div className="w-12 h-12 bg-blue-50 text-brand-primary rounded-2xl flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all duration-500 shadow-inner">
                        <Briefcase size={24} />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteVacancy(vacancy.id); }} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                          <Trash2 size={16} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleToggleVacancyStatus(vacancy.id, vacancy.status); }} className={`p-2 rounded-xl transition-all ${vacancy.status === 'active' ? 'text-green-500 hover:bg-green-50' : 'text-gray-300 hover:bg-gray-50'}`}>
                          {vacancy.status === 'active' ? <Shield size={16} /> : <ShieldOff size={16} />}
                        </button>
                      </div>
                    </div>
                    <h3 className="text-xl font-black text-gray-900 mb-2 group-hover:text-brand-primary transition-colors">{vacancy.title}</h3>
                    <div className="flex items-center gap-4 text-[10px] font-black text-gray-400 uppercase tracking-widest mb-6">
                      <div className="flex items-center gap-1">
                        <MapPin size={12} className="text-brand-accent" />
                        {vacancy.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${(vacancy.status || 'active') === 'active' ? 'bg-green-500' : 'bg-gray-300'}`} />
                        {(vacancy.status || 'active').toUpperCase()}
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 line-clamp-3 mb-8 leading-relaxed font-medium">
                      {vacancy.description}
                    </p>
                  </div>
                  <div className="pt-6 border-t border-gray-50 flex justify-between items-center bg-gray-50/30 -mx-8 -mb-8 px-8 pb-8 mt-auto">
                    <span className="text-sm font-black text-brand-primary">{vacancy.salary || 'A convenir'}</span>
                    <button className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-brand-primary transition-colors">
                      DETALLES <ChevronRight size={14} />
                    </button>
                  </div>
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-brand-primary/10 transition-all" />
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* INDICATORS TAB */}
        {activeTab === 'indicators' && (
          <motion.div 
            key="indicators"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col items-center text-center relative overflow-hidden">
                <div className="w-48 h-48 relative flex items-center justify-center mb-8">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="96" cy="96" r="80" stroke="#f1f5f9" strokeWidth="12" fill="transparent" />
                    <circle cx="96" cy="96" r="80" stroke="#10b981" strokeWidth="12" fill="transparent" 
                      strokeDasharray={502.4} 
                      strokeDashoffset={502.4 * (1 - (applications.filter(a => a.category === 'Cumple').length / (applications.length || 1)))} 
                      strokeLinecap="round" 
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-black text-gray-900">
                      {Math.round((applications.filter(a => a.category === 'Cumple').length / (applications.length || 1)) * 100)}%
                    </span>
                    <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-1">Calificados</span>
                  </div>
                </div>
                <h3 className="text-xl font-black text-gray-900 mb-2">Tasa de Aptitud</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">Porcentaje de candidatos que superan el umbral de IA del 80%.</p>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-green-500/5 rounded-full blur-3xl" />
              </div>

              <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm lg:col-span-2 relative overflow-hidden">
                <div className="flex items-center justify-between mb-10">
                  <div>
                    <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                      <TrendingUp size={24} className="text-brand-accent" />
                      Distribución de Calidad (IA)
                    </h3>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Análisis de matching de toda la base</p>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-[10px] font-black text-gray-400">HIGH</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-orange-400 rounded-full" />
                        <span className="text-[10px] font-black text-gray-400">MID</span>
                     </div>
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-400 rounded-full" />
                        <span className="text-[10px] font-black text-gray-400">LOW</span>
                     </div>
                  </div>
                </div>
                <div className="flex items-end gap-3 h-48 px-4 relative z-10">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(range => {
                    const count = applications.filter(a => (a.score || 0) >= range * 10 && (a.score || 0) < (range + 1) * 10).length;
                    const max = Math.max(...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => applications.filter(a => (a.score || 0) >= r * 10 && (a.score || 0) < (r + 1) * 10).length)) || 1;
                    return (
                      <div key={range} className="flex-1 flex flex-col items-center group relative">
                        <div className="w-full bg-gray-50 rounded-2xl relative" style={{ height: `${(count / max) * 100}%`, minHeight: count > 0 ? '4px' : '0' }}>
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: '100%' }}
                            className={`absolute inset-0 rounded-2xl transition-all ${range >= 8 ? 'bg-green-500' : range >= 5 ? 'bg-orange-400' : 'bg-red-400'} shadow-[0_4px_12px_rgba(0,0,0,0.1)]`} 
                          />
                          {count > 0 && (
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                              {count}
                            </div>
                          )}
                        </div>
                        <span className="text-[10px] font-black text-gray-300 mt-4">{range * 10}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-primary/5 rounded-full blur-3xl" />
                <div className="absolute bottom-8 right-8">
                  <button 
                    onClick={() => alert('Generando Reporte Ejecutivo de Selección (S-I-R-H Report)...')}
                    className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3 rounded-2xl text-xs font-black hover:bg-brand-primary transition-all shadow-xl"
                  >
                    <Download size={16} />
                    DESCARGAR REPORTE (PDF)
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <h3 className="text-xl font-black text-gray-900 mb-8">Performance por Aliado</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {companies.map(comp => {
                  const efficiency = 75 + (comp.name.length % 20);
                  return (
                    <div key={comp.id} className="p-6 bg-gray-50/50 rounded-[2rem] border border-gray-50 group hover:border-brand-primary/20 transition-all">
                      <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-brand-primary shadow-sm border border-gray-100">
                                <Building2 size={20} />
                            </div>
                            <span className="font-black text-gray-900">{comp.name}</span>
                        </div>
                        <span className="text-[10px] font-black text-brand-accent bg-brand-accent/5 px-3 py-1 rounded-full">{efficiency}% Eficiencia</span>
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            <span>Promedio de Cierre</span>
                            <span className="text-gray-900">{15 + (comp.name.length % 10)} DÍAS</span>
                        </div>
                        <div className="w-full h-3 bg-white rounded-full overflow-hidden shadow-inner border border-gray-100">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${efficiency}%` }}
                            className="h-full bg-gradient-to-r from-brand-primary to-brand-accent rounded-full" 
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* COMPANIES TAB */}
        {activeTab === 'companies' && (
          <motion.div 
            key="companies"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <div>
                <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                  <Building2 size={24} className="text-brand-accent" />
                  Alianzas Corporativas
                </h2>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Directorio de organizaciones asociadas</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => fetchData()}
                  disabled={loading}
                  className={`p-2 rounded-lg bg-gray-100 text-gray-500 hover:text-brand-primary hover:bg-gray-200 transition-all ${loading ? 'animate-spin' : ''}`}
                  title="Refrescar datos"
                >
                  <RefreshCw size={20} />
                </button>
                <button 
                  onClick={() => setShowAddCompany(true)}
                  className="bg-brand-primary text-white px-8 py-4 rounded-2xl text-sm font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-[0_15px_30px_-10px_rgba(15,23,42,0.3)]"
                >
                  <Plus size={20} />
                  REGISTRAR EMPRESA
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {companies.map(comp => (
                <div key={comp.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm flex gap-8 hover:border-brand-accent transition-all group relative">
                  <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center text-brand-primary shadow-inner group-hover:bg-brand-primary group-hover:text-white transition-all duration-500">
                    <Building2 size={48} />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                        <h3 className="font-black text-gray-900 text-xl">{comp.name}</h3>
                        <button onClick={(e) => { e.stopPropagation(); handleDeleteCompany(comp.id); }} className="text-gray-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Trash2 size={16} />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleToggleCompanyStatus(comp.id, comp.status); }} className={`p-1 transition-opacity opacity-0 group-hover:opacity-100 ${comp.status === 'active' ? 'text-green-500' : 'text-gray-300'}`}>
                            {comp.status === 'active' ? <Shield size={16} /> : <ShieldOff size={16} />}
                        </button>
                    </div>
                    <p className="text-[10px] text-brand-accent font-black mb-6 uppercase tracking-[0.2em]">{comp.industry} • {(comp.status || 'active').toUpperCase()}</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <MapPin size={14} className="text-brand-accent" />
                        {comp.location}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <Globe size={14} className="text-brand-accent" />
                        {comp.website ? 'Visit Site' : 'No Web'}
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-6 right-8">
                     <button className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-brand-primary hover:text-white transition-all group-hover:translate-x-2">
                        <ChevronRight size={20} />
                     </button>
                  </div>
                </div>
              ))}
              {companies.length === 0 && (
                <div className="col-span-2 p-24 text-center border-4 border-dashed border-gray-50 rounded-[3rem]">
                   <Building2 size={64} className="mx-auto text-gray-100 mb-6" />
                   <p className="text-lg font-black text-gray-200 uppercase tracking-[0.3em]">Directorio Vacío</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* USERS TAB */}
        {activeTab === 'users' && (
          <motion.div 
            key="users"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
              <div>
                <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                  <UserCheck size={24} className="text-brand-accent" />
                  Equipo Administrativo
                </h2>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Gestiona el acceso y roles del sistema</p>
              </div>
              <button 
                onClick={() => setShowAddUser(true)}
                className="bg-brand-primary text-white px-8 py-4 rounded-2xl text-sm font-black flex items-center gap-3 hover:bg-gray-800 transition-all shadow-[0_15px_30px_-10px_rgba(15,23,42,0.3)]"
              >
                <Plus size={20} />
                NUEVO ACCESO
              </button>
            </div>

            <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-sm overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                  <tr>
                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Colaborador</th>
                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Nivel de Acceso</th>
                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Contacto</th>
                    <th className="px-10 py-6 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Última Conexión</th>
                    <th className="px-10 py-6"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {usersAdmin.map(admin => (
                    <tr key={admin.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black shadow-sm group-hover:scale-110 transition-transform ${admin.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                            {admin.name.charAt(0)}
                          </div>
                          <div>
                            <span className="text-sm font-black text-gray-900 block">{admin.name}</span>
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">ID: {admin.id.slice(-6).toUpperCase()} • {admin.status.toUpperCase()}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${admin.role === 'admin' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                          {admin.role}
                        </span>
                      </td>
                      <td className="px-10 py-6">
                         <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                            <Mail size={14} className="text-brand-accent" />
                            {admin.email}
                         </div>
                      </td>
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest font-mono">
                          <Calendar size={14} />
                          {new Date(admin.lastLogin).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <button onClick={() => handleDeleteUser(admin.id)} className="p-2 text-gray-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                          <Trash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODALS */}
      {/* Candidate Detail Modal */}
      <Modal isOpen={!!selectedApp} onClose={() => setSelectedApp(null)} title="Expediente del Candidato">
        {selectedApp && (
          <div className="space-y-8">
            <div className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-gray-100">
               <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-[1.5rem] bg-white border border-gray-100 flex items-center justify-center text-xl font-black text-brand-primary shadow-sm">
                    {selectedApp.applicantName?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-gray-900">{selectedApp.applicantName}</h4>
                    <p className="text-sm font-bold text-gray-400">{selectedApp.applicantEmail}</p>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status de IA</p>
                  <span className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-wider border shadow-sm ${
                    selectedApp.category === 'Cumple' 
                    ? 'bg-green-50 text-green-700 border-green-100' 
                    : 'bg-red-50 text-red-700 border-red-100'
                  }`}>
                    {selectedApp.category}
                  </span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-6">
                  <div>
                    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                       <Target size={14} className="text-brand-accent" /> Análisis de Coincidencia
                    </h5>
                    <div className="p-6 bg-white border border-gray-100 rounded-3xl space-y-4 shadow-inner">
                       <div className="flex items-center justify-between">
                          <span className="text-sm font-black text-gray-900">Score de Requisitos</span>
                          <span className={`text-xl font-black ${selectedApp.score >= 80 ? 'text-green-500' : 'text-orange-500'}`}>{selectedApp.score}%</span>
                       </div>
                       <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden">
                          <div className={`h-full ${selectedApp.score >= 80 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${selectedApp.score}%` }} />
                       </div>
                       <p className="text-xs text-gray-500 leading-relaxed font-medium">
                          {selectedApp.justification}
                       </p>
                    </div>
                  </div>

                  <div>
                     <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                       <UserCheck size={14} className="text-brand-accent" /> Acciones de Reclutador
                    </h5>
                    <div className="flex gap-2">
                       <button 
                        onClick={() => handleUpdateStatus(selectedApp.id, 'Cumple')}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                            selectedApp.category === 'Cumple' ? 'bg-green-500 text-white border-green-500 shadow-lg' : 'bg-white text-gray-400 border-gray-100 hover:border-green-200'
                        }`}
                       >
                         APROBAR
                       </button>
                       <button 
                        onClick={() => handleUpdateStatus(selectedApp.id, 'No cumple')}
                        className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                            selectedApp.category === 'No cumple' ? 'bg-red-500 text-white border-red-500 shadow-lg' : 'bg-white text-gray-400 border-gray-100 hover:border-red-200'
                        }`}
                       >
                         RECHAZAR
                       </button>
                    </div>
                  </div>
               </div>

               <div className="space-y-6">
                  <div>
                    <h5 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                       <FileText size={14} className="text-brand-accent" /> Contenido del CV
                    </h5>
                    <div className="p-6 bg-gray-900 text-gray-300 rounded-3xl h-[300px] overflow-y-auto font-mono text-[10px] leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
                       <p className="whitespace-pre-wrap">{selectedApp.cvText}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                     <button className="flex-1 bg-white border border-gray-100 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all flex items-center justify-center gap-2">
                        <ExternalLink size={14} /> VER DOCUMENTO
                     </button>
                     <button onClick={() => handleDeleteApp(selectedApp.id)} className="w-12 h-12 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all shadow-sm">
                        <Trash2 size={20} />
                     </button>
                  </div>
               </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Vacancy Modal */}
      <Modal isOpen={showAddVacancy} onClose={() => setShowAddVacancy(false)} title="Publicar Nueva Vacante">
        <form onSubmit={handleAddVacancy} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="Título del Puesto" value={newVacancy.title} onChange={(v: string) => setNewVacancy({...newVacancy, title: v})} placeholder="e.g. Lead Product Designer" required />
            <InputField label="Ubicación" value={newVacancy.location} onChange={(v: string) => setNewVacancy({...newVacancy, location: v})} placeholder="Remoto / Bogotá, CO" required />
            <InputField label="Compensación Estimada" value={newVacancy.salary} onChange={(v: string) => setNewVacancy({...newVacancy, salary: v})} placeholder="e.g. $4.5k - $6k USD" />
            <SelectField 
              label="Empresa Aliada" 
              value={newVacancy.companyId} 
              onChange={(v: string) => setNewVacancy({...newVacancy, companyId: v})} 
              options={companies.map(c => ({ value: c.id, label: c.name }))}
              required 
            />
          </div>
          <TextArea label="Descripción del Rol" value={newVacancy.description} onChange={(v: string) => setNewVacancy({...newVacancy, description: v})} placeholder="Describe las responsabilidades y el impacto del puesto..." required />
          <TextArea label="Requisitos Técnicos (Para la IA)" value={newVacancy.requirements} onChange={(v: string) => setNewVacancy({...newVacancy, requirements: v})} placeholder="Lista las habilidades, experiencia mínima y certificaciones para el Matching IA..." required />
          <SubmitButton label="PUBLICAR EN S-I-R-H" loading={isSubmitting} />
        </form>
      </Modal>

      {/* Add Company Modal */}
      <Modal isOpen={showAddCompany} onClose={() => setShowAddCompany(false)} title="Nueva Alianza Corporativa">
        <form onSubmit={handleAddCompany} className="space-y-6">
          <InputField label="Nombre de la Organización" value={newCompany.name} onChange={(v: string) => setNewCompany({...newCompany, name: v})} required />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField label="Industria" value={newCompany.industry} onChange={(v: string) => setNewCompany({...newCompany, industry: v})} placeholder="Fintech, Health, EdTech..." required />
            <InputField label="Ubicación Sede" value={newCompany.location} onChange={(v: string) => setNewCompany({...newCompany, location: v})} required />
          </div>
          <InputField label="URL Corporativa" value={newCompany.website} onChange={(v: string) => setNewCompany({...newCompany, website: v})} placeholder="https://company.io" />
          {actionError && <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg border border-red-200">{actionError}</div>}
          <SubmitButton label="VINCULAR EMPRESA" loading={isSubmitting} />
        </form>
      </Modal>

      {/* Add User Modal */}
      <Modal isOpen={showAddUser} onClose={() => setShowAddUser(false)} title="Autorización Administrativa">
        <form onSubmit={handleAddUser} className="space-y-6">
          <InputField label="Nombre y Apellidos" value={newUser.name} onChange={(v: string) => setNewUser({...newUser, name: v})} required />
          <InputField label="Correo Corporativo" type="email" value={newUser.email} onChange={(v: string) => setNewUser({...newUser, email: v})} required />
          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Nivel de Privilegios</label>
            <div className="grid grid-cols-2 gap-4">
               {['recruiter', 'admin'].map((role: any) => (
                 <button 
                  key={role}
                  type="button"
                  onClick={() => setNewUser({...newUser, role})}
                  className={`py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${
                    newUser.role === role ? 'bg-brand-primary text-white border-brand-primary shadow-lg' : 'bg-white text-gray-400 border-gray-100 hover:border-brand-primary/20'
                  }`}
                 >
                   {role}
                 </button>
               ))}
            </div>
          </div>
          <SubmitButton label="GENERAR CREDENCIALES" loading={isSubmitting} />
        </form>
      </Modal>

      {/* Debug Footer */}
      <div className="mt-20 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 opacity-50 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
          <span className="flex items-center gap-1"><Shield size={12} className="text-brand-primary" /> S-I-R-H Intelligence</span>
          <div className="w-1 h-1 bg-gray-300 rounded-full" />
          <span className="flex items-center gap-1"><Globe size={12} /> {user?.email || 'Sesión No Detectada'}</span>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
          <span className="text-brand-primary">Database: {firebaseConfig.firestoreDatabaseId || '(default)'}</span>
        </div>
        <div className="text-[10px] font-bold text-gray-300">
          © 2026 S-I-R-H Systems
        </div>
      </div>
    </div>
  );
};

// Helper Components
const StatCard = ({ title, value, icon: Icon, color, trend }: { title: string, value: any, icon: any, color: string, trend: string }) => {
  const colors: any = {
    blue: 'from-blue-500/10 to-blue-600/10 text-blue-600 border-blue-500/20 shadow-blue-500/5',
    green: 'from-green-500/10 to-green-600/10 text-green-600 border-green-500/20 shadow-green-500/5',
    orange: 'from-orange-500/10 to-orange-600/10 text-orange-600 border-orange-500/20 shadow-orange-500/5',
    purple: 'from-purple-500/10 to-purple-600/10 text-purple-600 border-purple-500/20 shadow-purple-500/5',
  };
  return (
    <div className={`bg-white border border-gray-100 rounded-[2.5rem] p-8 shadow-sm group hover:shadow-xl transition-all duration-500 relative overflow-hidden`}>
      <div className="flex items-center justify-between mb-4">
        <div className={`w-14 h-14 bg-gradient-to-br ${colors[color]} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}>
          <Icon size={28} />
        </div>
        <div className="text-right">
           <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">{title}</span>
           <p className="text-3xl font-black text-gray-900 tracking-tight">{value}</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 mt-6 uppercase tracking-widest">
         <TrendingUp size={12} className="text-brand-accent" />
         {trend}
      </div>
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-gray-50 rounded-full blur-3xl group-hover:bg-brand-primary/5 transition-all duration-700" />
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children }: any) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" 
            onClick={onClose} 
        />
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 40 }} 
          animate={{ scale: 1, opacity: 1, y: 0 }} 
          exit={{ scale: 0.9, opacity: 0, y: 40 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] w-full max-w-4xl relative z-10 overflow-hidden border border-white/20"
        >
          <div className="p-8 border-b flex justify-between items-center bg-gray-50/50 backdrop-blur-sm">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white shadow-lg">
                  <Sparkles size={20} />
               </div>
               <h3 className="text-xl font-black text-gray-900 tracking-tight">{title}</h3>
            </div>
            <button onClick={onClose} className="w-12 h-12 flex items-center justify-center hover:bg-gray-200 rounded-2xl transition-all group">
               <XCircle size={24} className="text-gray-400 group-hover:text-gray-900" />
            </button>
          </div>
          <div className="p-10 max-h-[85vh] overflow-y-auto no-scrollbar">{children}</div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const InputField = ({ label, type = 'text', value, onChange, placeholder, required }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
    <input 
      type={type} required={required} placeholder={placeholder} value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-[1.5rem] outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary focus:bg-white transition-all text-sm font-bold shadow-inner"
    />
  </div>
);

const TextArea = ({ label, value, onChange, placeholder, required }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
    <textarea 
      required={required} placeholder={placeholder} value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-[1.5rem] h-40 outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary focus:bg-white transition-all text-sm font-bold shadow-inner resize-none no-scrollbar"
    />
  </div>
);

const SubmitButton = ({ label, loading }: { label: string, loading?: boolean }) => (
  <button 
    type="submit" 
    disabled={loading}
    className={`w-full bg-brand-primary text-white py-5 rounded-[2rem] text-sm font-black hover:bg-gray-800 transition-all shadow-[0_20px_40px_-10px_rgba(15,23,42,0.4)] hover:scale-[1.01] active:scale-[0.98] uppercase tracking-widest flex items-center justify-center gap-3 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
  >
    {loading && <Loader2 className="animate-spin" size={20} />}
    {loading ? 'PROCESANDO...' : label}
  </button>
);

const SelectField = ({ label, value, onChange, options, required }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{label}</label>
    <select 
      required={required} value={value} 
      onChange={e => onChange(e.target.value)}
      className="w-full px-6 py-4 bg-gray-50 border border-transparent rounded-[1.5rem] outline-none focus:ring-4 focus:ring-brand-primary/5 focus:border-brand-primary focus:bg-white transition-all text-sm font-bold shadow-inner"
    >
      <option value="">Seleccionar empresa...</option>
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);
