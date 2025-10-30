// utils/localStorageUtils.ts
import { TwilioConfig, AutomationRule, Message, AppAppearanceConfig, Lead, Transaction, Contact } from '../types';
import {
  LOCAL_STORAGE_TWILIO_CONFIG_KEY,
  LOCAL_STORAGE_AUTOMATION_RULES_KEY,
  LOCAL_STORAGE_MESSAGES_KEY,
  LOCAL_STORAGE_APPEARANCE_CONFIG_KEY,
  LOCAL_STORAGE_LEADS_KEY, // Nuevo
  LOCAL_STORAGE_TRANSACTIONS_KEY, // Nuevo
  LOCAL_STORAGE_CONTACTS_KEY, // Nuevo
  DEFAULT_APPEARANCE_CONFIG,
  MOCK_CONTACTS, // Importar MOCK_CONTACTS
} from '../constants';

export const getTwilioConfig = (): TwilioConfig | null => {
  try {
    const configString = localStorage.getItem(LOCAL_STORAGE_TWILIO_CONFIG_KEY);
    return configString ? (JSON.parse(configString) as TwilioConfig) : null;
  } catch (e) {
    console.error('Error al obtener la configuración de Twilio de localStorage:', e);
    return null;
  }
};

export const setTwilioConfigInLocalStorage = (config: TwilioConfig): void => { // Renamed
  try {
    localStorage.setItem(LOCAL_STORAGE_TWILIO_CONFIG_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Error al guardar la configuración de Twilio en localStorage:', e);
  }
};

export const getAutomationRules = (): AutomationRule[] | null => {
  try {
    const rulesString = localStorage.getItem(LOCAL_STORAGE_AUTOMATION_RULES_KEY);
    return rulesString ? (JSON.parse(rulesString) as AutomationRule[]) : null;
  } catch (e) {
    console.error('Error al obtener las reglas de automatización de localStorage:', e);
    return null;
  }
};

export const setAutomationRules = (rules: AutomationRule[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_AUTOMATION_RULES_KEY, JSON.stringify(rules));
  } catch (e) {
    console.error('Error al guardar las reglas de automatización en localStorage:', e);
  }
};

export const getMessages = (): Message[] | null => {
  try {
    const messagesString = localStorage.getItem(LOCAL_STORAGE_MESSAGES_KEY);
    return messagesString ? (JSON.parse(messagesString) as Message[]) : null;
  } catch (e) {
    console.error('Error al obtener los mensajes de localStorage:', e);
    return null;
  }
};

export const setMessages = (messages: Message[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_MESSAGES_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Error al guardar los mensajes en localStorage:', e);
  }
};

export const getAppearanceConfig = (): AppAppearanceConfig => {
  try {
    const configString = localStorage.getItem(LOCAL_STORAGE_APPEARANCE_CONFIG_KEY);
    return configString ? (JSON.parse(configString) as AppAppearanceConfig) : DEFAULT_APPEARANCE_CONFIG;
  } catch (e) {
    console.error('Error al obtener la configuración de apariencia de localStorage:', e);
    return DEFAULT_APPEARANCE_CONFIG;
  }
};

export const setAppearanceConfig = (config: AppAppearanceConfig): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_APPEARANCE_CONFIG_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Error al guardar la configuración de apariencia en localStorage:', e);
  }
};

// Nuevas funciones para Leads
export const getLeads = (): Lead[] | null => {
  try {
    const leadsString = localStorage.getItem(LOCAL_STORAGE_LEADS_KEY);
    return leadsString ? (JSON.parse(leadsString) as Lead[]) : null;
  } catch (e) {
    console.error('Error al obtener los leads de localStorage:', e);
    return null;
  }
};

export const setLeads = (leads: Lead[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_LEADS_KEY, JSON.stringify(leads));
  } catch (e) {
    console.error('Error al guardar los leads en localStorage:', e);
  }
};

// Nuevas funciones para Transactions
export const getTransactions = (): Transaction[] | null => {
  try {
    const transactionsString = localStorage.getItem(LOCAL_STORAGE_TRANSACTIONS_KEY);
    return transactionsString ? (JSON.parse(transactionsString) as Transaction[]) : null;
  } catch (e) {
    console.error('Error al obtener las transacciones de localStorage:', e);
    return null;
  }
};

export const setTransactions = (transactions: Transaction[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_TRANSACTIONS_KEY, JSON.stringify(transactions));
  } catch (e) {
    console.error('Error al guardar las transacciones en localStorage:', e);
  }
};

// Nuevas funciones para Contacts
export const getContacts = (): Contact[] | null => {
  try {
    const contactsString = localStorage.getItem(LOCAL_STORAGE_CONTACTS_KEY);
    // Si no hay contactos guardados, devuelve los MOCK_CONTACTS para la inicialización
    return contactsString ? (JSON.parse(contactsString) as Contact[]) : null;
  } catch (e) {
    console.error('Error al obtener los contactos de localStorage:', e);
    return null;
  }
};

export const setContacts = (contacts: Contact[]): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_CONTACTS_KEY, JSON.stringify(contacts));
  } catch (e) {
    console.error('Error al guardar los contactos en localStorage:', e);
  }
};
