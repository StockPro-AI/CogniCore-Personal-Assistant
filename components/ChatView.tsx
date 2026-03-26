
import React, { useEffect, useRef } from 'react';
import { Attachment, Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';

interface ChatViewProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (prompt: string, attachments?: Attachment[]) => void;
  onGenerateSpeech: (messageId: string) => Promise<void>;
}

export const ChatView: React.FC<ChatViewProps> = ({ messages, isLoading, onSendMessage, onGenerateSpeech }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onGenerateSpeech={onGenerateSpeech} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={onSendMessage} isLoading={isLoading} allowAttachments={true} />
      </div>
    </div>
  );
};
