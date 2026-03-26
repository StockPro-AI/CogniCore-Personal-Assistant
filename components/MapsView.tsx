import React, { useEffect, useRef } from 'react';
import { Message } from '../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';

interface MapsViewProps {
  messages: Message[];
  isLoading: boolean;
  onSearch: (prompt: string, useMaps: boolean) => void;
}

export const MapsView: React.FC<MapsViewProps> = ({ messages, isLoading, onSearch }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSearch = (prompt: string) => {
    onSearch(prompt, true);
  };

  // Note: For a real app, you would get user's location via navigator.geolocation
  // and pass it in the toolConfig of the Gemini request. This is a simplified example.

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="bg-gray-700/50 p-4 rounded-lg text-gray-300 text-sm">
          <p><strong>Karten & Orte Modus:</strong> Frage nach Informationen zu Orten, erhalte Wegbeschreibungen und plane Routen. Deine Antworten basieren auf Google Maps Daten.</p>
        </div>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={handleSearch} isLoading={isLoading} placeholder="z.B., 'Finde Cafés in meiner Nähe' oder 'Route von A nach B'" />
      </div>
    </div>
  );
};