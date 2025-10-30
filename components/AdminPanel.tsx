// components/AdminPanel.tsx
import React, { useState, useEffect } from 'react';
import { Message, Contact } from '../types';
import { formatDateTime } from '../utils/dateUtils';
import { Download } from 'lucide-react';
import { useAppearance } from '../hooks/useAppearance'; // Importar useAppearance

interface AdminPanelProps {
  allMessages: Message[];
  contacts: Contact[];
  onClose?: () => void; // Para cerrar el modal/panel lateral
  isModal: boolean; // Nuevo prop para distinguir si es modal o vista de pantalla completa
}

const MESSAGES_PER_PAGE = 20; // Constante para definir cuántos mensajes mostrar por página

const AdminPanel: React.FC<AdminPanelProps> = ({ allMessages, contacts, onClose, isModal }) => {
  const [filteredMessages, setFilteredMessages] = useState<Message[]>(allMessages);
  const [filterContact, setFilterContact] = useState<string>('');
  const [filterKeyword, setFilterKeyword] = useState<string>('');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  
  const { isDark, borderStyle } = useAppearance(); // Obtener isDark y borderStyle

  const [currentPage, setCurrentPage] = useState(1); // Estado para la página actual

  useEffect(() => {
    applyFilters();
    setCurrentPage(1); // Resetear a la primera página cada vez que los filtros cambian
  }, [allMessages, filterContact, filterKeyword, filterStartDate, filterEndDate, contacts]); // eslint-disable-line react-hooks/exhaustive-deps

  const applyFilters = () => {
    let tempMessages = [...allMessages];

    if (filterContact) {
      tempMessages = tempMessages.filter((msg) => msg.contactId === filterContact);
    }

    if (filterKeyword) {
      tempMessages = tempMessages.filter((msg) =>
        msg.text.toLowerCase().includes(filterKeyword.toLowerCase()),
      );
    }

    if (filterStartDate) {
      const start = new Date(filterStartDate);
      tempMessages = tempMessages.filter((msg) => new Date(msg.timestamp) >= start);
    }

    if (filterEndDate) {
      const end = new Date(filterEndDate);
      // Incluir mensajes hasta el final del día de la fecha final
      end.setHours(23, 59, 59, 999);
      tempMessages = tempMessages.filter((msg) => new Date(msg.timestamp) <= end);
    }

    // Ordenar mensajes por timestamp descendente
    tempMessages.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    setFilteredMessages(tempMessages);
  };

  const getContactName = (contactId: string) => {
    const contact = contacts.find((c) => c.id === contactId);
    return contact ? contact.name : 'Desconocido';
  };

  const handleExportCsv = () => {
    const headers = ['ID Mensaje', 'Contacto', 'Teléfono', 'Tipo', 'Texto', 'Timestamp', 'Estado'];
    const csvRows = filteredMessages.map((msg) => {
      const contact = contacts.find((c) => c.id === msg.contactId);
      const contactName = contact ? contact.name : 'Desconocido';
      const phoneNumber = contact ? contact.phoneNumber : '';
      const messageType = msg.isIncoming ? 'Entrante' : 'Saliente';
      const status = msg.status ? msg.status : '';
      return [
        `"${msg.id}"`,
        `"${contactName}"`,
        `"${phoneNumber}"`,
        `"${messageType}"`,
        `"${msg.text.replace(/"/g, '""')}"`, // Escapar comillas dobles
        `"${formatDateTime(msg.timestamp)}"`,
        `"${status}"`,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'logs_whatsapp_admin_pro.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Lógica de paginación
  const indexOfLastMessage = currentPage * MESSAGES_PER_PAGE;
  const indexOfFirstMessage = indexOfLastMessage - MESSAGES_PER_PAGE;
  const currentMessages = filteredMessages.slice(indexOfFirstMessage, indexOfLastMessage);
  const totalPages = Math.ceil(filteredMessages.length / MESSAGES_PER_PAGE);

  const paginate = (pageNumber: number) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  return (
    <div className={`p-4 bg-bg-panel text-text-primary ${isModal ? 'rounded-lg shadow-md' : 'h-full w-full'}`}>
      <h3 className="text-xl font-bold mb-4">Panel de Administración de Mensajes</h3>

      <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="filterContact" className="block text-sm font-medium text-text-secondary">
            Filtrar por Contacto
          </label>
          <select
            id="filterContact"
            value={filterContact}
            onChange={(e) => setFilterContact(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            <option value="">Todos los contactos</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filterKeyword" className="block text-sm font-medium text-text-secondary">
            Filtrar por Palabra Clave
          </label>
          <input
            type="text"
            id="filterKeyword"
            value={filterKeyword}
            onChange={(e) => setFilterKeyword(e.target.value)}
            placeholder="Buscar en el mensaje..."
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
        <div>
          <label htmlFor="filterStartDate" className="block text-sm font-medium text-text-secondary">
            Desde Fecha
          </label>
          <input
            type="date"
            id="filterStartDate"
            value={filterStartDate}
            onChange={(e) => setFilterStartDate(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
        <div>
          <label htmlFor="filterEndDate" className="block text-sm font-medium text-text-secondary">
            Hasta Fecha
          </label>
          <input
            type="date"
            id="filterEndDate"
            value={filterEndDate}
            onChange={(e) => setFilterEndDate(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
      </div>

      <div className="mb-4 text-right">
        <button
          onClick={handleExportCsv}
          className={`inline-flex items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
        >
          <Download className="h-5 w-5 mr-2" /> Exportar a CSV
        </button>
      </div>

      <div className={`overflow-x-auto rounded-md border border-border-panel ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
        <table className="min-w-full divide-y divide-border-panel">
          <thead className="bg-bg-list-item-hover">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider"
              >
                Contacto
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider"
              >
                Tipo
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider"
              >
                Mensaje
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider"
              >
                Fecha/Hora
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider"
              >
                Estado
              </th>
            </tr>
          </thead>
          <tbody className="bg-bg-panel divide-y divide-border-panel">
            {currentMessages.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary text-center">
                  No hay mensajes que coincidan con los filtros.
                </td>
              </tr>
            ) : (
              currentMessages.map((msg) => (
                <tr key={msg.id} className="hover:bg-bg-list-item-hover">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">
                    {getContactName(msg.contactId)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                    {msg.isIncoming ? 'Entrante' : 'Saliente'}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-primary max-w-xs truncate">
                    {msg.text}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                    {formatDateTime(msg.timestamp)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary capitalize">
                    {msg.status || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Controles de Paginación */}
      {filteredMessages.length > MESSAGES_PER_PAGE && (
        <div className="flex justify-center items-center mt-4 space-x-4">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className={`py-2 px-4 border border-border-panel shadow-sm text-sm font-medium rounded-md text-text-primary bg-bg-input hover:bg-bg-list-item-hover disabled:opacity-50 disabled:cursor-not-allowed panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            Anterior
          </button>
          <span className="text-sm font-medium text-text-secondary">
            Página {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`py-2 px-4 border border-border-panel shadow-sm text-sm font-medium rounded-md text-text-primary bg-bg-input hover:bg-bg-list-item-hover disabled:opacity-50 disabled:cursor-not-allowed panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;