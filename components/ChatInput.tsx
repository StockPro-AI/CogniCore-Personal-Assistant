import React, { useState, useRef, ChangeEvent } from 'react';
import { SendIcon, LoadingSpinner, MicIcon, StopCircleIcon, PaperClipIcon, XIcon } from './icons';
import { transcribeAudio } from '../services/geminiService';
import { Attachment } from '../types';

interface ChatInputProps {
  onSendMessage: (prompt: string, attachments?: Attachment[]) => void;
  isLoading: boolean;
  placeholder?: string;
  allowAttachments?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  isLoading, 
  placeholder="Frag mich alles...", 
  allowAttachments = true 
}) => {
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((input.trim() || attachments.length > 0) && !isLoading && !isRecording && !isTranscribing) {
      onSendMessage(input.trim(), attachments);
      setInput('');
      setAttachments([]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        setAttachments(prev => [...prev, {
          data: base64String,
          mimeType: file.type
        }]);
      };
      reader.readAsDataURL(file);
    }
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Zugriff auf das Mikrofon nicht möglich. Bitte überprüfe die Berechtigungen.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); // Use webm for wider support
        setIsRecording(false);
        setIsTranscribing(true);
        
        // Stop all tracks to release microphone
        mediaRecorderRef.current?.stream.getTracks().forEach(track => track.stop());

        try {
          // Convert Blob to Base64
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64String = (reader.result as string).split(',')[1];
            // The MIME type should match what was used for the Blob
            const transcription = await transcribeAudio(base64String, 'audio/webm');
            if (transcription) {
              setInput(prev => (prev ? `${prev} ${transcription}` : transcription));
            }
            setIsTranscribing(false);
          };
        } catch (error) {
          console.error("Transcription error:", error);
          setIsTranscribing(false);
        }
      };
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
       {/* Attachments Preview */}
       {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2 px-2">
          {attachments.map((att, index) => (
            <div key={index} className="relative group/att">
              <div className="w-16 h-16 rounded-lg border border-gray-600 overflow-hidden bg-gray-800 flex items-center justify-center">
                 {att.mimeType.startsWith('image/') ? (
                   <img src={`data:${att.mimeType};base64,${att.data}`} alt="attachment" className="w-full h-full object-cover" />
                 ) : (
                    <span className="text-xs text-gray-400 p-1 break-words text-center">{att.mimeType}</span>
                 )}
              </div>
              <button
                type="button"
                onClick={() => removeAttachment(index)}
                className="absolute -top-1.5 -right-1.5 bg-red-500 rounded-full p-0.5 text-white hover:bg-red-600 shadow-sm"
              >
                <XIcon className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className={`
        relative flex items-center bg-gray-900 border transition-all duration-300 rounded-2xl
        ${isRecording ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : 'border-gray-700 shadow-lg focus-within:border-blue-500/50'}
      `}>
        {allowAttachments && (
          <div className="pl-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              accept="image/*,video/*,audio/*,application/pdf"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading || isRecording || isTranscribing}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
              title="Datei anhängen"
            >
              <PaperClipIcon className="h-5 w-5" />
            </button>
          </div>
        )}

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isRecording ? "Höre zu..." : isTranscribing ? "Transkribiere..." : placeholder}
          rows={1}
          className="w-full bg-transparent text-gray-200 py-4 pl-3 pr-24 resize-none focus:outline-none placeholder-gray-500 min-h-[56px] max-h-32"
          disabled={isLoading || isTranscribing}
        />
        
        <div className="absolute right-2 flex items-center space-x-1">
          <button
            type="button"
            onClick={toggleRecording}
            disabled={isLoading || isTranscribing}
            className={`p-2 rounded-full transition-all duration-200 ${
              isRecording 
                ? 'text-red-500 hover:bg-red-500/10 animate-pulse' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
            title={isRecording ? "Aufnahme stoppen" : "Mit Stimme diktieren"}
          >
             {isRecording ? <StopCircleIcon className="h-6 w-6" /> : <MicIcon className="h-5 w-5" />}
          </button>

          <button
            type="submit"
            disabled={isLoading || isRecording || isTranscribing || (!input.trim() && attachments.length === 0)}
            className={`p-2 rounded-xl transition-all duration-200 ${
              (input.trim() || attachments.length > 0) && !isLoading && !isRecording && !isTranscribing
                ? 'bg-blue-600 text-white shadow-md hover:bg-blue-500 transform hover:scale-105' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            {isLoading || isTranscribing ? <LoadingSpinner className="h-5 w-5" /> : <SendIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {isRecording && (
        <div className="absolute -top-8 left-0 text-xs text-red-400 font-medium animate-pulse flex items-center">
          <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
          Aufnahme läuft...
        </div>
      )}
    </form>
  );
};
