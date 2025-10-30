// components/SettingsPanel.tsx
import React, { useState, useEffect } from 'react';
import { TwilioConfig } from '../types';
// Eliminadas las importaciones de getTwilioConfig, setTwilioConfig de localStorageUtils
// Ahora App.tsx es responsable de gestionar el estado global y persistencia.
import { checkTwilioConnection } from '../services/twilioService'; // Todavía se usa para la verificación local
import { useToast } from './Toaster';
import LoadingSpinner from './LoadingSpinner';
import { useAppearance } from '../hooks/useAppearance';

interface SettingsPanelProps {
  onClose?: () => void;
  isModal: boolean;
  twilioConfig: TwilioConfig; // Recibe la configuración de Twilio como prop
  onSave: (config: TwilioConfig) => void; // Función para guardar la configuración en App.tsx
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ onClose, isModal, twilioConfig, onSave }) => {
  const [localConfig, setLocalConfig] = useState<TwilioConfig>(twilioConfig); // Estado local para el formulario
  const [isConnected, setIsConnected] = useState<boolean | null>(null); // Estado local de conexión para feedback inmediato
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();
  const { isDark, borderStyle } = useAppearance();

  // Sincronizar el estado local del formulario con la prop `twilioConfig` cuando esta cambie
  useEffect(() => {
    setLocalConfig(twilioConfig);
    // Verificar conexión al cargar el panel si la prop twilioConfig está completa
    if (twilioConfig.accountSid && twilioConfig.authToken && twilioConfig.whatsappFromNumber) {
      handleCheckConnection(twilioConfig);
    } else {
      setIsConnected(false); // Si la configuración de la prop está incompleta, marcar como desconectado
    }
  }, [twilioConfig]); // Ejecutar cuando la prop twilioConfig cambia

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalConfig({ ...localConfig, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    onSave(localConfig); // Llama a la función onSave de App.tsx para actualizar el estado global y localStorage
    // El App.tsx se encargará de actualizar el estado global de conexión y mostrar el toast para esa parte.
    // Aquí podemos dar un feedback inmediato de guardado.
    addToast('Configuración de Twilio guardada localmente.', 'success'); // Nuevo toast para guardar localmente
    // No cerramos el modal/panel aquí para que el usuario pueda ver el estado de verificación actualizado.
    // onClose?.(); // Cierra el panel si se proporciona la función, podríamos comentarlo si queremos que se quede abierto para ver el estado de verificación.
  };

  const handleCheckConnection = async (currentConfig: TwilioConfig) => {
    setLoading(true);
    const success = await checkTwilioConnection(currentConfig);
    setIsConnected(success);
    setLoading(false);
    if (success) {
      addToast('Verificación local de Twilio: ✅ Conectado', 'info'); // Toast de verificación local
    } else {
      addToast('Verificación local de Twilio: ❌ Desconectado', 'error');
    }
  };

  const handleClear = () => {
    const default_config = { accountSid: '', authToken: '', whatsappFromNumber: '' };
    setLocalConfig(default_config);
    onSave(default_config); // Llama a la función onSave de App.tsx para limpiar y actualizar globalmente
    setIsConnected(false); // Limpiar el estado de conexión local también
    addToast('Configuración de Twilio limpiada.', 'info');
  };

  const connectionStatusClass =
    isConnected === true
      ? 'bg-bg-status-success text-text-status-success'
      : isConnected === false
      ? 'bg-bg-status-error text-text-status-error'
      : 'bg-bg-status-info text-text-status-info';

  return (
    <div className={`p-4 bg-bg-panel text-text-primary ${isModal ? 'rounded-lg shadow-md' : 'h-full w-full'}`}>
      <h3 className="text-xl font-bold mb-4">Configuración de Twilio</h3>
      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label htmlFor="accountSid" className="block text-sm font-medium text-text-secondary">
            Account SID
          </label>
          <input
            type="text"
            id="accountSid"
            name="accountSid"
            value={localConfig.accountSid}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="authToken" className="block text-sm font-medium text-text-secondary">
            Auth Token
          </label>
          <input
            type="password"
            id="authToken"
            name="authToken"
            value={localConfig.authToken}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="whatsappFromNumber" className="block text-sm font-medium text-text-secondary">
            WhatsApp From Number (ej. +1234567890)
          </label>
          <input
            type="text"
            id="whatsappFromNumber"
            name="whatsappFromNumber"
            value={localConfig.whatsappFromNumber}
            onChange={handleChange}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>

        <div className="flex items-center space-x-4">
          <button
            type="submit"
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            Guardar Configuración
          </button>
          <button
            type="button"
            onClick={handleClear}
            className={`inline-flex justify-center py-2 px-4 border border-border-panel shadow-sm text-sm font-medium rounded-md text-text-primary bg-bg-input hover:bg-bg-list-item-hover panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            Limpiar
          </button>
        </div>
      </form>

      {/* Este estado de conexión es para el feedback LOCAL en el panel, no el global del header */}
      <div className={`mt-6 p-3 rounded-md flex items-center justify-center ${connectionStatusClass}`}>
        {loading ? (
          <LoadingSpinner />
        ) : (
          <p className="font-medium text-sm">
            Estado de Conexión Local: {isConnected === true ? '✅ Conectado' : isConnected === false ? '❌ Desconectado' : '🟡 No Verificado'}
          </p>
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
