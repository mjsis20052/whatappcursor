// components/DashboardPanel.tsx
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Lead, LeadStatus, Transaction, TransactionType, Contact } from '../types';
import { useAppearance } from '../hooks/useAppearance';
import { formatDateTime, formatDate } from '../utils/dateUtils';
import { PlusCircle, Edit2, Trash2, Save, XCircle, Users, DollarSign, ListChecks, Phone, User, Image } from 'lucide-react';
import Modal from './Modal';
import { useToast } from './Toaster';
import LoadingSpinner from './LoadingSpinner';
import { v4 as uuid } from 'uuid'; // Para generar IDs únicos

interface DashboardPanelProps {
  leads: Lead[];
  transactions: Transaction[];
  contacts: Contact[];
  onAddLead: (newLead: Lead) => void;
  onUpdateLead: (updatedLead: Lead) => void;
  onDeleteLead: (leadId: string) => void;
  onAddTransaction: (newTransaction: Transaction) => void;
  onUpdateTransaction: (updatedTransaction: Transaction) => void;
  onDeleteTransaction: (transactionId: string, contactId: string, amount: number, type: TransactionType) => void;
  onAddContact: (newContact: Contact) => void; // Nuevo
  onUpdateContact: (updatedContact: Contact) => void; // Nuevo
  onDeleteContact: (contactId: string) => void; // Nuevo
  isModal: boolean;
}

