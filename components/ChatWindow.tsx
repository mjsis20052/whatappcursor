// components/ChatWindow.tsx
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Message, Contact, TwilioConfig, AutomationRule, MessageStatus, TransactionType } from '../types';
import { groupMessagesByDate, formatTime, formatDateTime } from '../utils/dateUtils';
import MessageBubble from './MessageBubble';
import { Send, Plus, X } from 'lucide-react';
import { useAppearance } from '../hooks/useAppearance';
import { useToast } from './Toaster';
import LoadingSpinner from './LoadingSpinner';
import { generateAIResponse } from '../services/geminiService';
import Modal from './Modal';
import { v4 as uuid } from 'uuid'; // Importar uuid
// FIX: Import Content from @google/genai
import { Content } from "@google/genai";

interface ChatWindowProps {
  activeContact: Contact | null;
  messages: Message[];
  onSendMessage: (contactId: string, text: string, isIncoming: boolean) => Promise<boolean>;
  onSetMessageStatus: (messageId: string, status: MessageStatus) => void;
  twilioConfig: TwilioConfig; // Para verificar si la configuración de Twilio está completa
  automationRules: AutomationRule[];
  isAutoReplyEnabled: boolean;
  onClearActiveChat: () => void;
  onReceiveMessage: (contactId: string, text: string) => Promise<void>;
  isMobile: boolean;
  onAddTransaction: (newTransaction: {
    id: string;
    contactId: string;
    type: TransactionType;
    amount: number;
    date: string;
    description: string;
  }) => void;
}

