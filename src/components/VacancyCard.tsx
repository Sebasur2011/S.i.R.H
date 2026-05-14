import React from 'react';
import { MapPin, DollarSign, Calendar, Clock, ArrowRight } from 'lucide-react';
import { Vacancy } from '../types';
import { motion } from 'motion/react';

interface VacancyCardProps {
  vacancy: Vacancy;
  onApply: (vacancy: Vacancy) => void;
}

export const VacancyCard: React.FC<VacancyCardProps> = ({ vacancy, onApply }) => {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="bg-white border border-gray-100 rounded-xl p-6 shadow-sm hover:shadow-md transition-all group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-brand-accent transition-colors">
            {vacancy.title}
          </h3>
          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <MapPin size={16} className="text-gray-400" />
              {vacancy.location}
            </div>
            {vacancy.salary && (
              <div className="flex items-center gap-1.5">
                <DollarSign size={16} className="text-gray-400" />
                {vacancy.salary}
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Calendar size={16} className="text-gray-400" />
              {new Date(vacancy.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          Activa
        </div>
      </div>

      <p className="text-gray-600 text-sm line-clamp-3 mb-6">
        {vacancy.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-gray-50">
        <div className="flex items-center gap-2 text-xs font-mono text-gray-400 uppercase">
          <Clock size={14} />
          Tiempo Completo
        </div>
        <button
          onClick={() => onApply(vacancy)}
          className="flex items-center gap-2 text-sm font-semibold text-brand-accent hover:gap-3 transition-all"
        >
          Postularse <ArrowRight size={16} />
        </button>
      </div>
    </motion.div>
  );
};
