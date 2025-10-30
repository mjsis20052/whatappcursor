// components/TwilioConnectionStatus.tsx
import React from 'react';
import { CheckCircle2, XCircle, Info } from 'lucide-react';
import { useAppearance } from '../hooks/useAppearance';

interface TwilioConnectionStatusProps {
  isConnected: boolean | null;
  compact?: boolean; // Nuevo prop para un modo más compacto (ej. solo icono)
}

const TwilioConnectionStatus: React.FC<TwilioConnectionStatusProps> = ({ isConnected, compact = false }) => {
  const { isDark } = useAppearance();

  const iconBgColorClass = isConnected === true
    ? 'bg-green-600' // Icono verde para conectado
    : isConnected === false
    ? 'bg-red-600'   // Icono rojo para desconectado
    : 'bg-blue-600'; // Icono azul/info para no verificado

  const textBgClass = isConnected === true
    ? 'bg-bg-status-success'
    : isConnected === false
    ? 'bg-bg-status-error'
    : 'bg-bg-status-info';

  const textColorClass = isConnected === true
    ? 'text-text-status-success'
    : isConnected === false
    ? 'text-text-status-error'
    : 'text-text-status-info';


  const Icon = isConnected === true
    ? CheckCircle2
    : isConnected === false
    ? XCircle
    : Info;

  if (compact) {
    return (
      <div className="flex items-center" aria-label={`Twilio: ${isConnected === true ? 'Conectado' : isConnected === false ? 'Desconectado' : 'No Verificado'}`}>
        <Icon className={`h-5 w-5 ${iconBgColorClass} text-white rounded-full p-0.5`} />
      </div>
    );
  }

  return (
    <div className={`flex items-center px-2 py-1 rounded-md text-sm font-medium ${textBgClass} ${textColorClass}`} role="status">
      <Icon className={`h-4 w-4 mr-2 ${iconBgColorClass} text-white rounded-full p-0.5`} />
      <span>Twilio: {isConnected === true ? 'Conectado' : isConnected === false ? 'Desconectado' : 'No Verificado'}</span>
    </div>
  );
};

export default TwilioConnectionStatus;
