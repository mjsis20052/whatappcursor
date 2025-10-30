// components/Sidebar.tsx
import React from 'react';
import { ListTodo, MessageSquare, Settings, Bot, SunMoon, LayoutDashboard } from 'lucide-react';
import { MobileView } from '../types';
import { useAppearance } from '../hooks/useAppearance';
import TwilioConnectionStatus from './TwilioConnectionStatus'; // Importar el nuevo componente

interface SidebarProps {
  currentView: MobileView;
  onNavigate: (view: MobileView) => void;
  twilioConnectionStatus: boolean | null; // Nuevo prop para el estado de conexión de Twilio
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, twilioConnectionStatus }) => {
  const { colorTheme, borderStyle } = useAppearance();

  const navItems = [
    { view: MobileView.CHATS, icon: MessageSquare, label: 'Chats' },
    { view: MobileView.DASHBOARD, icon: LayoutDashboard, label: 'Panel de Control' },
    { view: MobileView.SETTINGS, icon: Settings, label: 'Configuración' },
    { view: MobileView.AUTOMATIONS, icon: Bot, label: 'Automatizaciones IA' },
    { view: MobileView.ADMIN, icon: ListTodo, label: 'Panel Admin' },
    // { view: MobileView.APPEARANCE, icon: SunMoon, label: 'Apariencia' },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 bg-bg-sidebar text-text-secondary border-r border-border-color">
      <div className="p-4 border-b border-border-color">
        <h2 className="text-2xl font-bold text-text-header mb-2">redganadora.net</h2>
        <TwilioConnectionStatus isConnected={twilioConnectionStatus} /> {/* Muestra el estado de conexión */}
      </div>
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.view}
            onClick={() => onNavigate(item.view)}
            className={`flex items-center w-full p-3 rounded-lg text-left transition-colors
              ${currentView === item.view ? 'bg-bg-list-item-active text-text-header' : 'hover:bg-bg-list-item-hover text-text-primary'}
            `}
            aria-current={currentView === item.view ? 'page' : undefined}
          >
            <item.icon className="h-5 w-5 mr-3" />
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="p-4 text-xs text-text-secondary border-t border-border-color">
        <p>Tema: <span className="capitalize font-semibold">{colorTheme}</span></p>
        <p>Borde: <span className="capitalize font-semibold">{borderStyle}</span></p>
      </div>
    </div>
  );
};

export default Sidebar;
