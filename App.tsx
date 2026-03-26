
import React, { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatView } from './components/ChatView';
import { MediaView } from './components/MediaView';
import { WebView } from './components/WebView';
import { MapsView } from './components/MapsView';
import { TasksView } from './components/TasksView';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { Space, ThinkingMode, Message, GroundingChunk, Attachment, Task, ProjectHistoryItem } from './types';
import { getAiResponse, getGroundedResponse, generateSpeech, extractTasksFromChat } from './services/geminiService';

const App: React.FC = () => {
  const [activeSpace, setActiveSpace] = useState<Space>(() => {
    return (localStorage.getItem('activeSpace') as Space) || Space.Dashboard;
  });
  
  const [thinkingMode, setThinkingMode] = useState<ThinkingMode>(() => {
     return (localStorage.getItem('thinkingMode') as ThinkingMode) || 'standard';
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('messages');
    return saved ? JSON.parse(saved) : [];
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
      const saved = localStorage.getItem('tasks');
      return saved ? JSON.parse(saved) : [];
  });

  const [history, setHistory] = useState<ProjectHistoryItem[]>(() => {
      const saved = localStorage.getItem('history');
      return saved ? JSON.parse(saved) : [
        { id: '1', title: 'Marketing Video Analyse', timestamp: Date.now(), type: 'Media' },
        { id: '2', title: 'Notizen Meeting Q4', timestamp: Date.now() - 86400000, type: 'Chat' }
      ];
  });

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [uiError, setUiError] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('activeSpace', activeSpace);
    localStorage.setItem('thinkingMode', thinkingMode);
    localStorage.setItem('history', JSON.stringify(history));
  }, [messages, tasks, activeSpace, thinkingMode, history]);

  const processAndSetAssistantMessage = useCallback(async (baseMessage: Omit<Message, 'id' | 'role'>) => {
    const assistantMessage: Message = {
      ...baseMessage,
      id: (Date.now() + 1).toString(),
      role: 'assistant',
    };
    setMessages(prev => [...prev, assistantMessage]);

    generateSpeech(assistantMessage.content).then(audioContent => {
      if (audioContent) {
        setMessages(prev => prev.map(msg => 
          msg.id === assistantMessage.id ? { ...msg, audioContent } : msg
        ));
      }
    });
  }, []);

  const handleSendMessage = useCallback(async (prompt: string, attachments?: Attachment[]) => {
    setIsLoading(true);
    setUiError(null);
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: prompt, attachments };
    setMessages(prev => [...prev, userMessage]);

    try {
      const response = await getAiResponse(prompt, attachments, thinkingMode, messages);
      if (response.text) {
        await processAndSetAssistantMessage({ content: response.text });
      } else {
        throw new Error("Leere Antwort vom Modell erhalten.");
      }
    } catch (error) {
      console.error(error);
      setUiError(`Fehler: ${error instanceof Error ? error.message : 'Unbekannt'}`);
    } finally {
      setIsLoading(false);
    }
  }, [thinkingMode, messages, processAndSetAssistantMessage]);

  const renderActiveSpace = () => {
    switch (activeSpace) {
      case Space.Dashboard:
        return <DashboardView onStart={() => setActiveSpace(Space.Notes)} />;
      case Space.Settings:
        return <SettingsView />;
      case Space.Media:
        return <MediaView messages={messages} setIsLoading={setIsLoading} isLoading={isLoading} addAssistantMessage={(c, i, v) => setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: c, image: i, video: v }])} />;
      case Space.Web:
        return <WebView messages={messages} isLoading={isLoading} onSearch={(p) => handleSendMessage(p)} />;
      case Space.Tasks:
        return <TasksView tasks={tasks} onAddTask={(t) => setTasks(p => [...p, { ...t, id: Date.now().toString(), createdAt: Date.now(), title: t.title!, priority: t.priority!, status: t.status! }])} onUpdateTask={(id, u) => setTasks(p => p.map(t => t.id === id ? { ...t, ...u } : t))} onDeleteTask={(id) => setTasks(p => p.filter(t => t.id !== id))} onExtractFromChat={() => {}} isExtracting={false} />;
      default:
        return <ChatView messages={messages} isLoading={isLoading} onSendMessage={handleSendMessage} uiError={uiError} onDismissError={() => setUiError(null)} />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-transparent">
      <Sidebar
        activeSpace={activeSpace}
        setActiveSpace={setActiveSpace}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        history={history}
      />
      <main className="flex flex-1 flex-col relative">
        <Header 
          activeSpace={activeSpace} 
          thinkingMode={thinkingMode}
          onThinkingModeChange={setThinkingMode}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        />
        <div className="flex-1 overflow-hidden">
          {renderActiveSpace()}
        </div>
      </main>
    </div>
  );
};

export default App;
