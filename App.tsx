// App.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { v4 as uuid } from 'uuid';
import { ToastProvider, useToast } from './components/Toaster';

import Sidebar from './components/Sidebar';
import MobileHeader from './components/MobileHeader';
import ChatWindow from './components/ChatWindow';
import SettingsPanel from './components/SettingsPanel';
import AutomationPanel from './components/AutomationPanel';
import AdminPanel from './components/AdminPanel';
import AppearanceSettings from './components/AppearanceSettings';
import DashboardPanel from './components/DashboardPanel';
import MobileNavBar from './components/MobileNavBar';
import MobileNavMenu from './components/MobileNavMenu';
import {
  TwilioConfig,
  Message,
  Contact,
  AutomationRule,
  MessageStatus,
  MobileView,
  Lead,
  LeadStatus,
  Transaction,
  TransactionType,
} from './types';
import {
  DEFAULT_TWILIO_CONFIG,
  MOCK_CONTACTS,
  DEFAULT_AUTOMATION_RULES,
  MOCK_MESSAGES,
  MOCK_LEADS,
  MOCK_TRANSACTIONS,
} from './constants';
import {
  getTwilioConfig,
  setTwilioConfigInLocalStorage, // Renombrado
  getAutomationRules,
  setAutomationRules,
  getMessages,
  setMessages,
  getLeads,
  setLeads,
  getTransactions,
  setTransactions,
  getContacts,
  setContacts,
} from './utils/localStorageUtils';
import { sendMessage as sendTwilioMessage, checkTwilioConnection, fetchConversation } from './services/twilioService'; // Importar checkTwilioConnection
import { Content } from '@google/genai';
import { useAppearance } from './hooks/useAppearance';
import Modal from './components/Modal';
import { Plus } from 'lucide-react';

