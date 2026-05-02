import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ticketAPI } from '../api/client';

// Importar constantes del backend
const CATEGORIES = {
  USUARIOS: {
    display_name: '👤 Gestión de Usuarios',
    subcategories: ['Creación usuario', 'Cambio contraseña', 'Recuperación acceso'],
  },
  HARDWARE: {
    display_name: '🖥️ Hardware',
    subcategories: ['PC/Laptop', 'Monitor', 'Impresora', 'Teclado/Ratón', 'Otro'],
  },
  SOFTWARE: {
    display_name: '💻 Software',
    subcategories: ['Office', 'Antivirus', 'Licencias', 'Instalación', 'Otro'],
  },
  RED: {
    display_name: '🌐 Red e Internet',
    subcategories: ['Sin conexión', 'Conexión lenta', 'VPN', 'Wifi', 'Otro'],
  },
  IMPRESORAS: {
    display_name: '🖨️ Impresoras',
    subcategories: ['No imprime', 'Papel atascado', 'Tóner/Tinta', 'Configuración', 'Otro'],
  },
  AUDIOVISUAL: {
    display_name: '🎬 Audiovisual',
    subcategories: ['Proyector', 'Cámara', 'Micrófono', 'Sonido', 'Streaming', 'Otro'],
  },
};

const LOCATIONS = [
  'Edificio SAPD',
  'ED. MRP',
  'ED. JORGE RUIZ',
  'ED. ROBERTO JARAMILLO',
  'ED. EDUARDO PALACIOS',
  'ED. EDGAR MUÑOZ',
  'ED. CIENCIAS BASICAS',
  'Otro',
];

const PRIORITIES = [
  { value: 'low', label: '🟢 Baja' },
  { value: 'medium', label: '🟡 Media' },
  { value: 'high', label: '🔴 Alta' },
  { value: 'urgent', label: '🔴🔴 Urgente' },
];

export default function TicketForm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1-5
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    location: '',
    title: '',
    description: '',
    priority: 'medium',
  });

  const handleNext = () => {
    if (step === 1 && !formData.category) {
      setError('Selecciona una categoría');
      return;
    }
    if (step === 2 && !formData.subcategory) {
      setError('Selecciona una subcategoría');
      return;
    }
    if (step === 3 && !formData.location) {
      setError('Selecciona una ubicación');
      return;
    }
    if (step === 4 && !formData.description) {
      setError('Describe el problema');
      return;
    }
    if (step === 5 && !formData.priority) {
      setError('Selecciona una prioridad');
      return;
    }

    setError('');
    setStep(step + 1);
  };

  const handleBack = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Enviar sin title, será generado por el backend
      const ticketData = {
        category: formData.category,
        subcategory: formData.subcategory,
        location: formData.location,
        description: formData.description,
        priority: formData.priority,
      };

      await ticketAPI.createTicket(ticketData);
      alert('✅ Ticket creado exitosamente');
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al crear ticket');
    } finally {
      setLoading(false);
    }
  };

  const categoryData = CATEGORIES[formData.category];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            {[1, 2, 3, 4, 5].map((num) => (
              <div
                key={num}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition ${
                  step >= num ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {num}
              </div>
            ))}
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800">
              {step === 1 && '🎯 Selecciona la Categoría'}
              {step === 2 && '📌 Selecciona la Subcategoría'}
              {step === 3 && '📍 Dónde estás?'}
              {step === 4 && '📝 Describe el Problema'}
              {step === 5 && '⚠️ ¿Cuán urgente es?'}
            </h1>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        {/* Step 1: Category */}
        {step === 1 && (
          <div className="space-y-3">
            {Object.entries(CATEGORIES).map(([key, value]) => (
              <button
                key={key}
                onClick={() => {
                  setFormData({ ...formData, category: key, subcategory: '' });
                  setError('');
                }}
                className={`w-full p-4 rounded-lg font-semibold text-left transition ${
                  formData.category === key
                    ? 'bg-blue-500 text-white border-2 border-blue-600'
                    : 'bg-gray-100 text-gray-800 border-2 border-gray-200 hover:bg-gray-200'
                }`}
              >
                {value.display_name}
              </button>
            ))}
          </div>
        )}

        {/* Step 2: Subcategory */}
        {step === 2 && (
          <div className="space-y-3">
            {categoryData?.subcategories.map((subcat) => (
              <button
                key={subcat}
                onClick={() => {
                  setFormData({ ...formData, subcategory: subcat });
                  setError('');
                }}
                className={`w-full p-4 rounded-lg font-semibold text-left transition ${
                  formData.subcategory === subcat
                    ? 'bg-blue-500 text-white border-2 border-blue-600'
                    : 'bg-gray-100 text-gray-800 border-2 border-gray-200 hover:bg-gray-200'
                }`}
              >
                {subcat}
              </button>
            ))}
          </div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <div className="space-y-3">
            {LOCATIONS.map((location) => (
              <button
                key={location}
                onClick={() => {
                  setFormData({ ...formData, location });
                  setError('');
                }}
                className={`w-full p-4 rounded-lg font-semibold text-left transition ${
                  formData.location === location
                    ? 'bg-blue-500 text-white border-2 border-blue-600'
                    : 'bg-gray-100 text-gray-800 border-2 border-gray-200 hover:bg-gray-200'
                }`}
              >
                {location}
              </button>
            ))}
          </div>
        )}

        {/* Step 4: Description */}
        {step === 4 && (
          <div>
            <textarea
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
                setError('');
              }}
              placeholder="Describe el problema con el mayor detalle posible..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 h-48 resize-none"
            />
          </div>
        )}

        {/* Step 5: Priority */}
        {step === 5 && (
          <div className="space-y-3">
            {PRIORITIES.map((priority) => (
              <button
                key={priority.value}
                onClick={() => {
                  setFormData({ ...formData, priority: priority.value });
                  setError('');
                }}
                className={`w-full p-4 rounded-lg font-semibold text-left transition ${
                  formData.priority === priority.value
                    ? 'bg-blue-500 text-white border-2 border-blue-600'
                    : 'bg-gray-100 text-gray-800 border-2 border-gray-200 hover:bg-gray-200'
                }`}
              >
                {priority.label}
              </button>
            ))}
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-4 mt-8">
          <button
            onClick={handleBack}
            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold text-gray-800 hover:bg-gray-100 transition disabled:opacity-50"
            disabled={step === 1 || loading}
          >
            ← Atrás
          </button>

          {step !== 5 ? (
            <button
              onClick={handleNext}
              className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition disabled:opacity-50"
              disabled={loading}
            >
              Siguiente →
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-lg font-semibold transition"
            >
              {loading ? '⏳ Creando...' : '✅ Crear Ticket'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
