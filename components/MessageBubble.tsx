// components/MessageBubble.tsx
import React from 'react';
import { Message, MessageStatus } from '../types';
import { formatTime } from '../utils/dateUtils';
import { Check, CheckCheck } from 'lucide-react';
import { useAppearance } from '../hooks/useAppearance'; // Usar useAppearance

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const { isDark, borderStyle } = useAppearance(); // Obtener isDark y borderStyle

  const bubbleClasses = message.isIncoming
    ? `rounded-br-lg bg-bg-bubble-received text-text-bubble-received message-bubble-received`
    : `ml-auto rounded-bl-lg bg-bg-bubble-sent text-text-bubble-sent message-bubble-sent`;

  const statusIcon = (status?: MessageStatus) => {
    switch (status) {
      case MessageStatus.READ:
        return <CheckCheck className="h-4 w-4 text-blue-500" />;
      case MessageStatus.DELIVERED:
        return <CheckCheck className={`h-4 w-4 text-text-secondary`} />;
      case MessageStatus.SENT:
        return <Check className={`h-4 w-4 text-text-secondary`} />;
      default:
        return null;
    }
  };

  return (
    <div className={`flex ${message.isIncoming ? 'justify-start' : 'justify-end'} mb-2`}>
      <div
        className={`relative max-w-xs lg:max-w-md p-2 shadow-md rounded-lg message-bubble ${bubbleClasses} border-style-${borderStyle}`}
      >
        <p className="text-sm pb-1 break-words leading-tight">{message.text}</p>
        <div className="flex justify-end items-center text-xs ml-4 mt-1">
          <span className="text-text-secondary">{formatTime(message.timestamp)}</span>
          {!message.isIncoming && <span className="ml-1">{statusIcon(message.status)}</span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;