import React, { useState, useEffect } from 'react';
import { getVacancies } from '../services/firebaseService';
import { Vacancy } from '../types';
import { VacancyCard } from './VacancyCard';
import { Loader2, Search } from 'lucide-react';

interface VacancyListProps {
  onApply: (vacancy: Vacancy) => void;
}

export const VacancyList = ({ onApply }: VacancyListProps) => {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchVacancies = async () => {
      const data = await getVacancies();
      setVacancies(data);
      setLoading(false);
    };
    fetchVacancies();
  }, []);

  const filteredVacancies = vacancies.filter(v => 
    v.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 grayscale opacity-50">
        <Loader2 className="animate-spin mb-4" size={40} />
        <p className="text-gray-500 font-mono text-sm uppercase tracking-widest">Cargando vacantes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative max-w-xl">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          placeholder="Buscar puestos, habilidades o ubicación..."
          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-accent focus:border-transparent outline-none transition-all shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {filteredVacancies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVacancies.map((vacancy) => (
            <VacancyCard key={vacancy.id} vacancy={vacancy} onApply={onApply} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white border border-dashed border-gray-200 rounded-2xl">
          <p className="text-gray-500">No se encontraron vacantes que coincidan con tu búsqueda.</p>
        </div>
      )}
    </div>
  );
};
