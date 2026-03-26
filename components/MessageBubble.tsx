import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Message } from '../types';
import { UserIcon, AssistantIcon, SystemIcon, WebIcon, MapIcon, SpeakerIcon, LoadingSpinner } from './icons';

interface MessageBubbleProps {
  message: Message;
  onGenerateSpeech?: (messageId: string) => Promise<void>;
}

const decode = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length;
  const buffer = ctx.createBuffer(1, frameCount, 24000);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
};

const PauseIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" />
  </svg>
);

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, onGenerateSpeech }) => {
  const [audioState, setAudioState] = useState<'stopped' | 'playing' | 'paused' | 'loading'>('stopped');
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const pendingAutoplayRef = useRef<boolean>(false);

  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';

  const wrapperClasses = `flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 group animate-slide-up`;

  const bubbleClasses = `
    relative max-w-[85%] md:max-w-[75%] px-6 py-4 shadow-2xl text-[0.95rem] leading-relaxed transition-all duration-300
    ${isUser
      ? 'bg-gradient-to-br from-yellow-500 to-yellow-600 text-black font-semibold rounded-[2rem] rounded-tr-sm'
      : isSystem
      ? 'bg-red-900/10 text-red-200 border border-red-800/30 rounded-2xl'
      : 'bg-white/[0.03] backdrop-blur-xl border border-white/5 text-gray-100 rounded-[2rem] rounded-tl-sm'
    }
  `;

  const Icon = isUser ? UserIcon : isSystem ? SystemIcon : AssistantIcon;

  useEffect(() => {
    return () => {
      if (sourceRef.current) {
        sourceRef.current.stop();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const playAudio = useCallback(async (audioContent: string) => {
    setAudioState('loading');
    try {
      if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      } else if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const decodedBytes = decode(audioContent);
      const audioBuffer = await decodeAudioData(decodedBytes, audioContextRef.current);

      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);

      source.onended = () => {
        setAudioState('stopped');
        sourceRef.current = null;
      };

      sourceRef.current = source;
      source.start();
      setAudioState('playing');
    } catch (error) {
      console.error('Audio failure:', error);
      setAudioState('stopped');
    }
  }, []);

  const handleToggleAudio = useCallback(async () => {
    if (audioState === 'playing') {
      if (audioContextRef.current) {
        audioContextRef.current.suspend();
        setAudioState('paused');
      }
      return;
    }

    if (audioState === 'paused') {
      if (audioContextRef.current) {
        audioContextRef.current.resume();
        setAudioState('playing');
      }
      return;
    }

    if (!message.audioContent) {
      if (message.isGeneratingSpeech || isSystem || isUser) {
        return;
      }

      try {
        pendingAutoplayRef.current = true;
        if (!onGenerateSpeech) {
          return;
        }

        await onGenerateSpeech(message.id);
      } catch (error) {
        pendingAutoplayRef.current = false;
        console.error(`Speech generation failed for message ${message.id}:`, error);
      }
      return;
    }

    pendingAutoplayRef.current = false;
    await playAudio(message.audioContent);
  }, [audioState, message.audioContent, message.id, message.isGeneratingSpeech, onGenerateSpeech, playAudio, isSystem, isUser]);

  useEffect(() => {
    if (!message.audioContent || !pendingAutoplayRef.current || audioState !== 'stopped') {
      return;
    }

    pendingAutoplayRef.current = false;
    void playAudio(message.audioContent);
  }, [audioState, message.audioContent, playAudio]);

  return (
    <div className={wrapperClasses}>
      <div className={`flex items-start gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        <div className={`flex-shrink-0 h-10 w-10 rounded-2xl flex items-center justify-center shadow-lg border border-white/5 ${
            isUser ? 'bg-black' : isSystem ? 'bg-red-900/50' : 'bg-gradient-to-br from-yellow-500 to-yellow-600'
        }`}>
            <Icon className={`h-6 w-6 ${isUser ? 'text-yellow-500' : 'text-black'}`} />
        </div>

        <div className={bubbleClasses}>
            {!isSystem && !isUser && (
                <button
                    onClick={() => void handleToggleAudio()}
                    disabled={audioState === 'loading' || message.isGeneratingSpeech}
                    className={`absolute -top-3 -right-3 px-3 h-8 rounded-full text-black shadow-xl transition-all hover:scale-110 active:scale-95 disabled:opacity-50
                        ${audioState === 'playing' ? 'bg-yellow-400 animate-pulse' : audioState === 'paused' ? 'bg-yellow-500' : 'bg-yellow-500'}
                    `}
                    aria-label="Nachricht anhören"
                >
                    <span className="flex items-center gap-1.5 text-xs font-semibold">
                      {(audioState === 'loading' || message.isGeneratingSpeech) ? <LoadingSpinner className="w-4 h-4" /> :
                       audioState === 'playing' ? <PauseIcon className="w-4 h-4" /> :
                       <SpeakerIcon className="w-4 h-4" />}
                      Anhören
                    </span>
                </button>
            )}

            {message.attachments && message.attachments.length > 0 && (
              <div className="flex flex-wrap gap-3 mb-4">
                {message.attachments.map((att, i) => (
                  <div key={i} className="rounded-2xl overflow-hidden border border-white/10 max-w-[280px] shadow-lg">
                    {att.mimeType.startsWith('image/') ? (
                      <img src={`data:${att.mimeType};base64,${att.data}`} alt="Input" className="w-full h-auto" />
                    ) : (
                      <div className="p-4 bg-black/40 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        {att.mimeType}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="whitespace-pre-wrap text-[15px]">{message.content}</div>

            {message.image && (
                <div className="mt-4 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                    <img src={message.image} alt="Output" className="w-full h-auto object-cover max-h-96"/>
                </div>
            )}

            {message.video && (
                 <div className="mt-4 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                    <video src={message.video} controls className="w-full max-h-96"/>
                 </div>
            )}

            {message.sources && message.sources.length > 0 && (
            <div className={`mt-6 pt-4 border-t text-[11px] ${isUser ? 'border-black/10' : 'border-white/5'}`}>
                <h4 className={`font-black uppercase tracking-widest mb-3 ${isUser ? 'text-black/60' : 'text-gray-500'}`}>Quellen</h4>
                <div className="flex flex-wrap gap-2">
                {message.sources.map((source, index) => {
                    const info = source.web || source.maps;
                    if (!info?.uri) return null;
                    return (
                    <a
                        key={index}
                        href={info.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center px-3 py-1.5 rounded-full transition-all border ${
                            isUser
                            ? 'bg-black/10 hover:bg-black/20 text-black border-black/10'
                            : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/5 hover:border-white/10'
                        }`}
                    >
                        {source.web ? <WebIcon className="w-3.5 h-3.5 mr-2 opacity-70"/> : <MapIcon className="w-3.5 h-3.5 mr-2 opacity-70"/>}
                        <span className="truncate max-w-[180px] font-bold">{info.title || new URL(info.uri).hostname}</span>
                    </a>
                    );
                })}
                </div>
            </div>
            )}
        </div>
      </div>
    </div>
  );
};
