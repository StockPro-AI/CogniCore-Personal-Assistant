import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Attachment, GroundingChunk, Message, ProjectHistoryItem, Space, Task, ThinkingMode } from '../types';
import { extractTasksFromChat, generateSpeech as generateSpeechForText, getAiResponse, getGroundedResponse } from '../services/geminiService';

interface PersistedState {
  messages: Message[];
  tasks: Task[];
  activeSpace: Space;
  thinkingMode: ThinkingMode;
  history: ProjectHistoryItem[];
}

interface CogniCoreContextValue {
  messages: Message[];
  tasks: Task[];
  activeSpace: Space;
  thinkingMode: ThinkingMode;
  history: ProjectHistoryItem[];
  isLoading: boolean;
  isExtractingTasks: boolean;
  uiError: string | null;
  setActiveSpace: (space: Space) => void;
  setThinkingMode: (mode: ThinkingMode) => void;
  setIsLoading: (loading: boolean) => void;
  clearUiError: () => void;
  sendMessage: (prompt: string, attachments?: Attachment[]) => Promise<void>;
  sendGroundedMessage: (prompt: string, useMaps: boolean) => Promise<void>;
  generateSpeech: (messageId: string) => Promise<void>;
  addAssistantMessage: (content: string, image?: string, video?: string) => Promise<void>;
  addTask: (task: Partial<Task>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  extractTasksFromMessages: () => Promise<void>;
}

const STORAGE_KEYS = {
  messages: 'messages',
  tasks: 'tasks',
  activeSpace: 'activeSpace',
  thinkingMode: 'thinkingMode',
  history: 'history',
} as const;

const DEFAULT_HISTORY: ProjectHistoryItem[] = [
  { id: '1', title: 'Marketing Video Analyse', timestamp: Date.now(), type: 'Media' },
  { id: '2', title: 'Notizen Meeting Q4', timestamp: Date.now() - 86400000, type: 'Chat' },
];

const DEFAULT_STATE: PersistedState = {
  messages: [],
  tasks: [],
  activeSpace: Space.Dashboard,
  thinkingMode: 'standard',
  history: DEFAULT_HISTORY,
};

const CogniCoreContext = createContext<CogniCoreContextValue | undefined>(undefined);

const safeJSONParse = <T,>(value: string | null, fallback: T): T => {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
};

const loadPersistedState = (): PersistedState => {
  if (typeof window === 'undefined') return DEFAULT_STATE;

  const activeSpaceCandidate = localStorage.getItem(STORAGE_KEYS.activeSpace) as Space | null;
  const thinkingModeCandidate = localStorage.getItem(STORAGE_KEYS.thinkingMode) as ThinkingMode | null;

  return {
    messages: safeJSONParse<Message[]>(localStorage.getItem(STORAGE_KEYS.messages), DEFAULT_STATE.messages),
    tasks: safeJSONParse<Task[]>(localStorage.getItem(STORAGE_KEYS.tasks), DEFAULT_STATE.tasks),
    activeSpace: activeSpaceCandidate && Object.values(Space).includes(activeSpaceCandidate)
      ? activeSpaceCandidate
      : DEFAULT_STATE.activeSpace,
    thinkingMode: thinkingModeCandidate === 'deep' || thinkingModeCandidate === 'standard'
      ? thinkingModeCandidate
      : DEFAULT_STATE.thinkingMode,
    history: safeJSONParse<ProjectHistoryItem[]>(localStorage.getItem(STORAGE_KEYS.history), DEFAULT_STATE.history),
  };
};

export const CogniCoreProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const initialState = useMemo(loadPersistedState, []);

  const [messages, setMessages] = useState<Message[]>(initialState.messages);
  const [tasks, setTasks] = useState<Task[]>(initialState.tasks);
  const [activeSpace, setActiveSpace] = useState<Space>(initialState.activeSpace);
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>(initialState.thinkingMode);
  const [history] = useState<ProjectHistoryItem[]>(initialState.history);
  const [isLoading, setIsLoading] = useState(false);
  const [isExtractingTasks, setIsExtractingTasks] = useState(false);
  const [uiError, setUiError] = useState<string | null>(null);

  const persistTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (persistTimerRef.current) {
      window.clearTimeout(persistTimerRef.current);
    }

