import React, { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { useCogniCore } from '../context/CogniCoreContext';

export const MapsView: React.FC = () => {
  const { messages, isLoading, sendGroundedMessage, generateSpeech } = useCogniCore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSearch = (prompt: string) => {
    sendGroundedMessage(prompt, true);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="bg-gray-700/50 p-4 rounded-lg text-gray-300 text-sm">
          <p><strong>Karten & Orte Modus:</strong> Frage nach Informationen zu Orten, erhalte Wegbeschreibungen und plane Routen. Deine Antworten basieren auf Google Maps Daten.</p>
        </div>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onGenerateSpeech={generateSpeech} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={handleSearch} isLoading={isLoading} placeholder="z.B., 'Finde Cafés in meiner Nähe' oder 'Route von A nach B'" />
      </div>
    </div>
  );
};
