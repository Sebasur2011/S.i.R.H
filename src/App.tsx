/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { onAuthStateChanged, User, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { auth } from './services/firebaseService';
import { Navbar } from './components/Navbar';
import { VacancyList } from './components/VacancyList';
import { AdminDashboard } from './components/AdminDashboard';
import { ApplicationForm } from './components/ApplicationForm';
import { Vacancy } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<'vacancies' | 'admin' | 'apply'>('vacancies');
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleApply = (vacancy: Vacancy) => {
    setSelectedVacancy(vacancy);
    setView('apply');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc]">
      <Navbar 
        user={user} 
        onLogin={handleLogin} 
        onLogout={handleLogout} 
        setView={setView} 
        currentView={view}
      />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          {view === 'vacancies' && (
            <motion.div
              key="vacancies"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="mb-8">
                <h1 className="text-4xl font-bold tracking-tight text-gray-900">Vacantes Disponibles</h1>
                <p className="mt-2 text-lg text-gray-600">Encuentra tu próximo desafío profesional en S-I-R-H.</p>
              </div>
              <VacancyList onApply={handleApply} />
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <AdminDashboard user={user} />
            </motion.div>
          )}

          {view === 'apply' && selectedVacancy && (
            <motion.div
              key="apply"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <ApplicationForm 
                vacancy={selectedVacancy} 
                onBack={() => setView('vacancies')} 
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t py-8 mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} S-I-R-H - Sistema de Inteligencia para el Reclutamiento Humano.
        </div>
      </footer>
    </div>
  );
}

