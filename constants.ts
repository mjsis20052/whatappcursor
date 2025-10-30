// constants.ts
import { Contact, Message, MessageStatus, TwilioConfig, AutomationRule, ColorTheme, BorderStyle, AppAppearanceConfig, Lead, LeadStatus, Transaction, TransactionType } from './types';

export const LOCAL_STORAGE_TWILIO_CONFIG_KEY = 'whatsappAdminPro_twilioConfig';
export const LOCAL_STORAGE_AUTOMATION_RULES_KEY = 'whatsappAdminPro_automationRules';
export const LOCAL_STORAGE_MESSAGES_KEY = 'whatsappAdminPro_messages';
export const LOCAL_STORAGE_APPEARANCE_CONFIG_KEY = 'whatsappAdminPro_appearanceConfig';
export const LOCAL_STORAGE_LEADS_KEY = 'whatsappAdminPro_leads'; // Nuevo
export const LOCAL_STORAGE_TRANSACTIONS_KEY = 'whatsappAdminPro_transactions'; // Nuevo
export const LOCAL_STORAGE_CONTACTS_KEY = 'whatsappAdminPro_contacts'; // Nuevo

export const DEFAULT_TWILIO_CONFIG: TwilioConfig = {
  accountSid: '',
  authToken: '',
  whatsappFromNumber: '',
};

export const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  { id: '1', keyword: 'hola', response: '¡Hola! ¿En qué puedo ayudarte hoy?' },
  { id: '2', keyword: 'gracias', response: 'De nada. Estoy aquí para servirte.' },
];

export const DEFAULT_APPEARANCE_CONFIG: AppAppearanceConfig = {
  colorTheme: ColorTheme.DEFAULT,
  borderStyle: BorderStyle.SENCILLO,
};

export const MOCK_CONTACTS: Contact[] = [
  {
    id: '1',
    name: 'Cliente VIP',
    avatar: 'https://picsum.photos/100/100?random=1',
    phoneNumber: '+11234567890',
    balance: 150.75,
    lastActivity: '2024-07-25T14:30:00Z',
  },
  {
    id: '2',
    name: 'Soporte Técnico',
    avatar: 'https://picsum.photos/100/100?random=2',
    phoneNumber: '+11987654321',
    balance: 0,
    lastActivity: '2024-07-24T09:00:00Z',
  },
  {
    id: '3',
    name: 'Marketing',
    avatar: 'https://picsum.photos/100/100?random=3',
    phoneNumber: '+11555123456',
    balance: 2000.00,
    lastActivity: '2024-07-25T10:00:00Z',
  },
  {
    id: '4',
    name: 'Proveedores',
    avatar: 'https://picsum.photos/100/100?random=4',
    phoneNumber: '+11555654321',
    balance: -500.00, // Saldo negativo para ejemplo
    lastActivity: '2024-07-23T16:00:00Z',
  },
];

export const MOCK_MESSAGES: Message[] = [
  {
    id: 'msg1',
    contactId: '1',
    text: 'Hola, ¿puedes enviarme el catálogo de productos?',
    timestamp: '2024-07-20T10:00:00Z',
    isIncoming: true,
    status: MessageStatus.DELIVERED,
  },
  {
    id: 'msg2',
    contactId: '1',
    text: 'Claro, te lo envío ahora mismo.',
    timestamp: '2024-07-20T10:01:00Z',
    isIncoming: false,
    status: MessageStatus.READ,
  },
  {
    id: 'msg3',
    contactId: '2',
    text: 'Tengo un problema con mi cuenta.',
    timestamp: '2024-07-20T11:30:00Z',
    isIncoming: true,
    status: MessageStatus.DELIVERED,
  },
  {
    id: 'msg4',
    contactId: '2',
    text: 'Por favor, describe tu problema y un agente te atenderá.',
    timestamp: '2024-07-20T11:31:00Z',
    isIncoming: false,
    status: MessageStatus.READ,
  },
  {
    id: 'msg5',
    contactId: '1',
    text: 'Gracias, recibido!',
    timestamp: '2024-07-20T10:05:00Z',
    isIncoming: true,
    status: MessageStatus.DELIVERED,
  },
  {
    id: 'msg6',
    contactId: '3',
    text: 'Necesitamos revisar la campaña de la próxima semana.',
    timestamp: '2024-07-20T14:00:00Z',
    isIncoming: true,
    status: MessageStatus.DELIVERED,
  },
  {
    id: 'msg7',
    contactId: '3',
    text: 'Confirmado. Te llamo en 15 minutos para discutirlo.',
    timestamp: '2024-07-20T14:02:00Z',
    isIncoming: false,
    status: MessageStatus.DELIVERED,
  },
];

export const MOCK_LEADS: Lead[] = [
  {
    id: 'lead1',
    contactId: '1',
    name: 'Juan Pérez (Cliente VIP)',
    status: LeadStatus.GANADO,
    notes: 'Interesado en la nueva línea de productos.',
    creationDate: '2024-07-15T09:00:00Z',
  },
  {
    id: 'lead2',
    contactId: '4',
    name: 'María García (Proveedor X)',
    status: LeadStatus.CONTACTADO,
    notes: 'Potencial proveedor de servicios. Contactar la próxima semana.',
    creationDate: '2024-07-22T11:00:00Z',
  },
  {
    id: 'lead3',
    contactId: '3',
    name: 'Carlos Ruíz (Marketing)',
    status: LeadStatus.INTERESADO,
    notes: 'Interesado en una solución personalizada para su empresa.',
    creationDate: '2024-07-20T14:00:00Z',
  },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'trn1',
    contactId: '1',
    type: TransactionType.INGRESO,
    amount: 100.00,
    date: '2024-07-20T10:00:00Z',
    description: 'Venta de producto A',
  },
  {
    id: 'trn2',
    contactId: '1',
    type: TransactionType.RETIRO,
    amount: 50.00,
    date: '2024-07-20T10:30:00Z',
    description: 'Devolución parcial',
  },
  {
    id: 'trn3',
    contactId: '3',
    type: TransactionType.INGRESO,
    amount: 500.00,
    date: '2024-07-22T15:00:00Z',
    description: 'Pago por servicio de consultoría',
  },
  {
    id: 'trn4',
    contactId: '4',
    type: TransactionType.RETIRO,
    amount: 250.00,
    date: '2024-07-23T11:00:00Z',
    description: 'Pago a proveedor',
  },
];