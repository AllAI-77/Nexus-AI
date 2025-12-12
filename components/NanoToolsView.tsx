import React, { useState } from 'react';
import { 
  Sparkles, FileText, Code2, PenTool, ArrowRight, Loader2, Copy, Check,
  Mail, Languages, Terminal, BookOpen, Database, Briefcase, Plane, ChefHat,
  Smile, ShieldQuestion, ClipboardList
} from 'lucide-react';
import { NanoToolType, Language, ModelVersion } from '../types';
import { runNanoTask } from '../services/geminiService';
import { getTranslation } from '../utils/translations';

interface NanoToolsViewProps {
  language: Language;
  modelVersion: ModelVersion;
}

const NanoToolsView: React.FC<NanoToolsViewProps> = ({ language, modelVersion }) => {
  const t = getTranslation(language).nano;

  const tools: { id: NanoToolType; title: string; desc: string; icon: any; color: string }[] = [
    { 
      id: 'joke',
      title: t.tools.joke.title,
      desc: t.tools.joke.desc,
      icon: Smile,
      color: 'bg-yellow-400'
    },
    { 
      id: 'fact-check',
      title: t.tools.factCheck.title,
      desc: t.tools.factCheck.desc,
      icon: ShieldQuestion,
      color: 'bg-red-500'
    },
    { 
      id: 'meeting-summary',
      title: t.tools.meeting.title,
      desc: t.tools.meeting.desc,
      icon: ClipboardList,
      color: 'bg-indigo-400'
    },
    { 
      id: 'sql-gen',
      title: t.tools.sql.title,
      desc: t.tools.sql.desc,
      icon: Database,
      color: 'bg-teal-500'
    },
    { 
      id: 'interview',
      title: t.tools.interview.title,
      desc: t.tools.interview.desc,
      icon: Briefcase,
      color: 'bg-zinc-500'
    },
    { 
      id: 'travel',
      title: t.tools.travel.title,
      desc: t.tools.travel.desc,
      icon: Plane,
      color: 'bg-sky-500'
    },
    { 
      id: 'recipe',
      title: t.tools.recipe.title,
      desc: t.tools.recipe.desc,
      icon: ChefHat,
      color: 'bg-rose-500'
    },
    { 
      id: 'summarize', 
      title: t.tools.summarize.title, 
      desc: t.tools.summarize.desc, 
      icon: FileText, 
      color: 'bg-emerald-500' 
    },
    { 
      id: 'email-draft',
      title: t.tools.email.title,
      desc: t.tools.email.desc,
      icon: Mail,
      color: 'bg-orange-500'
    },
    { 
      id: 'grammar', 
      title: t.tools.grammar.title,
      desc: t.tools.grammar.desc,
      icon: PenTool, 
      color: 'bg-blue-500' 
    },
    { 
      id: 'translator',
      title: t.tools.translator.title,
      desc: t.tools.translator.desc,
      icon: Languages,
      color: 'bg-pink-500'
    },
    { 
      id: 'code-explain', 
      title: t.tools.code.title,
      desc: t.tools.code.desc,
      icon: Code2, 
      color: 'bg-indigo-500' 
    },
    {
      id: 'regex-gen',
      title: t.tools.regex.title,
      desc: t.tools.regex.desc,
      icon: Terminal,
      color: 'bg-cyan-500'
    },
    { 
      id: 'idea-gen', 
      title: t.tools.idea.title,
      desc: t.tools.idea.desc,
      icon: Sparkles, 
      color: 'bg-purple-500' 
    },
    {
      id: 'tutor',
      title: t.tools.tutor.title,
      desc: t.tools.tutor.desc,
      icon: BookOpen,
      color: 'bg-yellow-500'
    }
  ];

  const [activeTool, setActiveTool] = useState<NanoToolType | null>(null);
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRun = async () => {
    if (!activeTool || !input.trim()) return;
    
    setLoading(true);
    setResult('');
    try {
      const res = await runNanoTask(activeTool, input, language, modelVersion);
      setResult(res);
    } catch (e) {
      setResult(t.error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeToolData = tools.find(x => x.id === activeTool);

  return (
    <div className="h-full overflow-y-auto p-6 md:p-10">
       <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-3">
            <span className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg text-white">
                <Sparkles className="w-6 h-6" />
            </span>
            {t.title}
        </h1>
        <p className="text-slate-600 dark:text-slate-400">{t.subtitle}</p>
      </header>

      {!activeTool ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setActiveTool(tool.id)}
              className="group text-left bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${tool.color} bg-opacity-10 dark:bg-opacity-20 transition-transform group-hover:scale-110`}>
                  <tool.icon className={`w-6 h-6 ${tool.color.replace('bg-', 'text-')}`} />
                </div>
                <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                    <ArrowRight className="w-4 h-4" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{tool.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm flex-1">{tool.desc}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="max-w-3xl mx-auto animate-fade-in-up">
          <button 
            onClick={() => { setActiveTool(null); setResult(''); setInput(''); }}
            className="mb-6 text-sm text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center gap-2 transition-colors"
          >
            &larr; {t.back}
          </button>
          
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex items-center gap-3">
               {activeToolData && (() => {
                   const Icon = activeToolData.icon;
                   return (
                       <>
                         <Icon className={`w-6 h-6 ${activeToolData.color.replace('bg-', 'text-')}`} />
                         <span className="font-bold text-xl text-slate-900 dark:text-white">{activeToolData.title}</span>
                       </>
                   )
               })()}
            </div>
            
            <div className="p-6 space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                        {t.input}
                    </label>
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full h-32 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white p-4 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none transition-colors font-mono text-sm"
                        placeholder={
                            activeTool === 'regex-gen' ? t.placeholders.regex :
                            activeTool === 'email-draft' ? t.placeholders.email :
                            activeTool === 'sql-gen' ? t.placeholders.sql :
                            activeTool === 'interview' ? t.placeholders.interview :
                            activeTool === 'travel' ? t.placeholders.travel :
                            activeTool === 'recipe' ? t.placeholders.recipe :
                            activeTool === 'joke' ? t.placeholders.joke :
                            activeTool === 'fact-check' ? t.placeholders.factCheck :
                            activeTool === 'meeting-summary' ? t.placeholders.meeting :
                            t.placeholders.default
                        }
                    />
                </div>
                
                <button
                    onClick={handleRun}
                    disabled={loading || !input.trim()}
                    className={`w-full py-3 text-white rounded-xl font-bold shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2 ${activeToolData?.color.replace('bg-', 'bg-') || 'bg-indigo-600'} hover:opacity-90`}
                >
                    {loading ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                    <span>{t.run}</span>
                </button>

                {result && (
                    <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                {t.result}
                            </label>
                            <button 
                                onClick={copyToClipboard}
                                className="text-slate-400 hover:text-indigo-500 transition-colors flex items-center gap-1 text-xs uppercase font-bold tracking-wider"
                            >
                                {copied ? <><Check className="w-4 h-4 text-green-500" /> {t.copied}</> : <><Copy className="w-4 h-4" /> {t.copy}</>}
                            </button>
                        </div>
                        <div className="bg-slate-50 dark:bg-black/30 p-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-mono text-sm shadow-inner">
                            {result}
                        </div>
                    </div>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NanoToolsView;