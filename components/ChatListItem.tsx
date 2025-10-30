// components/ChatListItem.tsx
import React from 'react';
import { Contact } from '../types';
import { formatTime } from '../utils/dateUtils';
import { useAppearance } from '../hooks/useAppearance'; // Usar useAppearance

interface ChatListItemProps {
  contact: Contact;
  isActive: boolean;
  onClick: (contact: Contact) => void;
}

const ChatListItem: React.FC<ChatListItemProps> = ({ contact, isActive, onClick }) => {
  const { isDark } = useAppearance(); // Obtener isDark del hook useAppearance

  const itemClasses = isActive
    ? `bg-bg-list-item-active text-text-header`
    : `text-text-primary hover:bg-bg-list-item-hover`;

  const lastMessageTime = contact.lastMessageTime
    ? formatTime(contact.lastMessageTime)
    : '';

  return (
    <button
      onClick={() => onClick(contact)}
      className={`flex items-center p-3 cursor-pointer border-b border-border-color w-full text-left transition-colors
        ${itemClasses}`}
    >
      <img
        src={contact.avatar}
        alt={contact.name}
        className="h-12 w-12 rounded-full mr-3 object-cover"
      />
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-baseline">
          <h4 className={`font-semibold text-lg truncate ${isActive ? 'text-text-header' : 'text-text-primary'}`}>
            {contact.name}
          </h4>
          {lastMessageTime && (
            <span className={`text-xs ${isActive ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
              {lastMessageTime}
            </span>
          )}
        </div>
        {contact.lastMessage && (
          <p className={`text-sm truncate ${isActive ? 'text-text-header-secondary' : 'text-text-secondary'}`}>
            {contact.lastMessage}
          </p>
        )}
      </div>
    </button>
  );
};

export default ChatListItem;