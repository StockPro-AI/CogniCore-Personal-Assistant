
import React, { useEffect, useRef } from 'react';
import { Attachment, Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';

interface ChatViewProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (prompt: string, attachments?: Attachment[]) => void;
  uiError: string | null;
  onDismissError: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({ messages, isLoading, onSendMessage, uiError, onDismissError }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      {uiError && (
        <div className="mb-4 rounded-2xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-100 flex items-start justify-between gap-3">
          <span>{uiError}</span>
          <button
            type="button"
            onClick={onDismissError}
            className="text-red-200 hover:text-white transition-colors text-xs font-semibold uppercase tracking-wider"
          >
            Schließen
          </button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} allowAttachments={true} />
      </div>
    </div>
  );
};
