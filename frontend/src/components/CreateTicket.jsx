import { useState } from 'react';
import * as api from '../api/api';
import { CATEGORIES, LOCATIONS, PRIORITIES } from '../constants';

export default function CreateTicket({ onSuccess, onCancel }) {
  const [step, setStep] = useState(1); // 1-5
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    category: '',
    subcategory: '',
    location: '',
    description: '',
    priority: 'medium',
  });

  const handleCategorySelect = (categoryKey) => {
    setFormData({
      ...formData,
      category: categoryKey,
      subcategory: '', // Reset subcategory
    });
    setStep(2);
  };

  const handleSubcategorySelect = (subcategory) => {
    setFormData({
      ...formData,
      subcategory,
    });
    setStep(3);
  };

  const handleLocationSelect = (location) => {
    setFormData({
      ...formData,
      location,
    });
    setStep(4);
  };

  const handleDescriptionChange = (e) => {
    setFormData({
      ...formData,
      description: e.target.value,
    });
  };

  const handlePrioritySelect = (priority) => {
    setFormData({
      ...formData,
      priority,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.description.trim()) {
      setError('Describe el problema por favor');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.createTicket({
        title: `[${formData.category}] ${formData.subcategory}`,
        description: formData.description,
        category: formData.category,
        subcategory: formData.subcategory,
        location: formData.location,
        priority: formData.priority,
      });
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Error al crear el ticket');
    } finally {
      setLoading(false);
    }
  };

  const StepButton = ({ icon, label, onClick, isSelected }) => (
    <button
      onClick={onClick}
      style={{
        padding: '12px 16px',
        borderRadius: '6px',
        border: '2px solid ' + (isSelected ? '#3b82f6' : '#d1d5db'),
        background: isSelected ? '#eff6ff' : '#ffffff',
        color: isSelected ? '#1e40af' : '#374151',
        cursor: 'pointer',
        fontWeight: 'bold',
        fontSize: '14px',
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#3b82f6';
        e.currentTarget.style.background = '#eff6ff';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = isSelected ? '#3b82f6' : '#d1d5db';
        e.currentTarget.style.background = isSelected ? '#eff6ff' : '#ffffff';
      }}
    >
      {icon} {label}
    </button>
  );

  return (
    <div style={{
      background: 'white',
      borderRadius: '8px',
      padding: '24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
      maxWidth: '600px',
      margin: '0 auto',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>➕ Crear Nuevo Ticket</h1>
        <button
          onClick={onCancel}
          style={{
            background: 'transparent',
            border: 'none',
            fontSize: '20px',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>
      </div>

      {error && (
        <div style={{
          background: '#fee2e2',
          border: '1px solid #fca5a5',
          color: '#991b1b',
          padding: '12px',
          borderRadius: '6px',
          marginBottom: '20px',
          fontSize: '14px',
        }}>
          {error}
        </div>
      )}

      {/* PASO 1: CATEGORÍA */}
      {step >= 1 && (
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '12px' }}>
            PASO 1: CATEGORÍA
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
          }}>
            {Object.entries(CATEGORIES).map(([key, data]) => (
              <StepButton
                key={key}
                icon={data.display_name.split(' ')[0]}
                label={data.display_name.substring(2)}
                onClick={() => handleCategorySelect(key)}
                isSelected={formData.category === key}
              />
            ))}
          </div>
        </div>
      )}

      {/* PASO 2: SUBCATEGORÍA */}
      {step >= 2 && formData.category && (
        <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '12px' }}>
            PASO 2: TIPO DE PROBLEMA
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr',
            gap: '8px',
            maxHeight: '240px',
            overflowY: 'auto',
          }}>
            {CATEGORIES[formData.category].subcategories.map((subcat) => (
              <button
                key={subcat}
                onClick={() => handleSubcategorySelect(subcat)}
                style={{
                  padding: '12px',
                  borderRadius: '6px',
                  border: formData.subcategory === subcat ? '2px solid #3b82f6' : '1px solid #e5e7eb',
                  background: formData.subcategory === subcat ? '#eff6ff' : '#f9fafb',
                  color: formData.subcategory === subcat ? '#1e40af' : '#374151',
                  cursor: 'pointer',
                  fontSize: '14px',
                  textAlign: 'left',
                  fontWeight: formData.subcategory === subcat ? 'bold' : 'normal',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#eff6ff';
                  e.currentTarget.style.borderColor = '#3b82f6';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = formData.subcategory === subcat ? '#eff6ff' : '#f9fafb';
                  e.currentTarget.style.borderColor = formData.subcategory === subcat ? '#3b82f6' : '#e5e7eb';
                }}
              >
                {subcat}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PASO 3: UBICACIÓN */}
      {step >= 3 && (
        <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '12px' }}>
            PASO 3: UBICACIÓN
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
          }}>
            {LOCATIONS.map((location) => (
              <button
                key={location}
                onClick={() => handleLocationSelect(location)}
                style={{
                  padding: '10px',
                  borderRadius: '6px',
                  border: formData.location === location ? '2px solid #10b981' : '1px solid #e5e7eb',
                  background: formData.location === location ? '#ecfdf5' : '#f9fafb',
                  color: formData.location === location ? '#065f46' : '#374151',
                  cursor: 'pointer',
                  fontSize: '13px',
                  textAlign: 'center',
                  fontWeight: formData.location === location ? 'bold' : 'normal',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#ecfdf5';
                  e.currentTarget.style.borderColor = '#10b981';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = formData.location === location ? '#ecfdf5' : '#f9fafb';
                  e.currentTarget.style.borderColor = formData.location === location ? '#10b981' : '#e5e7eb';
                }}
              >
                {location}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PASO 4: DESCRIPCIÓN */}
      {step >= 4 && (
        <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #e5e7eb' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '8px' }}>
            PASO 4: DESCRIBE EL PROBLEMA
          </p>
          <textarea
            value={formData.description}
            onChange={handleDescriptionChange}
            placeholder="Cuéntanos qué necesitas que resolvamos..."
            style={{
              width: '100%',
              minHeight: '120px',
              padding: '12px',
              borderRadius: '6px',
              border: '1px solid #d1d5db',
              fontSize: '14px',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              resize: 'vertical',
            }}
          />
          <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '8px', margin: '8px 0 0 0' }}>
            {formData.description.length}/500 caracteres
          </p>
        </div>
      )}

      {/* PASO 5: PRIORIDAD */}
      {step >= 5 && (
        <div style={{ marginBottom: '24px' }}>
          <p style={{ fontSize: '12px', color: '#6b7280', fontWeight: 'bold', marginBottom: '12px' }}>
            PASO 5: PRIORIDAD
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
          }}>
            {PRIORITIES.map((prio) => (
              <button
                key={prio.value}
                onClick={() => handlePrioritySelect(prio.value)}
                style={{
                  padding: '12px',
                  borderRadius: '6px',
                  border: formData.priority === prio.value ? '2px solid #f59e0b' : '1px solid #e5e7eb',
                  background: formData.priority === prio.value ? '#fffbeb' : '#f9fafb',
                  color: formData.priority === prio.value ? '#92400e' : '#374151',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: formData.priority === prio.value ? 'bold' : 'normal',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fffbeb';
                  e.currentTarget.style.borderColor = '#f59e0b';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = formData.priority === prio.value ? '#fffbeb' : '#f9fafb';
                  e.currentTarget.style.borderColor = formData.priority === prio.value ? '#f59e0b' : '#e5e7eb';
                }}
              >
                {prio.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BOTONES DE NAVEGACIÓN */}
      <div style={{ display: 'flex', gap: '12px' }}>
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            style={{
              flex: 1,
              padding: '12px',
              background: '#e5e7eb',
              color: '#374151',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            ← Anterior
          </button>
        )}

        {step < 5 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={
              (step === 1 && !formData.category) ||
              (step === 2 && !formData.subcategory) ||
              (step === 3 && !formData.location) ||
              (step === 4 && !formData.description.trim())
            }
            style={{
              flex: 1,
              padding: '12px',
              background: (
                (step === 1 && !formData.category) ||
                (step === 2 && !formData.subcategory) ||
                (step === 3 && !formData.location) ||
                (step === 4 && !formData.description.trim())
              ) ? '#d1d5db' : '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: (
                (step === 1 && !formData.category) ||
                (step === 2 && !formData.subcategory) ||
                (step === 3 && !formData.location) ||
                (step === 4 && !formData.description.trim())
              ) ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            Siguiente →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              flex: 1,
              padding: '12px',
              background: loading ? '#d1d5db' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            {loading ? '⏳ Enviando...' : '✅ Crear Ticket'}
          </button>
        )}
      </div>
    </div>
  );
}
