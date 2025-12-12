import React, { useState } from 'react';
import { LayoutDashboard, MessageSquare, BarChart2, Zap, Sun, Moon, Cpu, Globe, Layout, Hexagon } from 'lucide-react';
import { ViewState, Language, ModelVersion } from '../types';
import { getTranslation } from '../utils/translations';

interface SidebarProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  modelVersion: ModelVersion;
  setModelVersion: (model: ModelVersion) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, setView, isDarkMode, toggleTheme, language, setLanguage, modelVersion, setModelVersion 
}) => {
  const t = getTranslation(language).sidebar;
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);

  const navItems = [
    { id: ViewState.DASHBOARD, label: t.dashboard, icon: LayoutDashboard },
    { id: ViewState.CHAT, label: t.chat, icon: MessageSquare },
    { id: ViewState.PROJECTS, label: t.projects, icon: Layout },
    { id: ViewState.ANALYTICS, label: t.analytics, icon: BarChart2 },
    { id: ViewState.NANO_TOOLS, label: t.nano, icon: Cpu },
  ];

  return (
    <div className="w-20 md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full transition-colors duration-300">
      <div className="p-6 flex items-center justify-center md:justify-start gap-3 border-b border-slate-200 dark:border-slate-800">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Zap className="text-white w-5 h-5" />
        </div>
        <span className="hidden md:block font-bold text-xl tracking-tight text-slate-900 dark:text-white">
          Nexus<span className="text-indigo-500 dark:text-indigo-400">AI</span>
        </span>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {navItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'}`} />
              <span className="hidden md:block font-medium">{item.label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white hidden md:block" />}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-4">
        
        {/* Model Selector */}
        <div className="relative">
          <button 
            onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}
            className="flex items-center justify-center md:justify-start gap-3 w-full px-3 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Hexagon className="w-5 h-5" />
            <div className="hidden md:flex flex-col items-start">
               <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.model}</span>
               <span className="text-sm font-medium text-slate-900 dark:text-white">
                 {modelVersion === 'gemini-2.5-flash' ? 'Flash 2.5' : 'Pro 3 (Preview)'}
               </span>
            </div>
          </button>
          
          {isModelMenuOpen && (
            <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-20">
              <button onClick={() => { setModelVersion('gemini-2.5-flash'); setIsModelMenuOpen(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 dark:text-slate-200 border-b border-slate-100 dark:border-slate-700">
                <span className="font-bold block">Gemini 2.5 Flash</span>
                <span className="text-xs text-slate-500">Fast & Efficient</span>
              </button>
              <button onClick={() => { setModelVersion('gemini-3-pro-preview'); setIsModelMenuOpen(false); }} className="w-full text-left px-4 py-3 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 dark:text-slate-200">
                <span className="font-bold block text-indigo-500">Gemini 3 Pro</span>
                <span className="text-xs text-slate-500">Reasoning & Power</span>
              </button>
            </div>
          )}
        </div>

        {/* Language Selector */}
        <div className="relative">
          <button 
            onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
            className="flex items-center justify-center md:justify-start gap-3 w-full px-3 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Globe className="w-5 h-5" />
            <span className="hidden md:block text-sm font-medium">
              {language === 'ru' ? 'Русский' : language === 'uz_lat' ? "O'zbek (Lat)" : 'Ўзбек (Кир)'}
            </span>
          </button>
          
          {isLangMenuOpen && (
            <div className="absolute bottom-full left-0 w-full mb-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden z-20">
              <button onClick={() => { setLanguage('ru'); setIsLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 dark:text-slate-200">Русский</button>
              <button onClick={() => { setLanguage('uz_lat'); setIsLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 dark:text-slate-200">O'zbek (Lotin)</button>
              <button onClick={() => { setLanguage('uz_cyr'); setIsLangMenuOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 dark:hover:bg-slate-700 dark:text-slate-200">Ўзбек (Кирил)</button>
            </div>
          )}
        </div>

        <button 
          onClick={toggleTheme}
          className="flex items-center justify-center md:justify-start gap-3 w-full px-3 py-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {isDarkMode ? (
            <>
              <Sun className="w-5 h-5" />
              <span className="hidden md:block text-sm font-medium">{t.light}</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5" />
              <span className="hidden md:block text-sm font-medium">{t.dark}</span>
            </>
          )}
        </button>

        <div className="hidden md:block bg-slate-100 dark:bg-slate-800/50 rounded-xl p-4 transition-colors">
          <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold mb-2">{t.statusLabel}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            <span className="text-sm text-slate-700 dark:text-slate-200">{t.status}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;