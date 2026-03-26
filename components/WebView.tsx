import React, { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { useCogniCore } from '../context/CogniCoreContext';

export const WebView: React.FC = () => {
  const { messages, isLoading, sendGroundedMessage, generateSpeech } = useCogniCore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSearch = (prompt: string) => {
    sendGroundedMessage(prompt, false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="bg-gray-700/50 p-4 rounded-lg text-gray-300 text-sm">
          <p><strong>Websuche-Modus:</strong> Erhalte aktuelle Informationen aus dem Web. Deine Fragen werden mit fundierten Antworten beantwortet, einschließlich Zitaten aus der Google-Suche.</p>
        </div>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onGenerateSpeech={generateSpeech} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={handleSearch} isLoading={isLoading} placeholder="Websuche für aktuelle Informationen..." />
      </div>
    </div>
  );
};
