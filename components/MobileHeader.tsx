// components/MobileHeader.tsx
import React from 'react';
import { Menu, ArrowLeft } from 'lucide-react'; // Eliminada SettingsIcon, no se usa
import { Contact, MobileView } from '../types';
import { useAppearance } from '../hooks/useAppearance';
import TwilioConnectionStatus from './TwilioConnectionStatus'; // Importar el nuevo componente

interface MobileHeaderProps {
  currentView: MobileView;
  onNavigate: (view: MobileView) => void;
  activeContact: Contact | null;
  onClearActiveChat: () => void;
  onOpenMobileNav: () => void;
  twilioConnectionStatus: boolean | null; // Nuevo prop para el estado de conexión de Twilio
}

const MobileHeader: React.FC<MobileHeaderProps> = ({
  currentView,
  onNavigate,
  activeContact,
  onClearActiveChat,
  onOpenMobileNav,
  twilioConnectionStatus, // Usar el nuevo prop
}) => {
  const { isDark } = useAppearance();

  let title = '';
  let showBackButton = false;

  switch (currentView) {
    case MobileView.CHATS:
      title = 'Chats';
      break;
    case MobileView.CHAT_WINDOW:
      title = activeContact?.name || 'Chat';
      showBackButton = true;
      break;
    case MobileView.SETTINGS:
      title = 'Configuración';
      showBackButton = true;
      break;
    case MobileView.AUTOMATIONS:
      title = 'Automatizaciones IA';
      showBackButton = true;
      break;
    case MobileView.ADMIN:
      title = 'Panel Admin';
      showBackButton = true;
      break;
    case MobileView.DASHBOARD:
      title = 'Panel de Control';
      showBackButton = true;
      break;
  }

  const handleBackButtonClick = () => {
    if (currentView === MobileView.CHAT_WINDOW) {
      onClearActiveChat();
    } else {
      onNavigate(MobileView.CHATS); 
    }
  };

  return (
    <div className={`md:hidden flex items-center justify-between p-3 h-16 bg-bg-header text-text-header border-b border-border-color z-40`}>
      {showBackButton ? (
        <button
          onClick={handleBackButtonClick}
          className="p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          aria-label="Volver"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
      ) : (
        <button
          onClick={onOpenMobileNav}
          className="p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
          aria-label="Menú"
        >
          <Menu className="h-6 w-6" />
        </button>
      )}
      <h1 className="text-xl font-semibold flex-1 text-center">{title}</h1>
      {/* Muestra el estado de conexión compacto en la cabecera móvil */}
      <div className="w-10 flex justify-end items-center">
        <TwilioConnectionStatus isConnected={twilioConnectionStatus} compact={true} />
      </div>
    </div>
  );
};

export default MobileHeader;
