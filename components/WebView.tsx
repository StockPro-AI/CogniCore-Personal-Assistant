import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';

interface WebViewProps {
  messages: Message[];
  isLoading: boolean;
  onSearch: (prompt: string, useMaps: boolean) => void;
}

export const WebView: React.FC<WebViewProps> = ({ messages, isLoading, onSearch }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSearch = (prompt: string) => {
    onSearch(prompt, false);
  };
  
  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="bg-gray-700/50 p-4 rounded-lg text-gray-300 text-sm">
          <p><strong>Websuche-Modus:</strong> Erhalte aktuelle Informationen aus dem Web. Deine Fragen werden mit fundierten Antworten beantwortet, einschließlich Zitaten aus der Google-Suche.</p>
        </div>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={handleSearch} isLoading={isLoading} placeholder="Websuche für aktuelle Informationen..." />
      </div>
    </div>
  );
};