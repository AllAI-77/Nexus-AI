import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatView from './components/ChatView';
import AnalyticsView from './components/AnalyticsView';
import NanoToolsView from './components/NanoToolsView';
import ProjectBoard from './components/ProjectBoard';
import { ViewState, Language, ModelVersion } from './types';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>(ViewState.DASHBOARD);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [language, setLanguage] = useState<Language>('ru');
  const [modelVersion, setModelVersion] = useState<ModelVersion>('gemini-2.5-flash');

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const renderView = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <Dashboard setView={setView} language={language} />;
      case ViewState.CHAT:
        return <ChatView isDarkMode={isDarkMode} language={language} modelVersion={modelVersion} />;
      case ViewState.ANALYTICS:
        return <AnalyticsView isDarkMode={isDarkMode} language={language} modelVersion={modelVersion} />;
      case ViewState.NANO_TOOLS:
        return <NanoToolsView language={language} modelVersion={modelVersion} />;
      case ViewState.PROJECTS:
        return <ProjectBoard language={language} modelVersion={modelVersion} />;
      default:
        return <Dashboard setView={setView} language={language} />;
    }
  };

  return (
    <div className={`flex h-screen font-sans overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <Sidebar 
        currentView={currentView} 
        setView={setView} 
        isDarkMode={isDarkMode} 
        toggleTheme={toggleTheme} 
        language={language}
        setLanguage={setLanguage}
        modelVersion={modelVersion}
        setModelVersion={setModelVersion}
      />
      <main className={`flex-1 relative transition-colors duration-300 ${isDarkMode ? "bg-slate-900/50 bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" : "bg-white/50"}`}>
        {/* Ambient background glow */}
        <div className={`absolute top-0 left-0 w-full h-96 blur-[100px] pointer-events-none rounded-full transform -translate-y-1/2 transition-colors duration-500 ${isDarkMode ? 'bg-indigo-600/10' : 'bg-indigo-400/10'}`}></div>
        
        <div className="h-full relative z-10">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;