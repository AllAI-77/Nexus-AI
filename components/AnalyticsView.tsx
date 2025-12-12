import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Search, Loader2, TrendingUp, Download } from 'lucide-react';
import { generateAnalyticsFromQuery } from '../services/geminiService';
import { GeneratedChart, Language, ModelVersion } from '../types';
import { getTranslation } from '../utils/translations';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#10b981', '#3b82f6'];

interface AnalyticsViewProps {
  isDarkMode?: boolean;
  language: Language;
  modelVersion: ModelVersion;
}

const AnalyticsView: React.FC<AnalyticsViewProps> = ({ isDarkMode = true, language, modelVersion }) => {
  const t = getTranslation(language).analytics;
  const [query, setQuery] = useState('');
  const [chartData, setChartData] = useState<GeneratedChart | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    
    // Clear previous data to show skeleton effectively
    setChartData(null); 
    
    try {
      const result = await generateAnalyticsFromQuery(query, language, modelVersion);
      setChartData(result);
    } catch (err) {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const chartGridColor = isDarkMode ? "#334155" : "#e2e8f0"; // slate-700 : slate-200
  const chartTextColor = isDarkMode ? "#94a3b8" : "#64748b"; // slate-400 : slate-500
  const tooltipBg = isDarkMode ? "#1e293b" : "#ffffff";
  const tooltipBorder = isDarkMode ? "#475569" : "#e2e8f0";
  const tooltipText = isDarkMode ? "#f8fafc" : "#0f172a";

  const renderChart = () => {
    if (!chartData) return null;

    const commonProps = {
      data: chartData.data,
      margin: { top: 20, right: 30, left: 20, bottom: 5 },
    };

    switch (chartData.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey={chartData.xAxisKey} stroke={chartTextColor} />
              <YAxis stroke={chartTextColor} />
              <Tooltip 
                contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText, borderRadius: '8px' }}
                cursor={{ fill: chartGridColor, opacity: 0.4 }}
              />
              <Bar dataKey={chartData.dataKey} fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey={chartData.xAxisKey} stroke={chartTextColor} />
              <YAxis stroke={chartTextColor} />
              <Tooltip 
                 contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText, borderRadius: '8px' }}
              />
              <Line type="monotone" dataKey={chartData.dataKey} stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        );
      case 'area':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey={chartData.xAxisKey} stroke={chartTextColor} />
              <YAxis stroke={chartTextColor} />
              <Tooltip 
                 contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText, borderRadius: '8px' }}
              />
              <Area type="monotone" dataKey={chartData.dataKey} stroke="#10b981" fill="#10b981" fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        );
      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={chartData.data}
                cx="50%"
                cy="50%"
                innerRadius={80}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
              >
                {chartData.data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                 contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText, borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 md:p-10 space-y-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.title}</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-8">{t.subtitle}</p>
        
        <form onSubmit={handleGenerate} className="relative mb-10">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="w-full bg-white dark:bg-slate-800 text-slate-900 dark:text-white pl-12 pr-4 py-4 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-lg shadow-lg placeholder:text-slate-400 transition-colors"
          />
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-6 h-6" />
          <button 
            type="submit"
            disabled={loading || !query}
            className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin w-5 h-5" /> : t.generate}
          </button>
        </form>

        {error && (
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-200 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-xl dark:shadow-2xl animate-pulse transition-colors">
            <div className="flex justify-between items-start mb-6">
              <div className="space-y-3 w-full">
                <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div>
              </div>
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 h-[400px] w-full mb-6"></div>
            
            <div className="h-10 w-48 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
          </div>
        )}

        {chartData && !loading && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-xl dark:shadow-2xl animate-fade-in transition-colors">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{chartData.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-1">{chartData.description}</p>
              </div>
              <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-slate-800 transition-colors">
               {renderChart()}
            </div>
            
            <div className="mt-6 flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-lg w-fit">
              <TrendingUp className="w-4 h-4" />
              <span>{t.generatedBy}</span>
            </div>
          </div>
        )}

        {!chartData && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 opacity-50">
             <div className="bg-white dark:bg-slate-800/50 h-64 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed flex items-center justify-center">
                <span className="text-slate-400 dark:text-slate-500">{t.waiting}</span>
             </div>
             <div className="bg-white dark:bg-slate-800/50 h-64 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed hidden md:block"></div>
             <div className="bg-white dark:bg-slate-800/50 h-64 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed hidden md:block"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsView;