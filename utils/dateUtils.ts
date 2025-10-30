// utils/dateUtils.ts
import { Message } from '../types';

export const formatTime = (isoString: string): string => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) {
    return 'Hora inválida';
  }
  return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
};

export const formatDate = (isoString: string): string => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) {
    return 'Fecha inválida';
  }
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateTime = (isoString: string): string => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) {
    return 'Fecha/Hora inválida';
  }
  return date.toLocaleString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const getRelativeDate = (isoString: string): string => {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) {
    return 'Fecha inválida';
  }

  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (d1: Date, d2: Date) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  if (isSameDay(date, today)) {
    return 'Hoy';
  } else if (isSameDay(date, yesterday)) {
    return 'Ayer';
  } else {
    // Formato largo para otras fechas: "20 de julio de 2024"
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  }
};

export const groupMessagesByDate = (messages: Message[]): { date: string; messages: Message[] }[] => {
  const grouped: { [key: string]: Message[] } = {};

  // Sort messages by timestamp ascending before grouping
  const sortedMessages = [...messages].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  sortedMessages.forEach(message => {
    // Usa toDateString para agrupar por día, ignorando la hora
    const dateKey = new Date(message.timestamp).toDateString();
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(message);
  });

  // Mapea los grupos a un array de objetos, usando getRelativeDate para el nombre de la fecha
  return Object.keys(grouped).map(dateKey => ({
    date: getRelativeDate(grouped[dateKey][0].timestamp), // Usa el timestamp del primer mensaje para la fecha relativa
    messages: grouped[dateKey]
  }));
};