// Define el componente interno que contendrá la lógica principal de la aplicación
const AppInternal: React.FC = () => {
  // Estado de twilioConfig centralizado y su estado de conexión
  const [twilioConfig, setTwilioConfig] = useState<TwilioConfig>(getTwilioConfig() || DEFAULT_TWILIO_CONFIG);
  const [twilioConnectionStatus, setTwilioConnectionStatus] = useState<boolean | null>(null); // Nuevo estado de conexión de Twilio

  const [contacts, setLocalContacts] = useState<Contact[]>(MOCK_CONTACTS);
  const [messages, setLocalMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [automationRules, setLocalAutomationRules] = useState<AutomationRule[]>(DEFAULT_AUTOMATION_RULES);
  const [leads, setLocalLeads] = useState<Lead[]>(MOCK_LEADS);
  const [transactions, setLocalTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);
  const [isAutoReplyEnabled, setIsAutoReplyEnabled] = useState<boolean>(false);
  const [activeContact, setActiveContact] = useState<Contact | null>(null);
  const [currentMobileView, setCurrentMobileView] = useState<MobileView>(MobileView.CHATS);
  const [isMobile, setIsMobile] = useState<boolean>(window.innerWidth < 768);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null);
  const [showAddContactModal, setShowAddContactModal] = useState<boolean>(false);
  const [newContactName, setNewContactName] = useState<string>('');
  const [newContactPhone, setNewContactPhone] = useState<string>('');
  const [newContactAvatar, setNewContactAvatar] = useState<string>('https://picsum.photos/100/100?random=5');

  const { addToast } = useToast();
  const { colorTheme, borderStyle, isDark } = useAppearance();

  // Cargar datos iniciales de localStorage y establecer estado de conexión Twilio (al inicio de la app)
  useEffect(() => {
    // twilioConfig ya se inicializa con getTwilioConfig()
    // Solo se chequea la conexión si la configuración parece completa
    if (twilioConfig.accountSid && twilioConfig.authToken && twilioConfig.whatsappFromNumber) {
      checkTwilioConnection(twilioConfig).then(status => {
        setTwilioConnectionStatus(status);
        // Los toasts de conexión inicial se gestionan aquí.
        // Los toasts de cambios posteriores se gestionan en el useEffect de `twilioConfig`.
        if (status) addToast('Twilio: ✅ Conectado.', 'success');
        else addToast('Twilio: ❌ Desconectado. Revisa la configuración.', 'error');
      });
    } else {
      setTwilioConnectionStatus(false); // Incompleta se considera desconectado
      addToast('Twilio: Configuración incompleta. Ve a Configuración.', 'error');
    }

    const storedAutomationRules = getAutomationRules();
    if (storedAutomationRules && storedAutomationRules.length > 0) {
      setLocalAutomationRules(storedAutomationRules);
    }

    const storedMessages = getMessages();
    if (storedMessages && storedMessages.length > 0) {
      setLocalMessages(storedMessages);
    }

    const storedLeads = getLeads();
    if (storedLeads && storedLeads.length > 0) {
      setLocalLeads(storedLeads);
    }

    const storedTransactions = getTransactions();
    if (storedTransactions && storedTransactions.length > 0) {
      setLocalTransactions(storedTransactions);
    }

    const storedContacts = getContacts();
    if (storedContacts && storedContacts.length > 0) {
      setLocalContacts(storedContacts);
    } else {
      setLocalContacts(MOCK_CONTACTS);
      setContacts(MOCK_CONTACTS);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps // Dependencia inicial `twilioConfig` ya se ha capturado del `useState`

  // Guardar twilioConfig en localStorage y recalcular estado de conexión cuando twilioConfig cambie
  useEffect(() => {
    setTwilioConfigInLocalStorage(twilioConfig);
    // Este efecto también recalcula el estado de conexión de Twilio
    if (twilioConfig.accountSid && twilioConfig.authToken && twilioConfig.whatsappFromNumber) {
      checkTwilioConnection(twilioConfig).then(status => {
        setTwilioConnectionStatus(status);
        if (status) addToast('Twilio: ✅ Conectado.', 'success');
        else addToast('Twilio: ❌ Desconectado. Revisa la configuración.', 'error');
      });
    } else {
      setTwilioConnectionStatus(false);
      addToast('Twilio: Configuración incompleta. Ve a Configuración.', 'error');
    }
  }, [twilioConfig, addToast]); // Dependencia twilioConfig para guardar y re-verificar

  useEffect(() => {
    setAutomationRules(automationRules);
  }, [automationRules]);

  useEffect(() => {
    setMessages(messages);
  }, [messages]);

  useEffect(() => {
    setLeads(leads);
  }, [leads]);

  useEffect(() => {
    setTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    setContacts(contacts);
  }, [contacts]);

  // Manejar el caso si la vista de Apariencia se carga de alguna manera
  useEffect(() => {
    if (currentMobileView === MobileView.APPEARANCE) {
      setCurrentMobileView(MobileView.CHATS);
      addToast('La vista de Apariencia está temporalmente deshabilitada.', 'info');
    }
  }, [currentMobileView, addToast]);


  // Manejar redimensionamiento de ventana para vista móvil
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      // Cerrar el menú móvil si se cambia a desktop
      if (window.innerWidth >= 768 && isMobileNavOpen) {
        setIsMobileNavOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMobileNavOpen]);

  // Lógica del prompt de instalación PWA
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      // Guardar el evento para que se pueda disparar más tarde
      setDeferredPrompt(e);
      console.log('beforeinstallprompt event fired.');

      // Mostrar un toast para invitar al usuario a instalar la PWA
      addToast(
        <div className="flex flex-col items-start">
          <p className="mb-2">¿Te gustaría instalar "redganadora.net" en tu dispositivo para un acceso rápido?</p>
          <button
            onClick={() => {
              if (deferredPrompt) {
                // @ts-ignore: deferredPrompt tiene un método prompt()
                deferredPrompt.prompt();
                // Esperar la elección del usuario
                // @ts-ignore: deferredPrompt tiene un método prompt() y devuelve una promesa
                deferredPrompt.userChoice.then((choiceResult: { outcome: string }) => {
                  if (choiceResult.outcome === 'accepted') {
                    addToast('¡redganadora.net instalado con éxito!', 'success');
                  } else {
                    addToast('Instalación cancelada.', 'info');
                  }
                  setDeferredPrompt(null); // Limpiar el prompt después de la interacción
                });
              }
            }}
            className="mt-2 px-3 py-1 bg-color-primary text-white rounded-md hover:bg-color-secondary transition-colors"
          >
            Instalar Aplicación
          </button>
        </div>,
        'info', // Usar el tipo 'info' para el toast
      );
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [deferredPrompt, addToast]);

  // Callbacks, ordered to avoid reference errors and manage dependencies
  const handleSetMessageStatus = useCallback((messageId: string, status: MessageStatus) => {
    setLocalMessages((prevMessages) =>
      prevMessages.map((msg) => (msg.id === messageId ? { ...msg, status } : msg)),
    );
  }, []);

  const handleSaveTwilioConfig = useCallback((newConfig: TwilioConfig) => {
    setTwilioConfig(newConfig); // Actualiza el estado de App.tsx, lo que activará el useEffect de twilioConfig
    // El useEffect de twilioConfig se encargará de los toasts de conexión
  }, []);

  const handleSendMessage = useCallback(
    async (contactId: string, text: string, isIncoming: boolean): Promise<boolean> => {
      const newMessage: Message = {
        id: uuid(),
        contactId,
        text,
        timestamp: new Date().toISOString(),
        isIncoming,
        status: isIncoming ? undefined : MessageStatus.SENT,
      };

      setLocalMessages((prevMessages) => {
        const updatedMessages = [...prevMessages, newMessage];
        // Actualizar último mensaje y hora para el contacto
        setLocalContacts((prevContacts) =>
          prevContacts.map((contact) =>
            contact.id === contactId
              ? {
                  ...contact,
                  lastMessage: text,
                  lastMessageTime: newMessage.timestamp,
                  lastActivity: newMessage.timestamp, // Actualizar lastActivity
                }
              : contact,
          ),
        );
        return updatedMessages;
      });

      if (!isIncoming) {
        // Intentar enviar a través de Twilio
        const contact = contacts.find((c) => c.id === contactId);
        if (contact) {
          // FIX: Eliminar el primer argumento `twilioConfig` ya que `sendMessage` ya no lo requiere
          const success = await sendTwilioMessage(contact.phoneNumber, text);
          if (success) {
            handleSetMessageStatus(newMessage.id, MessageStatus.DELIVERED);
          } else {
            addToast('Fallo el envío del mensaje via Twilio.', 'error');
          }
          // La lógica de respuesta automática (IA o reglas) ha sido movida a ChatWindow.tsx.
          // App.tsx's handleSendMessage solo se encarga de enviar el mensaje y actualizar su estado.
          return success; 
        }
        return false;
      }
      return true; // Mensaje entrante no necesita envío Twilio
    },
    [contacts, addToast, handleSetMessageStatus, setLocalMessages, setLocalContacts],
  );

  const handleReceiveMessage = useCallback(
    async (contactId: string, text: string) => {
      // Esta función es para añadir un mensaje entrante (ej. respuesta de IA o de regla)
      // Simplemente llama a handleSendMessage con isIncoming = true
      await handleSendMessage(contactId, text, true);
    },
    [handleSendMessage], // Depende de handleSendMessage
  );

  const toggleAutoReply = useCallback(() => {
    setIsAutoReplyEnabled((prev) => {
      const newState = !prev;
      addToast(
        `Modo de Respuesta Automática (IA) ${newState ? 'activado' : 'desactivado'}.`,
        'info',
      );
      return newState;
    });
  }, [addToast]);

  const handleNavigateMobile = useCallback((view: MobileView) => {
    setCurrentMobileView(view);
  }, []);

  const handleOpenMobileNav = useCallback(() => {
    setIsMobileNavOpen(true);
  }, []);

  const handleCloseMobileNav = useCallback(() => {
    setIsMobileNavOpen(false);
  }, []);

  const handleSelectChat = useCallback((contact: Contact) => {
    setActiveContact(contact);
    // Al seleccionar un chat, sincronizar últimos mensajes desde Twilio para ese número
    // No bloquear la UI; actualizar cuando llegue
    fetchConversation(contact.phoneNumber).then((twilioMsgs) => {
      if (!Array.isArray(twilioMsgs) || twilioMsgs.length === 0) return;
      setLocalMessages((prev) => {
        // Filtrar existentes de ese contacto para evitar duplicados groseros por sid
        const existingBySid = new Set(prev.filter(m => m.contactId === contact.id).map(m => m.id));
        const mapped = twilioMsgs.map((m) => ({
          id: m.sid,
          contactId: contact.id,
          text: m.body || '',
          timestamp: (m.dateCreated ? new Date(m.dateCreated).toISOString() : new Date().toISOString()),
          isIncoming: m.direction === 'inbound' || (m.from && String(m.from).includes(contact.phoneNumber)),
          status: m.direction === 'inbound' ? undefined : (m.status as unknown as MessageStatus | undefined),
        } as Message));
        const onlyNew = mapped.filter(m => !existingBySid.has(m.id));
        if (onlyNew.length === 0) return prev;
        const updated = [...prev, ...onlyNew].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        // Actualizar últimos datos del contacto
        const last = updated.filter(m => m.contactId === contact.id).slice(-1)[0];
        if (last) {
          setLocalContacts((prevContacts) => prevContacts.map(c => c.id === contact.id ? { ...c, lastMessage: last.text, lastMessageTime: last.timestamp, lastActivity: last.timestamp } : c));
        }
        return updated;
      });
    }).catch(() => {});
    if (isMobile) {
      setCurrentMobileView(MobileView.CHAT_WINDOW);
    }
  }, [isMobile, fetchConversation]);

  // Auto-refresco de conversación cada 15s mientras haya contacto activo
  useEffect(() => {
    if (!activeContact) return;
    const intervalId = setInterval(() => {
      fetchConversation(activeContact.phoneNumber).then((twilioMsgs) => {
        if (!Array.isArray(twilioMsgs) || twilioMsgs.length === 0) return;
        setLocalMessages((prev) => {
          const existingBySid = new Set(prev.filter(m => m.contactId === activeContact.id).map(m => m.id));
          const mapped = twilioMsgs.map((m) => ({
            id: m.sid,
            contactId: activeContact.id,
            text: m.body || '',
            timestamp: (m.dateCreated ? new Date(m.dateCreated).toISOString() : new Date().toISOString()),
            isIncoming: m.direction === 'inbound' || (m.from && String(m.from).includes(activeContact.phoneNumber)),
            status: m.direction === 'inbound' ? undefined : (m.status as unknown as MessageStatus | undefined),
          } as Message));
          const onlyNew = mapped.filter(m => !existingBySid.has(m.id));
          if (onlyNew.length === 0) return prev;
          const updated = [...prev, ...onlyNew].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
          const last = updated.filter(m => m.contactId === activeContact.id).slice(-1)[0];
          if (last) {
            setLocalContacts((prevContacts) => prevContacts.map(c => c.id === activeContact.id ? { ...c, lastMessage: last.text, lastMessageTime: last.timestamp, lastActivity: last.timestamp } : c));
          }
          return updated;
        });
      }).catch(() => {});
    }, 15000);
    return () => clearInterval(intervalId);
  }, [activeContact, fetchConversation]);

  const handleClearActiveChat = useCallback(() => {
    setActiveContact(null);
    if (isMobile) {
      setCurrentMobileView(MobileView.CHATS);
    }
  }, [isMobile]);

  // Funciones de gestión de Contactos (Cuentas de Usuario)
  const handleAddContact = useCallback((newContact: Contact) => {
    setLocalContacts(prev => [...prev, newContact]);
    addToast('Contacto añadido con éxito.', 'success');
  }, [addToast]);

  const handleUpdateContact = useCallback((updatedContact: Contact) => {
    setLocalContacts(prev => prev.map(contact => contact.id === updatedContact.id ? updatedContact : contact));
    addToast('Contacto actualizado con éxito.', 'success');
  }, [addToast]);

  const handleDeleteContact = useCallback((contactId: string) => {
    setLocalContacts(prev => prev.filter(contact => contact.id !== contactId));
    // También borrar mensajes y leads asociados a este contacto (opcional, para limpieza profunda)
    setLocalMessages(prev => prev.filter(msg => msg.contactId !== contactId));
    setLocalLeads(prev => prev.filter(lead => lead.contactId !== contactId));
    setLocalTransactions(prev => prev.filter(trn => trn.contactId !== contactId));
    addToast('Contacto eliminado.', 'info');
  }, [addToast]);

  // Funciones de gestión de Leads
  const handleAddLead = useCallback((newLead: Lead) => {
    setLocalLeads(prev => [...prev, newLead]);
    addToast('Lead añadido con éxito.', 'success');
  }, [addToast]);

  const handleUpdateLead = useCallback((updatedLead: Lead) => {
    setLocalLeads(prev => prev.map(lead => lead.id === updatedLead.id ? updatedLead : lead));
    addToast('Lead actualizado con éxito.', 'success');
  }, [addToast]);

  const handleDeleteLead = useCallback((leadId: string) => {
    setLocalLeads(prev => prev.filter(lead => lead.id !== leadId));
    addToast('Lead eliminado.', 'info');
  }, [addToast]);

  // Funciones de gestión de Transacciones
  const handleAddTransaction = useCallback((newTransaction: Transaction) => {
    setLocalTransactions(prev => [...prev, newTransaction]);
    addToast('Transacción registrada con éxito.', 'success');
    // Actualizar el balance del contacto
    setLocalContacts(prevContacts =>
      prevContacts.map(contact => {
        if (contact.id === newTransaction.contactId) {
          const newBalance = (contact.balance || 0) + (newTransaction.type === TransactionType.INGRESO ? newTransaction.amount : -newTransaction.amount);
          return { ...contact, balance: newBalance, lastActivity: new Date().toISOString() };
        }
        return contact;
      })
    );
  }, [addToast]);

  const handleUpdateTransaction = useCallback((updatedTransaction: Transaction) => {
    // Al actualizar una transacción, el balance del contacto debe recalcularse.
    // Esto es un poco más complejo si la cantidad o el tipo cambian.
    // Para simplificar en este ejemplo, eliminaremos la transacción antigua y añadiremos la nueva en el balance.
    setLocalTransactions(prev => {
      const oldTransaction = prev.find(trn => trn.id === updatedTransaction.id);
      if (!oldTransaction) return prev.map(trn => trn.id === updatedTransaction.id ? updatedTransaction : trn); // No encontró la vieja, solo actualiza si existe
      
      const transactionsWithoutOld = prev.filter(trn => trn.id !== updatedTransaction.id);
      const updatedList = [...transactionsWithoutOld, updatedTransaction];

      // Recalcular el balance del contacto afectado
      setLocalContacts(prevContacts => 
        prevContacts.map(contact => {
          if (contact.id === updatedTransaction.contactId) {
            // Revertir el impacto de la transacción antigua
            let tempBalance = (contact.balance || 0);
            tempBalance -= (oldTransaction.type === TransactionType.INGRESO ? oldTransaction.amount : -oldTransaction.amount);
            // Aplicar el impacto de la transacción actualizada
            tempBalance += (updatedTransaction.type === TransactionType.INGRESO ? updatedTransaction.amount : -updatedTransaction.amount);
            return { ...contact, balance: tempBalance, lastActivity: new Date().toISOString() };
          }
          return contact;
        })
      );
      return updatedList;
    });
    addToast('Transacción actualizada con éxito.', 'success');
  }, [addToast]);

  const handleDeleteTransaction = useCallback((transactionId: string, contactId: string, amount: number, type: TransactionType) => {
    setLocalTransactions(prev => prev.filter(trn => trn.id !== transactionId));
    addToast('Transacción eliminada.', 'info');
    // Revertir el balance del contacto
    setLocalContacts(prevContacts =>
      prevContacts.map(contact => {
        if (contact.id === contactId) {
          const newBalance = (contact.balance || 0) + (type === TransactionType.INGRESO ? -amount : amount);
          return { ...contact, balance: newBalance, lastActivity: new Date().toISOString() };
        }
        return contact;
      })
    );
  }, [addToast]);

  const renderMobileContent = useMemo(() => {
    switch (currentMobileView) {
      case MobileView.CHATS:
        return (
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {contacts.map((contact) => (
              <li key={contact.id}>
                <button
                  onClick={() => handleSelectChat(contact)}
                  className={`flex items-center p-3 cursor-pointer border-b border-border-color w-full text-left transition-colors
                    ${activeContact?.id === contact.id ? 'bg-bg-list-item-active text-text-header' : 'text-text-primary hover:bg-bg-list-item-hover'}
                  `}
                >
                  <img
                    src={contact.avatar}
                    alt={contact.name}
                    className="h-12 w-12 rounded-full mr-3 object-cover"
                  />
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-baseline">
                      <h4 className={`font-semibold text-lg truncate ${activeContact?.id === contact.id ? 'text-text-header' : 'text-text-primary'}`}>
                        {contact.name}
                      </h4>
                      {contact.lastMessageTime && (
                        <span className={`text-xs ${activeContact?.id === contact.id ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
                          {new Date(contact.lastMessageTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    {contact.lastMessage && (
                      <p className={`text-sm truncate ${activeContact?.id === contact.id ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
                        {contact.lastMessage}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </div>
        );
      case MobileView.CHAT_WINDOW:
        return (
          <ChatWindow
            activeContact={activeContact}
            messages={messages}
            onSendMessage={handleSendMessage}
            onSetMessageStatus={handleSetMessageStatus}
            twilioConfig={twilioConfig} // Se sigue pasando para la verificación de configuración local en ChatWindow
            automationRules={automationRules}
            isAutoReplyEnabled={isAutoReplyEnabled}
            onClearActiveChat={handleClearActiveChat}
            onReceiveMessage={handleReceiveMessage}
            isMobile={true}
            onAddTransaction={handleAddTransaction}
          />
        );
      case MobileView.SETTINGS:
        return <SettingsPanel twilioConfig={twilioConfig} onSave={handleSaveTwilioConfig} isModal={false} />;
      case MobileView.AUTOMATIONS:
        return (
          <AutomationPanel
            isAutoReplyEnabled={isAutoReplyEnabled}
            toggleAutoReply={toggleAutoReply}
            isModal={false}
          />
        );
      case MobileView.ADMIN:
        return <AdminPanel allMessages={messages} contacts={contacts} isModal={false} />;
      // case MobileView.APPEARANCE:
      //   return <AppearanceSettings />;
      case MobileView.DASHBOARD:
        return (
          <DashboardPanel
            leads={leads}
            transactions={transactions}
            contacts={contacts}
            onAddLead={handleAddLead}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            onAddContact={handleAddContact}
            onUpdateContact={handleUpdateContact}
            onDeleteContact={handleDeleteContact}
            isModal={false}
          />
        );
      default:
        return null;
    }
  }, [currentMobileView, contacts, activeContact, messages, handleSendMessage, handleSetMessageStatus, twilioConfig, automationRules, isAutoReplyEnabled, handleClearActiveChat, handleReceiveMessage, toggleAutoReply, handleSelectChat, leads, transactions, handleAddLead, handleUpdateLead, handleDeleteLead, handleAddTransaction, handleUpdateTransaction, handleDeleteTransaction, handleAddContact, handleUpdateContact, handleDeleteContact, handleSaveTwilioConfig]);


  return (
    <div className={`flex h-screen overflow-hidden ${isMobile ? 'flex-col' : 'flex-row'} color-theme-${colorTheme} border-style-${borderStyle}`}>
      {!isMobile && (
        <Sidebar 
          currentView={currentMobileView} 
          onNavigate={handleNavigateMobile} 
          twilioConnectionStatus={twilioConnectionStatus} // Pasa el estado de conexión a Sidebar
        />
      )}

      {isMobile && <MobileHeader
        currentView={currentMobileView}
        onNavigate={handleNavigateMobile}
        activeContact={activeContact}
        onClearActiveChat={handleClearActiveChat}
        onOpenMobileNav={handleOpenMobileNav}
        twilioConnectionStatus={twilioConnectionStatus} // Pasa el estado de conexión a MobileHeader
      />}
      
      {isMobile && (
        <MobileNavMenu 
          isOpen={isMobileNavOpen}
          onClose={handleCloseMobileNav}
          onNavigate={handleNavigateMobile}
          currentView={currentMobileView}
          activeContact={activeContact}
        />
      )}

      <div className="flex-1 flex bg-bg-app">
        {isMobile ? (
          renderMobileContent
        ) : (
          (currentMobileView === MobileView.CHATS || currentMobileView === MobileView.CHAT_WINDOW) ? (
            <>
              <div className="w-80 border-r border-border-color bg-bg-sidebar overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between p-3 border-b border-border-color">
                  <h4 className="text-text-header font-semibold">Chats</h4>
                  <button
                    onClick={() => setShowAddContactModal(true)}
                    className="p-2 rounded-full text-text-header hover:bg-white hover:bg-opacity-20 transition-colors"
                    aria-label="Agregar contacto"
                    title="Agregar contacto"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
                {contacts.map((contact) => (
                  <li key={contact.id}>
                    <button
                      onClick={() => handleSelectChat(contact)}
                      className={`flex items-center p-3 cursor-pointer border-b border-border-color w-full text-left transition-colors
                        ${activeContact?.id === contact.id ? 'bg-bg-list-item-active text-text-header' : 'text-text-primary hover:bg-bg-list-item-hover'}
                      `}
                    >
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="h-12 w-12 rounded-full mr-3 object-cover"
                      />
                      <div className="flex-1 overflow-hidden">
                        <div className="flex justify-between items-baseline">
                          <h4 className={`font-semibold text-lg truncate ${activeContact?.id === contact.id ? 'text-text-header' : 'text-text-primary'}`}>
                            {contact.name}
                          </h4>
                          {contact.lastMessageTime && (
                            <span className={`text-xs ${activeContact?.id === contact.id ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
                              {new Date(contact.lastMessageTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          )}
                        </div>
                        {contact.lastMessage && (
                          <p className={`text-sm truncate ${activeContact?.id === contact.id ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
                            {contact.lastMessage}
                          </p>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </div>
              <ChatWindow
                activeContact={activeContact}
                messages={messages}
                onSendMessage={handleSendMessage}
                onSetMessageStatus={handleSetMessageStatus}
                twilioConfig={twilioConfig}
                automationRules={automationRules}
                isAutoReplyEnabled={isAutoReplyEnabled}
                onClearActiveChat={handleClearActiveChat}
                onReceiveMessage={handleReceiveMessage}
                isMobile={false}
                onAddTransaction={handleAddTransaction}
              />
              {/* Modal Agregar Contacto (rápido) */}
              <Modal isOpen={showAddContactModal} onClose={() => setShowAddContactModal(false)} title="Añadir Nuevo Contacto">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newContactName.trim() || !newContactPhone.trim()) return;
                    handleAddContact({
                      id: uuid(),
                      name: newContactName.trim(),
                      phoneNumber: newContactPhone.trim(),
                      avatar: newContactAvatar.trim() || 'https://picsum.photos/100/100?random=5',
                      balance: 0,
                      lastActivity: new Date().toISOString(),
                    });
                    setShowAddContactModal(false);
                    setNewContactName('');
                    setNewContactPhone('');
                    setNewContactAvatar('https://picsum.photos/100/100?random=5');
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-text-secondary">Nombre</label>
                    <input
                      type="text"
                      value={newContactName}
                      onChange={(e) => setNewContactName(e.target.value)}
                      className="mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary">Teléfono</label>
                    <input
                      type="text"
                      value={newContactPhone}
                      onChange={(e) => setNewContactPhone(e.target.value)}
                      placeholder="ej. +5492245506078"
                      className="mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary">URL Avatar (opcional)</label>
                    <input
                      type="text"
                      value={newContactAvatar}
                      onChange={(e) => setNewContactAvatar(e.target.value)}
                      className="mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input"
                    />
                  </div>
                  <div className="flex justify-end space-x-2 mt-4">
                    <button
                      type="button"
                      onClick={() => setShowAddContactModal(false)}
                      className="inline-flex justify-center py-2 px-4 border border-border-panel shadow-sm text-sm font-medium rounded-md text-text-primary bg-bg-input hover:bg-bg-list-item-hover panel-button"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button"
                    >
                      Añadir Contacto
                    </button>
                  </div>
                </form>
              </Modal>
            </>
          ) : (
            <main className={`flex-1 flex flex-col h-full w-full overflow-y-auto ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
              {(() => {
                switch (currentMobileView) {
                  case MobileView.SETTINGS:
                    return <SettingsPanel twilioConfig={twilioConfig} onSave={handleSaveTwilioConfig} isModal={false} />;
                  case MobileView.AUTOMATIONS:
                    return (
                      <AutomationPanel
                        isAutoReplyEnabled={isAutoReplyEnabled}
                        toggleAutoReply={toggleAutoReply}
                        isModal={false}
                      />
                    );
                  case MobileView.ADMIN:
                    return <AdminPanel allMessages={messages} contacts={contacts} isModal={false} />;
                  // case MobileView.APPEARANCE:
                  //   return <AppearanceSettings />;
                  case MobileView.DASHBOARD:
                    return (
                      <DashboardPanel
                        leads={leads}
                        transactions={transactions}
                        contacts={contacts}
                        onAddLead={handleAddLead}
                        onUpdateLead={handleUpdateLead}
                        onDeleteLead={handleDeleteLead}
                        onAddTransaction={handleAddTransaction}
                        onUpdateTransaction={handleUpdateTransaction}
                        onDeleteTransaction={handleDeleteTransaction}
                        onAddContact={handleAddContact}
                        onUpdateContact={handleUpdateContact}
                        onDeleteContact={handleDeleteContact}
                        isModal={false}
                      />
                    );
                  default:
                    return (
                      <div className="flex-1 flex items-center justify-center text-text-secondary">
                        <p>Selecciona una opción del menú lateral.</p>
                      </div>
                    );
                }
              })()}
            </main>
          )
        )}
      </div>

      {isMobile && <MobileNavBar currentView={currentMobileView} onNavigate={handleNavigateMobile} />}
    </div>
  );
};

// El componente App que index.tsx importa y que envuelve AppInternal con ToastProvider
const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppInternal />
    </ToastProvider>
  );
};

export default App;
