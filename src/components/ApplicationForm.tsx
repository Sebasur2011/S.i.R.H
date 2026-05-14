import React, { useState, useRef } from 'react';
import { Vacancy } from '../types';
import { Upload, FileText, ArrowLeft, Send, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { extractCVInfo, matchVacant } from '../services/geminiService';
import { applyToVacancy } from '../services/firebaseService';

interface ApplicationFormProps {
  vacancy: Vacancy;
  onBack: () => void;
}

export const ApplicationForm = ({ vacancy, onBack }: ApplicationFormProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'analyzing' | 'submitting' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setStatus('analyzing');
    setError(null);

    try {
      // Simulate file reading as text (in a real app we'd use a PDF parser)
      // For this demo, we'll pretend the file content is some text
      const simulatedCVText = `Nombre: Juan Perez
      Email: juan.perez@example.com
      Skills: React, TypeScript, Node.js, Firebase, English B2
      Experiencia: 5 años como Senior Fullstack Developer en TechCorp.
      Educación: Ingeniería de Sistemas, Universidad Nacional.
      Idiomas: Español nativo, Inglés fluido.
      Interés: Busco una posición donde pueda aplicar mis conocimientos en IA y arquitecturas escalables.`;

      const cvInfo = await extractCVInfo(simulatedCVText);
      
      if (!cvInfo) throw new Error("No se pudo extraer la información del CV.");

      const matchResult = await matchVacant(cvInfo, vacancy.requirements + "\n" + vacancy.description);

      if (!matchResult) throw new Error("Error al analizar la coincidencia con la vacante.");

      setStatus('submitting');
      await applyToVacancy({
        vacancyId: vacancy.id,
        applicantName: cvInfo.name,
        applicantEmail: cvInfo.email,
        cvText: simulatedCVText,
        score: matchResult.score,
        category: matchResult.category,
        justification: matchResult.justification,
        appliedAt: Date.now()
      });

      setStatus('success');
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="max-w-2xl mx-auto bg-white border border-gray-100 rounded-2xl p-12 text-center shadow-xl">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">¡Postulación Recibida!</h2>
        <p className="text-gray-600 mb-8">
          Tu perfil ha sido analizado por nuestra IA. Recibirás una notificación si eres seleccionado para el siguiente paso.
        </p>
        <button
          onClick={onBack}
          className="bg-brand-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
        >
          Volver a Vacantes
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition-colors group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm sticky top-24">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">Vacante Detalle</h2>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">{vacancy.title}</h3>
            <p className="text-sm text-gray-600 mb-6">{vacancy.location}</p>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-1">Requisitos</h4>
                <p className="text-xs text-gray-600 leading-relaxed">{vacancy.requirements}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white border border-gray-100 rounded-2xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Información del Postulante</h2>
            
            <div className="space-y-6">
              <div 
                className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all cursor-pointer ${
                  file ? 'border-brand-accent bg-blue-50/30' : 'border-gray-200 hover:border-brand-accent hover:bg-gray-50'
                }`}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.docx,.doc"
                  ref={fileInputRef}
                />
                
                {file ? (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                      <FileText size={32} />
                    </div>
                    <p className="font-semibold text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    <button 
                      type="button"
                      className="mt-4 text-xs font-semibold text-red-500 hover:underline"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                    >
                      Remover archivo
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-2xl flex items-center justify-center mb-4">
                      <Upload size={32} />
                    </div>
                    <p className="font-semibold text-gray-900">Sube tu CV en PDF o DOCX</p>
                    <p className="text-xs text-gray-500 mt-1">Arrastra y suelta o haz clic para seleccionar</p>
                  </div>
                )}
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-3 text-sm">
                  <AlertCircle size={20} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={!file || status === 'analyzing' || status === 'submitting'}
                className="w-full bg-brand-primary text-white py-4 rounded-xl font-bold shadow-lg shadow-gray-200 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                {status === 'analyzing' ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Analizando perfil con IA...
                  </>
                ) : status === 'submitting' ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Enviando postulación...
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    Enviar Postulación
                  </>
                )}
              </button>

              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl">
                <AlertCircle size={18} className="text-gray-400 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-500 leading-relaxed">
                  Al enviar tu postulación, nuestro sistema S-I-R-H utilizará inteligencia artificial para analizar tu perfil y compararlo con los requisitos de la vacante. Los datos se manejan de forma confidencial.
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
