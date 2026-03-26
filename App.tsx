import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { ChatView } from './components/ChatView';
import { MediaView } from './components/MediaView';
import { WebView } from './components/WebView';
import { MapsView } from './components/MapsView';
import { TasksView } from './components/TasksView';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { Space } from './types';
import { useCogniCore } from './context/CogniCoreContext';

const App: React.FC = () => {
  const { activeSpace, setActiveSpace } = useCogniCore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const renderActiveSpace = () => {
    switch (activeSpace) {
      case Space.Dashboard:
        return <DashboardView onStart={() => setActiveSpace(Space.Notes)} />;
      case Space.Settings:
        return <SettingsView />;
      case Space.Media:
        return <MediaView />;
      case Space.Web:
        return <WebView />;
      case Space.Maps:
        return <MapsView />;
      case Space.Tasks:
        return <TasksView />;
      default:
        return <ChatView />;
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-transparent">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <main className="flex flex-1 flex-col relative">
        <Header onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
        <div className="flex-1 overflow-hidden">
          {renderActiveSpace()}
        </div>
      </main>
    </div>
  );
};

export default App;