// Subcomponente para añadir Lead
interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  contacts: Contact[];
  onAddLead: DashboardPanelProps['onAddLead'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, contacts, onAddLead, addToast }) => {
  const [contactId, setContactId] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<LeadStatus>(LeadStatus.NUEVO);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  useEffect(() => {
    if (contacts.length > 0) {
      setContactId(contacts[0].id);
    }
  }, [contacts]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactId || !name.trim()) {
      addToast('Por favor, selecciona un contacto y proporciona un nombre para el lead.', 'error');
      return;
    }
    setLoading(true);
    const newLead: Lead = {
      id: uuid(), // Usar uuid para IDs de leads
      contactId,
      name: name.trim(),
      status,
      notes: notes.trim(),
      creationDate: new Date().toISOString(),
    };
    onAddLead(newLead);
    setLoading(false);
    onClose();
    // Reset form
    setName('');
    setNotes('');
    setStatus(LeadStatus.NUEVO);
    if (contacts.length > 0) {
      setContactId(contacts[0].id);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Añadir Nuevo Lead">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="leadContact" className="block text-sm font-medium text-text-secondary">
            Contacto Asociado
          </label>
          <select
            id="leadContact"
            value={contactId}
            onChange={(e) => {
              setContactId(e.target.value);
              const selectedContact = contacts.find(c => c.id === e.target.value);
              if (selectedContact) {
                setName(selectedContact.name);
              }
            }}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          >
            {contacts.length === 0 && <option value="">No hay contactos disponibles</option>}
            {contacts.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.phoneNumber})</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="leadName" className="block text-sm font-medium text-text-secondary">
            Nombre del Lead
          </label>
          <input
            type="text"
            id="leadName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="leadStatus" className="block text-sm font-medium text-text-secondary">
            Estado
          </label>
          <select
            id="leadStatus"
            value={status}
            onChange={(e) => setStatus(e.target.value as LeadStatus)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          >
            {Object.values(LeadStatus).map(s => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="leadNotes" className="block text-sm font-medium text-text-secondary">
            Notas
          </label>
          <textarea
            id="leadNotes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          ></textarea>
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
            {loading ? <LoadingSpinner /> : 'Añadir Lead'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Subcomponente para editar Lead
interface EditLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
  contacts: Contact[];
  onUpdateLead: DashboardPanelProps['onUpdateLead'];
  onDeleteLead: DashboardPanelProps['onDeleteLead'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const EditLeadModal: React.FC<EditLeadModalProps> = ({ isOpen, onClose, lead, contacts, onUpdateLead, onDeleteLead, addToast }) => {
  const [currentName, setCurrentName] = useState(lead.name);
  const [currentStatus, setCurrentStatus] = useState<LeadStatus>(lead.status);
  const [currentNotes, setCurrentNotes] = useState(lead.notes);
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  useEffect(() => {
    if (isOpen) {
      setCurrentName(lead.name);
      setCurrentStatus(lead.status);
      setCurrentNotes(lead.notes);
    }
  }, [isOpen, lead]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentName.trim()) {
      addToast('El nombre del lead no puede estar vacío.', 'error');
      return;
    }
    setLoading(true);
    const updatedLead = {
      ...lead,
      name: currentName.trim(),
      status: currentStatus,
      notes: currentNotes.trim(),
    };
    onUpdateLead(updatedLead);
    setLoading(false);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el lead "${lead.name}"?`)) {
      onDeleteLead(lead.id);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Editar Lead: ${lead.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary">Contacto Asociado</label>
          <p className="mt-1 text-text-primary text-sm">
            {contacts.find(c => c.id === lead.contactId)?.name || 'Desconocido'}
          </p>
        </div>
        <div>
          <label htmlFor="editLeadName" className="block text-sm font-medium text-text-secondary">
            Nombre del Lead
          </label>
          <input
            type="text"
            id="editLeadName"
            value={currentName}
            onChange={(e) => setCurrentName(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="editLeadStatus" className="block text-sm font-medium text-text-secondary">
            Estado
          </label>
          <select
            id="editLeadStatus"
            value={currentStatus}
            onChange={(e) => setCurrentStatus(e.target.value as LeadStatus)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          >
            {Object.values(LeadStatus).map(s => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="editLeadNotes" className="block text-sm font-medium text-text-secondary">
            Notas
          </label>
          <textarea
            id="editLeadNotes"
            value={currentNotes}
            onChange={(e) => setCurrentNotes(e.target.value)}
            rows={3}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          ></textarea>
        </div>
        <div className="flex justify-between items-center mt-4">
          <button
            type="button"
            onClick={handleDelete}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={loading}
          >
            <Trash2 className="h-5 w-5 mr-2" /> Eliminar
          </button>
          <div className="flex space-x-2">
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
              {loading ? <LoadingSpinner /> : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};


// Subcomponente para editar Transacción (similar a AddTransactionModal, pero con valores iniciales y delete)
interface EditTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction;
  contacts: Contact[];
  onUpdateTransaction: DashboardPanelProps['onUpdateTransaction'];
  onDeleteTransaction: DashboardPanelProps['onDeleteTransaction'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const EditTransactionModal: React.FC<EditTransactionModalProps> = ({ isOpen, onClose, transaction, contacts, onUpdateTransaction, onDeleteTransaction, addToast }) => {
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [amount, setAmount] = useState<string>(transaction.amount.toString());
  const [description, setDescription] = useState<string>(transaction.description);
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  useEffect(() => {
    if (isOpen) {
      setType(transaction.type);
      setAmount(transaction.amount.toString());
      setDescription(transaction.description);
    }
  }, [isOpen, transaction]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      addToast('El monto debe ser un número positivo.', 'error');
      return;
    }
    setLoading(true);
    const updatedTransaction = {
      ...transaction,
      type: type,
      amount: parsedAmount,
      description: description.trim(),
    };
    onUpdateTransaction(updatedTransaction);
    setLoading(false);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar esta transacción de $${transaction.amount.toFixed(2)}?`)) {
      onDeleteTransaction(transaction.id, transaction.contactId, transaction.amount, transaction.type);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Editar Transacción: ${transaction.id}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-text-secondary">Contacto Asociado</label>
          <p className="mt-1 text-text-primary text-sm">
            {contacts.find(c => c.id === transaction.contactId)?.name || 'Desconocido'}
          </p>
        </div>
        <div>
          <label htmlFor="transactionTypeEdit" className="block text-sm font-medium text-text-secondary">
            Tipo de Transacción
          </label>
          <select
            id="transactionTypeEdit"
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
          <label htmlFor="transactionAmountEdit" className="block text-sm font-medium text-text-secondary">
            Monto
          </label>
          <input
            type="number"
            id="transactionAmountEdit"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            step="0.01"
            min="0.01"
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="transactionDescriptionEdit" className="block text-sm font-medium text-text-secondary">
            Descripción (Opcional)
          </label>
          <input
            type="text"
            id="transactionDescriptionEdit"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
        <div className="flex justify-between items-center mt-4">
          <button
            type="button"
            onClick={handleDelete}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={loading}
          >
            <Trash2 className="h-5 w-5 mr-2" /> Eliminar
          </button>
          <div className="flex space-x-2">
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
              {loading ? <LoadingSpinner /> : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};


// Subcomponente para añadir Contacto
interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddContact: DashboardPanelProps['onAddContact'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const AddContactModal: React.FC<AddContactModalProps> = ({ isOpen, onClose, onAddContact, addToast }) => {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatar, setAvatar] = useState('https://picsum.photos/100/100?random=5'); // Avatar por defecto
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) {
      addToast('El nombre y el número de teléfono no pueden estar vacíos.', 'error');
      return;
    }
    setLoading(true);
    const newContact: Contact = {
      id: uuid(),
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      avatar: avatar.trim() || 'https://picsum.photos/100/100?random=5',
      balance: 0, // Nuevo contacto inicia con balance 0
      lastActivity: new Date().toISOString(),
    };
    onAddContact(newContact);
    setLoading(false);
    onClose();
    // Reset form
    setName('');
    setPhoneNumber('');
    setAvatar('https://picsum.photos/100/100?random=5');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Añadir Nuevo Contacto">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="contactName" className="block text-sm font-medium text-text-secondary">
            Nombre del Contacto
          </label>
          <input
            type="text"
            id="contactName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="contactPhone" className="block text-sm font-medium text-text-secondary">
            Número de Teléfono
          </label>
          <input
            type="text"
            id="contactPhone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            placeholder="ej. +1234567890"
            required
          />
        </div>
        <div>
          <label htmlFor="contactAvatar" className="block text-sm font-medium text-text-secondary">
            URL Avatar (Opcional)
          </label>
          <input
            type="text"
            id="contactAvatar"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            placeholder="https://picsum.photos/100/100?random=X"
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
            {loading ? <LoadingSpinner /> : 'Añadir Contacto'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

// Subcomponente para editar Contacto
interface EditContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  contact: Contact;
  onUpdateContact: DashboardPanelProps['onUpdateContact'];
  onDeleteContact: DashboardPanelProps['onDeleteContact'];
  addToast: ReturnType<typeof useToast>['addToast'];
}

const EditContactModal: React.FC<EditContactModalProps> = ({ isOpen, onClose, contact, onUpdateContact, onDeleteContact, addToast }) => {
  const [name, setName] = useState(contact.name);
  const [phoneNumber, setPhoneNumber] = useState(contact.phoneNumber);
  const [avatar, setAvatar] = useState(contact.avatar);
  const [loading, setLoading] = useState(false);
  const { borderStyle } = useAppearance();

  useEffect(() => {
    if (isOpen) {
      setName(contact.name);
      setPhoneNumber(contact.phoneNumber);
      setAvatar(contact.avatar);
    }
  }, [isOpen, contact]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) {
      addToast('El nombre y el número de teléfono no pueden estar vacíos.', 'error');
      return;
    }
    setLoading(true);
    const updatedContact: Contact = {
      ...contact,
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      avatar: avatar.trim(),
    };
    onUpdateContact(updatedContact);
    setLoading(false);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el contacto "${contact.name}"? Se borrarán sus mensajes y leads asociados.`)) {
      onDeleteContact(contact.id);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Editar Contacto: ${contact.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="editContactName" className="block text-sm font-medium text-text-secondary">
            Nombre del Contacto
          </label>
          <input
            type="text"
            id="editContactName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="editContactPhone" className="block text-sm font-medium text-text-secondary">
            Número de Teléfono
          </label>
          <input
            type="text"
            id="editContactPhone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            required
          />
        </div>
        <div>
          <label htmlFor="editContactAvatar" className="block text-sm font-medium text-text-secondary">
            URL Avatar
          </label>
          <input
            type="text"
            id="editContactAvatar"
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            className={`mt-1 block w-full rounded-md border-border-color shadow-sm focus:border-color-primary focus:ring focus:ring-color-primary focus:ring-opacity-50 bg-bg-input text-text-primary placeholder-text-secondary panel-input ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          />
        </div>
        <div className="flex justify-between items-center mt-4">
          <button
            type="button"
            onClick={handleDelete}
            className={`inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
            disabled={loading}
          >
            <Trash2 className="h-5 w-5 mr-2" /> Eliminar
          </button>
          <div className="flex space-x-2">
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
              {loading ? <LoadingSpinner /> : 'Guardar Cambios'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};


// FIX: Changed to `export default function` for explicit default export
export default function DashboardPanel({ leads, transactions, contacts, onAddLead, onUpdateLead, onDeleteLead, onAddTransaction, onUpdateTransaction, onDeleteTransaction, onAddContact, onUpdateContact, onDeleteContact, isModal }: DashboardPanelProps) {
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showEditLeadModal, setShowEditLeadModal] = useState<Lead | null>(null);
  const [showEditTransactionModal, setShowEditTransactionModal] = useState<Transaction | null>(null);
  const [showAddContactModal, setShowAddContactModal] = useState(false); // Nuevo
  const [showEditContactModal, setShowEditContactModal] = useState<Contact | null>(null); // Nuevo

  const { isDark, borderStyle } = useAppearance();
  const { addToast } = useToast();

  // Dashboard Stats
  const totalLeads = leads.length;
  const newLeads = leads.filter(lead => lead.status === LeadStatus.NUEVO).length;
  const wonLeads = leads.filter(lead => lead.status === LeadStatus.GANADO).length;
  const totalRevenue = transactions
    .filter(t => t.type === TransactionType.INGRESO)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = transactions
    .filter(t => t.type === TransactionType.RETIRO)
    .reduce((sum, t) => sum + t.amount, 0);
  const netProfit = totalRevenue - totalExpenses;

  const getContactName = useCallback((contactId: string) => {
    return contacts.find(c => c.id === contactId)?.name || 'Desconocido';
  }, [contacts]);

  return (
    <div className={`p-4 bg-bg-panel text-text-primary ${isModal ? 'rounded-lg shadow-md' : 'h-full w-full overflow-y-auto'}`}>
      <h3 className="text-xl font-bold mb-4">Panel de Control General</h3>

      {/* Dashboard Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className={`p-4 rounded-md shadow-sm bg-bg-list-item-hover border border-border-panel flex items-center ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}>
          <Users className="h-8 w-8 text-color-primary mr-3" />
          <div>
            <p className="text-sm text-text-secondary">Leads Totales</p>
            <p className="text-2xl font-bold">{totalLeads}</p>
          </div>
        </div>
        <div className={`p-4 rounded-md shadow-sm bg-bg-list-item-hover border border-border-panel flex items-center ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}>
          <ListChecks className="h-8 w-8 text-green-500 mr-3" />
          <div>
            <p className="text-sm text-text-secondary">Leads Ganados</p>
            <p className="text-2xl font-bold">{wonLeads}</p>
          </div>
        </div>
        <div className={`p-4 rounded-md shadow-sm bg-bg-list-item-hover border border-border-panel flex items-center ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}>
          <DollarSign className="h-8 w-8 text-blue-500 mr-3" />
          <div>
            <p className="text-sm text-text-secondary">Ingresos Totales</p>
            <p className="text-2xl font-bold">${totalRevenue.toFixed(2)}</p>
          </div>
        </div>
        <div className={`p-4 rounded-md shadow-sm bg-bg-list-item-hover border border-border-panel flex items-center ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}>
          <DollarSign className="h-8 w-8 text-purple-500 mr-3" />
          <div>
            <p className="text-sm text-text-secondary">Beneficio Neto</p>
            <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>${netProfit.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Contactos Section (Cuentas de Usuario) */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold">Gestión de Contactos (Cuentas de Usuario)</h4>
          <button
            onClick={() => setShowAddContactModal(true)}
            className={`inline-flex items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            <PlusCircle className="h-5 w-5 mr-2" /> Añadir Contacto
          </button>
        </div>

        <div className={`overflow-x-auto rounded-md border border-border-panel ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
          <table className="min-w-full divide-y divide-border-panel">
            <thead className="bg-bg-list-item-hover">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Avatar
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Nombre
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Teléfono
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Saldo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Última Actividad
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-bg-panel divide-y divide-border-panel">
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary text-center">
                    No hay contactos registrados.
                  </td>
                </tr>
              ) : (
                contacts.map((contact) => (
                  <tr key={contact.id} className="hover:bg-bg-list-item-hover">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">
                      <img src={contact.avatar} alt={contact.name} className="h-8 w-8 rounded-full object-cover" />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">
                      {contact.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {contact.phoneNumber}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${typeof contact.balance === 'number' && contact.balance >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      {typeof contact.balance === 'number' ? `$${contact.balance.toFixed(2)}` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {contact.lastActivity ? formatDateTime(contact.lastActivity) : 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setShowEditContactModal(contact)}
                        className="text-color-primary hover:text-color-secondary mr-3"
                        aria-label="Editar Contacto"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leads Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold">Gestión de Leads</h4>
          <button
            onClick={() => setShowAddLeadModal(true)}
            className={`inline-flex items-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-color-primary hover:bg-color-secondary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-color-primary panel-button ${borderStyle === 'sencillo' ? 'border-style-sencillo' : ''}`}
          >
            <PlusCircle className="h-5 w-5 mr-2" /> Añadir Lead
          </button>
        </div>

        <div className={`overflow-x-auto rounded-md border border-border-panel ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
          <table className="min-w-full divide-y divide-border-panel">
            <thead className="bg-bg-list-item-hover">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Nombre
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Contacto
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Estado
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Creación
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-bg-panel divide-y divide-border-panel">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary text-center">
                    No hay leads registrados.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-bg-list-item-hover">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">
                      {lead.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {getContactName(lead.contactId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize
                        ${lead.status === LeadStatus.GANADO ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : ''}
                        ${lead.status === LeadStatus.PERDIDO ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : ''}
                        ${lead.status === LeadStatus.NUEVO ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : ''}
                        ${lead.status === LeadStatus.CONTACTADO ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : ''}
                        ${lead.status === LeadStatus.INTERESADO || lead.status === LeadStatus.CALIFICADO ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' : ''}
                      `}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {formatDate(lead.creationDate)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setShowEditLeadModal(lead)}
                        className="text-color-primary hover:text-color-secondary mr-3"
                        aria-label="Editar Lead"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transactions Section */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold">Historial de Transacciones</h4>
          {/* Note: Add Transaction button is in ChatWindow for active contact, not here to avoid redundancy and context issues */}
        </div>
        <div className={`overflow-x-auto rounded-md border border-border-panel ${isDark ? 'custom-scrollbar-dark' : 'custom-scrollbar'}`}>
          <table className="min-w-full divide-y divide-border-panel">
            <thead className="bg-bg-list-item-hover">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Contacto
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Tipo
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Monto
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Descripción
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Fecha
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-text-secondary uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-bg-panel divide-y divide-border-panel">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary text-center">
                    No hay transacciones registradas.
                  </td>
                </tr>
              ) : (
                transactions.map((trn) => (
                  <tr key={trn.id} className="hover:bg-bg-list-item-hover">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-text-primary">
                      {trn.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {getContactName(trn.contactId)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap capitalize text-sm">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                        ${trn.type === TransactionType.INGRESO ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}
                      `}>
                        {trn.type}
                      </span>
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${trn.type === TransactionType.INGRESO ? 'text-green-500' : 'text-red-500'}`}>
                      {trn.type === TransactionType.INGRESO ? '+' : '-'}${trn.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-text-primary max-w-xs truncate">
                      {trn.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
                      {formatDateTime(trn.date)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setShowEditTransactionModal(trn)}
                        className="text-color-primary hover:text-color-secondary mr-3"
                        aria-label="Editar Transacción"
                      >
                        <Edit2 className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddLeadModal
        isOpen={showAddLeadModal}
        onClose={() => setShowAddLeadModal(false)}
        contacts={contacts}
        onAddLead={onAddLead}
        addToast={addToast}
      />

      {showEditLeadModal && (
        <EditLeadModal
          isOpen={!!showEditLeadModal}
          onClose={() => setShowEditLeadModal(null)}
          lead={showEditLeadModal}
          contacts={contacts}
          onUpdateLead={onUpdateLead}
          onDeleteLead={onDeleteLead}
          addToast={addToast}
        />
      )}

      {showEditTransactionModal && (
        <EditTransactionModal
          isOpen={!!showEditTransactionModal}
          onClose={() => setShowEditTransactionModal(null)}
          transaction={showEditTransactionModal}
          contacts={contacts}
          onUpdateTransaction={onUpdateTransaction}
          onDeleteTransaction={onDeleteTransaction}
          addToast={addToast}
        />
      )}

      <AddContactModal
        isOpen={showAddContactModal}
        onClose={() => setShowAddContactModal(false)}
        onAddContact={onAddContact}
        addToast={addToast}
      />

      {showEditContactModal && (
        <EditContactModal
          isOpen={!!showEditContactModal}
          onClose={() => setShowEditContactModal(null)}
          contact={showEditContactModal}
          onUpdateContact={onUpdateContact}
          onDeleteContact={onDeleteContact}
          addToast={addToast}
        />
      )}
    </div>
  );
}