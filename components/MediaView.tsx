import React, { useState, ChangeEvent, useEffect } from 'react';
import { generateImage, editImage, generateVideo } from '../services/geminiService';
import { ChatInput } from './ChatInput';
import { Message } from '../types';

interface MediaViewProps {
  setIsLoading: (loading: boolean) => void;
  isLoading: boolean;
  addAssistantMessage: (content: string, image?: string, video?: string) => void;
  messages: Message[];
}

type Mode = 'generate-image' | 'edit-image' | 'generate-video';

const STORAGE_KEYS = {
  IMAGE_DATA: 'cognicore_media_image_data',
  IMAGE_TYPE: 'cognicore_media_image_type',
  IMAGE_NAME: 'cognicore_media_image_name',
};

export const MediaView: React.FC<MediaViewProps> = ({ setIsLoading, isLoading, addAssistantMessage, messages }) => {
  const [mode, setMode] = useState<Mode>('generate-image');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [videoAspectRatio, setVideoAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Restore image from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem(STORAGE_KEYS.IMAGE_DATA);
    const savedType = localStorage.getItem(STORAGE_KEYS.IMAGE_TYPE);
    const savedName = localStorage.getItem(STORAGE_KEYS.IMAGE_NAME);

    if (savedData && savedType && savedName) {
      setImagePreview(savedData);
      
      // Reconstruct the File object from Base64
      try {
        const byteString = atob(savedData.split(',')[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const blob = new Blob([ab], { type: savedType });
        const file = new File([blob], savedName, { type: savedType });
        setImageFile(file);
      } catch (e) {
        console.error("Failed to restore image from storage", e);
        clearStoredImage();
      }
    }
  }, []);

  const clearStoredImage = () => {
    setImageFile(null);
    setImagePreview(null);
    localStorage.removeItem(STORAGE_KEYS.IMAGE_DATA);
    localStorage.removeItem(STORAGE_KEYS.IMAGE_TYPE);
    localStorage.removeItem(STORAGE_KEYS.IMAGE_NAME);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        
        // Save to localStorage
        localStorage.setItem(STORAGE_KEYS.IMAGE_DATA, base64);
        localStorage.setItem(STORAGE_KEYS.IMAGE_TYPE, file.type);
        localStorage.setItem(STORAGE_KEYS.IMAGE_NAME, file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const fileToBase64 = (file: File): Promise<{ data: string, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve({ data: base64String, mimeType: file.type });
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async (prompt: string) => {
    if ((mode === 'edit-image' || (mode === 'generate-video' && imageFile)) && !imageFile) {
        if (mode === 'edit-image') {
          addAssistantMessage("Bitte lade zuerst ein Bild hoch, um es zu bearbeiten.");
          return;
        }
    }
      
    setIsLoading(true);
    try {
      if (mode === 'generate-image') {
        const imageUrl = await generateImage(prompt, aspectRatio);
        addAssistantMessage(`Bild generiert für: "${prompt}"`, imageUrl);
      } else if (mode === 'edit-image' && imageFile) {
        const image = await fileToBase64(imageFile);
        const imageUrl = await editImage({ prompt, image });
        addAssistantMessage(`Bild bearbeitet mit Prompt: "${prompt}"`, imageUrl);
      } else if (mode === 'generate-video') {
          const image = imageFile ? await fileToBase64(imageFile) : undefined;
          const videoUrl = await generateVideo({ prompt, image, aspectRatio: videoAspectRatio });
          addAssistantMessage(`Video generiert für: "${prompt}"`, undefined, videoUrl);
      }
    } catch (error) {
      console.error(`Error in ${mode}:`, error);
      const message = error instanceof Error ? error.message : 'Ein unbekannter Fehler ist aufgetreten.';
      addAssistantMessage(`Entschuldigung, ich konnte die Anfrage nicht verarbeiten. Grund: ${message}`);
    } finally {
      setIsLoading(false);
      // Only clear if not in edit mode (where user might want to keep tweaking)
      // or if it was a successful generation in non-persistent modes
      if(mode !== 'edit-image') {
        clearStoredImage();
      }
    }
  };

  const downloadMedia = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const mediaHistory = messages.filter(m => m.image || m.video).reverse();

  return (
    <div className="p-4 bg-gray-800/50 rounded-lg h-full flex flex-col overflow-hidden">
      {/* Visual Tabs for Mode Selection */}
      <div className="flex p-1 bg-gray-900 rounded-lg mb-6 self-start border border-gray-700 shrink-0">
        {[
          { id: 'generate-image', label: 'Bild generieren' },
          { id: 'edit-image', label: 'Bild bearbeiten' },
          { id: 'generate-video', label: 'Video generieren' }
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id as Mode)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
              mode === m.id 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-6">
        {/* Creation Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar">
            <div className="bg-gray-900/40 rounded-xl p-6 border border-gray-700/50 mb-4">
               {mode === 'generate-image' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-3">Seitenverhältnis</label>
                  <div className="flex flex-wrap gap-3">
                     {[
                       { ratio: '1:1', label: 'Quadrat', w: 'w-6', h: 'h-6' },
                       { ratio: '16:9', label: 'Landscape', w: 'w-8', h: 'h-5' },
                       { ratio: '9:16', label: 'Portrait', w: 'w-5', h: 'h-8' },
                       { ratio: '4:3', label: 'Standard', w: 'w-7', h: 'h-6' },
                       { ratio: '3:4', label: 'Hochformat', w: 'w-6', h: 'h-7' }
                     ].map(item => (
                        <button
                            key={item.ratio}
                            onClick={() => setAspectRatio(item.ratio)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 min-w-[80px] ${
                                aspectRatio === item.ratio
                                ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg shadow-blue-500/10'
                                : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-500 hover:bg-gray-800'
                            }`}
                        >
                            <div className={`border-2 rounded-sm mb-2 ${item.w} ${item.h} ${
                                aspectRatio === item.ratio ? 'border-blue-400 bg-blue-400/20' : 'border-current'
                            }`} />
                            <span className="text-xs font-medium">{item.ratio}</span>
                            <span className="text-[10px] opacity-60 mt-0.5">{item.label}</span>
                        </button>
                     ))}
                  </div>
                </div>
              )}

              {(mode === 'edit-image' || mode === 'generate-video') && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-300 mb-3">
                    {mode === 'edit-image' ? 'Bild zum Bearbeiten hochladen' : 'Startbild hochladen (Optional)'}
                  </label>
                  
                  <div className="relative group">
                    <input 
                        type="file" 
                        id="file-upload"
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="hidden" 
                    />
                    <label 
                        htmlFor="file-upload" 
                        className={`flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden ${
                            imagePreview 
                            ? 'border-blue-500/50 bg-gray-900/50' 
                            : 'border-gray-600 bg-gray-800/30 hover:border-blue-400 hover:bg-gray-800/80 hover:shadow-lg hover:shadow-blue-500/5'
                        }`}
                    >
                        {imagePreview ? (
                            <div className="relative w-full h-full group/preview">
                                 <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-all duration-300 z-10">
                                    <span className="text-white font-medium bg-blue-600 px-4 py-2 rounded-full shadow-lg transform translate-y-2 group-hover/preview:translate-y-0 transition-transform">Bild ändern</span>
                                    <p className="text-gray-300 text-xs mt-3">Klicken oder neues Bild hierher ziehen</p>
                                 </div>
                                 <img src={imagePreview} alt="Preview" className="w-full h-full object-contain p-4" />
                                 <button 
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      clearStoredImage();
                                    }}
                                    className="absolute top-3 right-3 bg-red-500/90 text-white p-2 rounded-full hover:bg-red-600 shadow-lg z-20 transition-transform hover:scale-110"
                                    title="Bild entfernen"
                                 >
                                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                                 </button>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center pt-5 pb-6 px-4 text-center group-hover:scale-105 transition-transform duration-300">
                                <div className="w-16 h-16 mb-4 rounded-full bg-gray-700/50 flex items-center justify-center group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                                    <svg className="w-8 h-8 text-gray-400 group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                                </div>
                                <p className="mb-2 text-sm text-gray-300 font-medium">
                                    <span className="text-blue-400 group-hover:underline">Klicken zum Hochladen</span> oder Drag & Drop
                                </p>
                                <p className="text-xs text-gray-500">Unterstützt PNG, JPG (max. 10MB)</p>
                            </div>
                        )}
                    </label>
                  </div>
                </div>
              )}

              {mode === 'generate-video' && (
                 <div className="mb-6">
                   <label className="block text-sm font-medium text-gray-300 mb-3">Video-Seitenverhältnis</label>
                   <div className="flex flex-wrap gap-3">
                     {[
                       { ratio: '16:9', label: 'Landscape', w: 'w-8', h: 'h-5' },
                       { ratio: '9:16', label: 'Portrait', w: 'w-5', h: 'h-8' }
                     ].map(item => (
                         <button
                             key={item.ratio}
                             onClick={() => setVideoAspectRatio(item.ratio as '16:9' | '9:16')}
                             className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 min-w-[100px] ${
                                 videoAspectRatio === item.ratio
                                 ? 'border-blue-500 bg-blue-500/20 text-white shadow-lg shadow-blue-500/10'
                                 : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-500 hover:bg-gray-800'
                             }`}
                         >
                             <div className={`border-2 rounded-sm mb-2 ${item.w} ${item.h} ${
                                 videoAspectRatio === item.ratio ? 'border-blue-400 bg-blue-400/20' : 'border-current'
                             }`} />
                             <span className="text-xs font-medium">{item.ratio}</span>
                             <span className="text-[10px] opacity-60 mt-0.5">{item.label}</span>
                         </button>
                      ))}
                   </div>
                 </div>
              )}
            </div>
        </div>

        {/* History Area */}
        <div className="w-full md:w-1/3 bg-gray-900/20 border-l border-gray-700/30 p-4 overflow-y-auto no-scrollbar rounded-xl">
            <h3 className="text-lg font-semibold text-gray-200 mb-4 sticky top-0 bg-gray-900/90 p-2 rounded-lg backdrop-blur-sm z-10">
                Verlauf
            </h3>
            <div className="space-y-6">
                {mediaHistory.length === 0 ? (
                    <p className="text-gray-500 text-sm text-center py-8">Noch keine Medien generiert.</p>
                ) : (
                    mediaHistory.map((item) => (
                        <div key={item.id} className="bg-gray-800/40 rounded-lg overflow-hidden border border-gray-700/50 hover:border-gray-600 transition-colors">
                            {item.image && (
                                <div className="relative group">
                                    <img src={item.image} alt="Generated" className="w-full h-auto object-cover max-h-48" />
                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button 
                                            onClick={() => downloadMedia(item.image!, `image-${item.id}.png`)}
                                            className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-sm transition-colors"
                                            title="Download Image"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                            {item.video && (
                                <div className="relative group">
                                    <video src={item.video} controls className="w-full h-auto max-h-48 bg-black" />
                                    <div className="p-2 flex justify-end">
                                         <button 
                                            onClick={() => downloadMedia(item.video!, `video-${item.id}.mp4`)}
                                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs rounded-md transition-colors"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                                            Download
                                        </button>
                                    </div>
                                </div>
                            )}
                            <div className="p-3">
                                <p className="text-xs text-gray-400 line-clamp-3" title={item.content}>
                                    {item.content.replace(/^Bild generiert für: "|Video generiert für: "|Bild bearbeitet mit Prompt: "|"/g, '')}
                                </p>
                                <span className="text-[10px] text-gray-600 mt-2 block">
                                    {new Date(parseInt(item.id)).toLocaleString()}
                                </span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
      </div>

      <div className="mt-auto pt-4 shrink-0">
        <ChatInput 
          onSendMessage={handleSubmit} 
          isLoading={isLoading} 
          allowAttachments={false}
          placeholder={
            mode === 'generate-image' ? 'Beschreibe das Bild, das du erstellen möchtest...' :
            mode === 'edit-image' ? 'Beschreibe die Änderungen, die du vornehmen möchtest...' :
            'Beschreibe das Video, das du generieren möchtest...'
          } 
        />
      </div>
    </div>
  );
};