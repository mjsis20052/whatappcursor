// components/MobileNavMenu.tsx
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, Settings, Bot, ListTodo, LayoutDashboard } from 'lucide-react'; // Importar LayoutDashboard
import { MobileView, Contact } from '../types';
import { useAppearance } from '../hooks/useAppearance';

interface MobileNavMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: MobileView) => void;
  currentView: MobileView;
  activeContact: Contact | null;
}

const MobileNavMenu: React.FC<MobileNavMenuProps> = ({ isOpen, onClose, onNavigate, currentView, activeContact }) => {
  const { colorTheme } = useAppearance();

  const navItems = [
    { view: MobileView.CHATS, icon: MessageSquare, label: 'Chats' },
    { view: MobileView.DASHBOARD, icon: LayoutDashboard, label: 'Panel de Control' }, // Nuevo
    { view: MobileView.SETTINGS, icon: Settings, label: 'Configuración' },
    { view: MobileView.AUTOMATIONS, icon: Bot, label: 'Automatizaciones IA' },
    { view: MobileView.ADMIN, icon: ListTodo, label: 'Panel Admin' },
    // { view: MobileView.APPEARANCE, icon: SunMoon, label: 'Apariencia' }, // Desactivado temporalmente
  ];

  const handleNavigationClick = (view: MobileView) => {
    onNavigate(view);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay oscuro */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black bg-opacity-50"
            onClick={onClose}
            aria-label="Cerrar menú"
          />

          {/* Menú lateral */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
            className={`fixed top-0 left-0 h-full w-3/4 max-w-xs bg-bg-sidebar text-text-primary shadow-lg z-50 flex flex-col`}
          >
            {/* Encabezado del menú */}
            <div className="p-4 flex items-center justify-between border-b border-border-color bg-bg-header text-text-header">
              <h2 className="text-xl font-bold">redganadora.net</h2>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
                aria-label="Cerrar menú de navegación"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Elementos de navegación */}
            <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                 // Corregida: Resalta "Chats" si la vista actual es CHATS o CHAT_WINDOW.
                 // Para las demás vistas, resalta si item.view coincide con currentView.
                const isActive = item.view === MobileView.CHATS 
                                  ? (currentView === MobileView.CHATS || currentView === MobileView.CHAT_WINDOW)
                                  : (item.view === currentView);
                                  
                return (
                  <button
                    key={item.view}
                    onClick={() => handleNavigationClick(item.view)}
                    className={`flex items-center w-full p-3 rounded-lg text-left transition-colors
                      ${isActive ? 'bg-bg-list-item-active text-text-header' : 'hover:bg-bg-list-item-hover text-text-primary'}
                    `}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 text-xs text-text-secondary border-t border-border-color">
              <p className="font-semibold text-text-primary mb-1">redganadora.net</p>
              <p>Aplicación de administración de WhatsApp con IA, desarrollada por {' '}
                <a 
                  href="https://wa.me/5492245506078" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-text-link hover:underline"
                >
                  surconexión
                </a>
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileNavMenu;