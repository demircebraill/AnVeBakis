import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={containerStyle}>
        {toasts.map(toast => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem = ({ toast, onRemove }) => {
  const icons = {
    success: <CheckCircle size={18} />,
    error:   <AlertCircle size={18} />,
    info:    <Info size={18} />,
  };

  const colors = {
    success: { bg: '#0a0a0a', accent: '#D4AF37', border: 'rgba(212,175,55,0.3)' },
    error:   { bg: '#0a0a0a', accent: '#ff4d4d', border: 'rgba(255,77,77,0.3)' },
    info:    { bg: '#0a0a0a', accent: '#60a5fa', border: 'rgba(96,165,250,0.3)' },
  };

  const c = colors[toast.type] || colors.success;

  return (
    <div style={{ ...toastStyle, background: c.bg, border: `1px solid ${c.border}` }} className="toast-enter">
      <span style={{ color: c.accent, display: 'flex', alignItems: 'center' }}>
        {icons[toast.type]}
      </span>
      <span style={{ flex: 1, color: '#ffffff', fontSize: '0.9rem', fontWeight: '500' }}>
        {toast.message}
      </span>
      <button onClick={() => onRemove(toast.id)} style={closeBtnStyle}>
        <X size={14} color="#888" />
      </button>
    </div>
  );
};

const containerStyle = {
  position: 'fixed',
  bottom: '24px',
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 9999,
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
  width: 'min(400px, 90vw)',
  pointerEvents: 'none',
};

const toastStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '14px 16px',
  borderRadius: '14px',
  boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  backdropFilter: 'blur(10px)',
  pointerEvents: 'all',
  animation: 'toastSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
};

const closeBtnStyle = {
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  padding: '2px',
  display: 'flex',
  alignItems: 'center',
  flexShrink: 0,
};
