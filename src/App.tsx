import React, { useState } from 'react';
import { 
  BookOpen,
  LayoutList,
  Grid,
  PieChart,
  Upload, 
  Search,
  X
} from 'lucide-react';
import { WorkerProvider } from './context/WorkerContext.tsx';
import { DataProvider, useData } from './context/DataContext.tsx';
import { Tab } from './domain/types.ts';
import { TimelineView } from './features/TimelineView.tsx';
import { HostsView } from './features/HostsView.tsx';
import { InfographicsView } from './features/InfographicsView.tsx';

const AppContent = () => {
  const {
    loadData,
    loading,
    filterText,
    setFilterText,
    selectedTld,
    selectedHost,
    setSelectedTld,
    setSelectedHost,
    totalCount,
    bookmarks
  } = useData();

  const [activeTab, setActiveTab] = useState<Tab>('infographics');
  
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      loadData(text);
    };
    reader.readAsText(file);
  };

  const resetFilters = () => {
    setFilterText('');
    setSelectedTld(null);
    setSelectedHost(null);
  };

  const hasActiveFilters = filterText || selectedTld || selectedHost;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600">
            <BookOpen className="w-7 h-7" />
            <span className="font-bold text-xl tracking-tight hidden sm:inline">LifeLine</span>
          </div>
          
          <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg overflow-x-auto max-w-[200px] sm:max-w-none no-scrollbar">
            {[
              { id: 'timeline', label: 'Таймлайн', icon: LayoutList },
              { id: 'hosts', label: 'Ресурсы', icon: Grid },
              { id: 'infographics', label: 'Статистика', icon: PieChart }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.slice(0, 4)}..</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
             <label className={`cursor-pointer text-sm font-medium text-indigo-600 hover:bg-indigo-50 px-3 py-2 rounded-md transition-all flex items-center gap-2 border border-indigo-100 hover:border-indigo-300 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">{loading ? 'Загрузка...' : 'Импорт'}</span>
              <input type="file" accept=".csv,.html" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="mb-6 flex flex-wrap items-center gap-2 animate-fadeIn">
            <span className="text-sm text-slate-500 font-medium">Фильтры:</span>
            {filterText && (
              <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Поиск: "{filterText}" <button onClick={() => setFilterText('')}><X className="w-3 h-3 hover:text-indigo-900"/></button>
              </span>
            )}
            {selectedTld && (
              <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Зона: {selectedTld} <button onClick={() => setSelectedTld(null)}><X className="w-3 h-3 hover:text-purple-900"/></button>
              </span>
            )}
            {selectedHost && (
              <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                Хост: {selectedHost} <button onClick={() => setSelectedHost(null)}><X className="w-3 h-3 hover:text-emerald-900"/></button>
              </span>
            )}
            <button 
              onClick={resetFilters}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Сбросить всё
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-grow z-10">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder={`Поиск среди ${bookmarks.length} (всего ${totalCount}) закладок...`}
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all"
            />
          </div>
        </div>

        {/* Content */}
        {activeTab === 'infographics' && <InfographicsView />}
        {activeTab === 'timeline' && <TimelineView />}
        {activeTab === 'hosts' && <HostsView />}

      </main>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default function App() {
  return (
    <WorkerProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </WorkerProvider>
  );
}
