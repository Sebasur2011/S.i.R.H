import { User } from 'firebase/auth';
import { Briefcase, LayoutDashboard, LogIn, LogOut, Search } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  setView: (view: 'vacancies' | 'admin' | 'apply') => void;
  currentView: string;
}

export const Navbar = ({ user, onLogin, onLogout, setView, currentView }: NavbarProps) => {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => setView('vacancies')}
        >
          <div className="bg-brand-primary p-1.5 rounded-lg text-white transition-transform group-hover:scale-110">
            <Search size={20} />
          </div>
          <span className="text-xl font-bold tracking-tighter text-gray-900">S-I-R-H</span>
        </div>

        <div className="flex items-center gap-6">
          <button
            onClick={() => setView('vacancies')}
            className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-brand-accent ${
              currentView === 'vacancies' || currentView === 'apply' ? 'text-brand-accent' : 'text-gray-600'
            }`}
          >
            <Briefcase size={18} />
            <span>Vacantes</span>
          </button>

          {user && (
            <button
              onClick={() => setView('admin')}
              className={`flex items-center gap-2 text-sm font-medium transition-colors hover:text-brand-accent ${
                currentView === 'admin' ? 'text-brand-accent' : 'text-gray-600'
              }`}
            >
              <LayoutDashboard size={18} />
              <span>Panel Admin</span>
            </button>
          )}

          <div className="h-6 w-px bg-gray-200" />

          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-xs font-semibold text-gray-900">{user.displayName}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-wider">Reclutador</span>
              </div>
              {user.photoURL && (
                <img src={user.photoURL} alt={user.displayName || ""} className="w-8 h-8 rounded-full border border-gray-200" />
              )}
              <button
                onClick={onLogout}
                className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button
              onClick={onLogin}
              className="flex items-center gap-2 bg-brand-primary text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              <LogIn size={18} />
              <span>Acceso Reclutador</span>
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
