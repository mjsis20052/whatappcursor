// components/AutomationPanel.tsx
import React, { useState, useEffect } from 'react';
import { AutomationRule } from '../types';
import { getAutomationRules, setAutomationRules } from '../utils/localStorageUtils';
import { testGeminiConnection } from '../services/geminiService';
import { useToast } from './Toaster';
import { PlusCircle, Trash2, Edit2, Save, XCircle } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import { useAppearance } from '../hooks/useAppearance'; // Importar useAppearance

interface AutomationPanelProps {
  isAutoReplyEnabled: boolean;
  toggleAutoReply: () => void;
  onClose?: () => void; // Para cerrar el modal/panel lateral
  isModal: boolean; // Nuevo prop para distinguir si es modal o vista de pantalla completa
}

const AutomationPanel: React.FC<AutomationPanelProps> = ({
  isAutoReplyEnabled,
  toggleAutoReply,
  onClose,
  isModal,
}) => {
  const [rules, setRules] = useState<AutomationRule[]>(
    getAutomationRules() || [],
  );
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [newKeyword, setNewKeyword] = useState('');
  const [newResponse, setNewResponse] = useState('');
  const [geminiStatus, setGeminiStatus] = useState<'not_checked' | 'checking' | 'connected' | 'disconnected'>(
    'not_checked',
  );
  const { addToast } = useToast();
  const { isDark, borderStyle } = useAppearance(); // Obtener isDark y borderStyle

  useEffect(() => {
    setAutomationRules(rules);
  }, [rules]);

  // Verificar el estado de la API KEY de Gemini al montar
  useEffect(() => {
    // Check if API_KEY is present in process.env initially
    if (process.env.API_KEY) {
      setGeminiStatus('not_checked'); // Poner en estado de no comprobado inicialmente
    } else {
      setGeminiStatus('disconnected'); // Si no hay clave, directamente desconectado
    }
    // Also, if we are in AI Studio environment, check key selection
    if ((window as any).aistudio?.hasSelectedApiKey) {
      (async () => {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (hasKey) {
          // If key is selected in AI Studio, try to test connection
          handleTestGeminiConnection();
        } else {
          setGeminiStatus('disconnected');
        }
      })();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps


  const handleAddRule = () => {
    if (newKeyword.trim() === '' || newResponse.trim() === '') {
      addToast('La palabra clave y la respuesta no pueden estar vacías.', 'error');
      return;
    }
    const newRule: AutomationRule = {
      id: Date.now().toString(),
      keyword: newKeyword.trim(),
      response: newResponse.trim(),
    };
    setRules((prev) => [...prev, newRule]);
    setNewKeyword('');
    setNewResponse('');
    addToast('Regla de automatización añadida.', 'success');
    // onClose?.(); // Decidir si cerrar el panel después de añadir una regla
  };

  const handleDeleteRule = (id: string) => {
    setRules((prev) => prev.filter((rule) => rule.id !== id));
    addToast('Regla de automatización eliminada.', 'info');
  };

  const handleEditRule = (id: string) => {
    setEditingRuleId(id);
    const ruleToEdit = rules.find((rule) => rule.id === id);
    if (ruleToEdit) {
      setNewKeyword(ruleToEdit.keyword);
      setNewResponse(ruleToEdit.response);
    }
  };

  const handleSaveEditedRule = () => {
    if (newKeyword.trim() === '' || newResponse.trim() === '') {
      addToast('La palabra clave y la respuesta no pueden estar vacías.', 'error');
      return;
    }
    setRules((prev) =>
      prev.map((rule) =>
        rule.id === editingRuleId
          ? { ...rule, keyword: newKeyword.trim(), response: newResponse.trim() }
          : rule,
      ),
    );
    setEditingRuleId(null);
    setNewKeyword('');
    setNewResponse('');
    addToast('Regla de automatización actualizada.', 'success');
    // onClose?.(); // Decidir si cerrar el panel después de guardar la edición
  };

  const handleCancelEdit = () => {
    setEditingRuleId(null);
    setNewKeyword('');
    setNewResponse('');
  };

  const handleTestGeminiConnection = async () => {
    setGeminiStatus('checking');
    let shouldOpenSelectKey = false;
    if (!(window as any).aistudio?.hasSelectedApiKey) {
        // In a local environment, assume the key is in process.env
        // or if window.aistudio does not exist, then we cannot use openSelectKey
        console.warn("window.aistudio.hasSelectedApiKey not available. Assuming local environment or not AI Studio.");
    } else {
        // For AI Studio, if not selected, ask the user to do so.
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        if (!hasKey) {
            addToast("Por favor, selecciona tu clave API de Gemini.", "info");
            shouldOpenSelectKey = true; // Flag to open after displaying toast
        }
    }
    
    try {
        if (shouldOpenSelectKey) {
            await (window as any).aistudio.openSelectKey();
            // Assume selection was successful after opening the dialog
            // to prevent a race condition with hasSelectedApiKey.
        }

        const result = await testGeminiConnection();
        if (result.success) {
            setGeminiStatus('connected');
            addToast(result.message, 'success');
        } else {
            setGeminiStatus('disconnected');
            addToast(result.message, 'error');
            // If the error is "Requested entity was not found.", reset the state and ask to select key.
            if (result.message.includes("Requested entity was not found.") && (window as any).aistudio?.openSelectKey) {
                 addToast("La clave API parece inválida. Por favor, selecciona tu clave API de Gemini nuevamente.", "error");
                 await (window as any).aistudio.openSelectKey();
            }
        }
    } catch (error) {
        setGeminiStatus('disconnected');
        addToast(`Error al probar conexión con Gemini: ${error instanceof Error ? error.message : String(error)}`, 'error');
    }
  };

  const geminiStatusClass =
    geminiStatus === 'connected'
      ? 'bg-bg-status-success text-text-status-success'
      : geminiStatus === 'disconnected'
      ? 'bg-bg-status-error text-text-status-error'
      : 'bg-bg-status-info text-text-status-info';

  const geminiStatusText =
    geminiStatus === 'connected'
      ? '✅ Conectado'
      : geminiStatus === 'disconnected'
      ? '❌ Desconectado'
      : '🟡 No Verificado / Pendiente';

  return (
    <div className={`p-4 bg-bg-panel text-text-primary ${isModal ? 'rounded-lg shadow-md' : 'h-full w-full'}`}>
      <h3 className="text-xl font-bold mb-4">Automatizaciones con IA</h3>

      <div className="mb-6 pb-4 border-b border-border-panel">
        <label htmlFor="autoReplyToggle" className="flex items-center cursor-pointer">
          <div className="relative">
            <input
              type="checkbox"
              id="autoReplyToggle"
              className="sr-only"
              checked={isAutoReplyEnabled}
              onChange={toggleAutoReply}
            />
            <div
              className={`block w-14 h-8 rounded-full ${
                isAutoReplyEnabled ? 'bg-color-primary' : 'bg-border-color'
              }`}
            ></div>
            <div
              className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${
                isAutoReplyEnabled ? 'translate-x-full' : 'translate-x-0'
              }`}
            ></div>
          </div>
          <div className="ml-3 text-text-secondary font-medium">
            Modo de Respuesta Automática (IA)
          </div>
        </label>
        <p className="text-sm text-text-secondary mt-2">
          Cuando está activo, los mensajes entrantes pueden activar una respuesta de IA si no hay una regla de palabra clave.
        </p>
      </div>

      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-2">Conexión Google Gemini API</h4>
        <p className="text-sm text-text-secondary mb-2">
            La clave API de Gemini se espera que esté disponible en <code>process.env.API_KEY</code>.
            Si estás usando AI Studio, selecciona tu clave haciendo clic en el botón.
        </p>
        <div className="flex items-center space-x-4">
          <button
            onClick={handleTestGeminiConnection}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={geminiStatus === 'checking'}
          >
            {geminiStatus === 'checking' ? <LoadingSpinner /> : 'Probar Conexión IA'}
          </button>
          <span className={`px-3 py-1 text-sm rounded-full ${geminiStatusClass}`}>
            {geminiStatusText}
          </span>
        </div>
        {geminiStatus === 'disconnected' && !process.env.API_KEY && (window as any).aistudio?.hasSelectedApiKey === undefined ? (
            <p className="text-text-status-error text-sm mt-2">
                <strong>Atención:</strong> No se detectó ninguna clave API de Gemini. Asegúrate de que <code>process.env.API_KEY</code> esté configurada.
                Si estás en AI Studio, por favor, haz clic en "Probar Conexión IA" para seleccionar una clave.
                <br/>
                Para gestionar tu clave API y obtener información de facturación, visita:{' '}
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-text-link hover:underline">
                    ai.google.dev/gemini-api/docs/billing
                </a>
            </p>
        ) : geminiStatus === 'disconnected' && (window as any).aistudio?.hasSelectedApiKey !== undefined ? (
            <p className="text-text-status-error text-sm mt-2">
                <strong>Atención:</strong> No se ha seleccionado una clave API de Gemini. Haz clic en "Probar Conexión IA" para seleccionar una.
                <br/>
                Para gestionar tu clave API y obtener información de facturación, visita:{' '}
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-text-link hover:underline">
                    ai.google.dev/gemini-api/docs/billing
                </a>
            </p>
        ) : null}
      </div>

      <div className="mb-6">
        <h4 className="text-lg font-semibold mb-2">Reglas de Respuesta por Palabra Clave</h4>
        <p className="text-sm text-text-secondary mb-3">
          Configura respuestas predefinidas que se activarán cuando se detecte una palabra clave en un mensaje entrante.
        </p>
        <div className="space-y-3">
          {rules.length === 0 && (
            <p className="p-4 text-center text-text-secondary">No hay reglas de automatización configuradas.</p>
          )}
          {rules.map((rule) => (
            <div
              key={rule.id}
              className={`flex items-center p-3 bg-bg-list-item-hover rounded-md border border-border-panel ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            >
              {editingRuleId === rule.id ? (
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2 mr-4">
                  <input
                    type="text"
                    value={newKeyword}
                    onChange={(e) => setNewKeyword(e.target.value)}
                    className={`block w-full rounded-md border-border-color shadow-sm text-sm bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
                    placeholder="Palabra clave"
                  />
                  <input
                    type="text"
                    value={newResponse}
                    onChange={(e) => setNewResponse(e.target.value)}
                    className={`block w-full rounded-md border-border-color shadow-sm text-sm bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
                    placeholder="Respuesta"
                  />
                </div>
              ) : (
                <div className="flex-1">
                  <p className="font-medium text-sm text-text-primary">
                    <span className="font-bold">Palabra clave:</span> {rule.keyword}
                  </p>
                  <p className="text-sm text-text-secondary">
                    <span className="font-bold">Respuesta:</span> {rule.response}
                  </p>
                </div>
              )}
              <div className="flex space-x-2 ml-auto">
                {editingRuleId === rule.id ? (
                  <>
                    <button
                      onClick={handleSaveEditedRule}
                      className="p-1 rounded-full text-green-600 hover:bg-green-100 dark:hover:bg-green-800"
                      aria-label="Guardar regla"
                    >
                      <Save className="h-5 w-5" />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-1 rounded-full text-red-600 hover:bg-red-100 dark:hover:bg-red-800"
                      aria-label="Cancelar edición"
                    >
                      <XCircle className="h-5 w-5" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleEditRule(rule.id)}
                      className="p-1 rounded-full text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-800"
                      aria-label="Editar regla"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="p-1 rounded-full text-red-600 hover:bg-red-100 dark:hover:bg-red-800"
                      aria-label="Eliminar regla"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className={`mt-6 p-4 border border-dashed border-border-panel rounded-md bg-bg-list-item-hover ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}>
          <h5 className="font-semibold mb-2">Añadir Nueva Regla</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Palabra clave (ej. 'horario')"
              value={newKeyword}
              onChange={(e) => setNewKeyword(e.target.value)}
              className={`block w-full rounded-md border-border-color shadow-sm text-sm bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            />
            <input
              type="text"
              placeholder="Respuesta (ej. 'Nuestro horario es de L-V de 9 a 18.')"
              value={newResponse}
              onChange={(e) => setNewResponse(e.target.value)}
              className={`block w-full rounded-md border-border-color shadow-sm text-sm bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            />
          </div>
          <button
            onClick={handleAddRule}
            className={`mt-4 w-full flex items-center justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            <PlusCircle className="h-5 w-5 mr-2" /> Añadir Regla
          </button>
        </div>
      </div>
    </div>
  );
};

export default AutomationPanel;