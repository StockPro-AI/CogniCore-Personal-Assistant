import React, { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { useCogniCore } from '../context/CogniCoreContext';

export const ChatView: React.FC = () => {
  const { messages, isLoading, sendMessage, uiError, clearUiError, generateSpeech } = useCogniCore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-4 -mr-4 space-y-6">
        {uiError && (
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-100 backdrop-blur">
            <p>{uiError}</p>
            <button
              type="button"
              onClick={clearUiError}
              className="rounded-full border border-red-400/50 px-3 py-1 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
              aria-label="Fehler schließen"
            >
              Schließen
            </button>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} onGenerateSpeech={generateSpeech} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-6">
        <ChatInput onSendMessage={sendMessage} isLoading={isLoading} allowAttachments={true} />
      </div>
    </div>
  );
};
