import { ReactNode } from "react";

export interface TwilioConfig {
  accountSid: string;
  authToken: string;
  whatsappFromNumber: string;
}

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
}

export interface Message {
  id: string;
  contactId: string;
  text: string;
  timestamp: string;
  isIncoming: boolean;
  status?: MessageStatus;
}

export enum LeadStatus {
  NUEVO = 'nuevo',
  CONTACTADO = 'contactado',
  INTERESADO = 'interesado',
  CALIFICADO = 'calificado',
  PERDIDO = 'perdido',
  GANADO = 'ganado',
}

export interface Lead {
  id: string;
  contactId: string; // ID del contacto asociado
  name: string; // Nombre del lead
  status: LeadStatus;
  notes: string;
  creationDate: string;
}

export enum TransactionType {
  INGRESO = 'ingreso',
  RETIRO = 'retiro',
}

export interface Transaction {
  id: string;
  contactId: string; // ID del contacto al que se asocia la transacción
  type: TransactionType;
  amount: number;
  date: string;
  description: string;
}

export interface Contact {
  id: string;
  name: string;
  avatar: string;
  lastMessage?: string;
  lastMessageTime?: string;
  phoneNumber: string;
  balance?: number; // Nuevo: Saldo asociado al usuario
  lastActivity?: string; // Nuevo: Última actividad o fecha de interacción
}

export interface AutomationRule {
  id: string;
  keyword: string;
  response: string;
}

// Eliminado: export enum Theme { LIGHT = 'light', DARK = 'dark', }
export enum ColorTheme {
  DEFAULT = 'default', // Corresponds to the original light mode
  OSCURO = 'oscuro',
  CELESTIAL = 'celestial',
  ENSONACION = 'ensonacion',
  ENFOQUE = 'enfoque',
  FANTASMA = 'fantasma',
  REBELDE = 'rebelde',
}

export enum BorderStyle {
  SENCILLO = 'sencillo',
  REFINADO = 'refinado',
  GRADIENTE = 'gradiente',
  NEON = 'neon',
  ACENTUADO = 'acentuado',
  DOBLE = 'doble',
}

export interface AppAppearanceConfig {
  colorTheme: ColorTheme;
  borderStyle: BorderStyle;
}

export enum MobileView {
  CHATS = 'chats',
  CHAT_WINDOW = 'chat_window',
  SETTINGS = 'settings',
  AUTOMATIONS = 'automations',
  ADMIN = 'admin',
  APPEARANCE = 'appearance',
  DASHBOARD = 'dashboard', // Nuevo: Vista del panel de control
}

export interface Toast {
  id: string;
  message: string | ReactNode;
  type: 'success' | 'error' | 'info';
}