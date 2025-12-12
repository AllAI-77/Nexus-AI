import React from 'react';
import { Activity, Users, DollarSign, ArrowUpRight, Clock, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { getTranslation } from '../utils/translations';

const StatCard: React.FC<{
  title: string;
  value: string;
  trend: string;
  icon: React.ElementType;
  color: string;
}> = ({ title, value, trend, icon: Icon, color }) => (
  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-300 shadow-sm dark:shadow-none">
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${color} bg-opacity-10 dark:bg-opacity-20`}>
        <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
      </div>
      <span className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
        <ArrowUpRight className="w-3 h-3 mr-1" />
        {trend}
      </span>
    </div>
    <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</h3>
    <p className="text-3xl font-bold text-slate-900 dark:text-white">{value}</p>
  </div>
);

const Dashboard: React.FC<{ setView: (view: any) => void, language: Language }> = ({ setView, language }) => {
  const t = getTranslation(language).dashboard;

  return (
    <div className="h-full overflow-y-auto p-6 md:p-10">
      <header className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">{t.welcome}</h1>
        <p className="text-slate-600 dark:text-slate-400">{t.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard 
          title={t.activeProjects} 
          value="12" 
          trend="+24%" 
          icon={Activity} 
          color="bg-indigo-500" 
        />
        <StatCard 
          title={t.aiRequests} 
          value="1,420" 
          trend="+12%" 
          icon={Users} 
          color="bg-blue-500" 
        />
        <StatCard 
          title={t.savedTime} 
          value="34h" 
          trend="+8%" 
          icon={Clock} 
          color="bg-emerald-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm dark:shadow-none transition-colors">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{t.recentActivity}</h2>
            <button className="text-indigo-600 dark:text-indigo-400 text-sm hover:underline">{t.all}</button>
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold">
                  AI
                </div>
                <div>
                  <h4 className="text-slate-900 dark:text-white font-medium">{t.activityItem1}</h4>
                  <p className="text-slate-500 dark:text-slate-400 text-xs">{t.activityDesc1}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-indigo-900 dark:from-indigo-900 dark:to-slate-900 border border-indigo-500/30 dark:border-indigo-800/50 rounded-2xl p-6 flex flex-col justify-center text-center relative overflow-hidden shadow-lg dark:shadow-none">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500 dark:bg-indigo-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 dark:opacity-20 -translate-y-1/2 translate-x-1/2"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/10 dark:bg-indigo-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30 backdrop-blur-sm">
               <ShieldCheck className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">{t.proAvailable}</h2>
            <p className="text-indigo-100 dark:text-indigo-200 mb-6">{t.proDesc}</p>
            <button 
              onClick={() => setView('ANALYTICS')}
              className="bg-white text-indigo-900 py-3 px-6 rounded-xl font-bold hover:bg-indigo-50 transition-colors w-full sm:w-auto mx-auto shadow-lg"
            >
              {t.runAnalytics}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;