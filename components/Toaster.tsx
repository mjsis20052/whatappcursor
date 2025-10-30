// components/Toaster.tsx
import React, { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import { Toast } from '../types';
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import { useAppearance } from '../hooks/useAppearance'; // Importar useAppearance

interface ToastContextType {
  addToast: (message: string | ReactNode, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string | ReactNode, type: 'success' | 'error' | 'info' = 'info') => {
    const id = uuid();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col-reverse items-end space-y-2">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast debe ser usado dentro de un ToastProvider');
  }
  return context;
};

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const { isDark } = useAppearance(); // Obtener isDark del hook useAppearance
  const { id, message, type } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove(id);
    }, 10000); // Duración extendida para el prompt de instalación.
    return () => clearTimeout(timer);
  }, [id, onRemove]);

  const bgColorClass =
    type === 'success'
      ? 'bg-bg-status-success'
      : type === 'error'
      ? 'bg-bg-status-error'
      : 'bg-bg-status-info';

  const textColorClass =
    type === 'success'
      ? 'text-text-status-success'
      : type === 'error'
      ? 'text-text-status-error'
      : 'text-text-status-info';

  const Icon =
    type === 'success' ? CheckCircle2 : type === 'error' ? XCircle : Info;

  return (
    <div
      className={`flex items-center px-4 py-2 rounded-lg shadow-lg mb-2 ${bgColorClass} ${textColorClass}`}
      role="alert"
    >
      <Icon className="h-5 w-5 mr-2" />
      <span className="flex-1">{message}</span>
      <button onClick={() => onRemove(id)} className="ml-4 hover:text-text-secondary">
        <XCircle className="h-4 w-4" />
      </button>
    </div>
  );
};