// Subcomponente para añadir transacción
interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact: Contact;
  onAddTransaction: ChatWindowProps['onAddTransaction'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({ isOpen, onClose, contact, onAddTransaction, addToast }) => {
  const [type, setType] = useState<TransactionType>(TransactionType.INGRESO);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      addToast('El monto debe ser un número positivo.', 'error');
      return;
    }

    setLoading(true);
    const newTransaction = {
      id: Date.now().toString(),
      contactId: contact.id,
      type: type,
      amount: parsedAmount,
      date: new Date().toISOString(),
      description: description.trim() || `${type === TransactionType.INGRESO ? 'Ingreso' : 'Retiro'} para ${contact.name}`,
    };
    onAddTransaction(newTransaction);
    addToast('Transacción añadida con éxito.', 'success');
    setLoading(false);
    onClose();
    // Reset form
    setType(TransactionType.INGRESO);
    setAmount('');
    setDescription('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Añadir Transacción para ${contact.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="transactionType" className="block text-sm font-medium text-text-secondary">
            Tipo de Transacción
          </label>
          <select
            id="transactionType"
            value={type}
            onChange={(e) => setType(e.target.value as TransactionType)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          >
            <option value={TransactionType.INGRESO}>Ingreso</option>
            <option value={TransactionType.RETIRO}>Retiro</option>
          </select>
        </div>
        <div>
          <label htmlFor="transactionAmount" className="block text-sm font-medium text-text-secondary">
            Monto
          </label>
          <input
            type="number"
            id="transactionAmount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            step="0.01"
            min="0.01"
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="transactionDescription" className="block text-sm font-medium text-text-secondary">
            Descripción (Opcional)
          </label>
          <input
            type="text"
            id="transactionDescription"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
        <div className="flex justify-end space-x-2 mt-4">
          <button
            type="button"
            onClick={onClose}
            className={`inline-flex justify-center py-2 px-4 border border-border-panel shadow-sm text-sm font-medium rounded-md text-text-primary bg-bg-input hover:bg-bg-list-item-hover panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={loading}
          >
            {loading ? <LoadingSpinner /> : 'Añadir Transacción'}
          </button>
        </div>
      </form>
    </Modal>
  );
};


const ChatWindow: React.FC<ChatWindowProps> = ({
  activeContact,
  messages,
  onSendMessage,
  onSetMessageStatus,
  twilioConfig,
  automationRules,
  isAutoReplyEnabled,
  onClearActiveChat,
  onReceiveMessage,
  isMobile,
  onAddTransaction,
}) => {
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiResponding, setAiResponding] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  const { addToast } = useToast();
  const { colorTheme, borderStyle, isDark } = useAppearance();
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Filter messages for the active contact and group them by date
  const filteredAndGroupedMessages = useMemo(() => {
    if (!activeContact) return [];
    const contactMessages = messages
      .filter((msg) => msg.contactId === activeContact.id)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    return groupMessagesByDate(contactMessages);
  }, [activeContact, messages]);

  // Scroll to the bottom when messages update
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [filteredAndGroupedMessages]);

  if (!activeContact) {
    return (
      <div className="flex-1 flex items-center justify-center bg-bg-chat-window text-text-secondary">
        <p>Selecciona un chat para empezar a conversar.</p>
      </div>
    );
  }

  const isTwilioConfigComplete =
    twilioConfig.accountSid && twilioConfig.authToken && twilioConfig.whatsappFromNumber;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (messageInput.trim() === '' || sending) return;

    const messageText = messageInput.trim();
    setMessageInput('');
    setSending(true);

    if (!isTwilioConfigComplete) {
      addToast('Configuración de Twilio incompleta. No se puede enviar el mensaje.', 'error');
      setSending(false);
      return;
    }

    try {
      // Primero, envía el mensaje del usuario (esto actualizará 'messages' en App.tsx)
      const messageSentSuccess = await onSendMessage(activeContact.id, messageText, false);
      
      if (messageSentSuccess) {
        addToast('Mensaje enviado.', 'success');
        
        // Después de enviar, verifica las reglas de automatización o respuesta de IA
        const matchedRule = automationRules.find((rule) =>
          messageText.toLowerCase().includes(rule.keyword.toLowerCase()),
        );

        if (matchedRule) {
          setAiResponding(true);
          // Simula el retardo de respuesta de la IA
          await new Promise((resolve) => setTimeout(resolve, 1500));
          await onReceiveMessage(activeContact.id, matchedRule.response);
          addToast('Respuesta automática enviada.', 'info');
          setAiResponding(false);
        } else if (isAutoReplyEnabled) {
          setAiResponding(true);
          await new Promise((resolve) => setTimeout(resolve, 2000)); // Simula "pensamiento" de la IA

          // Construir el historial de chat para Gemini
          // `messages` prop debe ya contener el último mensaje del usuario debido a la actualización en App.tsx.
          const contactMessagesForAI = messages
            .filter((msg) => msg.contactId === activeContact.id)
            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
          
          // Limitar a un número razonable de mensajes recientes para el contexto (ej. últimos 10 mensajes)
          const recentMessages = contactMessagesForAI.slice(-10); // Limitar a los últimos 10 mensajes

          const geminiChatContents: Content[] = recentMessages.map((msg) => ({
            role: msg.isIncoming ? 'model' : 'user', 
            parts: [{ text: msg.text }],
          }));
          
          const aiResponse = await generateAIResponse(geminiChatContents);
          await onReceiveMessage(activeContact.id, aiResponse);
          addToast('Respuesta de IA generada.', 'info');
          setAiResponding(false);
        }
      } else {
        addToast('Fallo al enviar el mensaje.', 'error');
      }
    } catch (error) {
      console.error('Error al enviar mensaje o procesar IA:', error);
      addToast(`Error: ${error instanceof Error ? error.message : String(error)}`, 'error');
    } finally {
      setSending(false);
    }
  };

  const hasBalance = typeof activeContact.balance === 'number';
  const balanceColorClass = hasBalance
    ? activeContact.balance >= 0
      ? 'text-green-500'
      : 'text-red-500'
    : 'text-text-secondary';

  return (
    <div className={`flex-1 flex flex-col bg-bg-chat-window ${isMobile ? 'pb-16' : ''}`}>
      {/* Chat Header */}
      <div className="flex items-center justify-between p-3 h-16 bg-bg-header text-text-header border-b border-border-color">
        {isMobile && (
          <button
            onClick={onClearActiveChat}
            className="p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors mr-2"
            aria-label="Volver a chats"
          >
            <X className="h-6 w-6" />
          </button>
        )}
        <div className="flex items-center flex-1 min-w-0">
          <img
            src={activeContact.avatar}
            alt={activeContact.name}
            className="h-10 w-10 rounded-full mr-3 object-cover"
          />
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold truncate">{activeContact.name}</h3>
            {hasBalance && (
              <p className={`text-sm ${balanceColorClass}`}>
                Saldo: ${activeContact.balance?.toFixed(2) || 'N/A'}
              </p>
            )}
            {activeContact.lastActivity && (
              <p className="text-xs text-text-header-secondary truncate">
                Últ. Actividad: {formatDateTime(activeContact.lastActivity)}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowTransactionModal(true)}
          className="ml-auto p-2 rounded-full text-text-header hover:bg-white hover:bg-opacity-20 transition-colors"
          aria-label="Añadir Transacción"
          title="Añadir Transacción"
        >
          <Plus className="h-6 w-6" />
        </button>
      </div>

      {/* Chat Messages */}
      <div className={`flex-1 overflow-y-auto p-4 ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
        {filteredAndGroupedMessages.map((group, index) => (
          <div key={index} className="mb-4">
            <div className="text-center my-4">
              <span className="inline-block px-3 py-1 rounded-full bg-bg-date-bubble text-text-date-bubble text-xs font-semibold">
                {group.date}
              </span>
            </div>
            {group.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </div>
        ))}
        {aiResponding && (
          <div className="flex justify-start mb-2">
            <div className={`relative max-w-xs lg:max-w-md p-2 shadow-md rounded-br-lg bg-bg-bubble-received text-text-bubble-received message-bubble border-style-${borderStyle}`}>
              <LoadingSpinner />
              <p className="text-xs text-text-secondary mt-1">IA escribiendo...</p>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 bg-bg-chat-input border-t border-border-color">
        <form onSubmit={handleSendMessage} className="flex space-x-2">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Escribe un mensaje..."
            className={`flex-1 p-3 rounded-lg border border-border-color focus:outline-none focus:ring-2 focus:ring-color-primary focus:border-color-primary bg-bg-input text-text-primary placeholder-text-secondary ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={sending}
          />
          <button
            type="submit"
            className={`p-3 rounded-lg bg-color-primary text-white hover:bg-color-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={sending || !isTwilioConfigComplete}
            aria-label="Enviar mensaje"
          >
            {sending ? <LoadingSpinner /> : <Send className="h-6 w-6" />}
          </button>
        </form>
        {!isTwilioConfigComplete && (
          <p className="text-red-500 text-xs mt-2 text-center">
            Configuración de Twilio incompleta. Ve a Configuración para completarla.
          </p>
        )}
      </div>

      {activeContact && (
        <AddTransactionModal
          isOpen={showTransactionModal}
          onClose={() => setShowTransactionModal(false)}
          contact={activeContact}
          onAddTransaction={onAddTransaction}
          addToast={addToast}
        />
      )}
    </div>
  );
};

export default ChatWindow;