    persistTimerRef.current = window.setTimeout(() => {
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(messages));
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.activeSpace, activeSpace);
      localStorage.setItem(STORAGE_KEYS.thinkingMode, thinkingMode);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    }, 400);

    return () => {
      if (persistTimerRef.current) {
        window.clearTimeout(persistTimerRef.current);
      }
    };
  }, [messages, tasks, activeSpace, thinkingMode, history]);

  const processAndAppendAssistantMessage = useCallback(async (baseMessage: Omit<Message, 'id' | 'role'>) => {
    const assistantId = (Date.now() + 1).toString();
    const assistantMessage: Message = {
      ...baseMessage,
      id: assistantId,
      role: 'assistant',
    };

    setMessages((prev) => [...prev, assistantMessage]);
  }, []);

  const clearUiError = useCallback(() => setUiError(null), []);

  const sendMessage = useCallback(async (prompt: string, attachments?: Attachment[]) => {
    setIsLoading(true);
    setUiError(null);
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: prompt, attachments };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await getAiResponse(prompt, attachments, thinkingMode, messages);
      if (!response.text) {
        throw new Error('Leere Antwort vom Modell erhalten.');
      }
      await processAndAppendAssistantMessage({ content: response.text });
    } catch (error) {
      const errorText = error instanceof Error ? error.message : 'Unbekannt';
      setUiError(`Fehler: ${errorText}`);
    } finally {
      setIsLoading(false);
    }
  }, [messages, processAndAppendAssistantMessage, thinkingMode]);

  const sendGroundedMessage = useCallback(async (prompt: string, useMaps: boolean) => {
    setIsLoading(true);
    setUiError(null);
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await getGroundedResponse(prompt, useMaps);
      const sources = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];
      await processAndAppendAssistantMessage({ content: response.text || 'Keine Antwort erhalten.', sources });
    } catch (error) {
      const errorText = error instanceof Error ? error.message : 'Unbekannt';
      setUiError(`Fehler bei der Recherche: ${errorText}`);
    } finally {
      setIsLoading(false);
    }
  }, [processAndAppendAssistantMessage]);

  const handleGenerateSpeech = useCallback(async (messageId: string) => {
    const messageToSpeak = messages.find((msg) => msg.id === messageId);
    if (!messageToSpeak || messageToSpeak.audioContent) {
      return;
    }

    setUiError(null);
    setMessages((prev) => prev.map((msg) => (
      msg.id === messageId ? { ...msg, isGeneratingSpeech: true } : msg
    )));

    try {
      const audioContent = await generateSpeechForText(messageToSpeak.content);
      if (!audioContent) {
        throw new Error('Stimme konnte nicht generiert werden.');
      }

      setMessages((prev) => prev.map((msg) => (
        msg.id === messageId
          ? { ...msg, isGeneratingSpeech: false, audioContent }
          : msg
      )));
    } catch (error) {
      const errorText = error instanceof Error ? error.message : 'Unbekannt';
      setMessages((prev) => prev.map((msg) => (
        msg.id === messageId ? { ...msg, isGeneratingSpeech: false } : msg
      )));
      setUiError(`Fehler bei der Sprachgenerierung: ${errorText}`);
    }
  }, [messages]);

  const addAssistantMessage = useCallback(async (content: string, image?: string, video?: string) => {
    await processAndAppendAssistantMessage({ content, image, video });
  }, [processAndAppendAssistantMessage]);

  const addTask = useCallback((task: Partial<Task>) => {
    setTasks((prev) => [...prev, {
      ...task,
      id: Date.now().toString(),
      createdAt: Date.now(),
      title: task.title ?? 'Neue Aufgabe',
      priority: task.priority ?? 'Medium',
      status: task.status ?? 'Todo',
    }]);
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...updates } : task)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const extractTasksFromMessages = useCallback(async () => {
    if (messages.length === 0) return;

    setIsExtractingTasks(true);
    setUiError(null);
    try {
      const extracted = await extractTasksFromChat(messages);
      const normalizedTasks: Task[] = extracted
        .filter((item) => item.title)
        .map((item, index) => ({
          id: `${Date.now()}-${index}`,
          createdAt: Date.now(),
          title: item.title ?? 'Neue Aufgabe',
          description: item.description,
          priority: item.priority ?? 'Medium',
          status: item.status ?? 'Todo',
        }));

      if (normalizedTasks.length > 0) {
        setTasks((prev) => [...prev, ...normalizedTasks]);
      }
    } catch (error) {
      const errorText = error instanceof Error ? error.message : 'Unbekannt';
      setUiError(`Fehler bei der Aufgabenextraktion: ${errorText}`);
    } finally {
      setIsExtractingTasks(false);
    }
  }, [messages]);

  const value = useMemo<CogniCoreContextValue>(() => ({
    messages,
    tasks,
    activeSpace,
    thinkingMode,
    history,
    isLoading,
    isExtractingTasks,
    uiError,
    setActiveSpace,
    setThinkingMode,
    setIsLoading,
    clearUiError,
    sendMessage,
    sendGroundedMessage,
    generateSpeech: handleGenerateSpeech,
    addAssistantMessage,
    addTask,
    updateTask,
    deleteTask,
    extractTasksFromMessages,
  }), [
    activeSpace,
    addAssistantMessage,
    addTask,
    deleteTask,
    extractTasksFromMessages,
    history,
    isExtractingTasks,
    isLoading,
    messages,
    clearUiError,
    handleGenerateSpeech,
    sendGroundedMessage,
    sendMessage,
    tasks,
    thinkingMode,
    uiError,
    updateTask,
        setActiveSpace,
        setThinkingMode,
        setIsLoading,
  ]);

  return <CogniCoreContext.Provider value={value}>{children}</CogniCoreContext.Provider>;
};

export const useCogniCore = (): CogniCoreContextValue => {
  const context = useContext(CogniCoreContext);
  if (!context) {
    throw new Error('useCogniCore must be used within a CogniCoreProvider.');
  }
  return context;
};
