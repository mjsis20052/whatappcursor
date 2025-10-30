// components/MobileNavBar.tsx
import React from 'react';
import { MessageSquare, Settings, Bot, ListTodo, SunMoon, LayoutDashboard } from 'lucide-react'; // Importar LayoutDashboard
import { MobileView } from '../types';
import { useAppearance } from '../hooks/useAppearance';
import { motion } from 'framer-motion';

interface MobileNavBarProps {
  currentView: MobileView;
  onNavigate: (view: MobileView) => void;
}

const MobileNavBar: React.FC<MobileNavBarProps> = ({ currentView, onNavigate }) => {
  const { isDark } = useAppearance();

  const navItems = [
    { view: MobileView.CHATS, icon: MessageSquare, label: 'Chats' },
    { view: MobileView.DASHBOARD, icon: LayoutDashboard, label: 'Panel' }, // Nuevo (abreviado para móvil)
    { view: MobileView.SETTINGS, icon: Settings, label: 'Config' },
    { view: MobileView.AUTOMATIONS, icon: Bot, label: 'IA' },
    // Eliminado Admin de la barra de navegación inferior para mantenerla concisa,
    // se puede acceder desde el menú lateral si es necesario.
    // { view: MobileView.ADMIN, icon: ListTodo, label: 'Admin' },
    // { view: MobileView.APPEARANCE, icon: SunMoon, label: 'Apariencia' }, // Desactivado temporalmente
  ];

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'tween', ease: 'easeInOut', duration: 0.3 }}
      className={`fixed bottom-0 left-0 w-full md:hidden flex justify-around items-center h-16 shadow-lg z-40
        bg-bg-sidebar border-t border-border-color text-text-secondary
      `}
    >
      {navItems.map((item) => {
        const isActive = currentView === item.view || (currentView === MobileView.CHAT_WINDOW && item.view === MobileView.CHATS);
        return (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex flex-col items-center justify-center p-2 rounded-md text-xs font-medium w-1/4 h-full
              ${isActive ? 'text-color-primary' : 'hover:bg-bg-list-item-hover'}
            `}
            aria-current={isActive ? 'page' : undefined}
            aria-label={item.label}
          >
            <item.icon className="h-6 w-6 mb-1" />
            <span className="sr-only sm:not-sr-only">{item.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
};

export default MobileNavBar;