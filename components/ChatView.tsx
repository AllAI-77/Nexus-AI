import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Globe, ExternalLink, Mic, MicOff, Trash2, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Message, Language, ModelVersion } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { getTranslation } from '../utils/translations';

interface ChatViewProps {
  isDarkMode?: boolean;
  language: Language;
  modelVersion: ModelVersion;
}

const ChatView: React.FC<ChatViewProps> = ({ isDarkMode = true, language, modelVersion }) => {
  const t = getTranslation(language).chat;
  const [input, setInput] = useState('');
  const [useSearch, setUseSearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: t.welcomeMsg,
          timestamp: new Date(),
        }
    ]);
  }, [language]);

  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    
    if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
    }

    try {
      const history = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const response = await sendMessageToGemini(userMsg.text, history, useSearch, language, modelVersion);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        timestamp: new Date(),
        sources: response.sources
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: t.error,
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
     setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: t.welcomeMsg,
          timestamp: new Date(),
        }
    ]);
  };

  // Voice Recognition Logic
  const toggleListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Browser does not support Speech Recognition");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'ru' ? 'ru-RU' : 'uz-UZ';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput((prev) => prev + (prev ? ' ' : '') + transcript);
    };

    recognition.start();
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 dark:bg-slate-900/50 transition-colors duration-300">
      
      {/* Header Actions */}
      <div className="absolute top-4 right-6 z-10 flex gap-2">
         <button 
           onClick={clearChat}
           className="p-2 bg-white dark:bg-slate-800 text-red-500 rounded-full shadow-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border border-slate-200 dark:border-slate-700"
           title={t.clear}
         >
           <Trash2 className="w-4 h-4" />
         </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 pt-12">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600' 
                  : 'bg-white dark:bg-slate-700 border border-slate-200 dark:border-transparent'
              }`}
            >
              {msg.role === 'user' ? (
                <User className="w-6 h-6 text-white" />
              ) : (
                <Bot className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
              )}
            </div>
            
            <div className="max-w-[85%] md:max-w-[70%] space-y-2 group relative">
              <div
                className={`p-4 rounded-2xl shadow-sm overflow-hidden transition-colors ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : msg.isError 
                      ? 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-200 rounded-tl-none'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-tl-none'
                }`}
              >
                <div className={`prose prose-sm max-w-none ${msg.role === 'user' ? 'prose-invert text-white' : 'dark:prose-invert text-slate-800 dark:text-slate-200'}`}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      code({node, inline, className, children, ...props}: any) {
                        const match = /language-(\w+)/.exec(className || '')
                        return !inline && match ? (
                          <SyntaxHighlighter
                            style={isDarkMode ? vscDarkPlus : prism}
                            language={match[1]}
                            PreTag="div"
                            customStyle={{
                              margin: 0,
                              borderRadius: '0.5rem',
                              backgroundColor: isDarkMode ? '#0f172a' : '#f8fafc',
                              border: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0'
                            }}
                            {...props}
                          >
                            {String(children).replace(/\n$/, '')}
                          </SyntaxHighlighter>
                        ) : (
                          <code className={`${className} ${msg.role === 'user' ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-black/20 text-slate-800 dark:text-slate-200'} rounded px-1 py-0.5`} {...props}>
                            {children}
                          </code>
                        )
                      },
                      table({children, ...props}: any) {
                        return (
                          <div className="overflow-x-auto my-4 rounded-lg border border-current border-opacity-20">
                            <table className="min-w-full divide-y divide-current divide-opacity-20" {...props}>
                              {children}
                            </table>
                          </div>
                        );
                      },
                      thead({children, ...props}: any) {
                         return <thead className={`bg-opacity-10 ${msg.role === 'user' ? 'bg-white' : 'bg-slate-100 dark:bg-slate-700'}`} {...props}>{children}</thead>;
                      },
                      tbody({children, ...props}: any) {
                        return <tbody className="divide-y divide-current divide-opacity-20" {...props}>{children}</tbody>;
                      },
                      tr({children, ...props}: any) {
                        return <tr {...props}>{children}</tr>;
                      },
                      th({children, ...props}: any) {
                        return <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider opacity-70" {...props}>{children}</th>;
                      },
                      td({children, ...props}: any) {
                        return <td className="px-3 py-2 text-sm whitespace-pre-wrap" {...props}>{children}</td>;
                      },
                      del({children, ...props}: any) {
                        return <del className="line-through opacity-70" {...props}>{children}</del>;
                      }
                    }}
                  >
                    {msg.text}
                  </ReactMarkdown>
                </div>
                <div className="mt-2 text-[10px] opacity-50 flex justify-between items-center">
                   <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              
              {/* Copy Button */}
              <button 
                onClick={() => handleCopy(msg.text, msg.id)}
                className={`absolute top-2 ${msg.role === 'user' ? '-left-8' : '-right-8'} p-1.5 rounded-full bg-white dark:bg-slate-700 text-slate-400 hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-slate-200 dark:border-slate-600`}
                title={t.copy}
              >
                 {copiedId === msg.id ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
              </button>

              {/* Grounding Sources Display */}
              {msg.sources && msg.sources.length > 0 && (
                <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm">
                   <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1">
                     <Globe className="w-3 h-3" />
                     {t.sources}
                   </p>
                   <div className="flex flex-wrap gap-2">
                     {msg.sources.map((source, idx) => (
                       <a 
                        key={idx} 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 px-2 py-1 rounded text-xs text-indigo-600 dark:text-indigo-400 transition-colors"
                       >
                         <span className="max-w-[150px] truncate">{source.title}</span>
                         <ExternalLink className="w-3 h-3" />
                       </a>
                     ))}
                   </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
             <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-transparent flex items-center justify-center flex-shrink-0 shadow-sm">
               <Bot className="w-6 h-6 text-indigo-500 dark:text-indigo-400" />
             </div>
             <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-none border border-slate-200 dark:border-slate-700 flex items-center shadow-sm">
               <Loader2 className="w-5 h-5 text-indigo-500 dark:text-indigo-400 animate-spin mr-2" />
               <span className="text-slate-500 dark:text-slate-400 text-sm">{t.thinking}</span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-4xl mx-auto relative group">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isListening ? t.listening : t.placeholder}
            rows={1}
            className={`w-full bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white pl-4 pr-32 py-4 rounded-xl border ${isListening ? 'border-red-500 ring-1 ring-red-500' : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500'} outline-none resize-none min-h-[60px] max-h-[200px] scrollbar-hide transition-colors placeholder:text-slate-400`}
            disabled={isLoading}
          />
          <div className="absolute right-2 bottom-2 flex items-center gap-2 pb-1 pr-1">
             
             {/* Search Toggle */}
             <button
               onClick={() => setUseSearch(!useSearch)}
               className={`p-2 rounded-lg transition-all ${
                 useSearch 
                 ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 ring-1 ring-blue-500/50' 
                 : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
               }`}
               title="Google Search"
             >
               <Globe className="w-5 h-5" />
             </button>

             {/* Voice Input */}
             <button
               onClick={toggleListening}
               className={`p-2 rounded-lg transition-all ${
                 isListening
                 ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 ring-1 ring-red-500/50 animate-pulse' 
                 : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-300'
               }`}
               title="Voice Input"
             >
               {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
             </button>

             <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

             <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors shadow-sm"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
             </button>
          </div>
        </div>
        <div className="text-center mt-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">{t.disclaimer}</p>
        </div>
      </div>
    </div>
  );
};

export default ChatView;